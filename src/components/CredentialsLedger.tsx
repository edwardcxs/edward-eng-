import { CURRICULUM_SUBJECTS, THEME_PILLARS } from '../data/portfolioData';

interface CredentialsLedgerProps {
  onOpenContact: () => void;
}

export default function CredentialsLedger({ onOpenContact }: CredentialsLedgerProps) {
  return (
    <section id="curriculum" className="py-12 sm:py-20 md:py-[120px] border-b border-[#E4E4E7] dark:border-[#1E293B]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        {/* Header + Utility Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-12">
          <div className="max-w-[640px]">
            <h2 className="font-display-walsheim text-[26px] sm:text-[34px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Core engineering pillars.
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8]">
              Four interconnected engineering tracks spanning all {CURRICULUM_SUBJECTS.length} core
              Computer Science &amp; Engineering subjects.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="bg-[#0A0A0A] dark:bg-[#F1F5F9] text-white dark:text-[#050811] rounded-[8px] min-h-[44px] sm:min-h-0 sm:h-[34px] px-4 sm:px-3 text-[12.5px] sm:text-[12px] font-medium hover:opacity-80 transition-opacity duration-300 cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            Request CV / Resume
          </button>
        </div>

        {/* 4-Column Uniform Core Engineering Pillars Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 border-y border-[#E4E4E7] dark:border-[#1E293B] py-6 sm:py-8">
          {THEME_PILLARS.map((pillar) => (
            <div key={pillar.code} className="space-y-1.5 sm:space-y-2">
              <div className="font-mono-console text-[11px] font-bold text-[#0066CC] dark:text-[#38BDF8] tabular-nums">
                {pillar.code}
              </div>
              <div className="text-[14px] font-medium leading-[1.35] text-[#0A0A0A] dark:text-[#F1F5F9]">
                {pillar.title}
              </div>
              <div className="text-[12px] leading-[1.55] text-[#52525B] dark:text-[#94A3B8]">
                {pillar.subjects}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
