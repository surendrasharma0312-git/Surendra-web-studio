import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, X } from 'lucide-react';
import type { PortfolioProject } from '../types';
import { ProjectThumbnailPreview } from './ProjectThumbnailPreview';
import { ProjectGalleryLightbox } from './ProjectGalleryLightbox';
import { isValidHttpUrl } from '../utils/validation';

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!project) {
      setLightboxIndex(null);
      return;
    }
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxIndex === null) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose, lightboxIndex]);

  if (!project) return null;

  const hasVerifiedDemo = Boolean(project.liveUrlVerified && isValidHttpUrl(project.liveUrl || ''));
  const gallery = project.galleryImages ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-[#0F0E17] dark:text-[#F5F3FF] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-[#E4E2EE] dark:border-[#232334] bg-white/95 dark:bg-[#11111B]/95 backdrop-blur">
          <div className="text-xs text-[#525266] dark:text-[#A1A1AA] flex items-center gap-2">
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>Case Study</span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} case study`}
            className="h-9 w-9 flex items-center justify-center rounded-lg text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] hover:bg-[#F3F2F8] dark:hover:bg-[#1B1B2B] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E4E2EE] dark:border-[#232334]">
              <ProjectThumbnailPreview
                project={project}
                onOpenGallery={gallery.length > 0 ? (idx = 0) => setLightboxIndex(idx) : undefined}
              />
            </div>

            {gallery.length > 1 && (
              <div className="space-y-1.5">
                <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                  Project Photos ({gallery.length}) — tap any photo to view fullscreen, zoom &amp; slide
                </p>
                <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                  {gallery.map((shot, idx) => (
                    <button
                      key={shot.url}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Open screenshot ${idx + 1}: ${shot.caption}`}
                      className="group/shot relative h-20 w-28 shrink-0 rounded-lg overflow-hidden border border-[#E4E2EE] dark:border-[#232334] bg-[#09090F] hover:border-[#6D28D9] dark:hover:border-[#8B5CF6] transition-colors"
                    >
                      <img
                        src={shot.url}
                        alt={shot.caption}
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-200 group-hover/shot:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 id="case-study-title" className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {project.title}
            </h2>
            <p className="text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
              {project.detailedOverview || project.shortDescription}
            </p>
          </div>

          {(project.challenge || project.solution) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {project.challenge && (
                <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] p-5 space-y-2">
                  <h3 className="font-display text-sm font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                    The Challenge
                  </h3>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                    {project.challenge}
                  </p>
                </div>
              )}
              {project.solution && (
                <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] p-5 space-y-2">
                  <h3 className="font-display text-sm font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                    The Solution
                  </h3>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              )}
            </div>
          )}

          {project.deliverables && project.deliverables.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="font-display text-sm font-semibold">Key Deliverables</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#525266] dark:text-[#A1A1AA]">
                {project.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 py-2 border-b border-[#E4E2EE] dark:border-[#232334]"
                  >
                    <span className="text-[#6D28D9] dark:text-[#A78BFA]" aria-hidden="true">—</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {hasVerifiedDemo ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-sm font-medium hover:border-[#6D28D9] dark:hover:border-[#8B5CF6] transition-colors"
              >
                Open Live Website
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                Live demo URL can be published from the Studio Admin once verified.
              </p>
            )}

            <Link
              to={`/start-project?ref=${encodeURIComponent(project.title)}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors whitespace-nowrap"
            >
              Start a Similar Project
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <ProjectGalleryLightbox
        open={lightboxIndex !== null}
        projectTitle={project.title}
        images={gallery}
        initialIndex={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}
