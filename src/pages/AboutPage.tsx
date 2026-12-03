import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROCESS_STAGES, TARGET_AUDIENCES } from '../data/studioData';
import { SeoHead } from '../components/SeoHead';
import { BrandMark } from '../components/BrandMark';

export function AboutPage() {
  const { language, siteContent, t } = useApp();

  const heading = language === 'en' ? siteContent.aboutHeading : 'सुरेंद्र शर्मा से मिलें';
  const p1 =
    language === 'en'
      ? siteContent.aboutParagraph1
      : 'मैं सुरेंद्र शर्मा हूँ — एक विद्यार्थी, टेक्नोलॉजी प्रेमी और डिजिटल क्रिएटर, जिसे आधुनिक वेबसाइट्स और उपयोगी डिजिटल अनुभव बनाने का जुनून है।';
  const p2 =
    language === 'en'
      ? siteContent.aboutParagraph2
      : 'मैं आधुनिक तकनीक और AI-आधारित टूल्स का उपयोग करके विचारों को व्यावहारिक डिजिटल समाधानों में बदलता हूँ। मेरा ध्यान विज़ुअल गुणवत्ता, उपयोगिता और वास्तविक मूल्य पर रहता है।';

  return (
    <>
      <SeoHead
        title="About Surendra Sharma — Surendra Web Studio"
        description="Meet Surendra Sharma, founder of Surendra Web Studio — AI-Powered Digital Creator & Web Solutions Provider building modern websites and digital experiences."
      />

      <section className="border-b border-[#E4E2EE] dark:border-[#232334] studio-grid-bg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 lg:py-24 space-y-8">
          <div className="flex items-center gap-3">
            <BrandMark size={40} />
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#6D28D9] dark:text-[#A78BFA]">
                {t.sections.aboutEyebrow}
              </p>
              <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
                {t.hero.positioning}
              </p>
            </div>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-tight max-w-3xl">
            {heading}
          </h1>

          <div className="max-w-3xl space-y-5 text-base sm:text-lg leading-relaxed">
            <p className="text-[#0F0E17] dark:text-[#F5F3FF]">{p1}</p>
            <p className="text-[#525266] dark:text-[#A1A1AA]">{p2}</p>
          </div>

          <div className="pt-2 flex flex-wrap gap-3.5">
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.nav.startProject}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center min-h-[46px] px-6 py-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] text-sm font-medium hover:border-[#6D28D9]/50 dark:hover:border-[#8B5CF6]/60 transition-colors"
            >
              Explore Selected Work
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 border-b border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#0D0D15]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Creative Direction & Focus
            </h2>
            <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
              Every project starts with listening carefully to what a business, creator, or organization actually needs—not pushing unnecessary features. By combining thoughtful interface design with modern web and AI-powered workflows, Surendra Web Studio delivers digital experiences that feel clear, refined, and genuinely useful.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">Who I Work With</h2>
            <p className="text-sm sm:text-base text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
              Open to collaborating across industries and project sizes, including:
            </p>
            <ul className="grid grid-cols-2 gap-2.5 text-sm text-[#0F0E17] dark:text-[#F5F3FF]">
              {TARGET_AUDIENCES.map((audience) => (
                <li
                  key={audience}
                  className="py-2 border-b border-[#E4E2EE] dark:border-[#232334]"
                >
                  {audience}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#6D28D9] dark:text-[#A78BFA]">
              How We Work Together
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              A clear, structured path from idea to launch.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-6 space-y-2.5"
              >
                <span className="font-mono tabular-nums text-xs font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                  {stage.step}. {stage.name}
                </span>
                <p className="text-sm text-[#525266] dark:text-[#A1A1AA] leading-relaxed">
                  {stage.expectation}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
