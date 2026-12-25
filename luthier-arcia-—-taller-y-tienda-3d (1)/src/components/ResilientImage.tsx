import { useState, ImgHTMLAttributes } from 'react';

interface ResilientImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export function ResilientImage({
  fallbackTitle = 'Luthier Arcia',
  className = '',
  alt = '',
  onError,
  ...rest
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`resilient-fallback ${className}`}
        role="img"
        aria-label={alt || fallbackTitle}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 4V32M12 10H24M11 24C11 20.5 14 18 18 18C22 18 25 20.5 25 24C25 28 22 31 18 31C14 31 11 28 11 24Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="resilient-fallback-label">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      {...rest}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
    />
  );
}
