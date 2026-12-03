import { useState } from 'react';
import { Images, Maximize2 } from 'lucide-react';
import type { PortfolioProject } from '../types';
import { useApp } from '../context/AppContext';
import { SmartImage } from './SmartImage';

interface ProjectThumbnailPreviewProps {
  project: PortfolioProject;
  onOpenGallery?: (startIndex?: number) => void;
  className?: string;
}

export function ProjectThumbnailPreview({
  project,
  onOpenGallery,
  className = '',
}: ProjectThumbnailPreviewProps) {
  const { language } = useApp();
  const [isWideLandscape, setIsWideLandscape] = useState(false);
  const gallery = project.galleryImages ?? [];
  const hasGallery = gallery.length > 0 && Boolean(onOpenGallery);

  if (!hasGallery) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#09090F] ${className}`}>
        <SmartImage
          src={project.imageUrl}
          alt={`${project.title} project preview`}
          fallbackTitle={project.title}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const primary = gallery[0];

  return (
    <button
      type="button"
      onClick={() => onOpenGallery?.(0)}
      aria-label={`View ${project.title} screenshots fullscreen (${gallery.length} images)`}
      className={`group/thumb relative block w-full h-full overflow-hidden bg-[#0B0B14] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] ${className}`}
    >
      {isWideLandscape ? (
        <div className="absolute inset-0 flex items-center justify-center p-3.5 pb-12 bg-gradient-to-br from-[#131322] via-[#0D0D17] to-[#17132A]">
          <SmartImage
            src={primary.url}
            alt={`${project.title} — ${primary.caption}`}
            fallbackTitle={project.title}
            className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl border border-white/10 shadow-xl transition-transform duration-500 ease-out group-hover/thumb:scale-[1.03]"
          />
        </div>
      ) : (
        <SmartImage
          src={primary.url}
          alt={`${project.title} — ${primary.caption}`}
          fallbackTitle={project.title}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalHeight > 0 && img.naturalWidth / img.naturalHeight > 1.35) {
              setIsWideLandscape(true);
            }
          }}
          className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover/thumb:scale-[1.035]"
        />
      )}

      {/* Subtle bottom gradient solely to preserve badge legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#09090F]/85 via-[#09090F]/35 to-transparent pointer-events-none"
      />

      {/* Crisp tap-to-view fullscreen overlay cues */}
      <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#09090F]/85 border border-white/15 text-[11px] font-medium text-[#F5F3FF] backdrop-blur-sm">
          <Images className="w-3.5 h-3.5 text-[#A78BFA]" />
          {language === 'hi'
            ? `${gallery.length} फोटो`
            : `${gallery.length} Photos`}
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#09090F]/85 border border-white/15 text-[11px] font-medium text-[#F5F3FF] backdrop-blur-sm group-hover/thumb:bg-[#8B5CF6] group-hover/thumb:border-[#8B5CF6] transition-colors">
          <Maximize2 className="w-3 h-3" />
          {language === 'hi' ? 'फुल स्क्रीन देखें' : 'Tap for Fullscreen'}
        </span>
      </div>
    </button>
  );
}
