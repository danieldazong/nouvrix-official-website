/** Shown only on Preview and development builds, which are the only builds that contain drafts. */
export function DraftNotice({ children }: { children: string }) {
  return (
    <div
      role="note"
      data-draft-notice
      className="rounded-xl border border-warning/30 bg-warning-container px-4 py-3 font-body text-[14px] leading-[1.5] text-on-warning-container"
    >
      <strong className="font-semibold">Draft preview.</strong> {children}
    </div>
  );
}
