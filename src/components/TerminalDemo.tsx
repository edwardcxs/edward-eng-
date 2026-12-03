import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AnimatedSpan, Terminal, TypingAnimation } from './ui/terminal';
import {
  CSE_PROJECTS,
  CURRICULUM_SUBJECTS,
  THEME_PILLARS,
} from '../data/portfolioData';

export function TerminalDemo() {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText('npx edwardcxs');
      setCopiedCmd(true);
      window.setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('eddykindo@gmail.com');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <Terminal
      title="zsh — setup"
      startOnView={false}
      className="min-h-[390px] sm:min-h-[420px]"
      headerActions={
        <button
          type="button"
          onClick={handleCopyCommand}
          aria-label="Copy npx edwardcxs command"
          className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-[6px] border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] font-mono-console text-[10.5px] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] hover:border-[#A1A1AA] dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer shrink-0"
        >
          {copiedCmd ? (
            <>
              <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      }
    >
      <TypingAnimation
        delay={220}
        duration={65}
        prefix={
          <span className="select-none mr-1.5">
            <span className="text-emerald-600 dark:text-emerald-400">➜</span>{' '}
            <span className="text-[#0066CC] dark:text-[#38BDF8]">~</span>
          </span>
        }
      >
        npx edwardcxs
      </TypingAnimation>

      <AnimatedSpan delay={60} className="text-emerald-600 dark:text-emerald-400">
        ✔ Resolved edwardcxs@2.6.0 (edwardkindo.in)
      </AnimatedSpan>

      <AnimatedSpan delay={50} className="text-emerald-600 dark:text-emerald-400">
        ✔ Indexed {CURRICULUM_SUBJECTS.length} CSE subjects across {THEME_PILLARS.length} tracks
      </AnimatedSpan>

      <AnimatedSpan delay={50} className="text-emerald-600 dark:text-emerald-400">
        ✔ Mounted {CSE_PROJECTS.length} C11 systems builds &amp; lab
      </AnimatedSpan>

      <AnimatedSpan delay={80} className="my-1">
        <div className="rounded-[10px] border border-[#E4E4E7] dark:border-[#1E293B] bg-white/90 dark:bg-[#0C1324]/90 p-3 grid gap-y-1.5 whitespace-normal">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">
              Edward Kindo
            </span>
            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] text-[10.5px]">
              @edwardcxs
            </span>
          </div>
          <div className="text-[#52525B] dark:text-[#94A3B8] text-[11px]">
            CS &amp; Engineering · Creative Developer
          </div>
          <div className="pt-1 mt-0.5 border-t border-[#E4E4E7] dark:border-[#1E293B] grid gap-y-1 text-[11px]">
            <div className="flex items-baseline gap-2">
              <span className="w-12 shrink-0 text-[#6B7280] dark:text-[#64748B]">stack</span>
              <span className="text-[#0A0A0A] dark:text-[#E2E8F0]">
                C11 · C++ · Java · Python · TS · Verilog
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="w-12 shrink-0 text-[#6B7280] dark:text-[#64748B]">web</span>
              <a
                href="https://www.edwardkindo.in"
                target="_blank"
                rel="noreferrer"
                className="text-[#0066CC] dark:text-[#38BDF8] hover:underline truncate"
              >
                edwardkindo.in
              </a>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="w-12 shrink-0 text-[#6B7280] dark:text-[#64748B]">github</span>
              <a
                href="https://github.com/edwardkindo"
                target="_blank"
                rel="noreferrer"
                className="text-[#0066CC] dark:text-[#38BDF8] hover:underline truncate"
              >
                github.com/edwardkindo
              </a>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="w-12 shrink-0 text-[#6B7280] dark:text-[#64748B]">email</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="text-left text-[#0A0A0A] dark:text-[#E2E8F0] hover:text-[#0066CC] dark:hover:text-[#38BDF8] transition-colors cursor-pointer truncate"
                title="Copy email address"
              >
                {copiedEmail ? 'eddykindo@gmail.com (copied)' : 'eddykindo@gmail.com'}
              </button>
            </div>
          </div>
        </div>
      </AnimatedSpan>

      <AnimatedSpan delay={70} className="mt-3 pt-3 border-t border-[#E4E4E7] dark:border-[#1E293B]">
        <span className="inline-flex items-center select-none">
          <span className="text-emerald-600 dark:text-emerald-400">➜</span>
          <span className="ml-1.5 text-[#0066CC] dark:text-[#38BDF8]">~</span>
          <span
            className="inline-block w-[8px] h-[1.15em] ml-2 translate-y-[1px] border-[1.5px] border-[#0077E6] dark:border-[#38BDF8] bg-[#0077E6]/20 dark:bg-[#38BDF8]/20 rounded-[1px] animate-cursor-blink"
            aria-hidden="true"
          />
        </span>
      </AnimatedSpan>
    </Terminal>
  );
}
