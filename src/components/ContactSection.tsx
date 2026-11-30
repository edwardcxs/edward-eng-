import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function ContactSection() {
  const [copiedKey, setCopiedKey] = useState<'email' | 'github' | null>(null);

  const copyValue = async (key: 'email' | 'github', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <section
      id="contact"
      className="py-12 sm:py-16 md:py-20 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA]/60 dark:bg-[#070B16] scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left: Concise Heading */}
          <div className="lg:col-span-6 min-w-0">
            <div className="font-mono-console text-[11px] sm:text-[12px] text-[#0066CC] dark:text-[#38BDF8] mb-2">
              Contact · Open to Internships &amp; Research
            </div>
            <h2 className="font-display-walsheim text-[26px] sm:text-[32px] font-medium leading-[1.12] tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Let&apos;s build something together.
            </h2>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8] max-w-[480px]">
              Available for software engineering, systems, compiler, and AI/ML opportunities.
              Reach out directly via email or GitHub.
            </p>
          </div>

          {/* Right: Compact Direct Channels */}
          <div className="lg:col-span-6 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-console text-[11px]">
              <button
                type="button"
                onClick={() => copyValue('email', 'eddykindo@gmail.com')}
                className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3.5 min-h-[54px] text-left flex items-center justify-between gap-2 hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[#6B7280] dark:text-[#94A3B8]">Email (click to copy)</div>
                  <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5 truncate font-medium">
                    eddykindo@gmail.com
                  </div>
                </div>
                {copiedKey === 'email' ? (
                  <Check className="w-4 h-4 text-[#047857] dark:text-[#34D399] shrink-0" />
                ) : (
                  <Copy className="w-4 h-4 text-[#52525B] dark:text-[#94A3B8] shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => copyValue('github', 'github.com/edwardkindo')}
                className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3.5 min-h-[54px] text-left flex items-center justify-between gap-2 hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[#6B7280] dark:text-[#94A3B8]">GitHub (click to copy)</div>
                  <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5 truncate font-medium">
                    github.com/edwardkindo
                  </div>
                </div>
                {copiedKey === 'github' ? (
                  <Check className="w-4 h-4 text-[#047857] dark:text-[#34D399] shrink-0" />
                ) : (
                  <Copy className="w-4 h-4 text-[#52525B] dark:text-[#94A3B8] shrink-0" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
