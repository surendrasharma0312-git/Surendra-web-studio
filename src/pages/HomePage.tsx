import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FAQ_ITEMS,
  PROCESS_STAGES,
  SERVICES,
  STUDIO_HERO_IMAGE,
  WHY_CHOOSE_ITEMS,
} from '../data/studioData';
import type { PortfolioProject } from '../types';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { ProjectDetailModal } from '../components/ProjectDetailModal';
import { ProjectThumbnailPreview } from '../components/ProjectThumbnailPreview';
import { ProjectGalleryLightbox } from '../components/ProjectGalleryLightbox';
import { isValidHttpUrl } from '../utils/validation';

export function HomePage() {
  const { t, language, siteContent, projects } = useApp();
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [galleryState, setGalleryState] = useState<{
    project: PortfolioProject;
    startIndex: number;
  } | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const heroHeadline = language === 'en' ? siteContent.heroHeadline : t.hero.headline;
  const heroSubheadline = language === 'en' ? siteContent.heroSubheadline : t.hero.subheadline;
  const aboutHeading = language === 'en' ? siteContent.aboutHeading : 'सुरेंद्र शर्मा से मिलें';
  const aboutP1 =
    language === 'en'
      ? siteContent.aboutParagraph1
      : 'मैं सुरेंद्र शर्मा हूँ — एक विद्यार्थी, टेक्नोलॉजी प्रेमी और डिजिटल क्रिएटर, जिसे आधुनिक वेबसाइट्स और उपयोगी डिजिटल अनुभव बनाने का जुनून है।';
  const aboutP2 =
    language === 'en'
      ? siteContent.aboutParagraph2
      : 'मैं आधुनिक तकनीक और AI-आधारित टूल्स का उपयोग करके विचारों को व्यावहारिक डिजिटल समाधानों में बदलता हूँ। मेरा ध्यान विज़ुअल गुणवत्ता, उपयोगिता और वास्तविक मूल्य पर रहता है।';

  const featuredProjects = projects.filter((p) => p.published).slice(0, 4);

  return (
    <>
      <SeoHead
        title="Surendra Web Studio — Ideas Into Digital Experiences."
        description="Surendra Web Studio builds modern websites, web applications, and AI-powered digital experiences for businesses, startups, and creators."
      />

      {/* 1. PREMIUM HERO */}
      <section className="relative studio-grid-bg border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="font-mono text-xs font-medium tracking-[0.2em] text-[#6D28D9] dark:text-[#A78BFA]">
                {t.hero.eyebrow}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.08] text-[#0F0E17] dark:text-[#F5F3FF]">
                {heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-[#525266] dark:text-[#A1A1AA] max-w-xl leading-relaxed">
                {heroSubheadline}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/start-project"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors whitespace-nowrap"
                >
                  {t.hero.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-[#0F0E17] dark:text-[#F5F3FF] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors whitespace-nowrap"
                >
                  {t.hero.secondaryCta}
                </Link>
              </div>

              <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#525266] dark:text-[#A1A1AA]">
                <span>{t.hero.positioning}</span>
                <span aria-hidden="true">·</span>
                <span>Request-Based Studio</span>
                <span aria-hidden="true">·</span>
                <span>Custom Quotations</span>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="rounded-2xl overflow-hidden border border-[#E4E2EE] dark:border-[#232334] bg-[#09090F] shadow-sm dark:shadow-[0_18px_50px_-24px_rgba(0,0,0,0.85)] flex flex-col">
                <div className="relative w-full aspect-[1636/904] bg-[#040B1F] overflow-hidden">
                  <SmartImage
                    src={STUDIO_HERO_IMAGE}
                    alt="Surendra Web Studio — Build, Create, Innovate featuring founder Surendra Sharma"
                    fallbackTitle="Surendra Web Studio"
                    priority
                    className="w-full h-full object-cover object-center block"
                  />
                </div>
                <div className="border-t border-white/10 bg-[#09090F] px-4 py-3.5 sm:px-5 sm:py-4">
                  <p className="text-xs font-medium text-[#A78BFA]">Ideas into Digital Experiences.</p>
                  <p className="text-xs text-[#A1A1AA] mt-0.5">
                    Web Architecture · Creative Direction · AI-Assisted Workflows
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST AND VALUE PROPOSITION */}
      <section className="border-b border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                label: '01',
                title: 'Request-Based Model',
                desc: 'Calm, inbound collaboration without pushy sales tactics or forced sign-ups.',
              },
              {
                label: '02',
                title: 'Custom Quotations',
                desc: 'Every scope, timeline, and cost breakdown is tailored strictly to your project.',
              },
              {
                label: '03',
                title: 'Direct Studio Access',
                desc: 'Work directly with Surendra Sharma from discovery call to project handover.',
              },
              {
                label: '04',
                title: 'Built for Real Devices',
                desc: 'Responsive, accessible, fast-loading layouts tested for everyday mobile users.',
              },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                  {item.label}
                </span>
                <h2 className="font-display text-base font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED SERVICES */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
                {t.sections.servicesEyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                {t.sections.servicesTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA]">
                {t.sections.servicesSubtitle}
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline whitespace-nowrap shrink-0"
            >
              {t.exploreAllServices}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service, idx) => (
              <article
                key={service.id}
                className={`flex flex-col justify-between rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-7 transition-colors hover:border-[#6D28D9]/45 dark:hover:border-[#8B5CF6]/55 ${
                  idx === 0 || idx === 3 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#525266] dark:text-[#A1A1AA]">
                    <span className="font-mono tabular-nums font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                      {service.number}.
                    </span>
                    <span>{service.suitableFor.slice(0, 2).join(' · ')}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    {language === 'hi' ? service.titleHi : service.title}
                  </h3>
                  <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                    {language === 'hi' ? service.shortDescriptionHi : service.shortDescription}
                  </p>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E4E2EE] dark:border-[#232334] flex items-center justify-between gap-4">
                  <span className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                    Custom Quotation
                  </span>
                  <Link
                    to={`/start-project?service=${encodeURIComponent(service.projectType)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline whitespace-nowrap"
                  >
                    {t.requestCustomQuote}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SELECTED PROJECTS */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#0D0D15]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
                {t.sections.projectsEyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                {t.sections.projectsTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA]">
                {t.sections.projectsSubtitle}
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline whitespace-nowrap shrink-0"
            >
              {t.viewAllProjects}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {featuredProjects.map((project) => {
              const hasVerifiedLive = Boolean(
                project.liveUrlVerified && isValidHttpUrl(project.liveUrl || '')
              );
              return (
                <article
                  key={project.id}
                  className="group flex flex-col rounded-xl overflow-hidden border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] transition-colors hover:border-[#6D28D9]/45 dark:hover:border-[#8B5CF6]/55"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#09090F]">
                    <ProjectThumbnailPreview
                      project={project}
                      onOpenGallery={
                        project.galleryImages?.length
                          ? (startIndex = 0) => setGalleryState({ project, startIndex })
                          : undefined
                      }
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                    <div className="space-y-2.5">
                      <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                        {project.category} · Live Project
                      </p>
                      <h3 className="font-display text-xl font-semibold tracking-tight">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        {hasVerifiedLive && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-xs font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
                          >
                            Visit Live Site
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
                        >
                          {t.viewCaseStudy}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <Link
                        to={`/start-project?ref=${encodeURIComponent(project.title)}`}
                        className="text-xs text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] transition-colors"
                      >
                        Inquire
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE SURENDRA WEB STUDIO */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
              {t.sections.whyEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t.sections.whyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <div
                key={item.title}
                className="pt-6 border-t border-[#E4E2EE] dark:border-[#232334] space-y-2.5"
              >
                <span className="font-mono tabular-nums text-xs text-[#6D28D9] dark:text-[#A78BFA]">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-lg font-semibold">
                  {language === 'hi' ? item.titleHi : item.title}
                </h3>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                  {language === 'hi' ? item.descriptionHi : item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. MY CREATIVE PROCESS (6 STAGES) */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#0D0D15]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
              {t.sections.processEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t.sections.processTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA]">
              {t.sections.processSubtitle}
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCESS_STAGES.map((stage) => (
              <li
                key={stage.step}
                className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] p-6 space-y-3"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                    {stage.step}.
                  </span>
                  <h3 className="font-display text-lg font-semibold">
                    {language === 'hi' ? stage.nameHi : stage.name}
                  </h3>
                </div>
                <p className="text-sm font-medium text-[#0F0E17] dark:text-[#F5F3FF]">
                  {language === 'hi' ? stage.summaryHi : stage.summary}
                </p>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                  {language === 'hi' ? stage.expectationHi : stage.expectation}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. ABOUT SURENDRA */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
                {t.sections.aboutEyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                {aboutHeading}
              </h2>
              <p className="text-sm text-[#525266] dark:text-[#A1A1AA]">
                {t.hero.positioning}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-base sm:text-lg text-[#0F0E17] dark:text-[#F5F3FF] leading-relaxed">
                {aboutP1}
              </p>
              <p className="text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                {aboutP2}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
                >
                  Read More About Surendra
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. STUDIO INTRODUCTION */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#0D0D15]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#11111B] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
                {t.sections.studioEyebrow}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                {t.sections.studioTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                {t.sections.studioBody}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3">
              <Link
                to="/studio"
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
              >
                Explore the Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/request-consultation"
                className="min-h-[44px] w-full inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#09090F] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
              >
                {t.bookConsultation}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-20 lg:py-24 border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
              {t.sections.faqEyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              {t.sections.faqTitle}
            </h2>
          </div>

          <div className="divide-y divide-[#E4E2EE] dark:divide-[#232334] border-y border-[#E4E2EE] dark:border-[#232334]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="font-display text-base font-semibold text-[#0F0E17] dark:text-[#F5F3FF] group-hover:text-[#6D28D9] dark:group-hover:text-[#A78BFA] transition-colors">
                      {language === 'hi' ? item.questionHi : item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#525266] dark:text-[#A1A1AA] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#6D28D9] dark:text-[#A78BFA]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                      {language === 'hi' ? item.answerHi : item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL PROJECT CTA */}
      <section className="py-20 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#6D28D9] dark:text-[#A78BFA]">
            Surendra Web Studio
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight max-w-3xl mx-auto">
            {t.sections.finalCtaTitle}
          </h2>
          <p className="text-base text-[#525266] dark:text-[#A1A1AA] max-w-2xl mx-auto leading-relaxed">
            {t.sections.finalCtaSubtitle}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/start-project"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.nav.startProject}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/request-consultation"
              className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
            >
              {t.bookConsultation}
            </Link>
          </div>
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
