import { useState, useEffect } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const [copiedKey, setCopiedKey] = useState<'email' | 'github' | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyValue = async (type: 'email' | 'github', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(type);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-white dark:bg-[#0A0F1E] border border-[#0077E6] dark:border-[#38BDF8] text-[#0A0A0A] dark:text-[#F1F5F9] shadow-xl my-auto max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#FAFAFA] dark:bg-[#070B16] border-b border-[#E4E4E7] dark:border-[#1E293B] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono-console text-[11px] text-[#0066CC] dark:text-[#38BDF8] truncate">
              Edward Kindo · B.S. Computer Science &amp; Engineering
            </div>
            <h3
              id="contact-modal-title"
              className="font-display-walsheim text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F1F5F9]"
            >
              Get in Touch
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="w-11 h-11 sm:w-9 sm:h-9 border border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0C1324] flex items-center justify-center text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-3 font-mono-console text-[11.5px]">
          <button
            type="button"
            onClick={() => copyValue('email', 'eddykindo@gmail.com')}
            className="w-full border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3.5 min-h-[56px] text-left flex items-center justify-between gap-3 hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[#6B7280] dark:text-[#94A3B8] text-[11px]">Email (click to copy)</div>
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
            className="w-full border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3.5 min-h-[56px] text-left flex items-center justify-between gap-3 hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] transition-colors cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-[#6B7280] dark:text-[#94A3B8] text-[11px]">GitHub (click to copy)</div>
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
  );
}
