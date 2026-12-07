/**
 * Attachment rules for the Start a Project form.
 *
 * These checks are a USER-EXPERIENCE aid only. Nothing here is a security control: filenames, MIME types,
 * extensions and even file signatures supplied by a browser can be forged. When uploads are enabled, the
 * server must repeat every check (and add malware scanning) before a file is stored or made available.
 */
export const ATTACHMENT_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'docx'] as const;
export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const ATTACHMENT_ACCEPT = ATTACHMENT_EXTENSIONS.map((e) => '.' + e).join(',');

export type AttachmentKind = 'pdf' | 'jpeg' | 'png' | 'webp' | 'docx';

export function extensionOf(filename: string): string {
  const base = filename.split('/').pop()!.split(String.fromCharCode(92)).pop()!;
  const dot = base.lastIndexOf('.');
  return dot <= 0 ? '' : base.slice(dot + 1).toLowerCase();
}

export function kindForExtension(ext: string): AttachmentKind | null {
  switch (ext) {
    case 'pdf':
      return 'pdf';
    case 'jpg':
    case 'jpeg':
      return 'jpeg';
    case 'png':
      return 'png';
    case 'webp':
      return 'webp';
    case 'docx':
      return 'docx';
    default:
      return null;
  }
}

const startsWith = (bytes: Uint8Array, sig: number[], offset = 0) =>
  bytes.length >= offset + sig.length && sig.every((b, i) => bytes[offset + i] === b);

/** Identify a file from its leading bytes. DOCX is a ZIP container, so a ZIP match alone is not proof of DOCX. */
export function sniffKind(bytes: Uint8Array): AttachmentKind | null {
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'pdf'; // %PDF-
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'webp';
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return 'docx'; // ZIP container; server must inspect the package
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export interface Candidate {
  name: string;
  size: number;
}

/** Synchronous checks (type by extension, size, emptiness, count). Returns a user-facing message or null. */
export function checkCandidate(candidate: Candidate, currentCount: number): string | null {
  const ext = extensionOf(candidate.name);
  if (!kindForExtension(ext)) {
    return candidate.name + ' is not a supported file type. Please attach a PDF, JPG, PNG, WEBP or DOCX file.';
  }
  if (candidate.size === 0) return candidate.name + ' is empty.';
  if (candidate.size > MAX_ATTACHMENT_BYTES) {
    return candidate.name + ' is ' + formatBytes(candidate.size) + '. Each file must be 10 MB or smaller.';
  }
  if (currentCount >= MAX_ATTACHMENTS) {
    return 'You can attach up to ' + MAX_ATTACHMENTS + ' files. Remove one to add ' + candidate.name + '.';
  }
  return null;
}

/** Does the detected signature agree with the file extension? */
export function signatureMatchesExtension(filename: string, detected: AttachmentKind | null): boolean {
  const expected = kindForExtension(extensionOf(filename));
  return expected !== null && detected === expected;
}
