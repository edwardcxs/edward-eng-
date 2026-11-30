import ThemeSwitcher from './ThemeSwitcher';
import type { PortfolioTheme } from '../hooks/useTheme';

interface FooterProps {
  onOpenContact: () => void;
  onNavigateSection?: (href: string) => void;
  theme: PortfolioTheme;
  onSelectTheme: (next: PortfolioTheme) => void;
}

const FOOTER_COLUMNS = [
  {
    heading: 'Math & Foundations',
    links: [
      { label: 'Engineering Mathematics', href: '#subjects' },
      { label: 'Discrete Mathematics', href: '#subjects' },
      { label: 'Probability & Statistics', href: '#subjects' },
      { label: 'Basic Electronics', href: '#subjects' },
    ],
  },
  {
    heading: 'Programming & Core CS',
    links: [
      { label: 'C, C++, Java & Python', href: '#subjects' },
      { label: 'Data Structures & DAA', href: '#projects' },
      { label: 'Algorithms Visualizer', href: '#sandbox' },
      { label: 'Software Engineering', href: '#curriculum' },
    ],
  },
  {
    heading: 'Systems & Hardware',
    links: [
      { label: 'Digital Logic & COA', href: '#sandbox' },
      { label: 'Operating Systems (OS)', href: '#disciplines' },
      { label: 'DBMS & Parallel Computing', href: '#projects' },
      { label: 'Distributed Systems', href: '#subjects' },
    ],
  },
  {
    heading: 'Theory & Security',
    links: [
      { label: 'TOC & Compiler Design', href: '#compiler' },
      { label: 'Computer Networks (CN)', href: '#projects' },
      { label: 'Information Theory', href: '#subjects' },
      { label: 'Cryptography & Security', href: '#subjects' },
    ],
  },
  {
    heading: 'Connect',
    links: [
      { label: 'eddykindo@gmail.com', href: 'mailto:eddykindo@gmail.com' },
      { label: 'Technical Blog', href: '#blog' },
      { label: 'Core Engineering Subjects', href: '#subjects' },
      { label: 'Request CV / Resume', href: '#contact', isAction: true },
    ],
  },
];

export default function Footer({
  onOpenContact,
  onNavigateSection,
  theme,
  onSelectTheme,
}: FooterProps) {
  return (
    <footer className="bg-white dark:bg-[#050811] border-t border-[#E4E4E7] dark:border-[#1E293B] py-10 sm:py-16 md:py-20 relative z-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 sm:gap-x-6 gap-y-7 sm:gap-y-10 pb-9 sm:pb-14 border-b border-[#E4E4E7] dark:border-[#1E293B]">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="space-y-2 sm:space-y-3 min-w-0">
              <h3 className="text-[12px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">
                {col.heading}
              </h3>
              <ul className="space-y-0.5 sm:space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {'isAction' in link && link.isAction ? (
                      <button
                        type="button"
                        onClick={onOpenContact}
                        className="min-h-[36px] sm:min-h-0 inline-flex items-center text-[12px] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] transition-colors cursor-pointer text-left break-words"
                      >
                        {link.label}
                      </button>
                    ) : (
                      <a
                        href={link.href}
                        onClick={(e) => {
                          if (link.href.startsWith('#') && onNavigateSection) {
                            e.preventDefault();
                            onNavigateSection(link.href);
                          }
                        }}
                        className="min-h-[36px] sm:min-h-0 inline-flex items-center text-[12px] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] transition-colors break-all sm:break-normal"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-display-walsheim font-medium">
              Edward Kindo
            </span>
            <span aria-hidden="true">·</span>
            <span>Computer Science &amp; Engineering Student</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <ThemeSwitcher theme={theme} onSelectTheme={onSelectTheme} />
            <div className="font-mono-console text-[11px] tabular-nums">
              © {new Date().getFullYear()} Edward Kindo · CSE Portfolio
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
