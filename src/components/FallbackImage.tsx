import { useState } from 'react';
import { Icon } from './Icon';

interface FallbackImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon: string;
  fallbackLabel?: string;
}

export function FallbackImage({
  src,
  alt,
  className = '',
  fallbackIcon,
  fallbackLabel,
}: FallbackImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low via-surface-container to-primary-container/60 text-primary ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon name={fallbackIcon} size={36} className="text-primary/90" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-on-surface-variant px-2 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
