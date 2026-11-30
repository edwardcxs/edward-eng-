import type { ReactNode } from 'react';
import {
  BarChart3,
  Binary,
  Boxes,
  Braces,
  Calculator,
  CircuitBoard,
  Code2,
  Cpu,
  Database,
  GitBranch,
  Layers,
  Network,
  Radio,
  Route,
  Share2,
  ShieldCheck,
  Sigma,
  Terminal,
  Zap,
} from 'lucide-react';
import ThemeSwitcher from './ThemeSwitcher';
import { TerminalDemo } from './TerminalDemo';
import type { PortfolioTheme } from '../hooks/useTheme';

interface HeroSectionProps {
  onReadMore: () => void;
  theme: PortfolioTheme;
  onSelectTheme: (next: PortfolioTheme) => void;
}

interface HeroDomainItem {
  label: string;
  renderLogo: () => ReactNode;
}

function LanguageMonogram({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 border border-[#0088EE]/35 dark:border-[#38BDF8]/40 bg-[#0088EE]/8 dark:bg-[#38BDF8]/10 text-[#0066CC] dark:text-[#38BDF8] font-mono-console text-[10px] font-semibold tracking-tight shrink-0">
      {text}
    </span>
  );
}

function SubjectIconBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center justify-center w-6 h-6 border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#0A0F1E] text-[#0066CC] dark:text-[#38BDF8] shrink-0">
      {children}
    </span>
  );
}

const HERO_CS_DOMAINS: HeroDomainItem[] = [
  {
    label: 'C',
    renderLogo: () => <LanguageMonogram text="C" />,
  },
  {
    label: 'C++',
    renderLogo: () => <LanguageMonogram text="C++" />,
  },
  {
    label: 'Java',
    renderLogo: () => (
      <SubjectIconBadge>
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M4 7.5h6.5v3a3.25 3.25 0 0 1-6.5 0v-3Z" />
          <path d="M10.5 8.2h1.2a1.3 1.3 0 0 1 0 2.6h-1.2" />
          <path d="M6 4.8c0-.9.8-1.2.8-2M8.5 4.8c0-.9.8-1.2.8-2" strokeLinecap="round" />
        </svg>
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Python',
    renderLogo: () => (
      <SubjectIconBadge>
        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
          <path d="M8 2.2c-2.2 0-2.5 1-2.5 2v1.3h3.2v.8H4.2c-1.1 0-2 .9-2 2.2s.9 2.2 2 2.2h1.1V9.3c0-1 .8-1.8 1.8-1.8h2.6c.9 0 1.6-.7 1.6-1.6V4.2c0-1-.9-2-3.3-2Z" />
          <path d="M8 13.8c2.2 0 2.5-1 2.5-2v-1.3H7.3v-.8h4.5c1.1 0 2-.9 2-2.2s-.9-2.2-2-2.2h-1.1v1.4c0 1-.8 1.8-1.8 1.8H6.3c-.9 0-1.6.7-1.6 1.6v1.7c0 1 .9 2 3.3 2Z" />
        </svg>
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Engineering Math',
    renderLogo: () => (
      <SubjectIconBadge>
        <Calculator className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Discrete Mathematics',
    renderLogo: () => (
      <SubjectIconBadge>
        <Sigma className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Probability & Statistics',
    renderLogo: () => (
      <SubjectIconBadge>
        <BarChart3 className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Basic Electronics',
    renderLogo: () => (
      <SubjectIconBadge>
        <Zap className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Data Structures',
    renderLogo: () => (
      <SubjectIconBadge>
        <Binary className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Algorithms',
    renderLogo: () => (
      <SubjectIconBadge>
        <GitBranch className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Design & Analysis of Algorithms',
    renderLogo: () => (
      <SubjectIconBadge>
        <Route className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Software Engineering',
    renderLogo: () => (
      <SubjectIconBadge>
        <Boxes className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Digital Logic Design',
    renderLogo: () => (
      <SubjectIconBadge>
        <Cpu className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'COA',
    renderLogo: () => (
      <SubjectIconBadge>
        <CircuitBoard className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Operating Systems',
    renderLogo: () => (
      <SubjectIconBadge>
        <Layers className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'DBMS',
    renderLogo: () => (
      <SubjectIconBadge>
        <Database className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Parallel & Distributed Systems',
    renderLogo: () => (
      <SubjectIconBadge>
        <Share2 className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Theory of Computation',
    renderLogo: () => (
      <SubjectIconBadge>
        <Braces className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Compiler Design',
    renderLogo: () => (
      <SubjectIconBadge>
        <Code2 className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Computer Networks',
    renderLogo: () => (
      <SubjectIconBadge>
        <Network className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Information Theory',
    renderLogo: () => (
      <SubjectIconBadge>
        <Radio className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Cryptography & Security',
    renderLogo: () => (
      <SubjectIconBadge>
        <ShieldCheck className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
  {
    label: 'Systems Shell',
    renderLogo: () => (
      <SubjectIconBadge>
        <Terminal className="w-3.5 h-3.5" />
      </SubjectIconBadge>
    ),
  },
];

export default function HeroSection({
  onReadMore,
  theme,
  onSelectTheme,
}: HeroSectionProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] flex flex-col justify-between pt-6 sm:pt-12 md:pt-16 pb-4 sm:pb-6 md:pb-7 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#050811] overflow-hidden scroll-mt-16"
    >
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 my-auto py-3 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Identity, Display Headline & Actions */}
          <div className="lg:col-span-7 min-w-0">
            <div className="flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
              <p className="text-[12px] sm:text-[13px] font-mono-console text-[#0066CC] dark:text-[#38BDF8]">
                Edward Kindo · Computer Science &amp; Engineering
              </p>
              <ThemeSwitcher theme={theme} onSelectTheme={onSelectTheme} />
            </div>

            <h1 className="font-display-walsheim text-[30px] sm:text-[44px] lg:text-[46px] xl:text-[52px] font-medium leading-[1.06] sm:leading-[1.05] tracking-[-0.035em] sm:tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Hey, I&apos;m Edward
              <br />
              A Computer Science Student &amp; Creative Developer.
            </h1>

            <p className="mt-4 sm:mt-6 text-[14.5px] sm:text-[16px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8] max-w-[580px]">
              Exploring core Computer Science &amp; Engineering foundations—from
              discrete mathematics, data structures, and compilers to digital logic,
              operating systems, databases, and computer networks.
            </p>

            <div className="mt-6 sm:mt-9 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => scrollTo('subjects')}
                className="bg-[#111111] dark:bg-[#F1F5F9] text-white dark:text-[#050811] rounded-[10px] min-h-[44px] sm:min-h-0 sm:h-[38px] px-4 text-[13px] font-medium hover:opacity-80 transition-opacity duration-200 cursor-pointer text-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0077E6] focus-visible:outline-offset-2"
              >
                Explore Core Engineering Subjects
              </button>
              <button
                type="button"
                onClick={onReadMore}
                className="bg-white dark:bg-[#0A0F1E] text-[#0A0A0A] dark:text-[#F1F5F9] border border-[#D4D4D8] dark:border-[#1E293B] rounded-[10px] min-h-[44px] sm:min-h-0 sm:h-[38px] px-4 text-[13px] font-medium hover:bg-[#F4F4F5] dark:hover:bg-[#111A30] transition-colors duration-200 cursor-pointer text-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0077E6] focus-visible:outline-offset-2"
              >
                Read More
              </button>
            </div>
          </div>

          {/* Right Column: Animated MagicUI Terminal Demo (Desktop only) */}
          <div className="hidden lg:block lg:col-span-5 min-w-0">
            <TerminalDemo />
          </div>
        </div>
      </div>

      {/* Seamless Horizontal CS Domains Marquee anchored lower at the base of the full-screen Hero */}
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 mt-5 sm:mt-10 md:mt-14">
        <div className="pt-4 sm:pt-5 border-t border-[#E4E4E7] dark:border-[#1E293B] relative overflow-hidden marquee-wrapper">
          {/* Subtle edge fades */}
          <div
            className="pointer-events-none absolute left-0 top-4 sm:top-5 bottom-0 w-6 sm:w-12 z-10 bg-gradient-to-r from-white dark:from-[#050811] to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-0 top-4 sm:top-5 bottom-0 w-6 sm:w-12 z-10 bg-gradient-to-l from-white dark:from-[#050811] to-transparent"
            aria-hidden="true"
          />

          <div className="animate-marquee items-center">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                className="flex items-center shrink-0"
                aria-hidden={dupIdx === 1}
              >
                {HERO_CS_DOMAINS.map((domain) => (
                  <span
                    key={`${dupIdx}-${domain.label}`}
                    className="inline-flex items-center gap-2.5 whitespace-nowrap font-display-walsheim text-[15px] sm:text-[17px] md:text-[19px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] tracking-[-0.02em]"
                  >
                    {domain.renderLogo()}
                    <span>{domain.label}</span>
                    <span className="mx-3.5 sm:mx-5 text-[#A1A1AA] dark:text-[#475569] font-mono-console text-[13px] sm:text-[14px]" aria-hidden="true">
                      ·
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
