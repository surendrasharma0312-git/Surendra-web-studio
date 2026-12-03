import type { ReactEventHandler } from 'react';
import { useState } from 'react';
import { BrandMark } from './BrandMark';

interface SmartImageProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  priority?: boolean;
  onLoad?: ReactEventHandler<HTMLImageElement>;
}

export function SmartImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  priority = false,
  onLoad,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#141422] via-[#11111B] to-[#1D1633] text-[#F5F3FF] p-6 ${className}`}
      >
        <BrandMark size={40} />
        <span className="font-display text-sm font-medium tracking-tight text-[#A78BFA] text-center">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      onLoad={onLoad}
      className={className}
    />
  );
}
