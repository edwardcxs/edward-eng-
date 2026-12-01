import { useEffect, type ReactNode } from 'react';
import {
  Activity,
  BarChart3,
  Binary,
  BookOpen,
  Boxes,
  Braces,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  Code2,
  Coffee,
  Compass,
  Cpu,
  Database,
  FileCode2,
  Gauge,
  GitBranch,
  Grid2x2,
  HardDrive,
  Layers,
  Lock,
  MemoryStick,
  Network,
  Radio,
  Route,
  Scale,
  Share2,
  ShieldCheck,
  Sigma,
  Terminal,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { CurriculumSubject, ThemeTrack } from '../data/portfolioData';
import {
  SUBJECT_FUNDAMENTALS,
  type FundamentalIconKey,
  type SubjectIconKey,
} from '../data/subjectFundamentals';

export function renderSubjectIcon(key: SubjectIconKey, className = 'w-4 h-4'): ReactNode {
  switch (key) {
    case 'eng-math':
      return <Calculator className={className} />;
    case 'discrete-math':
      return <Sigma className={className} />;
    case 'prob-stats':
      return <BarChart3 className={className} />;
    case 'basic-electronics':
      return <Zap className={className} />;
    case 'prog-c':
      return <Terminal className={className} />;
    case 'cpp':
      return <Code2 className={className} />;
    case 'java':
      return <Coffee className={className} />;
    case 'python':
      return <FileCode2 className={className} />;
    case 'data-structures':
      return <Binary className={className} />;
    case 'algorithms':
      return <GitBranch className={className} />;
    case 'daa':
      return <Route className={className} />;
    case 'software-eng':
      return <Boxes className={className} />;
    case 'digital-logic':
      return <Cpu className={className} />;
    case 'coa':
      return <CircuitBoard className={className} />;
    case 'comp-arch':
      return <HardDrive className={className} />;
    case 'os':
      return <Layers className={className} />;
    case 'dbms':
      return <Database className={className} />;
    case 'parallel-computing':
      return <Grid2x2 className={className} />;
    case 'distributed-systems':
      return <Share2 className={className} />;
    case 'toc':
      return <Braces className={className} />;
    case 'compiler-design':
      return <Wrench className={className} />;
    case 'computer-networks':
      return <Network className={className} />;
    case 'info-theory':
      return <Radio className={className} />;
    case 'cryptography':
      return <ShieldCheck className={className} />;
  }
}

function renderFundamentalIcon(key: FundamentalIconKey, className = 'w-4 h-4'): ReactNode {
  switch (key) {
    case 'concept':
      return <BookOpen className={className} />;
    case 'math':
      return <Scale className={className} />;
    case 'structure':
      return <Compass className={className} />;
    case 'hardware':
      return <Cpu className={className} />;
    case 'network':
      return <Network className={className} />;
    case 'security':
      return <Lock className={className} />;
    case 'speed':
      return <Gauge className={className} />;
    case 'memory':
      return <MemoryStick className={className} />;
    case 'check':
      return <CheckCircle2 className={className} />;
  }
}

interface SubjectModalPalette {
  headerBg: string;
  border: string;
  accentText: string;
  iconBox: string;
}

const MODAL_TRACK_PALETTE: Record<ThemeTrack, SubjectModalPalette> = {
  'Foundations & Math': {
    headerBg: 'bg-[#FEF7ED] dark:bg-[#1C140A]',
    border: 'border-[#D97706] dark:border-[#B45309]',
    accentText: 'text-[#B45309] dark:text-[#FBBF24]',
    iconBox: 'bg-[#FDECD3] dark:bg-[#291D0E] border-[#D97706]/40 dark:border-[#FBBF24]/40',
  },
  'Programming & Core CS': {
    headerBg: 'bg-[#EFF6FF] dark:bg-[#0B172C]',
    border: 'border-[#2563EB] dark:border-[#3B82F6]',
    accentText: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    iconBox: 'bg-[#DBEAFE] dark:bg-[#122342] border-[#2563EB]/40 dark:border-[#60A5FA]/40',
  },
  'Systems & Architecture': {
    headerBg: 'bg-[#ECFDF5] dark:bg-[#081F1A]',
    border: 'border-[#059669] dark:border-[#10B981]',
    accentText: 'text-[#047857] dark:text-[#34D399]',
    iconBox: 'bg-[#D1FAE5] dark:bg-[#0E2E26] border-[#059669]/40 dark:border-[#34D399]/40',
  },
  'Theory, Networks & Security': {
    headerBg: 'bg-[#F5F3FF] dark:bg-[#161229]',
    border: 'border-[#7C3AED] dark:border-[#8B5CF6]',
    accentText: 'text-[#6D28D9] dark:text-[#A78BFA]',
    iconBox: 'bg-[#EDE9FE] dark:bg-[#201A3B] border-[#7C3AED]/40 dark:border-[#A78BFA]/40',
  },
};

interface SubjectFundamentalsModalProps {
  subject: CurriculumSubject | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export default function SubjectFundamentalsModal({
  subject,
  onClose,
  onPrev,
  onNext,
}: SubjectFundamentalsModalProps) {
  useEffect(() => {
    if (!subject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [subject, onClose, onPrev, onNext]);

  if (!subject) return null;

  const details = SUBJECT_FUNDAMENTALS[subject.id];
  const palette = MODAL_TRACK_PALETTE[subject.track];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subject-modal-title"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-[360px] sm:max-w-[740px] bg-white dark:bg-[#0A0F1E] border ${palette.border} text-[#0A0A0A] dark:text-[#F1F5F9] shadow-2xl my-auto max-h-[78dvh] sm:max-h-[90dvh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={`px-3 sm:px-6 py-2.5 sm:py-5 border-b border-[#E4E4E7] dark:border-[#1E293B] ${palette.headerBg} flex items-start justify-between gap-2.5 sm:gap-4`}>
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
            <div
              className={`w-8 h-8 sm:w-11 sm:h-11 border ${palette.iconBox} ${palette.accentText} flex items-center justify-center shrink-0 mt-0.5`}
              aria-hidden="true"
            >
              {details ? renderSubjectIcon(details.subjectIcon, 'w-4 h-4 sm:w-5 sm:h-5') : <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />}
            </div>

            <div className="min-w-0">
              <div className={`flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 font-mono-console text-[10px] sm:text-[11px] ${palette.accentText}`}>
                <span>Core {subject.index}</span>
                <span className="opacity-45" aria-hidden="true">·</span>
                <span>{subject.track}</span>
              </div>
              <h3
                id="subject-modal-title"
                className="font-display-walsheim text-[15.5px] sm:text-[24px] font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-[#F1F5F9] leading-tight mt-0.5"
              >
                {subject.name}
              </h3>
              <p className="mt-1 sm:mt-1.5 text-[11.5px] sm:text-[13px] leading-[1.4] sm:leading-[1.5] text-[#3F3F46] dark:text-[#CBD5E1]">
                {subject.summary}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close subject fundamentals popup"
            className="w-8 h-8 sm:w-10 sm:h-10 border border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0C1324] flex items-center justify-center text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Core Formula / Invariant Banner */}
        {details && (
          <div className="px-3 sm:px-6 py-1.5 sm:py-2.5 bg-[#FAFAFA] dark:bg-[#070B16] border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 font-mono-console text-[10px] sm:text-[11.5px]">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[#52525B] dark:text-[#94A3B8] min-w-0">
              <Activity className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${palette.accentText}`} />
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium break-words">
                {details.coreInvariant}
              </span>
            </div>
            <span className="hidden sm:inline text-[10.5px] text-[#6B7280] dark:text-[#94A3B8] shrink-0">
              Basic Fundamentals
            </span>
          </div>
        )}

        {/* 4 Basic Fundamentals Cards with Icons */}
        <div className="p-3 sm:p-6 space-y-2.5 sm:space-y-5">
          {details && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-3">
              {details.fundamentals.map((item) => (
                <div
                  key={item.title}
                  className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-2.5 sm:p-4 flex items-start gap-2 sm:gap-3"
                >
                  <div
                    className={`w-6 h-6 sm:w-8 sm:h-8 border ${palette.iconBox} ${palette.accentText} flex items-center justify-center shrink-0 mt-0.5`}
                    aria-hidden="true"
                  >
                    {renderFundamentalIcon(item.icon, 'w-3.5 h-3.5 sm:w-4 sm:h-4')}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[12px] sm:text-[13px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] leading-snug">
                      {item.title}
                    </div>
                    <p className="mt-0.5 sm:mt-1 text-[11px] sm:text-[12.5px] leading-[1.4] sm:leading-[1.5] text-[#52525B] dark:text-[#94A3B8]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Syllabus Focus Topics */}
          <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] pt-2.5 sm:pt-4 flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-1 font-mono-console text-[10px] sm:text-[11.5px]">
            <span className="text-[#6B7280] dark:text-[#94A3B8]">Core Topics:</span>
            {subject.concepts.map((concept, idx) => (
              <span key={concept} className="text-[#0A0A0A] dark:text-[#E2E8F0]">
                {concept}
                {idx < subject.concepts.length - 1 ? ' ·' : ''}
              </span>
            ))}
          </div>
        </div>

        {/* Modal Footer Prev / Next Subject Navigation */}
        <div className="px-3 sm:px-6 py-2 sm:py-3 bg-[#FAFAFA] dark:bg-[#070B16] border-t border-[#E4E4E7] dark:border-[#1E293B] flex items-center justify-between gap-2 sm:gap-3 font-mono-console text-[11px] sm:text-[11.5px]">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-1 px-2.5 min-h-[32px] sm:min-h-0 sm:h-8 border border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#CBD5E1] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="sm:hidden">Prev</span>
                <span className="hidden sm:inline">Prev Subject</span>
              </button>
            )}
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-1 px-2.5 min-h-[32px] sm:min-h-0 sm:h-8 border border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#CBD5E1] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer"
              >
                <span className="sm:hidden">Next</span>
                <span className="hidden sm:inline">Next Subject</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 min-h-[32px] sm:min-h-0 sm:h-8 bg-[#0A0A0A] dark:bg-[#F1F5F9] text-white dark:text-[#050811] font-medium cursor-pointer hover:opacity-85 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
