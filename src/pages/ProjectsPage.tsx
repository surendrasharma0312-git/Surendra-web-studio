import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PortfolioProject } from '../types';
import { SeoHead } from '../components/SeoHead';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { ProjectThumbnailPreview } from '../components/ProjectThumbnailPreview';
import { ProjectGalleryLightbox } from '../components/ProjectGalleryLightbox';
import { isValidHttpUrl } from '../utils/validation';

export function ProjectsPage() {
  const { projects, t } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [galleryState, setGalleryState] = useState<{
    project: PortfolioProject;
    startIndex: number;
  } | null>(null);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.published),
    [projects]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedProjects.map((p) => p.category)));
    return ['All', ...unique];
  }, [publishedProjects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return publishedProjects;
    return publishedProjects.filter((p) => p.category === activeCategory);
  }, [publishedProjects, activeCategory]);

  return (
    <>
      <SeoHead
        title="Projects & Portfolio — Surendra Web Studio"
        description="Explore live websites and web applications built by Surendra Web Studio including Sharma Ji Carpentry Works, Sainik Canteen Barharia, Vikash Sharma Production, and Rebel Test."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20 space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
            {t.sections.projectsEyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl">
            Work built with clarity, structure, and practical purpose.
          </h1>
          <p className="text-base text-[#525266] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            Every entry below represents an actual studio project. We do not publish invented metrics, fabricated reviews, or placeholder client counts.
          </p>

          {/* Interactive Category Filter Buttons */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="pt-2 flex flex-wrap gap-2"
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#6D28D9] dark:bg-[#8B5CF6] text-white'
                      : 'border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          {filteredProjects.length === 0 ? (
            <div className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-12 text-center">
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
                No published projects found in this category yet.
              </p>
            </div>
          ) : (
            <div className="space-y-10">
              {filteredProjects.map((project, index) => {
                const hasVerifiedDemo = Boolean(
                  project.liveUrlVerified && isValidHttpUrl(project.liveUrl || '')
                );
                return (
                  <article
                    key={project.id}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] overflow-hidden"
                  >
                    <div className="relative lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-[360px] bg-[#09090F] overflow-hidden">
                      <ProjectThumbnailPreview
                        project={project}
                        onOpenGallery={
                          project.galleryImages?.length
                            ? (startIndex = 0) => setGalleryState({ project, startIndex })
                            : undefined
                        }
                      />
                    </div>
                    <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                      <div className="space-y-3">
                        <p className="text-xs text-[#525266] dark:text-[#A1A1AA] flex items-center gap-2">
                          <span className="font-mono tabular-nums text-[#6D28D9] dark:text-[#A78BFA]">
                            0{index + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                        </p>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                          {project.title}
                        </h2>
                        <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                          {project.shortDescription}
                        </p>

                        {project.deliverables && project.deliverables.length > 0 && (
                          <div className="pt-3 text-xs text-[#525266] dark:text-[#A1A1AA]">
                            Deliverables: {project.deliverables.join(' · ')}
                          </div>
                        )}
                      </div>

                      <div className="pt-5 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {hasVerifiedDemo && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
                            >
                              Visit Live Website
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
                          >
                            {t.viewCaseStudy}
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>

                        <Link
                          to={`/start-project?ref=${encodeURIComponent(project.title)}`}
                          className="text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
                        >
                          Request Similar Project
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ProjectDetailModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <ProjectGalleryLightbox
        open={Boolean(galleryState)}
        projectTitle={galleryState?.project.title || ''}
        images={galleryState?.project.galleryImages || []}
        initialIndex={galleryState?.startIndex ?? 0}
        onClose={() => setGalleryState(null)}
      />
    </>
  );
}
