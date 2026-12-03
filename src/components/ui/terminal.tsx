import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { motion, useInView } from 'motion/react';
import { RotateCcw } from 'lucide-react';

interface SequenceContextValue {
  completeItem: (index: number) => void;
  activeIndex: number;
  sequenceStarted: boolean;
}

const SequenceContext = createContext<SequenceContextValue | null>(null);
const ItemIndexContext = createContext<number | null>(null);

function useSequence() {
  return useContext(SequenceContext);
}

function useItemIndex() {
  return useContext(ItemIndexContext);
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export interface AnimatedSpanProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function AnimatedSpan({
  children,
  delay = 0,
  className = '',
}: AnimatedSpanProps) {
  const sequence = useSequence();
  const itemIndex = useItemIndex();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [started, setStarted] = useState(false);
  const completedRef = useRef(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(ref, { amount: 0.2, once: true });

  const shouldAnimate = sequence
    ? sequence.sequenceStarted &&
      itemIndex !== null &&
      sequence.activeIndex >= itemIndex
    : isInView;

  useEffect(() => {
    if (!shouldAnimate || started) return;
    const timer = window.setTimeout(() => {
      setStarted(true);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [shouldAnimate, started, delay]);

  useEffect(() => {
    if (!sequence || itemIndex === null || completedRef.current) return;
    if (!started) return;
    if (sequence.activeIndex !== itemIndex) return;

    const stepDelay = prefersReducedMotion ? 0 : 120;
    const timer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        sequence.completeItem(itemIndex);
      }
    }, stepDelay);

    return () => window.clearTimeout(timer);
  }, [sequence, itemIndex, started, prefersReducedMotion]);

  const visible = prefersReducedMotion ? shouldAnimate : started;

  return (
    <motion.div
      ref={ref}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`grid text-[11.5px] sm:text-[12.5px] font-normal tracking-tight ${className}`}
    >
      {children}
    </motion.div>
  );
}

export interface TypingAnimationProps {
  children: string;
  prefix?: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
}

export function TypingAnimation({
  children,
  prefix,
  className = '',
  duration = 28,
  delay = 0,
}: TypingAnimationProps) {
  const sequence = useSequence();
  const itemIndex = useItemIndex();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayedText, setDisplayedText] = useState('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const completedRef = useRef(false);
  const sequenceRef = useRef(sequence);
  sequenceRef.current = sequence;
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { amount: 0.2, once: true });

  const canStart = sequence
    ? sequence.sequenceStarted &&
      itemIndex !== null &&
      sequence.activeIndex >= itemIndex
    : isInView;

  useEffect(() => {
    if (!canStart || started) return;
    if (delay <= 0) {
      setStarted(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setStarted(true);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [canStart, started, delay]);

  useEffect(() => {
    if (!started) return;

    if (prefersReducedMotion) {
      setDisplayedText(children);
      setFinished(true);
      const seq = sequenceRef.current;
      if (seq && itemIndex !== null && !completedRef.current) {
        completedRef.current = true;
        seq.completeItem(itemIndex);
      }
      return;
    }

    let i = 0;
    setDisplayedText('');
    setFinished(false);

    const interval = window.setInterval(() => {
      i += 1;
      if (i <= children.length) {
        setDisplayedText(children.slice(0, i));
      } else {
        window.clearInterval(interval);
        setFinished(true);
        const seq = sequenceRef.current;
        if (seq && itemIndex !== null && !completedRef.current) {
          completedRef.current = true;
          seq.completeItem(itemIndex);
        }
      }
    }, duration);

    return () => window.clearInterval(interval);
  }, [children, duration, started, prefersReducedMotion, itemIndex]);

  const isCurrentlyTyping = canStart && !finished;

  return (
    <span
      ref={ref}
      className={`block min-h-[1.5em] text-[11.5px] sm:text-[12.5px] font-normal tracking-tight ${className}`}
    >
      {canStart && prefix}
      {displayedText}
      {isCurrentlyTyping && (
        <span
          className="inline-block w-[7px] h-[1.05em] ml-0.5 align-middle bg-[#0077E6] dark:bg-[#38BDF8] animate-cursor-blink"
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export interface TerminalProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
  sequence?: boolean;
  startOnView?: boolean;
  title?: string;
  headerActions?: ReactNode;
  footer?: ReactNode;
  onSequenceComplete?: () => void;
  onReplay?: () => void;
  preClassName?: string;
  preRef?: RefObject<HTMLPreElement | null>;
  onBodyClick?: () => void;
}

export function Terminal({
  children,
  className = '',
  sequence = true,
  startOnView = true,
  title = 'zsh — setup',
  headerActions,
  footer,
  onSequenceComplete,
  onReplay,
  preClassName = '',
  preRef,
  onBodyClick,
  ...props
}: TerminalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { amount: 0.25, once: true });
  const [activeIndex, setActiveIndex] = useState(0);
  const [replayCount, setReplayCount] = useState(0);
  const completedNotifiedRef = useRef(false);
  const onSequenceCompleteRef = useRef(onSequenceComplete);
  onSequenceCompleteRef.current = onSequenceComplete;

  const sequenceStarted = startOnView ? isInView : true;
  const childArray = Children.toArray(children);
  const itemCount = childArray.length;

  useEffect(() => {
    if (!sequence) {
      if (!completedNotifiedRef.current) {
        completedNotifiedRef.current = true;
        onSequenceCompleteRef.current?.();
      }
      return;
    }

    if (sequenceStarted && itemCount > 0 && activeIndex >= itemCount && !completedNotifiedRef.current) {
      completedNotifiedRef.current = true;
      onSequenceCompleteRef.current?.();
    }
  }, [sequence, sequenceStarted, itemCount, activeIndex]);

  const completeItem = useCallback((index: number) => {
    setActiveIndex((current) => (current === index ? current + 1 : current));
  }, []);

  const contextValue = useMemo<SequenceContextValue>(
    () => ({
      activeIndex,
      sequenceStarted,
      completeItem,
    }),
    [activeIndex, sequenceStarted, completeItem]
  );

  const handleReplay = () => {
    completedNotifiedRef.current = false;
    setActiveIndex(0);
    setReplayCount((prev) => prev + 1);
    onReplay?.();
  };

  const renderedChildren = useMemo(() => {
    if (!sequence) return children;
    return childArray.map((child, index) => {
      if (!isValidElement(child)) return child;
      return (
        <ItemIndexContext.Provider key={`${replayCount}-${index}`} value={index}>
          {child}
        </ItemIndexContext.Provider>
      );
    });
  }, [children, childArray, sequence, replayCount]);

  return (
    <div
      ref={containerRef}
      className={`z-0 w-full rounded-[14px] border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] shadow-[0_14px_38px_-18px_rgba(10,10,10,0.14)] dark:shadow-[0_18px_46px_-18px_rgba(0,0,0,0.75)] overflow-hidden flex flex-col ${className}`}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] px-4 py-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444] shrink-0" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B] shrink-0" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
          <span className="ml-2 font-mono-console text-[11px] text-[#6B7280] dark:text-[#94A3B8] truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerActions}
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay terminal animation"
            className="inline-flex items-center gap-1.5 px-2.5 min-h-[28px] rounded-[6px] border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] font-mono-console text-[10.5px] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] hover:border-[#A1A1AA] dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay</span>
          </button>
        </div>
      </div>

      <pre
        ref={preRef}
        onClick={onBodyClick}
        className={`p-4 sm:p-5 overflow-x-auto no-scrollbar flex-1 ${preClassName}`}
      >
        <code className="grid gap-y-1.5 font-mono-console leading-[1.55] text-[#0A0A0A] dark:text-[#F1F5F9]">
          {sequence ? (
            <SequenceContext.Provider value={contextValue}>
              {renderedChildren}
            </SequenceContext.Provider>
          ) : (
            renderedChildren
          )}
          {footer}
        </code>
      </pre>
    </div>
  );
}
