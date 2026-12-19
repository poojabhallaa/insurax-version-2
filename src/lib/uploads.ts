/** Upload rules shared by the browser forms and the server. */
export const FILE_TYPES: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };
export const FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png";

const MB = 1024 * 1024;
export const QUOTE_MAX_MB = 10;

/** Accepts 10-digit Indian mobiles, with or without +91 / 0. Returns the 10 digits or null. */
export function parseMobile(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function checkFiles(files: File[], maxMb: number): string | null {
  if (files.some((f) => !FILE_TYPES[f.type])) return "Please upload PDF, JPG or PNG files only.";
  if (files.reduce((n, f) => n + f.size, 0) > maxMb * MB) return `Your files are too large. Please keep them under ${maxMb} MB in total.`;
  return null;
}

/** True when the request is clearly over the limit, before its body is read. */
export const tooLarge = (request: Request, maxMb: number) =>
  Number(request.headers.get("content-length") ?? 0) > (maxMb + 2) * MB;
