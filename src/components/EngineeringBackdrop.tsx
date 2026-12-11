/**
 * Design experiment: a purely decorative, static backdrop for a section.
 * Place it as the first child of a `relative isolate overflow-hidden` section.
 * It sits behind the content (z-index -10), ignores the pointer and is hidden from assistive tech.
 * There is no animation, so nothing needs a reduced-motion variant.
 */
interface EngineeringBackdropProps {
  /** `dark` for charcoal sections, `light` for white ones. */
  tone: 'dark' | 'light';
  /** Where the faint mint glow sits. */
  glow: 'none' | 'top' | 'right';
}

export function EngineeringBackdrop({ tone, glow }: EngineeringBackdropProps) {
  return (
    <div
      aria-hidden="true"
      data-eng-backdrop={tone}
      className={`eng-backdrop eng-backdrop--${tone} eng-glow--${glow}`}
    />
  );
}
