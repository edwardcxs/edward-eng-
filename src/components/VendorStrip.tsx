import { useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  CURRICULUM_SUBJECTS,
  THEME_TRACKS,
  type CurriculumSubject,
  type ThemeTrack,
} from '../data/portfolioData';
import { SUBJECT_FUNDAMENTALS } from '../data/subjectFundamentals';
import SubjectFundamentalsModal, { renderSubjectIcon } from './SubjectFundamentalsModal';

interface TrackPalette {
  card: string;
  activeCard: string;
  accentText: string;
  drawerBg: string;
  drawerBorder: string;
  tabActive: string;
}

const TRACK_PALETTE: Record<ThemeTrack, TrackPalette> = {
  'Foundations & Math': {
    card: 'bg-[#FEF7ED] hover:bg-[#FDECD3] dark:bg-[#1C140A] dark:hover:bg-[#291D0E]',
    activeCard: 'bg-[#FDE2B8] dark:bg-[#3A2710]',
    accentText: 'text-[#B45309] dark:text-[#FBBF24]',
    drawerBg: 'bg-[#FEF7ED] dark:bg-[#1C140A]',
    drawerBorder: 'border-[#D97706] dark:border-[#B45309]',
    tabActive: 'bg-[#B45309] text-white dark:bg-[#D97706] dark:text-[#050811]',
  },
  'Programming & Core CS': {
    card: 'bg-[#EFF6FF] hover:bg-[#DBEAFE] dark:bg-[#0B172C] dark:hover:bg-[#122342]',
    activeCard: 'bg-[#BFDBFE] dark:bg-[#193058]',
    accentText: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    drawerBg: 'bg-[#EFF6FF] dark:bg-[#0B172C]',
    drawerBorder: 'border-[#2563EB] dark:border-[#3B82F6]',
    tabActive: 'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] dark:text-[#050811]',
  },
  'Systems & Architecture': {
    card: 'bg-[#ECFDF5] hover:bg-[#D1FAE5] dark:bg-[#081F1A] dark:hover:bg-[#0E2E26]',
    activeCard: 'bg-[#A7F3D0] dark:bg-[#143F34]',
    accentText: 'text-[#047857] dark:text-[#34D399]',
    drawerBg: 'bg-[#ECFDF5] dark:bg-[#081F1A]',
    drawerBorder: 'border-[#059669] dark:border-[#10B981]',
    tabActive: 'bg-[#047857] text-white dark:bg-[#10B981] dark:text-[#050811]',
  },
  'Theory, Networks & Security': {
    card: 'bg-[#F5F3FF] hover:bg-[#EDE9FE] dark:bg-[#161229] dark:hover:bg-[#201A3B]',
    activeCard: 'bg-[#DDD6FE] dark:bg-[#2C2352]',
    accentText: 'text-[#6D28D9] dark:text-[#A78BFA]',
    drawerBg: 'bg-[#F5F3FF] dark:bg-[#161229]',
    drawerBorder: 'border-[#7C3AED] dark:border-[#8B5CF6]',
    tabActive: 'bg-[#6D28D9] text-white dark:bg-[#8B5CF6] dark:text-[#050811]',
  },
};

export default function VendorStrip() {
  const [activeTrack, setActiveTrack] = useState<'All' | ThemeTrack>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<CurriculumSubject | null>(null);

  const filteredSubjects = CURRICULUM_SUBJECTS.filter((item) => {
    const matchesTrack = activeTrack === 'All' || item.track === activeTrack;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.track.toLowerCase().includes(q) ||
      item.concepts.some((c) => c.toLowerCase().includes(q));
    return matchesTrack && matchesSearch;
  });

  const selectedIndex = selectedSubject
    ? filteredSubjects.findIndex((s) => s.id === selectedSubject.id)
    : -1;
  const handlePrevSubject =
    selectedIndex > 0
      ? () => setSelectedSubject(filteredSubjects[selectedIndex - 1])
      : undefined;
  const handleNextSubject =
    selectedIndex >= 0 && selectedIndex < filteredSubjects.length - 1
      ? () => setSelectedSubject(filteredSubjects[selectedIndex + 1])
      : undefined;

  return (
    <section id="subjects" className="py-12 sm:py-20 md:py-[120px] border-b border-[#E4E4E7] dark:border-[#1E293B]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-6 sm:mb-8">
          <div className="max-w-[660px]">
            <h2 className="font-display-walsheim text-[26px] sm:text-[32px] md:text-[38px] font-medium leading-[1.12] tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              {CURRICULUM_SUBJECTS.length} CSE engineering core subjects.
            </h2>
            <p className="mt-3 text-[13.5px] leading-[1.55] text-[#52525B] dark:text-[#94A3B8]">
              Focused exclusively on foundational engineering math, core programming,
              systems architecture, operating systems, DBMS, compilers, and computer
              networks. Click any card to view its basic fundamentals.
            </p>
          </div>

          {/* Search Filter */}
          <div className="relative w-full lg:w-[280px] shrink-0">
            <Search className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Filter ${CURRICULUM_SUBJECTS.length} core subjects (e.g. COA, OS)...`}
              aria-label="Filter core CSE subjects"
              className="w-full h-[44px] sm:h-[34px] pl-9 pr-10 bg-[#FAFAFA] dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#1E293B] text-[16px] sm:text-[12px] font-mono-console text-[#0A0A0A] dark:text-[#F1F5F9] placeholder-[#9CA3AF] dark:placeholder-[#64748B] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear subject search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center text-[#6B7280] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Theme Track Filter Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 sm:overflow-visible sm:flex-wrap mb-5 sm:mb-6 no-scrollbar"
          role="tablist"
          aria-label="Filter core subjects by track"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTrack === 'All'}
            onClick={() => setActiveTrack('All')}
            className={`min-h-[40px] sm:min-h-0 sm:h-[30px] px-3 rounded-[8px] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTrack === 'All'
                ? 'bg-[#0A0A0A] dark:bg-[#F1F5F9] text-white dark:text-[#050811]'
                : 'bg-[#F4F4F5] dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            All ({CURRICULUM_SUBJECTS.length})
          </button>
          {THEME_TRACKS.map((track) => {
            const isActive = activeTrack === track;
            const palette = TRACK_PALETTE[track];
            return (
              <button
                key={track}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTrack(track)}
                className={`min-h-[40px] sm:min-h-0 sm:h-[30px] px-3 rounded-[8px] text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive ? palette.tabActive : `${palette.card} ${palette.accentText}`
                }`}
              >
                {track}
              </button>
            );
          })}
        </div>

        {/* Color-Coded Borderless Curriculum Theme Grid */}
        {filteredSubjects.length === 0 ? (
          <div className="bg-[#FAFAFA] dark:bg-[#0A0F1E] p-8 text-center text-[13px] font-mono-console text-[#52525B] dark:text-[#94A3B8]">
            No engineering core subjects matched &quot;{searchQuery}&quot;. Clear the search filter to view all {CURRICULUM_SUBJECTS.length} core subjects.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
            {filteredSubjects.map((subject) => {
              const isActive = selectedSubject?.id === subject.id;
              const palette = TRACK_PALETTE[subject.track];
              const meta = SUBJECT_FUNDAMENTALS[subject.id];
              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => setSelectedSubject(subject)}
                  className={`group text-left p-3 sm:p-4 flex flex-col justify-between min-h-[96px] sm:min-h-[114px] min-w-0 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0077E6] focus-visible:outline-offset-[-2px] ${
                    isActive ? palette.activeCard : palette.card
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      {meta && (
                        <span className={`${palette.accentText} shrink-0`} aria-hidden="true">
                          {renderSubjectIcon(meta.subjectIcon, 'w-3.5 h-3.5')}
                        </span>
                      )}
                      <span className={`font-mono-console text-[11px] font-medium tabular-nums ${palette.accentText}`}>
                        {subject.index}
                      </span>
                    </div>
                    <ArrowRight
                      className={`w-3 h-3 shrink-0 transition-transform duration-200 ${palette.accentText} opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5`}
                    />
                  </div>

                  <div className="mt-2 sm:mt-3">
                    <div className="text-[12px] sm:text-[12.5px] font-medium leading-[1.3] text-[#0A0A0A] dark:text-[#F1F5F9] break-words">
                      {subject.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Subject Basic Fundamentals Popup Window */}
      <SubjectFundamentalsModal
        subject={selectedSubject}
        onClose={() => setSelectedSubject(null)}
        onPrev={handlePrevSubject}
        onNext={handleNextSubject}
      />
    </section>
  );
}
