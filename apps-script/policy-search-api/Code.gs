/**
 * Policy Search API: a standalone Apps Script project (script.google.com > New project)
 * owned by the same account as the "Policies" folder and the "Policy Index" sheet.
 * Deployed as a web app: Execute as "Me", Who has access "Anyone".
 *
 *   GET <web app URL>?q=<text>&category=<optional>&key=<secret>
 *
 * Returns JSON: [{policy_no, title, category, effective_date, file_id, view_url, preview_url}]
 * or {"error": "..."}. Apps Script cannot set HTTP status codes, so errors are an object.
 *
 * The key is kept in Project Settings > Script Properties as API_KEY, never in this code.
 * The website calls this from its server, so the key never reaches a browser.
 */

// Not secrets. FOLDER_ID: the "Policies" folder, from its address .../folders/<FOLDER_ID>.
// SHEET_ID: the "Policy Index" sheet, from its address .../spreadsheets/d/<SHEET_ID>/edit.
const FOLDER_ID = '1usNWwziI3JfGw4bj8ZwNPLzHxphqVFjc';
const SHEET_ID = '1g0_NIGSIU-CYUM7-_vYUVpQ11Aa6AbEmXbxTEPV84Kc';

const INDEX_TAB = 'Index';
const MAX_RESULTS = 200;

function doGet(e) {
  const p = (e && e.parameter) || {};
  const expected = PropertiesService.getScriptProperties().getProperty('API_KEY');
  if (!expected || expected.length < 32 || !sameText_(String(p.key || ''), expected)) {
    return json_({ error: 'unauthorized' });
  }

  const q = String(p.q || '').trim().slice(0, 100);
  const category = String(p.category || '').trim().toLowerCase();
  try {
    const index = readIndex_();
    const inCategory = function (row) { return !category || row.category.toLowerCase() === category; };

    // 1. The index: policy number or title contains q (ignoring case; "pol 0042" style
    //    differences in spaces and dashes are ignored for the policy number too).
    const ql = q.toLowerCase();
    const qc = compact_(q);
    let results = index.filter(function (row) {
      if (!inCategory(row)) return false;
      if (!q) return true;
      return row.policy_no.toLowerCase().indexOf(ql) >= 0
        || row.title.toLowerCase().indexOf(ql) >= 0
        || (qc.length > 0 && compact_(row.policy_no).indexOf(qc) >= 0);
    });

    // 2. Nothing found: search the text inside the PDFs with Drive search.
    if (!results.length && q) results = searchDrive_(q, index).filter(inCategory);

    return json_(results.slice(0, MAX_RESULTS).map(withUrls_));
  } catch (err) {
    console.error(err);
    return json_({ error: 'search failed' });
  }
}

// The standard file name, same as in the sync script: "POL-0042 - Leave Policy.pdf".
const NAME_PATTERN = /^([A-Z]{2,10}-\d{3,})\s-\s(\S.*?)\s*\.pdf$/i;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/**
 * Upload: POST <web app URL> with a JSON body
 *   {key, file_name, data}     file_name = the PDF's own name, data = the PDF, base64 encoded
 * Nothing else is asked for. The file is saved in the Policies folder under the standard name
 * "<POLICY_NO> - <Title>.pdf": the title is the file's own name, and the policy number is the next
 * free POL-number (or the one already in the name, like "POL-0050 - Leave.pdf", if it is free).
 * It is shared by link and added to the Index tab straight away, so it can be searched by its title.
 * Returns {file_id, file_name} or {"error": "..."}.
 */
function doPost(e) {
  let p;
  try {
    p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ error: 'bad request' });
  }
  const expected = PropertiesService.getScriptProperties().getProperty('API_KEY');
  if (!expected || expected.length < 32 || !sameText_(String(p.key || ''), expected)) {
    return json_({ error: 'unauthorized' });
  }
  if (p.action === 'delete') return deletePolicy_(String(p.file_id || ''));

  // The title comes from the file's own name; a policy number already in it is kept if free.
  const base = String(p.file_name || '').replace(/\.pdf$/i, '').trim();
  const named = /^([A-Za-z]{2,10}-\d{3,})\s*[-\u2013]\s*(.+)$/.exec(base);
  const title = cleanTitle_(named ? named[2] : base.replace(/_+/g, ' ')) || 'Policy document';

  let bytes;
  try {
    bytes = Utilities.base64Decode(String(p.data || ''));
  } catch (err) {
    return json_({ error: 'bad file' });
  }
  // A PDF starts with "%PDF-".
  if (bytes.length < 5 || bytes.length > MAX_UPLOAD_BYTES || String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4]) !== '%PDF-') {
    return json_({ error: 'bad file' });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return json_({ error: 'busy' });
  let file = null;
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(INDEX_TAB);
    if (!sheet) return json_({ error: 'no index' });
    const taken = {};
    readIndex_().forEach(function (row) { taken[row.policy_no.toUpperCase()] = true; });
    const wanted = named ? named[1].toUpperCase() : '';
    const policyNo = wanted && !taken[wanted] ? wanted : nextPolicyNo_(taken);
    const name = policyNo + ' - ' + title + '.pdf';
    if (!NAME_PATTERN.test(name)) return json_({ error: 'bad name' });

    const folder = DriveApp.getFolderById(FOLDER_ID);
    file = folder.createFile(Utilities.newBlob(bytes, MimeType.PDF, name));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    // Same columns as the sync script, so the next sync simply keeps this row.
    const tz = sheet.getParent().getSpreadsheetTimeZone();
    const now = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm');
    sheet.appendRow([policyNo, title, '', '', '', '', file.getId(), name, now]);
    CacheService.getScriptCache().remove('folderIds');

    return json_({ file_id: file.getId(), file_name: name });
  } catch (err) {
    console.error(err);
    // Leave nothing half-done: a file that was saved but not indexed goes to the bin.
    if (file) try { file.setTrashed(true); } catch (e2) { console.error(e2); }
    const detail = String((err && err.message) || err).slice(0, 300);
    return json_({ error: /permission|authori[sz]/i.test(detail) ? 'not-authorized' : 'upload failed', detail: detail });
  } finally {
    lock.releaseLock();
  }
}

/** A title that is safe in a file name: no slashes or other awkward characters, single spaces. */
function cleanTitle_(text) {
  return String(text).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

/** The next free POL-number after the highest one in use, e.g. POL-0043 after POL-0042. */
function nextPolicyNo_(taken) {
  let max = 0;
  Object.keys(taken).forEach(function (no) {
    const m = /^POL-(\d+)$/.exec(no);
    if (m) max = Math.max(max, Number(m[1]));
  });
  let n = max + 1;
  while (taken['POL-' + ('000' + n).slice(-Math.max(4, String(n).length))]) n++;
  return 'POL-' + ('000' + n).slice(-Math.max(4, String(n).length));
}

/**
 * Delete: POST {key, action: "delete", file_id}. Only a file listed in the Index can be deleted,
 * so no other Drive file can be touched. The PDF goes to the bin (Google keeps it for 30 days)
 * and its row is removed from the Index. Returns {ok: true} or {"error": "..."}.
 */
function deletePolicy_(fileId) {
  if (!/^[A-Za-z0-9_-]{10,100}$/.test(fileId)) return json_({ error: 'bad id' });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return json_({ error: 'busy' });
  try {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(INDEX_TAB);
    if (!sheet) return json_({ error: 'no index' });
    const ids = sheet.getRange(1, 7, sheet.getLastRow(), 1).getValues();
    const rows = [];
    for (let r = ids.length - 1; r >= 1; r--) if (String(ids[r][0]) === fileId) rows.push(r + 1);
    if (!rows.length) return json_({ error: 'not found' });

    try {
      DriveApp.getFileById(fileId).setTrashed(true);
    } catch (err) {
      // Already gone from Drive: just tidy the index below.
      console.error(err);
    }
    rows.forEach(function (row) { sheet.deleteRow(row); }); // bottom first, so row numbers stay right
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    const detail = String((err && err.message) || err).slice(0, 300);
    return json_({ error: /permission|authori[sz]/i.test(detail) ? 'not-authorized' : 'delete failed', detail: detail });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Run this once from the editor (choose authorizeUploads, click Run) after pasting new code.
 * Google then asks for the permissions uploads need: adding files to Drive and rows to the sheet.
 * Redeploying alone does not ask, and uploads fail with "not-authorized" until this is done.
 * It changes nothing.
 */
function authorizeUploads() {
  // If a permission was left unticked on Google's consent screen, this asks for it again.
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/spreadsheets',
  ]);
  const folder = DriveApp.getFolderById(FOLDER_ID);
  const sheet = SpreadsheetApp.openById(SHEET_ID);
  if (false) { folder.createFile('x', 'x'); folder.createFolder('x'); sheet.appendRow(['x']); sheet.getSheets()[0].deleteRow(2); DriveApp.getFileById('x').setTrashed(true); } // Never runs; tells Google which permissions are needed.
  console.log('Uploads are authorized for "' + folder.getName() + '" and "' + sheet.getName() + '".');
}

/** Rows of the Index tab as objects. */
function readIndex_() {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(INDEX_TAB);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  const tz = Session.getScriptTimeZone();
  const rows = [];
  for (let r = 1; r < values.length; r++) {
    const v = values[r];
    if (!v[6]) continue;
    rows.push({
      policy_no: String(v[0]),
      title: String(v[1]),
      category: String(v[2] || ''),
      effective_date: v[4] instanceof Date ? Utilities.formatDate(v[4], tz, 'yyyy-MM-dd') : String(v[4] || ''),
      file_id: String(v[6]),
    });
  }
  return rows;
}

/** Full-text search in the Policies folder and all its subfolders. */
function searchDrive_(q, index) {
  // Drive query strings are single quoted: escape backslashes first, then quotes.
  const safe = q.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const parents = folderIds_().map(function (id) { return "'" + id + "' in parents"; }).join(' or ');
  const query = "fullText contains '" + safe + "' and mimeType = 'application/pdf' and trashed = false and (" + parents + ')';

  const byId = {};
  index.forEach(function (row) { byId[row.file_id] = row; });
  const found = [];
  const files = DriveApp.searchFiles(query);
  while (files.hasNext() && found.length < 50) {
    const f = files.next();
    // Files in the index use its details; any others (named wrongly) show their file name.
    found.push(byId[f.getId()] || {
      policy_no: '', title: f.getName().replace(/\.pdf$/i, ''), category: '', effective_date: '', file_id: f.getId(),
    });
  }
  return found;
}

/** The Policies folder and every folder below it, cached for 10 minutes. */
function folderIds_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('folderIds');
  if (cached) return JSON.parse(cached);
  const ids = [];
  const walk = function (folder) {
    ids.push(folder.getId());
    const subs = folder.getFolders();
    while (subs.hasNext()) {
      const sub = subs.next();
      if (!sub.isTrashed()) walk(sub);
    }
  };
  walk(DriveApp.getFolderById(FOLDER_ID));
  cache.put('folderIds', JSON.stringify(ids), 600);
  return ids;
}

function withUrls_(row) {
  return {
    policy_no: row.policy_no,
    title: row.title,
    category: row.category,
    effective_date: row.effective_date,
    file_id: row.file_id,
    view_url: 'https://drive.google.com/file/d/' + row.file_id + '/view',
    preview_url: 'https://drive.google.com/file/d/' + row.file_id + '/preview',
  };
}

const compact_ = function (text) { return String(text).toLowerCase().replace(/[^a-z0-9]/g, ''); };

/** Compares every character, so the time taken does not reveal how much of the key matched. */
function sameText_(a, b) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) diff |= (a.charCodeAt(i) || 0) ^ b.charCodeAt(i);
  return diff === 0;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
