import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  dark?: boolean;
  label?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full aspect-[4/3] object-cover',
  dark = false,
  label,
  loading,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full aspect-[4/3] flex flex-col items-center justify-center p-6 text-center ${
          dark
            ? 'bg-near-black text-dark-section-muted'
            : 'bg-surface-container-low text-on-surface-variant'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 border ${
            dark ? 'border-dark-border bg-dark-section text-accent' : 'border-outline bg-surface text-success'
          }`}
        >
          <Layers className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className={`font-headline text-sm font-semibold ${dark ? 'text-on-dark-section' : 'text-on-surface'}`}>
          {label || 'Nouvrix Product Showcase'}
        </p>
        <p className="font-body text-xs mt-1 max-w-xs">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
