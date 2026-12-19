/**
 * Policy Index: sync script. Lives inside the "Policy Index" Google Sheet
 * (Extensions > Apps Script) in the account that owns the "Policies" Drive folder.
 *
 * syncIndex() scans the Policies folder and its subfolders and updates the "Index" tab,
 * one row per PDF, keyed by file_id. Files whose names do not follow
 *   "<POLICY_NO> - <Title>.pdf"     e.g. "POL-0042 - Leave Policy.pdf"
 * are listed on the "Errors" tab instead of being guessed at.
 *
 * The columns tags, effective_date and version are typed in by hand and are kept on every
 * sync. policy_no, title, category (the subfolder name), file_name and last_updated always
 * come from Drive. Rows for files that have been deleted or moved out of the folder are removed.
 */

// The ID of the "Policies" folder: the last part of its address,
// https://drive.google.com/drive/folders/<FOLDER_ID>. Not a secret.
const FOLDER_ID = '1usNWwziI3JfGw4bj8ZwNPLzHxphqVFjc';

// true: every indexed PDF is set to "Anyone with the link can view", so the website can
// show it. This matches the sharing chosen for this site.
const MAKE_FILES_LINK_VIEWABLE = true;

const INDEX_TAB = 'Index';
const ERRORS_TAB = 'Errors';
const HEADERS = ['policy_no', 'title', 'category', 'tags', 'effective_date', 'version', 'file_id', 'file_name', 'last_updated'];
const ERROR_HEADERS = ['file_name', 'folder', 'problem', 'file_url', 'checked_at'];
// Letters, a dash, at least 3 digits (zero padded), " - ", a title, ".pdf".
const NAME_PATTERN = /^([A-Z]{2,10}-\d{3,})\s-\s(\S.*?)\s*\.pdf$/i;

/** Adds the "Policies" menu to the sheet. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Policies')
    .addItem('Sync now', 'syncNow')
    .addSeparator()
    .addItem('Turn on daily sync', 'installDailyTrigger')
    .addToUi();
}

/** Menu item: runs the sync and says what happened. */
function syncNow() {
  const result = syncIndex();
  SpreadsheetApp.getActive().toast(
    result.indexed + ' policies indexed, ' + result.errors + ' file(s) on the Errors tab.',
    'Sync finished', 8);
}

/** Creates the once-a-day trigger (between 2 and 3 am), replacing any earlier one. */
function installDailyTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(function (t) { return t.getHandlerFunction() === 'syncIndex'; })
    .forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('syncIndex').timeBased().everyDays(1).atHour(2).create();
  SpreadsheetApp.getActive().toast('The index will sync every day between 2 and 3 am.', 'Daily sync on', 8);
}

function syncIndex() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) throw new Error('Another sync is still running. Try again in a minute.');
  try {
    const book = SpreadsheetApp.getActive();
    const index = tab_(book, INDEX_TAB, HEADERS);
    const errorsTab = tab_(book, ERRORS_TAB, ERROR_HEADERS);
    const tz = book.getSpreadsheetTimeZone();
    const now = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm');

    // Existing rows by file_id, so hand-typed columns are kept.
    const existing = {};
    const values = index.getDataRange().getValues();
    for (let r = 1; r < values.length; r++) {
      const id = String(values[r][6] || '');
      if (id) existing[id] = values[r];
    }

    const files = [];
    scan_(DriveApp.getFolderById(FOLDER_ID), '', files);

    const rows = [];
    const problems = [];
    const seenNumbers = {};
    files.forEach(function (item) {
      const f = item.file;
      const name = f.getName();
      const folder = item.category || '(Policies)';
      const problem = function (text) { problems.push([name, folder, text, f.getUrl(), now]); };

      if (f.getMimeType() !== MimeType.PDF) return problem('Not a PDF. Only PDF files are indexed.');
      const match = NAME_PATTERN.exec(name);
      if (!match) return problem('Name must look like "POL-0042 - Leave Policy.pdf".');

      const policyNo = match[1].toUpperCase();
      if (seenNumbers[policyNo]) problem('Same policy number as "' + seenNumbers[policyNo] + '". Both are indexed; please check.');
      seenNumbers[policyNo] = name;

      if (MAKE_FILES_LINK_VIEWABLE && f.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) {
        try {
          f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        } catch (err) {
          problem('Could not make it viewable with the link: ' + err.message);
        }
      }

      const old = existing[f.getId()] || [];
      rows.push([
        policyNo,
        match[2],
        item.category,
        old[3] === undefined ? '' : old[3],   // tags (typed by hand)
        old[4] === undefined ? '' : old[4],   // effective_date (typed by hand)
        old[5] === undefined ? '' : old[5],   // version (typed by hand)
        f.getId(),
        name,
        Utilities.formatDate(f.getLastUpdated(), tz, 'yyyy-MM-dd HH:mm'),
      ]);
    });

    rows.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : String(a[1]).localeCompare(String(b[1])); });
    write_(index, HEADERS, rows);
    write_(errorsTab, ERROR_HEADERS, problems);
    // policy_no and file_id must stay text (so 0042 is not turned into 42).
    index.getRange('A:A').setNumberFormat('@');
    index.getRange('G:G').setNumberFormat('@');
    return { indexed: rows.length, errors: problems.length };
  } finally {
    lock.releaseLock();
  }
}

/** Collects every file under a folder. category = subfolder path, e.g. "HR" or "HR/Leave". */
function scan_(folder, category, out) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (!f.isTrashed()) out.push({ file: f, category: category });
  }
  const subfolders = folder.getFolders();
  while (subfolders.hasNext()) {
    const sub = subfolders.next();
    if (!sub.isTrashed()) scan_(sub, category ? category + '/' + sub.getName() : sub.getName(), out);
  }
}

function tab_(book, name, headers) {
  let sheet = book.getSheetByName(name);
  if (!sheet) sheet = book.insertSheet(name);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  return sheet;
}

/** Replaces everything below the header row with rows. */
function write_(sheet, headers, rows) {
  const last = sheet.getLastRow();
  if (last > 1) sheet.getRange(2, 1, last - 1, Math.max(headers.length, sheet.getLastColumn())).clearContent();
  if (rows.length) sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
}
