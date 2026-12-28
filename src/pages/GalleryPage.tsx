import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { siteData } from '@/data/siteData';
import { FadeUp } from '@/components/ui/MotionWrapper';
import { SmoothImage } from '@/components/ui/SmoothImage';
import { getImageUrl, getOptimizedImageUrl } from '@/lib/assets';
import { X, ZoomIn } from 'lucide-react';

interface GalleryCardProps {
  id: string;
  rawImg: string;
  index: number;
  onSelect: (rawImg: string) => void;
}

const GalleryCard: React.FC<GalleryCardProps> = ({ id, rawImg, index, onSelect }) => {
  return (
    <FadeUp delay={(index % 4) * 0.04} duration={0.35}>
      <div
        onClick={() => onSelect(rawImg)}
        className="group relative aspect-square cursor-pointer overflow-hidden rounded-[2px] border border-[#85b5cd] bg-[#9CC6DB]/35 hover:border-[#CF4B00] hover:shadow-md transition-all duration-300"
      >
        <SmoothImage
          src={rawImg}
          alt={`HackShastra gallery moment ${id}`}
          width={700}
          quality={78}
          rootMargin="350px 0px"
          containerClassName="h-full w-full"
          className="h-full w-full object-cover group-hover:scale-105"
        />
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
  const [activeImg, setActiveImg] = React.useState<string | null>(null);
  const [hiResLoaded, setHiResLoaded] = React.useState(false);
  const [hiResSrc, setHiResSrc] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!activeImg) {
      setHiResLoaded(false);
      setHiResSrc(null);
      return;
    }
    setHiResLoaded(false);
    setHiResSrc(getOptimizedImageUrl(activeImg, { width: 1600, quality: 85 }));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveImg(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeImg]);

  const thumbPreviewSrc = activeImg
    ? getOptimizedImageUrl(activeImg, { width: 700, quality: 78 })
    : null;
  const rawFallbackSrc = activeImg ? getImageUrl(activeImg) : '';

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
              rawImg={item.img}
              index={idx}
              onSelect={setActiveImg}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeImg && thumbPreviewSrc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveImg(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
          >
            <button
              onClick={() => setActiveImg(null)}
              aria-label="Close image preview"
              className="absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-black/60 rounded-full cursor-pointer transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.215, 0.61, 0.355, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex items-center justify-center"
            >
              {/* Instant cached thumbnail base while high-res loads */}
              <img
                src={thumbPreviewSrc}
                alt="Enlarged gallery preview"
                className={`max-h-[85vh] max-w-[90vw] object-contain rounded-[2px] border border-white/20 transition-opacity duration-300 ${
                  hiResLoaded ? 'opacity-0' : 'opacity-100'
                }`}
              />
              {hiResSrc && (
                <img
                  src={hiResSrc}
                  alt="Enlarged gallery preview"
                  decoding="async"
                  onLoad={() => setHiResLoaded(true)}
                  onError={() => {
                    if (hiResSrc !== rawFallbackSrc) {
                      setHiResSrc(rawFallbackSrc);
                    }
                  }}
                  className={`absolute inset-0 m-auto max-h-[85vh] max-w-[90vw] object-contain rounded-[2px] border border-white/20 transition-opacity duration-300 ${
                    hiResLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
