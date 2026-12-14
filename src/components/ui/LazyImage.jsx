import { useEffect, useRef, useState } from 'react';

/**
 * Image with native lazy loading, async decoding, and a gentle fade-in once loaded.
 * Always pass meaningful `alt` text (or alt="" for purely decorative images)
 * and explicit width/height to prevent layout shift.
 */
export default function LazyImage({ src, alt, width, height, className = '', ...rest }) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  // Handle images that were already cached and completed before React attached onLoad.
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      {...rest}
    />
  );
}
