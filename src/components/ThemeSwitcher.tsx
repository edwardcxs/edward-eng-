import { Moon, Sun } from 'lucide-react';
import type { PortfolioTheme } from '../hooks/useTheme';

interface ThemeSwitcherProps {
  theme: PortfolioTheme;
  onSelectTheme: (next: PortfolioTheme) => void;
}

export default function ThemeSwitcher({ theme, onSelectTheme }: ThemeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Color theme switcher"
      className="inline-flex items-center p-0.5 rounded-[8px] border border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0A0F1E] shrink-0"
    >
      <button
        type="button"
        onClick={() => onSelectTheme('paper')}
        aria-pressed={theme === 'paper'}
        className={`inline-flex items-center gap-1.5 px-2.5 min-h-[38px] sm:min-h-[30px] rounded-[6px] text-[11.5px] font-mono-console transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          theme === 'paper'
            ? 'bg-white text-[#0A0A0A] shadow-xs font-medium'
            : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
        }`}
      >
        <Sun className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
        <span>Paper</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTheme('deep-space')}
        aria-pressed={theme === 'deep-space'}
        className={`inline-flex items-center gap-1.5 px-2.5 min-h-[38px] sm:min-h-[30px] rounded-[6px] text-[11.5px] font-mono-console transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          theme === 'deep-space'
            ? 'bg-[#111A30] text-[#F1F5F9] border border-[#2D3B55] font-medium'
            : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
        }`}
      >
        <Moon className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
        <span>Deep Space</span>
      </button>
    </div>
  );
}
