import * as React from 'react';
import { getImageUrl, getOptimizedImageUrl } from '@/lib/assets';

export interface SmoothImageProps {
  src: string | undefined | null;
  alt: string;
  width?: number;
  quality?: number;
  className?: string;
  containerClassName?: string;
  placeholderClassName?: string;
  rootMargin?: string;
  eager?: boolean;
}

/**
 * Lazy-loaded image with a tiny blurred LQIP preview, async decode,
 * smooth cross-fade transition, and automatic fallback to the raw asset URL.
 */
export const SmoothImage: React.FC<SmoothImageProps> = ({
  src,
  alt,
  width = 700,
  quality = 80,
  className = '',
  containerClassName = '',
  placeholderClassName = 'bg-gradient-to-br from-[#9CC6DB]/45 via-[#FCF6D9]/65 to-[#9CC6DB]/45',
  rootMargin = '300px 0px',
  eager = false,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);

  const optimizedSrc = React.useMemo(
    () => getOptimizedImageUrl(src, { width, quality }),
    [src, width, quality]
  );
  const blurSrc = React.useMemo(
    () => getOptimizedImageUrl(src, { width: 32, quality: 20, blur: 5 }),
    [src]
  );
  const fallbackSrc = React.useMemo(() => getImageUrl(src), [src]);

  const [inView, setInView] = React.useState(eager);
  const [currentSrc, setCurrentSrc] = React.useState(optimizedSrc);
  const [loaded, setLoaded] = React.useState(false);
  const [blurLoaded, setBlurLoaded] = React.useState(false);

  React.useEffect(() => {
    setCurrentSrc(optimizedSrc);
    setLoaded(false);
    setBlurLoaded(false);
  }, [optimizedSrc]);

  React.useEffect(() => {
    if (eager) {
      setInView(true);
      return;
    }
    if (inView) return;

    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [eager, inView, rootMargin]);

  React.useEffect(() => {
    const img = imgRef.current;
    if (inView && img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [inView, currentSrc]);

  const handleLoad = () => {
    const img = imgRef.current;
    if (img && typeof img.decode === 'function') {
      img
        .decode()
        .catch(() => {})
        .finally(() => setLoaded(true));
    } else {
      setLoaded(true);
    }
  };

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else if (currentSrc !== '/logo.svg') {
      setCurrentSrc('/logo.svg');
    } else {
      setLoaded(true);
    }
  };

  const showBlurPreview = inView && !loaded && blurSrc && blurSrc !== currentSrc;

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${containerClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 animate-pulse ${placeholderClassName}`}
        />
      )}

      {showBlurPreview && (
        <img
          src={blurSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          onLoad={() => setBlurLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover scale-110 blur-md transition-opacity duration-300 pointer-events-none ${
            blurLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {inView && (
        <img
          ref={imgRef}
          src={currentSrc}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={handleLoad}
          onError={handleError}
          className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
          } ${className}`}
        />
      )}
    </div>
  );
};
