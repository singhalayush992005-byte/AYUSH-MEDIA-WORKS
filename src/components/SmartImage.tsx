import { useState } from 'react';
import { sanitizeSafeUrl } from '../utils/validation';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SmartImage({ src, alt, className = '', fallbackLabel }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeSafeUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#101B3D] via-[#1B2B5C] to-[#271F59] text-white p-6 ${className}`}
      >
        <div className="text-xs tracking-wide text-[#12C8D5] font-medium mb-1">Ayush Media Works</div>
        <div className="text-sm font-medium text-white/90 text-center max-w-xs">
          {fallbackLabel || alt}
        </div>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
