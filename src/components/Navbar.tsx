import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenContact: () => void;
  onNavigateSection?: (href: string) => void;
  isSandboxPage?: boolean;
  isBlogPage?: boolean;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Subjects', href: '#subjects' },
  { label: 'Playground', href: '#sandbox' },
  { label: 'Projects', href: '#projects' },
  { label: 'Blog', href: '#blog' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({
  onOpenContact,
  onNavigateSection,
  isSandboxPage = false,
  isBlogPage = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (onNavigateSection) {
      e.preventDefault();
      setMobileOpen(false);
      onNavigateSection(href);
    } else {
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 h-14 sm:h-16 w-full bg-white/95 dark:bg-[#050811]/95 backdrop-blur-md border-b border-[#E4E4E7] dark:border-[#1E293B]">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home')}
          className="flex items-center gap-2.5 text-[#0A0A0A] dark:text-[#F1F5F9] font-display-walsheim text-[15px] sm:text-[16px] font-medium tracking-[-0.02em] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0077E6] focus-visible:outline-offset-4"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="1.5" y="1.5" width="5" height="5" stroke="var(--svg-accent)" strokeWidth="1.5" />
            <rect x="11.5" y="1.5" width="5" height="5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="6.5" y="11.5" width="5" height="5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M6.5 4H11.5M4 6.5L7.5 11.5M14 6.5L10.5 11.5" stroke="var(--svg-stroke)" strokeWidth="1.2" />
          </svg>
          <span>Edward Kindo</span>
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const isActivePage =
              (isSandboxPage && item.href === '#sandbox') ||
              (isBlogPage && item.href === '#blog');
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`text-[13px] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0077E6] focus-visible:outline-offset-4 ${
                  isActivePage
                    ? 'text-[#0066CC] dark:text-[#38BDF8] font-medium'
                    : 'font-normal text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenContact}
            className="bg-[#0A0A0A] dark:bg-[#F1F5F9] text-white dark:text-[#050811] rounded-[8px] min-h-[38px] sm:min-h-0 sm:h-[30px] px-3 text-[12.5px] sm:text-[13px] font-medium hover:opacity-80 transition-opacity duration-300 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0077E6] focus-visible:outline-offset-2"
          >
            Get in Touch
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-[#0A0A0A] dark:text-[#F1F5F9] hover:text-[#0077E6] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Nav Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white dark:bg-[#0A0F1E] border-b border-[#E4E4E7] dark:border-[#1E293B] px-4 sm:px-6 py-3 shadow-sm">
          <nav className="grid grid-cols-2 sm:grid-cols-3 gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => {
              const isActivePage =
                (isSandboxPage && item.href === '#sandbox') ||
                (isBlogPage && item.href === '#blog');
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`min-h-[44px] flex items-center text-[14px] px-2 transition-colors ${
                    isActivePage
                      ? 'text-[#0066CC] dark:text-[#38BDF8] font-medium'
                      : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
