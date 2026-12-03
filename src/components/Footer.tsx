import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';
import { isValidHttpUrl } from '../utils/validation';
import { formatWhatsAppDisplay, formatWhatsAppUrl } from '../utils/notifications';

export function Footer() {
  const { t, siteContent } = useApp();

  const configuredSocials = [
    { label: 'GitHub', url: siteContent.socialGithub },
    { label: 'LinkedIn', url: siteContent.socialLinkedin },
    { label: 'Instagram', url: siteContent.socialInstagram },
    { label: 'X', url: siteContent.socialX },
  ].filter((item) => isValidHttpUrl(item.url));

  const whatsappUrl = formatWhatsAppUrl(
    siteContent.whatsappNumber,
    'Hello Surendra Web Studio! I would like to discuss a website or digital project.'
  );
  const whatsappDisplay = formatWhatsAppDisplay(siteContent.whatsappNumber);
  const showWhatsApp = siteContent.whatsappEnabled && Boolean(whatsappUrl);

  return (
    <footer className="border-t border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#0D0D15]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[#0F0E17] dark:text-[#F5F3FF]">
              <BrandMark size={32} />
              <span className="font-display text-base font-bold tracking-tight">
                Surendra Web Studio
              </span>
            </Link>
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA] max-w-sm leading-relaxed">
              {t.footer.tagline} Modern websites and AI-powered digital solutions crafted by Surendra Sharma.
            </p>
            <p className="text-xs text-[#525266] dark:text-[#A1A1AA]">
              {siteContent.canonicalDomainConfigured ? 'surendrasharma.link' : 'surendra-web.ai.studio'}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="font-display text-xs font-semibold tracking-wider uppercase text-[#525266] dark:text-[#A1A1AA]">
              {t.footer.navigation}
            </h2>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/', label: t.nav.home },
                { to: '/about', label: t.nav.about },
                { to: '/services', label: t.nav.services },
                { to: '/projects', label: t.nav.projects },
                { to: '/studio', label: t.nav.studio },
                { to: '/contact', label: t.nav.contact },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Work With Us Column */}
          <div className="md:col-span-2 space-y-3">
            <h2 className="font-display text-xs font-semibold tracking-wider uppercase text-[#525266] dark:text-[#A1A1AA]">
              {t.footer.clientActions}
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/start-project"
                  className="text-[#6D28D9] dark:text-[#A78BFA] font-medium hover:underline"
                >
                  {t.nav.startProject}
                </Link>
              </li>
              <li>
                <Link
                  to="/request-consultation"
                  className="text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] transition-colors"
                >
                  {t.nav.requestConsultation}
                </Link>
              </li>
              <li>
                <Link
                  to="/studio#project-tracker"
                  className="text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] transition-colors"
                >
                  {t.footer.trackProject}
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] transition-colors"
                >
                  {t.footer.adminPortal}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-xs font-semibold tracking-wider uppercase text-[#525266] dark:text-[#A1A1AA]">
              {t.footer.directContact}
            </h2>
            <a
              href={`mailto:${siteContent.contactEmail}`}
              className="inline-flex items-center gap-2 text-sm text-[#0F0E17] dark:text-[#F5F3FF] hover:text-[#6D28D9] dark:hover:text-[#A78BFA] transition-colors break-all"
            >
              <Mail className="w-4 h-4 shrink-0 text-[#6D28D9] dark:text-[#A78BFA]" />
              {siteContent.contactEmail}
            </a>

            {showWhatsApp && (
              <div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[#0F0E17] dark:text-[#F5F3FF] hover:text-[#6D28D9] dark:hover:text-[#A78BFA] transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0 text-[#6D28D9] dark:text-[#A78BFA]" />
                  <span>WhatsApp: {whatsappDisplay}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {configuredSocials.length > 0 && (
              <div className="pt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {configuredSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] transition-colors"
                  >
                    {social.label}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#525266] dark:text-[#A1A1AA]">
          <p>© {new Date().getFullYear()} {t.footer.rights}</p>
          <p>Request-based engagements · Custom quotations · IST timezone</p>
        </div>
      </div>
    </footer>
  );
}
