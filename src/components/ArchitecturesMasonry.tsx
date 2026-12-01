import { useState, useEffect } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { CSE_PROJECTS, type CseProject } from '../data/portfolioData';

const SUBJECT_FILTERS = [
  'All',
  'Computer Networks',
  'Digital Logic & COA',
  'Data Structures',
  'Algorithms & DAA',
  'Operating Systems',
  'Compiler Design & TOC',
] as const;

type FilterSubject = (typeof SUBJECT_FILTERS)[number];

function ProjectSchematic({ type }: { type: CseProject['schematicType'] }) {
  switch (type) {
    case 'stopwait':
      return (
        <div className="w-full h-full bg-[#FAFAFA] dark:bg-[#070B16] p-5 sm:p-6 flex flex-col justify-center font-mono-console text-[10.5px] sm:text-[11px] text-[#52525B] dark:text-[#94A3B8] space-y-2">
          <div className="text-[#0066CC] dark:text-[#38BDF8]">$ gcc stop_and_wait.c -o saw && ./saw</div>
          <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0C1324] p-3 space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">TX Frame #1 (seq=0) -&gt;</span>
              <span className="text-[#047857] dark:text-[#34D399] font-medium">ACK(1)</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">TX Frame #2 (seq=1) -&gt;</span>
              <span className="text-[#DC2626] dark:text-[#F87171] font-medium">TIMEOUT</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">Retry Frame #2 (seq=1) -&gt;</span>
              <span className="text-[#047857] dark:text-[#34D399] font-medium">ACK(0)</span>
            </div>
          </div>
        </div>
      );

    case 'fulladder':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full bg-[#FAFAFA] dark:bg-[#070B16]" aria-hidden="true">
          <line x1="55" y1="95" x2="140" y2="95" stroke="var(--svg-stroke)" strokeWidth="1.3" />
          <line x1="55" y1="135" x2="140" y2="135" stroke="var(--svg-stroke)" strokeWidth="1.3" />
          <line x1="55" y1="185" x2="140" y2="185" stroke="var(--svg-accent)" strokeWidth="1.4" />
          <line x1="260" y1="115" x2="345" y2="115" stroke="var(--svg-emerald)" strokeWidth="1.6" />
          <line x1="260" y1="175" x2="345" y2="175" stroke="var(--svg-accent)" strokeWidth="1.6" />
          <rect x="140" y="75" width="120" height="130" fill="var(--svg-node-active)" stroke="var(--svg-accent)" strokeWidth="1.4" />
          <text x="200" y="130" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            FULL ADDER
          </text>
          <text x="200" y="150" textAnchor="middle" fill="var(--svg-accent-text)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            S = A ^ B ^ Cin
          </text>
          <text x="200" y="166" textAnchor="middle" fill="var(--svg-muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            Cout = AB + Cin(A^B)
          </text>
          <text x="45" y="99" textAnchor="end" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">A</text>
          <text x="45" y="139" textAnchor="end" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">B</text>
          <text x="45" y="189" textAnchor="end" fill="var(--svg-accent-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">Cin</text>
          <text x="355" y="119" fill="var(--svg-emerald)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">Sum</text>
          <text x="355" y="179" fill="var(--svg-accent-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">Cout</text>
        </svg>
      );

    case 'stack':
      return (
        <svg viewBox="0 0 400 260" className="w-full h-full bg-[#FAFAFA] dark:bg-[#070B16]" aria-hidden="true">
          <text x="200" y="42" textAnchor="middle" fill="var(--svg-muted)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Infix: (3 + 4) * 2  -&gt;  Postfix: 3 4 + 2 *
          </text>
          {[
            { y: 174, val: 'top[0] = 7 (3 + 4)', active: false },
            { y: 134, val: 'push 2', active: false },
            { y: 94, val: 'pop & mul -> 14', active: true },
          ].map((slot) => (
            <g key={slot.val}>
              <rect
                x="110"
                y={slot.y}
                width="180"
                height="30"
                fill={slot.active ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={slot.active ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text x="200" y={slot.y + 19} textAnchor="middle" fill="var(--svg-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {slot.val}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'dijkstra':
      return (
        <svg viewBox="0 0 400 240" className="w-full h-full bg-[#FAFAFA] dark:bg-[#070B16]" aria-hidden="true">
          <line x1="70" y1="130" x2="180" y2="75" stroke="var(--svg-accent)" strokeWidth="2" />
          <line x1="180" y1="75" x2="320" y2="115" stroke="var(--svg-accent)" strokeWidth="2" />
          <line x1="70" y1="130" x2="195" y2="175" stroke="var(--svg-border)" strokeWidth="1.2" strokeDasharray="4 3" />
          <line x1="195" y1="175" x2="320" y2="115" stroke="var(--svg-border)" strokeWidth="1.2" strokeDasharray="4 3" />
          {[
            { x: 70, y: 130, t: '0: d=0' },
            { x: 180, y: 75, t: '1: d=4' },
            { x: 195, y: 175, t: '2: d=7' },
            { x: 320, y: 115, t: '3: d=6' },
          ].map((n) => (
            <g key={n.t} transform={`translate(${n.x},${n.y})`}>
              <rect x="-32" y="-13" width="64" height="26" fill="var(--svg-card)" stroke="var(--svg-accent)" strokeWidth="1.2" />
              <text x="0" y="4" textAnchor="middle" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                {n.t}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'scheduler':
      return (
        <svg viewBox="0 0 400 260" className="w-full h-full bg-[#FAFAFA] dark:bg-[#070B16]" aria-hidden="true">
          <text x="40" y="64" fill="var(--svg-muted)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Round-Robin Gantt Timeline (q = 2 ms)
          </text>
          {[
            { x: 40, w: 64, p: 'P1', t: '0..2', hi: true },
            { x: 104, w: 64, p: 'P2', t: '2..4', hi: false },
            { x: 168, w: 64, p: 'P3', t: '4..6', hi: false },
            { x: 232, w: 64, p: 'P1', t: '6..8', hi: true },
            { x: 296, w: 64, p: 'P2', t: '8..9', hi: false },
          ].map((blk) => (
            <g key={blk.t}>
              <rect
                x={blk.x}
                y="88"
                width={blk.w}
                height="48"
                fill={blk.hi ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={blk.hi ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text x={blk.x + blk.w / 2} y="114" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                {blk.p}
              </text>
              <text x={blk.x + blk.w / 2} y="152" textAnchor="middle" fill="var(--svg-muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                {blk.t}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'parser':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full bg-[#FAFAFA] dark:bg-[#070B16]" aria-hidden="true">
          <line x1="200" y1="68" x2="115" y2="140" stroke="var(--svg-accent)" strokeWidth="1.4" />
          <line x1="200" y1="68" x2="285" y2="140" stroke="var(--svg-accent)" strokeWidth="1.4" />
          <line x1="285" y1="140" x2="235" y2="212" stroke="var(--svg-stroke)" strokeWidth="1.2" />
          <line x1="285" y1="140" x2="335" y2="212" stroke="var(--svg-stroke)" strokeWidth="1.2" />
          {[
            { x: 200, y: 68, t: 'expr (+)', active: true },
            { x: 115, y: 140, t: 'factor (3)', active: false },
            { x: 285, y: 140, t: 'term (*)', active: true },
            { x: 235, y: 212, t: '4', active: false },
            { x: 335, y: 212, t: '5', active: false },
          ].map((node) => (
            <g key={node.t} transform={`translate(${node.x},${node.y})`}>
              <rect
                x="-40"
                y="-14"
                width="80"
                height="28"
                fill={node.active ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={node.active ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text x="0" y="4" textAnchor="middle" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
                {node.t}
              </text>
            </g>
          ))}
        </svg>
      );
  }
}

export default function ArchitecturesMasonry() {
  const [filter, setFilter] = useState<FilterSubject>('All');
  const [activeProject, setActiveProject] = useState<CseProject | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const visibleProjects =
    filter === 'All'
      ? CSE_PROJECTS
      : CSE_PROJECTS.filter((p) => p.subject === filter);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
      }
    };
    if (activeProject) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeProject]);

  const copySnippet = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <section id="projects" className="py-12 sm:py-20 md:py-[120px] border-b border-[#E4E4E7] dark:border-[#1E293B]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-10">
          <div className="max-w-[660px]">
            <h2 className="font-display-walsheim text-[26px] sm:text-[34px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Academic builds &amp; systems projects.
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8]">
              Clean, self-contained C11 lab implementations—from Stop-and-Wait ARQ
              and Full Adder circuits to Dijkstra shortest paths, stacks, schedulers,
              and recursive-descent parsing. Click any card to inspect the C source code.
            </p>
          </div>
        </div>

        {/* Subject Filter Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 sm:overflow-visible sm:flex-wrap no-scrollbar mb-5 sm:mb-8"
          role="tablist"
          aria-label="Filter projects by CSE subject"
        >
          {SUBJECT_FILTERS.map((cat) => {
            const isActive = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(cat)}
                className={`min-h-[40px] sm:min-h-0 sm:h-[32px] px-3.5 sm:px-3 rounded-[8px] text-[12px] font-medium transition-opacity duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811]'
                    : 'bg-[#F4F4F5] dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] border border-[#E4E4E7] dark:border-[#1E293B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Masonry of CSE Projects: 0px radius, 0px gap, media-top-bleed with theme bottom fade */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-0 border-t border-l border-[#E4E4E7] dark:border-[#1E293B]">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="break-inside-avoid border-r border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] group"
            >
              <button
                type="button"
                onClick={() => {
                  setCopiedCode(false);
                  setActiveProject(project);
                }}
                className="w-full text-left block relative cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0077E6] dark:focus-visible:outline-[#38BDF8] focus-visible:outline-offset-[-2px]"
              >
                {/* Media Top Bleed */}
                <div className={`w-full ${project.aspectClass} overflow-hidden relative bg-[#FAFAFA] dark:bg-[#070B16]`}>
                  <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.02]">
                    <ProjectSchematic type={project.schematicType} />
                  </div>

                  {/* Measured Bottom Scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none bg-gradient-to-b from-transparent to-white dark:to-[#0A0F1E]" />

                  <div className="absolute top-3 right-3 w-7 h-7 bg-white/90 dark:bg-[#0C1324]/90 border border-[#D4D4D8] dark:border-[#1E293B] flex items-center justify-center text-[#52525B] dark:text-[#94A3B8] group-hover:text-[#0A0A0A] dark:group-hover:text-[#F1F5F9] group-hover:border-[#0077E6] dark:group-hover:border-[#38BDF8] transition-colors">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>

                {/* Caption & Unboxed Metadata */}
                <div className="p-4 sm:p-5 bg-white dark:bg-[#0A0F1E]">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-console text-[#52525B] dark:text-[#94A3B8] tabular-nums">
                    <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{project.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{project.primaryMetric}</span>
                  </div>
                  <h3 className="mt-2 font-display-walsheim text-[18px] sm:text-[20px] font-medium leading-[1.2] tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F1F5F9] group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-[1.5] text-[#52525B] dark:text-[#94A3B8]">
                    {project.summary}
                  </p>
                </div>
              </button>
            </article>
          ))}
        </div>
      </div>

      {/* Compact Project Deep-Dive Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-black/45 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-[360px] sm:max-w-[640px] bg-white dark:bg-[#0A0F1E] border border-[#0077E6] dark:border-[#38BDF8] text-[#0A0A0A] dark:text-[#F1F5F9] shadow-xl my-auto max-h-[78dvh] sm:max-h-[84dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[#FAFAFA] dark:bg-[#070B16] border-b border-[#E4E4E7] dark:border-[#1E293B] px-3 sm:px-5 py-2.5 sm:py-3 flex items-start justify-between gap-2.5 sm:gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] font-mono-console text-[#52525B] dark:text-[#94A3B8]">
                  <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{activeProject.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.courseContext}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.year}</span>
                </div>
                <h3
                  id="project-modal-title"
                  className="mt-0.5 sm:mt-1 font-display-walsheim text-[15.5px] sm:text-[21px] font-medium tracking-[-0.025em] text-[#0A0A0A] dark:text-[#F1F5F9] leading-[1.2]"
                >
                  {activeProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project deep-dive"
                className="w-8 h-8 sm:w-9 sm:h-9 border border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0C1324] flex items-center justify-center text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] hover:border-[#0A0A0A] dark:hover:border-[#38BDF8] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-3 sm:p-5 space-y-3 sm:space-y-5">
              {/* Outcomes Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-l border-[#E4E4E7] dark:border-[#1E293B]">
                {activeProject.outcomes.map((o) => (
                  <div key={o.label} className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-2 sm:p-3">
                    <div className="text-[9.5px] sm:text-[10.5px] font-mono-console text-[#6B7280] dark:text-[#94A3B8]">{o.label}</div>
                    <div className="mt-0.5 sm:mt-1 font-display-walsheim text-[13.5px] sm:text-[18px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] tabular-nums">
                      {o.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Constraints & Implementation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
                <div className="min-w-0">
                  <h4 className="text-[10.5px] sm:text-[11.5px] font-mono-console text-[#6B7280] dark:text-[#94A3B8] mb-1.5 sm:mb-2">
                    Problem Constraints
                  </h4>
                  <ul className="space-y-1 sm:space-y-1.5 text-[11.5px] sm:text-[12.5px] leading-[1.4] sm:leading-[1.5] text-[#3F3F46] dark:text-[#CBD5E1]">
                    {activeProject.constraints.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 sm:gap-2">
                        <span className="text-[#A1A1AA] dark:text-[#64748B] font-mono-console shrink-0" aria-hidden="true">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="min-w-0">
                  <h4 className="text-[10.5px] sm:text-[11.5px] font-mono-console text-[#0066CC] dark:text-[#38BDF8] mb-1.5 sm:mb-2">
                    Engineering Implementation
                  </h4>
                  <ul className="space-y-1 sm:space-y-1.5 text-[11.5px] sm:text-[12.5px] leading-[1.4] sm:leading-[1.5] text-[#0A0A0A] dark:text-[#F1F5F9]">
                    {activeProject.implementationNotes.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 sm:gap-2">
                        <span className="text-[#0066CC] dark:text-[#38BDF8] font-mono-console shrink-0" aria-hidden="true">
                          +
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Source Excerpt */}
              <div className="min-w-0 border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]">
                <div className="px-2.5 sm:px-3 py-1.5 sm:py-2 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-console text-[10px] sm:text-[11px] text-[#52525B] dark:text-[#94A3B8] truncate">
                    {activeProject.codeTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => copySnippet(activeProject.codeSnippet)}
                    className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 min-h-[28px] sm:min-h-0 text-[10px] sm:text-[11px] font-mono-console text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer shrink-0"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#047857] dark:text-[#34D399]" />
                        <span className="text-[#047857] dark:text-[#34D399] font-medium">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-2.5 sm:p-3 font-mono-console text-[10px] sm:text-[11px] leading-[1.45] sm:leading-[1.55] text-[#18181B] dark:text-[#E2E8F0] overflow-auto max-h-[140px] sm:max-h-[210px]">
                  <code>{activeProject.codeSnippet}</code>
                </pre>
              </div>

              {/* Tech Stack (Unboxed typographic list) */}
              <div className="pt-2 sm:pt-2.5 border-t border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                <div className="text-[10.5px] sm:text-[11.5px] font-mono-console text-[#52525B] dark:text-[#94A3B8]">
                  Stack:{' '}
                  <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">
                    {activeProject.stack.join(' · ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] rounded-[8px] min-h-[32px] sm:min-h-0 sm:h-[30px] px-3 text-[11px] sm:text-[12px] font-medium hover:opacity-85 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
