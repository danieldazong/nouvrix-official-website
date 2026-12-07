import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { FileText, Paperclip, RefreshCw, X } from 'lucide-react';
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENTS,
  checkCandidate,
  extensionOf,
  formatBytes,
  signatureMatchesExtension,
  sniffKind,
} from '../attachments/rules';

interface AttachmentPickerProps {
  files: File[];
  onChange: (files: File[]) => void;
}

function readHead(file: File): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file.slice(0, 16));
  });
}

function Thumbnail({ file }: { file: File }) {
  const isImage = ['jpg', 'jpeg', 'png', 'webp'].includes(extensionOf(file.name));
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isImage || typeof URL.createObjectURL !== 'function') return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, isImage]);

  if (isImage && url) {
    return <img src={url} alt="" className="w-12 h-12 rounded-lg object-cover border border-outline shrink-0" />;
  }
  return (
    <span className="w-12 h-12 rounded-lg border border-outline bg-surface flex items-center justify-center shrink-0 text-on-surface-variant">
      <FileText className="w-5 h-5" aria-hidden="true" />
    </span>
  );
}

export function AttachmentPicker({ files, onChange }: AttachmentPickerProps) {
  const inputId = useId();
  const helpId = useId();
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);

  async function accept(incoming: File[], replaceAt: number | null) {
    setChecking(true);
    const problems: string[] = [];
    const base = replaceAt === null ? files : files.filter((_, i) => i !== replaceAt);
    const accepted: File[] = [];
    const candidates = replaceAt === null ? incoming : incoming.slice(0, 1);

    for (const file of candidates) {
      const duplicate = [...base, ...accepted].some(
        (f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
      );
      if (duplicate) {
        problems.push(file.name + ' is already attached.');
        continue;
      }
      const problem = checkCandidate(file, base.length + accepted.length);
      if (problem) {
        problems.push(problem);
        continue;
      }
      try {
        const head = await readHead(file);
        if (!signatureMatchesExtension(file.name, sniffKind(head))) {
          problems.push(file.name + " doesn't look like a valid " + extensionOf(file.name).toUpperCase() + ' file.');
          continue;
        }
      } catch {
        problems.push('Could not read ' + file.name + '. Please try again.');
        continue;
      }
      accepted.push(file);
    }

    if (replaceAt === null) {
      onChange([...files, ...accepted]);
    } else if (accepted[0]) {
      const next = files.slice();
      next[replaceAt] = accepted[0];
      onChange(next);
    }
    setErrors(problems);
    setChecking(false);
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void accept(Array.from(e.dataTransfer.files), null);
  };

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3 id={inputId + '-title'} className="font-label text-[14px] font-semibold text-on-surface">
          Project References &amp; Attachments{' '}
          <span className="font-body font-normal text-on-surface-variant">(optional)</span>
        </h3>
        <p id={helpId} className="font-body text-[13px] leading-[1.5] text-on-surface-variant mt-1">
          Have a design, document, screenshot, or example you&apos;d like us to review? Attach it here to help us understand your project.
        </p>
      </div>

      <div
        role="note"
        className="px-4 py-3 rounded-xl border border-outline bg-surface font-body text-[13px] leading-[1.5] text-on-surface-variant"
      >
        <strong className="font-semibold text-on-surface">Preview only.</strong> Attachments are not uploaded or sent yet. Please describe your references in the project description above, or include a link.
      </div>

      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-1.5 px-4 py-6 rounded-xl border-2 border-dashed text-center cursor-pointer transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30 ${
          dragging ? 'border-primary bg-surface' : 'border-outline bg-surface hover:border-primary'
        }`}
      >
        <Paperclip className="w-5 h-5 text-on-surface-variant" aria-hidden="true" />
        <span className="font-label text-[14px] font-semibold text-on-surface">
          Drag files here or choose files
        </span>
        <span className="font-body text-[12px] text-on-surface-variant">
          PDF, JPG, PNG, WEBP or DOCX · up to {MAX_ATTACHMENTS} files · 10 MB each
        </span>
        <input
          id={inputId}
          type="file"
          multiple
          accept={ATTACHMENT_ACCEPT}
          aria-describedby={helpId}
          className="sr-only"
          onChange={(e) => {
            const chosen = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (chosen.length > 0) void accept(chosen, null);
          }}
        />
      </label>

      <input
        ref={replaceInputRef}
        type="file"
        accept={ATTACHMENT_ACCEPT}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => {
          const chosen = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (chosen.length > 0 && replaceIndex !== null) void accept(chosen, replaceIndex);
          setReplaceIndex(null);
        }}
      />

      <div aria-live="polite" className="sr-only">
        {checking ? 'Checking files' : files.length + (files.length === 1 ? ' file selected' : ' files selected')}
      </div>

      {errors.length > 0 && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-error-container text-on-error-container font-body text-[13px] font-medium flex flex-col gap-1"
        >
          {errors.map((message) => (
            <span key={message}>{message}</span>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Selected attachments">
          {files.map((file, index) => (
            <li
              key={file.name + file.size + file.lastModified}
              className="flex items-center gap-3 p-2.5 rounded-xl border border-outline bg-surface"
            >
              <Thumbnail file={file} />
              <span className="min-w-0 flex-1">
                <span className="block font-label text-[14px] font-medium text-on-surface truncate">{file.name}</span>
                <span className="block font-body text-[12px] text-on-surface-variant">
                  {formatBytes(file.size)} · not uploaded (preview)
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setReplaceIndex(index);
                  replaceInputRef.current?.click();
                }}
                aria-label={'Replace ' + file.name}
                className="w-9 h-9 rounded-full border border-outline inline-flex items-center justify-center text-on-surface hover:border-primary cursor-pointer shrink-0"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrors([]);
                  onChange(files.filter((_, i) => i !== index));
                }}
                aria-label={'Remove ' + file.name}
                className="w-9 h-9 rounded-full border border-outline inline-flex items-center justify-center text-on-surface hover:border-primary cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
