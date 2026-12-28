import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { siteData } from '@/data/siteData';
import { FadeUp } from '@/components/ui/MotionWrapper';
import { getImageUrl, getOptimizedImageUrl } from '@/lib/assets';
import { X, ZoomIn } from 'lucide-react';

interface GalleryCardProps {
  id: string;
  src: string;
  fallbackSrc: string;
  lightboxSrc: string;
  index: number;
  onSelect: (src: string, fallbackSrc: string) => void;
}

const GalleryCard: React.FC<GalleryCardProps> = ({
  id,
  src,
  fallbackSrc,
  lightboxSrc,
  index,
  onSelect,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);
  const isPriority = index < 8;
  const [inView, setInView] = React.useState(isPriority);
  const [loaded, setLoaded] = React.useState(false);
  const [currentSrc, setCurrentSrc] = React.useState(src);

  React.useEffect(() => {
    setCurrentSrc(src);
    setLoaded(false);
  }, [src]);

  React.useEffect(() => {
    if (inView && imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [inView, currentSrc]);

  React.useEffect(() => {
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
      { rootMargin: '500px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  return (
    <FadeUp delay={(index % 4) * 0.04} duration={0.35}>
      <div
        ref={containerRef}
        onClick={() => onSelect(lightboxSrc, fallbackSrc)}
        className="group relative aspect-square cursor-pointer overflow-hidden rounded-[2px] border border-[#85b5cd] bg-[#9CC6DB]/35 hover:border-[#CF4B00] hover:shadow-md transition-all duration-300"
      >
        {!loaded && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#9CC6DB]/50 via-[#FCF6D9]/60 to-[#9CC6DB]/50"
          />
        )}
        {inView && (
          <img
            ref={imgRef}
            src={currentSrc}
            alt={`HackShastra gallery moment ${id}`}
            loading={index < 4 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={index < 4 ? 'high' : 'auto'}
            onLoad={() => setLoaded(true)}
            onError={() => {
              if (currentSrc !== fallbackSrc) {
                setCurrentSrc(fallbackSrc);
              } else if (currentSrc !== '/logo.svg') {
                setCurrentSrc('/logo.svg');
              } else {
                setLoaded(true);
              }
            }}
            className={`h-full w-full object-cover transition-[opacity,transform] duration-300 ease-out group-hover:scale-105 ${
              loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
            }`}
          />
        )}
        <div className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <div className="flex items-center justify-between w-full">
            <span className="font-heading text-sm font-bold text-white">
              SRM-AP Event
            </span>
            <ZoomIn className="h-4 w-4 text-[#CF4B00]" />
          </div>
        </div>
      </div>
    </FadeUp>
  );
};

export const GalleryPage: React.FC = () => {
  const [activeImage, setActiveImage] = React.useState<{
    src: string;
    fallbackSrc: string;
  } | null>(null);

  React.useEffect(() => {
    if (!activeImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeImage]);

  return (
    <div className="py-12 md:py-20 bg-[#FCF6D9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeUp>
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-[#CF4B00] font-bold mb-3">
            <span>MEDIA ARCHIVE</span>
            <span>•</span>
            <span>[ EVENT PHOTOGRAPHY ]</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-[#0F172A]">
            HackShastra SRM-AP Gallery
          </h1>
          <p className="mt-4 text-base text-[#0F172A]/90 max-w-2xl font-medium">
            Moments captured from hackathons, workshops, leadership meetups, and developer summits.
          </p>
        </FadeUp>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {siteData.gallery.map((item, idx) => (
            <GalleryCard
              key={item.id}
              id={item.id}
              src={getOptimizedImageUrl(item.img, { width: 700, quality: 78 })}
              fallbackSrc={getImageUrl(item.img)}
              lightboxSrc={getOptimizedImageUrl(item.img, { width: 1600, quality: 85 })}
              index={idx}
              onSelect={(src, fallbackSrc) => setActiveImage({ src, fallbackSrc })}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveImage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          >
            <button
              onClick={() => setActiveImage(null)}
              aria-label="Close image preview"
              className="absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-black/60 rounded-full cursor-pointer transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <motion.img
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.215, 0.61, 0.355, 1] }}
              onClick={(e) => e.stopPropagation()}
              src={activeImage.src}
              onError={() => {
                if (activeImage.src !== activeImage.fallbackSrc) {
                  setActiveImage({ ...activeImage, src: activeImage.fallbackSrc });
                }
              }}
              alt="Enlarged gallery preview"
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-[2px] border border-white/20"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
