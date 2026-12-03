import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICES, TARGET_AUDIENCES } from '../data/studioData';
import { SeoHead } from '../components/SeoHead';

export function ServicesPage() {
  const { language, t } = useApp();

  return (
    <>
      <SeoHead
        title="Services — Surendra Web Studio"
        description="Explore custom business websites, personal portfolios, landing pages, web applications, AI-powered digital experiences, and UI/UX design."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20 space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
            {t.sections.servicesEyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight max-w-3xl">
            Digital solutions crafted around your exact goals.
          </h1>
          <p className="text-base sm:text-lg text-[#525266] dark:text-[#A1A1AA] max-w-2xl leading-relaxed">
            {t.pricingNotice}
          </p>
          <div className="pt-2 flex flex-wrap gap-3.5">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.requestCustomQuote}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/request-consultation"
              className="inline-flex items-center min-h-[46px] px-6 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
            >
              {t.bookConsultation}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 border-b border-[#E4E2EE] dark:border-[#232334]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              id={service.id}
              className="rounded-2xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 sm:p-8 lg:p-10 space-y-8"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-[#E4E2EE] dark:border-[#232334] pb-6">
                <div className="space-y-2.5 max-w-2xl">
                  <p className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                    Service {service.number} · {service.projectType}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                    {language === 'hi' ? service.titleHi : service.title}
                  </h2>
                  <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                    {language === 'hi' ? service.shortDescriptionHi : service.shortDescription}
                  </p>
                </div>

                <Link
                  to={`/start-project?service=${encodeURIComponent(service.projectType)}`}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0 self-start"
                >
                  {t.nav.startProject}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                    Problems It Solves
                  </h3>
                  <ul className="space-y-2 text-sm text-[#525266] dark:text-[#A1A1AA]">
                    {service.problemsSolved.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#6D28D9] dark:text-[#A78BFA]" aria-hidden="true">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                    What Is Included
                  </h3>
                  <ul className="space-y-2 text-sm text-[#525266] dark:text-[#A1A1AA]">
                    {service.included.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#6D28D9] dark:text-[#A78BFA]" aria-hidden="true">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-sm font-semibold text-[#0F0E17] dark:text-[#F5F3FF]">
                    Key Features & Ideal Fit
                  </h3>
                  <ul className="space-y-2 text-sm text-[#525266] dark:text-[#A1A1AA]">
                    {service.features.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#6D28D9] dark:text-[#A78BFA]" aria-hidden="true">—</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="pt-2 text-xs text-[#525266] dark:text-[#A1A1AA]">
                    Suitable for: {service.suitableFor.join(' · ')}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white dark:bg-[#0D0D15]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
            Custom Quotations Only
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {t.pricingNotice}
          </h2>
          <p className="text-sm text-[#525266] dark:text-[#A1A1AA] max-w-2xl mx-auto">
            Serving {TARGET_AUDIENCES.join(', ').toLowerCase()}, and independent organizations with transparent project proposals before work begins.
          </p>
          <div className="pt-2">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-semibold hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.requestCustomQuote}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
