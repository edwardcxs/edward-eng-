import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import {
  Binary,
  Braces,
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  GitBranch,
  Network,
  Play,
  Terminal,
} from 'lucide-react';
import { REPL_RESPONSES } from '../data/portfolioData';
import type { PortfolioTheme } from '../hooks/useTheme';
import type { SandboxTab } from './HeroCanvas';
import {
  SHELL_HOME,
  autocompleteShellInput,
  executeShellInput,
  formatPromptPath,
} from '../utils/cseShell';
import ThemeSwitcher from './ThemeSwitcher';
import LogicGatesVisualizer from './playground/LogicGatesVisualizer';
import NetworksVisualizer from './playground/NetworksVisualizer';
import AlgorithmsVisualizer from './playground/AlgorithmsVisualizer';
import DataStructuresVisualizer from './playground/DataStructuresVisualizer';
import ParsingVisualizer from './playground/ParsingVisualizer';

interface ConsoleEntry {
  id: number;
  promptPath: string;
  command: string;
  output: string[];
}

interface FullPageSandboxProps {
  initialTab: SandboxTab;
  onBack: () => void;
  theme: PortfolioTheme;
  onSelectTheme: (next: PortfolioTheme) => void;
}

const COMPILER_EXAMPLES = [
  {
    id: 'mul4',
    expr: 'let x = (a + b) * 4;',
    ast: 'Assign(x, Mul(Add(a, b), 4))',
    ssa: ['t0 = add a, b', 't1 = shl t0, 2'],
    riscv: ['add  x10, x11, x12', 'slli x10, x10, 2'],
    saved: '-3 ALU Cycles',
  },
  {
    id: 'mul8',
    expr: 'let r = (n - 1) * 8;',
    ast: 'Assign(r, Mul(Sub(n, 1), 8))',
    ssa: ['t0 = sub n, 1', 't1 = shl t0, 3'],
    riscv: ['addi x10, x11, -1', 'slli x10, x10, 3'],
    saved: '-3 ALU Cycles',
  },
  {
    id: 'fma',
    expr: 'let k = (p * 2) + q;',
    ast: 'Assign(k, Add(Mul(p, 2), q))',
    ssa: ['t0 = shl p, 1', 't1 = add t0, q'],
    riscv: ['slli x10, x11, 1', 'add  x10, x10, x12'],
    saved: '-3 ALU Cycles',
  },
] as const;

const PLAYGROUND_TABS = [
  { id: 'logic', label: 'Logic Gates', icon: Cpu },
  { id: 'networks', label: 'Computer Networks', icon: Network },
  { id: 'algorithms', label: 'Algorithms', icon: GitBranch },
  { id: 'datastructures', label: 'Data Structures', icon: Binary },
  { id: 'parsing', label: 'Basic Parsing', icon: Braces },
  { id: 'compiler', label: 'Compiler IR', icon: Code2 },
] as const;

export default function FullPageSandbox({
  initialTab,
  onBack,
  theme,
  onSelectTheme,
}: FullPageSandboxProps) {
  const [activeTab, setActiveTab] = useState<SandboxTab>(initialTab);
  const [highlightPath, setHighlightPath] = useState<boolean>(true);
  const [consoleOpen, setConsoleOpen] = useState<boolean>(true);

  // Shared carry-in bit toggled by header action in Logic mode
  const [bitCin, setBitCin] = useState<0 | 1>(0);

  // Compiler example selector
  const [compIdx, setCompIdx] = useState<number>(0);

  // Interactive CSE Shell state
  const initialCmd =
    initialTab === 'logic'
      ? 'check logic'
      : initialTab === 'networks'
        ? 'ping tcp'
        : initialTab === 'parsing'
          ? 'parse expr'
          : initialTab === 'compiler'
            ? 'compile expr'
            : 'run dijkstra';

  const [cwd, setCwd] = useState<string>(SHELL_HOME);
  const [commandInput, setCommandInput] = useState<string>('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([initialCmd]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [history, setHistory] = useState<ConsoleEntry[]>([
    {
      id: 1,
      promptPath: '~',
      command: initialCmd,
      output: REPL_RESPONSES[initialCmd],
    },
  ]);

  const terminalBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  useEffect(() => {
    if (consoleOpen && terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [history, consoleOpen]);

  const pushReplEntry = (command: string, output: string[]) => {
    setConsoleOpen(true);
    setHistory((prev) => [
      ...prev.slice(-14),
      { id: Date.now() + Math.random(), promptPath: formatPromptPath(cwd), command, output },
    ]);
  };

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const currentPrompt = formatPromptPath(cwd);
    const result = executeShellInput(trimmed, cwd, cmdHistory);
    setCwd(result.cwd);
    setCmdHistory((prev) => [...prev.slice(-29), trimmed]);
    setHistoryCursor(-1);

    if (result.openTab) {
      setActiveTab(result.openTab);
    }

    if (result.clear) {
      setHistory([]);
      return;
    }

    setConsoleOpen(true);
    setHistory((prev) => [
      ...prev.slice(-14),
      {
        id: Date.now() + Math.random(),
        promptPath: currentPrompt,
        command: trimmed,
        output: result.output,
      },
    ]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(commandInput);
    setCommandInput('');
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx =
        historyCursor === -1 ? cmdHistory.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextIdx);
      setCommandInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor === -1) return;
      if (historyCursor >= cmdHistory.length - 1) {
        setHistoryCursor(-1);
        setCommandInput('');
      } else {
        const nextIdx = historyCursor + 1;
        setHistoryCursor(nextIdx);
        setCommandInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const { completed, suggestions } = autocompleteShellInput(commandInput, cwd);
      if (completed !== commandInput) {
        setCommandInput(completed);
      } else if (suggestions.length > 0) {
        pushReplEntry(commandInput || '(tab)', [suggestions.join('  ')]);
      }
    }
  };

  const triggerStep = () => {
    if (activeTab === 'logic') {
      setBitCin((prev) => (prev === 0 ? 1 : 0));
      runCommand('check logic');
    } else if (activeTab === 'networks') {
      runCommand('ping tcp');
    } else if (activeTab === 'datastructures') {
      runCommand('run data-structures');
    } else if (activeTab === 'parsing') {
      runCommand('parse expr');
    } else if (activeTab === 'algorithms') {
      setHighlightPath((prev) => !prev);
      runCommand('run dijkstra');
    } else {
      setCompIdx((prev) => (prev + 1) % COMPILER_EXAMPLES.length);
      runCommand('compile expr');
    }
  };

  const activeComp = COMPILER_EXAMPLES[compIdx];

  return (
    <main className="relative z-10 min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] bg-[#FAFAFA] dark:bg-[#050811] text-[#0A0A0A] dark:text-[#F1F5F9] flex flex-col transition-colors">
      <div className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-7 flex flex-col gap-4">
        {/* Clean Top Page Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display-walsheim text-[18px] sm:text-[20px] font-medium tracking-[-0.02em] text-[#0A0A0A] dark:text-[#F1F5F9] leading-tight">
              CSE Interactive Playground
            </h1>
            <p className="mt-0.5 text-[12px] leading-[1.4] text-[#52525B] dark:text-[#94A3B8] sm:truncate">
              6 interactive labs · Logic Gates, Networks, Algorithms, Data Structures, Parsing &amp; Compiler IR
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <ThemeSwitcher theme={theme} onSelectTheme={onSelectTheme} />

            <button
              type="button"
              onClick={() => setConsoleOpen((o) => !o)}
              className={`min-h-[40px] sm:min-h-0 sm:h-[34px] px-3 rounded-[8px] border text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                consoleOpen
                  ? 'border-[#0077E6]/40 dark:border-[#38BDF8]/40 bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8]'
                  : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Console ({history.length})</span>
              {consoleOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={triggerStep}
              className="bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] rounded-[8px] min-h-[40px] sm:min-h-0 sm:h-[34px] px-3.5 text-[12px] font-medium hover:opacity-85 transition-opacity inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>
                {activeTab === 'logic'
                  ? 'Toggle Carry-In'
                  : activeTab === 'networks'
                    ? 'Ping TCP Stack'
                    : activeTab === 'datastructures'
                      ? 'Run B+ Bench'
                      : activeTab === 'parsing'
                        ? 'Trace Parse'
                        : activeTab === 'algorithms'
                          ? 'Toggle Path'
                          : 'Next IR Example'}
              </span>
            </button>
          </div>
        </div>

        {/* Unified Studio Shell (Single-level elevation) */}
        <div className="border border-[#E4E4E7] dark:border-[#1E293B] rounded-[12px] bg-white dark:bg-[#0A0F1E] shadow-[0_1px_4px_rgba(0,0,0,0.03)] dark:shadow-none overflow-hidden flex flex-col">
          {/* Integrated Lab Tab Strip */}
          <div className="border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5]/70 dark:bg-[#0C1324] px-3 sm:px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {PLAYGROUND_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[7px] text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white dark:bg-[#0A0F1E] text-[#0A0A0A] dark:text-[#F1F5F9] border border-[#D4D4D8] dark:border-[#2D3B55] shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-none'
                      : 'text-[#52525B] dark:text-[#94A3B8] border border-transparent hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] hover:bg-white/60 dark:hover:bg-[#0A0F1E]/60'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-[#0077E6] dark:text-[#38BDF8]' : 'text-[#71717A] dark:text-[#64748B]'
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Full-Width Interactive Stage */}
          <div className="min-w-0 bg-white dark:bg-[#0A0F1E]">
            {activeTab === 'logic' && (
              <LogicGatesVisualizer
                bitCin={bitCin}
                onChangeBitCin={setBitCin}
                onLog={pushReplEntry}
              />
            )}

            {activeTab === 'networks' && <NetworksVisualizer onLog={pushReplEntry} />}

            {activeTab === 'algorithms' && (
              <AlgorithmsVisualizer
                highlightPath={highlightPath}
                onTogglePath={() => setHighlightPath((prev) => !prev)}
                onLog={pushReplEntry}
              />
            )}

            {activeTab === 'datastructures' && (
              <DataStructuresVisualizer onLog={pushReplEntry} />
            )}

            {activeTab === 'parsing' && <ParsingVisualizer onLog={pushReplEntry} />}

            {activeTab === 'compiler' && (
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left 7 Cols: IR & RISC-V Stages */}
                <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-console text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                      AST → SSA IR → RISC-V Lowering
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5 font-mono-console">
                      {COMPILER_EXAMPLES.map((ex, idx) => (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => setCompIdx(idx)}
                          className={`px-2.5 min-h-[38px] sm:min-h-0 sm:py-1 rounded-[6px] border text-[11px] cursor-pointer transition-colors ${
                            idx === compIdx
                              ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                              : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                          }`}
                        >
                          {ex.expr}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono-console text-[12px]">
                    <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-4 space-y-2">
                      <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                        SSA Intermediate Representation
                      </div>
                      {activeComp.ssa.map((line) => (
                        <div key={line} className="text-[#0066CC] dark:text-[#38BDF8]">
                          {line}
                        </div>
                      ))}
                    </div>
                    <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-4 space-y-2">
                      <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                        RISC-V RV32I Assembly
                      </div>
                      {activeComp.riscv.map((line) => (
                        <div key={line} className="text-[#047857] dark:text-[#34D399] font-medium">
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Pass Inspector */}
                <div className="lg:col-span-5 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-4 font-mono-console text-[11.5px]">
                  <div className="space-y-3">
                    <div className="text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">
                      Compiler Pass Summary
                    </div>
                    <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] divide-y divide-[#E4E4E7] dark:divide-[#1E293B]">
                      <div className="px-3.5 py-2.5">
                        <div className="text-[#6B7280] dark:text-[#94A3B8] text-[10.5px]">Parsed AST</div>
                        <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5 break-all">
                          {activeComp.ast}
                        </div>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between">
                        <span className="text-[#6B7280] dark:text-[#94A3B8]">Frontend Parser</span>
                        <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">Pratt LL(1)</span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between">
                        <span className="text-[#6B7280] dark:text-[#94A3B8]">Optimization</span>
                        <span className="text-[#0066CC] dark:text-[#38BDF8]">Strength Reduction</span>
                      </div>
                      <div className="px-3.5 py-2.5 flex justify-between">
                        <span className="text-[#6B7280] dark:text-[#94A3B8]">Register Allocator</span>
                        <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">Chaitin Graph Color</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E4E4E7] dark:border-[#1E293B] flex items-center justify-between">
                    <span className="text-[#52525B] dark:text-[#94A3B8]">Cycle Impact</span>
                    <span className="text-[#047857] dark:text-[#34D399] font-semibold">
                      {activeComp.saved}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Docked Bottom Console */}
          {consoleOpen && (
            <div
              className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col"
              onClick={() => {
                if (!window.getSelection()?.toString()) {
                  inputRef.current?.focus();
                }
              }}
            >
              <div className="px-3 sm:px-4 py-2 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11.5px] font-mono-console text-[#52525B] dark:text-[#94A3B8] min-w-0">
                  <Terminal className="w-3.5 h-3.5 text-[#0077E6] dark:text-[#38BDF8] shrink-0" />
                  <span className="truncate">cse-sh · {formatPromptPath(cwd)}</span>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 font-mono-console">
                  {(
                    ['ls -l', 'pwd', 'tree', 'subjects', 'run os', 'help', 'clear'] as const
                  ).map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        runCommand(cmd);
                      }}
                      className="px-2.5 sm:px-2 min-h-[34px] sm:min-h-0 sm:py-0.5 rounded-[5px] text-[11px] sm:text-[10.5px] bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] hover:border-[#A1A1AA] dark:hover:border-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>

              <div
                ref={terminalBodyRef}
                className="px-4 py-3 overflow-y-auto max-h-[210px] font-mono-console text-[11.5px] leading-[1.55] space-y-2.5"
              >
                {history.length === 0 && (
                  <div className="text-[#6B7280] dark:text-[#94A3B8]">
                    Terminal cleared. Try &quot;ls&quot;, &quot;pwd&quot;, &quot;subjects&quot;, &quot;cd os&quot;, or &quot;help&quot;.
                  </div>
                )}
                {history.map((entry) => (
                  <div key={entry.id} className="space-y-0.5">
                    <div className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium break-words">
                      <span className="text-[#0066CC] dark:text-[#38BDF8]">ekindo@cse-lab</span>
                      <span className="text-[#6B7280] dark:text-[#94A3B8]">
                        :{entry.promptPath}${' '}
                      </span>
                      <span>{entry.command}</span>
                    </div>
                    <div className="text-[#52525B] dark:text-[#CBD5E1] whitespace-pre-wrap overflow-x-auto">
                      {entry.output.map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.includes('Optimal Path') ||
                            line.includes('0 timing violations') ||
                            line.includes('[PASS]')
                              ? 'text-[#047857] dark:text-[#34D399] font-medium'
                              : undefined
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] px-3 sm:px-4 py-2.5 flex items-center gap-2 font-mono-console text-[16px] sm:text-[12px]"
              >
                <span className="text-[#0066CC] dark:text-[#38BDF8] shrink-0 max-w-[96px] sm:max-w-[160px] truncate text-[12px]">
                  {formatPromptPath(cwd)}$
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={commandInput}
                  onChange={(e) => {
                    setCommandInput(e.target.value);
                    setHistoryCursor(-1);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Try ls, pwd, cd os, cat sv39_mmu_walk.c, tree, run dbms, help..."
                  aria-label="Run CSE workbench command"
                  className="w-full min-w-0 bg-transparent text-[16px] sm:text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] placeholder-[#9CA3AF] dark:placeholder-[#64748B] focus:outline-none"
                />
                <span className="w-2 h-4 bg-[#0077E6] dark:bg-[#38BDF8] animate-cursor-blink shrink-0" aria-hidden="true" />
              </form>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
