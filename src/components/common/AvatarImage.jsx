import { useState } from 'react';

/**
 * Render an avatar image from a URL or Data URI and fall back cleanly to
 * initials or an icon when empty or failing to load.
 */
function AvatarImage({ src, alt, fallback, className = '' }) {
  const [failedSrc, setFailedSrc] = useState('');
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setFailedSrc(src)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return fallback;
}

export default AvatarImage;

