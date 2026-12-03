import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

export function Navbar() {
  const { theme, toggleTheme, language, setLanguage, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/about', label: t.nav.about },
    { to: '/projects', label: t.nav.projects },
    { to: '/services', label: t.nav.services },
    { to: '/studio', label: t.nav.studio },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC]/90 dark:bg-[#09090F]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark + SS Monogram */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#0F0E17] dark:text-[#F5F3FF] whitespace-nowrap shrink-0 group"
          aria-label="Surendra Web Studio Home"
        >
          <BrandMark size={32} className="transition-transform duration-200 group-hover:scale-[1.03]" />
          <span className="font-display text-base font-bold tracking-tight">
            Surendra Web Studio
          </span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#6D28D9] dark:text-[#A78BFA]'
                    : 'text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#6D28D9] dark:bg-[#8B5CF6]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language, Theme & Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            aria-label={language === 'en' ? 'Switch language to Hindi' : 'Switch language to English'}
            className="h-9 px-2.5 rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-xs font-medium text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] hover:border-[#6D28D9]/40 dark:hover:border-[#8B5CF6]/50 transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'en' ? 'हिं' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-[#525266] dark:text-[#A1A1AA] hover:text-[#0F0E17] dark:hover:text-[#F5F3FF] hover:border-[#6D28D9]/40 dark:hover:border-[#8B5CF6]/50 transition-colors shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/start-project"
            className="hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.startProject}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden h-10 w-10 flex items-center justify-center rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-[#0F0E17] dark:text-[#F5F3FF] shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="lg:hidden border-b border-[#E4E2EE] dark:border-[#232334] bg-[#FAFAFC] dark:bg-[#09090F] px-4 pt-3 pb-6 shadow-xl"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center px-3 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#6D28D9]/10 dark:bg-[#8B5CF6]/15 text-[#6D28D9] dark:text-[#A78BFA]'
                      : 'text-[#0F0E17] dark:text-[#F5F3FF] hover:bg-[#F3F2F8] dark:hover:bg-[#11111B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#E4E2EE] dark:border-[#232334] flex flex-col gap-2.5">
            <Link
              to="/start-project"
              className="min-h-[44px] w-full flex items-center justify-center rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white text-sm font-medium hover:bg-[#5B21B6] dark:hover:bg-[#7C3AED] transition-colors"
            >
              {t.nav.startProject}
            </Link>
            <Link
              to="/request-consultation"
              className="min-h-[44px] w-full flex items-center justify-center rounded-lg border border-[#E4E2EE] dark:border-[#232334] text-[#0F0E17] dark:text-[#F5F3FF] text-sm font-medium hover:bg-[#F3F2F8] dark:hover:bg-[#11111B] transition-colors"
            >
              {t.nav.requestConsultation}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
