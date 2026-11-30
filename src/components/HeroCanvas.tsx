import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react';
import { Maximize2, Play, Terminal } from 'lucide-react';
import {
  GRAPH_NODES,
  GRAPH_EDGES,
  REPL_RESPONSES,
  type GraphNode,
} from '../data/portfolioData';
import {
  SHELL_HOME,
  autocompleteShellInput,
  executeShellInput,
  formatPromptPath,
} from '../utils/cseShell';

export type SandboxTab =
  | 'algorithms'
  | 'logic'
  | 'networks'
  | 'datastructures'
  | 'parsing'
  | 'compiler';

interface ConsoleEntry {
  id: number;
  promptPath: string;
  command: string;
  output: string[];
}

interface HeroCanvasProps {
  onOpenFullPage?: (tab: SandboxTab) => void;
}

export default function HeroCanvas({ onOpenFullPage }: HeroCanvasProps) {
  const [activeTab, setActiveTab] = useState<'algorithms' | 'logic' | 'compiler'>('algorithms');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('T');
  const [highlightPath, setHighlightPath] = useState<boolean>(true);

  // Digital Logic interactive Full Adder inputs
  const [bitA, setBitA] = useState<0 | 1>(1);
  const [bitB, setBitB] = useState<0 | 1>(1);
  const [bitCin, setBitCin] = useState<0 | 1>(0);

  const xorAB = (bitA ^ bitB) as 0 | 1;
  const sumBit = (xorAB ^ bitCin) as 0 | 1;
  const coutBit = ((bitA & bitB) | (bitCin & xorAB)) as 0 | 1;

  // Interactive CSE Shell state
  const [cwd, setCwd] = useState<string>(SHELL_HOME);
  const [commandInput, setCommandInput] = useState<string>('');
  const [cmdHistory, setCmdHistory] = useState<string[]>(['whoami', 'run dijkstra']);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [history, setHistory] = useState<ConsoleEntry[]>([
    {
      id: 1,
      promptPath: '~',
      command: 'whoami',
      output: REPL_RESPONSES['whoami'],
    },
    {
      id: 2,
      promptPath: '~',
      command: 'run dijkstra',
      output: REPL_RESPONSES['run dijkstra'],
    },
  ]);

  const terminalBodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [history]);

  const selectedNode: GraphNode =
    GRAPH_NODES.find((n) => n.id === selectedNodeId) ?? GRAPH_NODES[0];

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    const currentPrompt = formatPromptPath(cwd);
    const result = executeShellInput(trimmed, cwd, cmdHistory);
    setCwd(result.cwd);
    setCmdHistory((prev) => [...prev.slice(-29), trimmed]);
    setHistoryCursor(-1);

    if (
      result.openTab &&
      (result.openTab === 'algorithms' ||
        result.openTab === 'logic' ||
        result.openTab === 'compiler')
    ) {
      setActiveTab(result.openTab);
    }

    if (result.clear) {
      setHistory([]);
      return;
    }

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
        setHistory((prev) => [
          ...prev.slice(-14),
          {
            id: Date.now() + Math.random(),
            promptPath: formatPromptPath(cwd),
            command: commandInput || '(tab)',
            output: [suggestions.join('  ')],
          },
        ]);
      }
    }
  };

  const triggerVisualizerAction = () => {
    if (activeTab === 'algorithms') {
      setHighlightPath((prev) => !prev);
      runCommand('run dijkstra');
    } else if (activeTab === 'logic') {
      setBitCin((prev) => (prev === 0 ? 1 : 0));
      runCommand('check logic');
    } else {
      runCommand('compile expr');
    }
  };

  return (
    <section
      id="sandbox"
      className="min-h-[calc(100svh-3.5rem)] sm:min-h-[calc(100svh-4rem)] flex flex-col justify-center py-10 sm:py-16 md:py-20 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#050811] scroll-mt-16"
    >
      <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6">
        {/* Section Header + Trace Shortest Path Control */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-6 sm:mb-9">
          <div className="max-w-[640px]">
            <h2 className="font-display-walsheim text-[26px] sm:text-[34px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Interactive algorithms, logic &amp; compiler sandbox.
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8]">
              Inspect shortest-path graph relaxations, flip combinational logic inputs,
              or trace AST-to-IR lowering alongside an interactive CSE terminal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={triggerVisualizerAction}
              className="bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] rounded-[8px] min-h-[44px] sm:min-h-0 sm:h-[34px] px-4 text-[12.5px] sm:text-[12px] font-medium hover:opacity-85 transition-opacity duration-200 cursor-pointer whitespace-nowrap"
            >
              {activeTab === 'algorithms'
                ? 'Trace Shortest Path'
                : activeTab === 'logic'
                  ? 'Toggle Carry-In Bit'
                  : 'Lower Expression to IR'}
            </button>

            {onOpenFullPage && (
              <button
                type="button"
                onClick={() => onOpenFullPage(activeTab)}
                className="bg-white dark:bg-[#0A0F1E] text-[#0A0A0A] dark:text-[#F1F5F9] border border-[#D4D4D8] dark:border-[#1E293B] rounded-[8px] min-h-[44px] sm:min-h-0 sm:h-[34px] px-3.5 text-[12.5px] sm:text-[12px] font-medium hover:bg-[#F4F4F5] dark:hover:bg-[#111A30] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#0077E6] dark:text-[#38BDF8]" />
                <span>Open Playground</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive CSE Workbench Box */}
        <div className="border border-[#0088EE] dark:border-[#38BDF8]/50 bg-[#FAFAFA] dark:bg-[#070B16] shadow-[0_4px_16px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.45)] overflow-hidden">
          {/* Canvas Chrome Header */}
          <div className="min-h-10 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 font-mono-console text-[12px]">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
              {(
                [
                  { id: 'algorithms', label: 'Algorithms · Dijkstra' },
                  { id: 'logic', label: 'Digital Logic · Full Adder' },
                  { id: 'compiler', label: 'Compiler · AST to IR' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-2.5 min-h-[38px] sm:min-h-0 sm:py-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'bg-[#0088EE]/12 dark:bg-[#38BDF8]/15 text-[#0066CC] dark:text-[#38BDF8] border border-[#0088EE]/40 dark:border-[#38BDF8]/40 font-medium'
                      : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={triggerVisualizerAction}
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] sm:min-h-0 sm:px-2.5 sm:py-1 text-[11px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#1E293B] text-[#0A0A0A] dark:text-[#F1F5F9] hover:bg-[#F4F4F5] dark:hover:bg-[#111A30] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="w-3 h-3 text-[#0077E6] dark:text-[#38BDF8]" />
              <span>Execute Step</span>
            </button>
          </div>

          {/* 2-Column Interactive Workbench */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: Interactive CSE Visual Canvas */}
            <div className="lg:col-span-7 min-w-0 bg-white dark:bg-[#0A0F1E] border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between">
              {activeTab === 'algorithms' && (
                <>
                  <div className="relative w-full overflow-hidden">
                    <svg
                      viewBox="0 0 640 400"
                      className="w-full h-auto block select-none"
                      role="img"
                      aria-label="Interactive Dijkstra weighted directed graph visualizer"
                    >
                      <defs>
                        <pattern
                          id="cse-grid-theme"
                          width="24"
                          height="24"
                          patternUnits="userSpaceOnUse"
                        >
                          <circle cx="1" cy="1" r="0.8" fill="var(--svg-grid-dot)" />
                        </pattern>
                      </defs>
                      <rect width="640" height="400" fill="url(#cse-grid-theme)" />

                      {/* Graph Edges */}
                      {GRAPH_EDGES.map((edge) => {
                        const from = GRAPH_NODES.find((n) => n.id === edge.from);
                        const to = GRAPH_NODES.find((n) => n.id === edge.to);
                        if (!from || !to) return null;

                        const isOptimal = highlightPath && edge.onShortestPath;
                        const midX = (from.x + to.x) / 2;
                        const midY = (from.y + to.y) / 2;

                        return (
                          <g key={edge.id}>
                            <line
                              x1={from.x}
                              y1={from.y}
                              x2={to.x}
                              y2={to.y}
                              stroke={isOptimal ? 'var(--svg-accent)' : 'var(--svg-border)'}
                              strokeWidth={isOptimal ? 2.2 : 1.25}
                            />
                            {isOptimal && (
                              <line
                                x1={from.x}
                                y1={from.y}
                                x2={to.x}
                                y2={to.y}
                                stroke="var(--svg-text)"
                                strokeWidth={1.3}
                                className="animate-packet-flow"
                                opacity={0.45}
                              />
                            )}
                            <rect
                              x={midX - 18}
                              y={midY - 10}
                              width="36"
                              height="20"
                              fill="var(--svg-card)"
                              stroke={isOptimal ? 'var(--svg-accent)' : 'var(--svg-border)'}
                              strokeWidth="1"
                            />
                            <text
                              x={midX}
                              y={midY + 3.5}
                              textAnchor="middle"
                              fill={isOptimal ? 'var(--svg-accent-text)' : 'var(--svg-muted)'}
                              fontSize="10"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              w={edge.weight}
                            </text>
                          </g>
                        );
                      })}

                      {/* Graph Vertices */}
                      {GRAPH_NODES.map((node) => {
                        const isSelected = node.id === selectedNodeId;
                        const onOptimal =
                          highlightPath && ['S', 'B', 'D', 'T'].includes(node.id);
                        return (
                          <g
                            key={node.id}
                            transform={`translate(${node.x}, ${node.y})`}
                            onClick={() => setSelectedNodeId(node.id)}
                            className="cursor-pointer"
                            role="button"
                            tabIndex={0}
                            aria-label={`Inspect vertex ${node.label}`}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedNodeId(node.id);
                              }
                            }}
                          >
                            <rect
                              x="-48"
                              y="-22"
                              width="96"
                              height="44"
                              fill={isSelected ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                              stroke={
                                isSelected
                                  ? 'var(--svg-accent)'
                                  : onOptimal
                                    ? 'var(--svg-text)'
                                    : 'var(--svg-stroke)'
                              }
                              strokeWidth={isSelected ? 1.8 : 1}
                            />
                            <text
                              x="0"
                              y="-3"
                              textAnchor="middle"
                              fill="var(--svg-text)"
                              fontSize="11"
                              fontWeight="600"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {node.label}
                            </text>
                            <text
                              x="0"
                              y="13"
                              textAnchor="middle"
                              fill={isSelected ? 'var(--svg-accent-text)' : 'var(--svg-muted)'}
                              fontSize="9.5"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              dist={node.dist} · prev={node.prev ?? '∅'}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Selected Vertex Telemetry Bar */}
                  <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] px-3 sm:px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 font-mono-console text-[11px]">
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Vertex</div>
                      <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5">{selectedNode.label}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Shortest Dist</div>
                      <div className="text-[#0066CC] dark:text-[#60A5FA] mt-0.5 tabular-nums">
                        d[{selectedNode.id}] = {selectedNode.dist}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Predecessor</div>
                      <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5">
                        {selectedNode.prev ? `Node ${selectedNode.prev}` : 'Root Source'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Complexity</div>
                      <div className="mt-0.5">
                        <span className="inline-block px-1.5 py-0.5 bg-[#00BB88]/15 text-[#047857] dark:text-[#34D399] text-[10px]">
                          O((V+E) log V)
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'logic' && (
                <>
                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between">
                    <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#E4E4E7] dark:border-[#1E293B]">
                      <div>
                        <div className="text-[12px] font-mono-console text-[#0066CC] dark:text-[#60A5FA]">
                          1-Bit Full Adder · Combinational Gate Circuit
                        </div>
                        <div className="text-[12.5px] sm:text-[13px] text-[#52525B] dark:text-[#94A3B8] mt-0.5">
                          Click A, B, or Cin switches below to evaluate live Boolean outputs.
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 font-mono-console text-[12px]">
                        <button
                          type="button"
                          onClick={() => setBitA((p) => (p === 0 ? 1 : 0))}
                          className={`min-h-[38px] sm:min-h-0 px-3 sm:px-2.5 sm:py-1 border cursor-pointer ${
                            bitA === 1
                              ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                              : 'border-[#D4D4D8] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8]'
                          }`}
                        >
                          A={bitA}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBitB((p) => (p === 0 ? 1 : 0))}
                          className={`min-h-[38px] sm:min-h-0 px-3 sm:px-2.5 sm:py-1 border cursor-pointer ${
                            bitB === 1
                              ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                              : 'border-[#D4D4D8] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8]'
                          }`}
                        >
                          B={bitB}
                        </button>
                        <button
                          type="button"
                          onClick={() => setBitCin((p) => (p === 0 ? 1 : 0))}
                          className={`min-h-[38px] sm:min-h-0 px-3 sm:px-2.5 sm:py-1 border cursor-pointer ${
                            bitCin === 1
                              ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                              : 'border-[#D4D4D8] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8]'
                          }`}
                        >
                          Cin={bitCin}
                        </button>
                        {onOpenFullPage && (
                          <button
                            type="button"
                            onClick={() => onOpenFullPage('logic')}
                            className="min-h-[38px] sm:min-h-0 px-3 sm:px-2.5 sm:py-1 border border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium hover:bg-[#0077E6] dark:hover:bg-[#38BDF8] hover:text-white dark:hover:text-[#050811] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Maximize2 className="w-3 h-3" />
                            <span>Full Logic Page</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <svg
                      viewBox="0 0 600 260"
                      className="w-full h-auto my-4"
                      role="img"
                      aria-label="Interactive Full Adder Boolean gate schematic"
                    >
                      <line x1="40" y1="60" x2="170" y2="60" stroke={bitA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
                      <line x1="40" y1="95" x2="170" y2="95" stroke={bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
                      <line x1="40" y1="190" x2="310" y2="190" stroke={bitCin ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />

                      <line x1="115" y1="60" x2="115" y2="145" stroke={bitA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <line x1="115" y1="145" x2="210" y2="145" stroke={bitA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <line x1="135" y1="95" x2="135" y2="165" stroke={bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <line x1="135" y1="165" x2="210" y2="165" stroke={bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />

                      <rect x="170" y="48" width="76" height="58" fill="var(--svg-card)" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-stroke)'} strokeWidth="1.5" />
                      <text x="208" y="81" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">XOR 1</text>

                      <rect x="210" y="132" width="76" height="44" fill="var(--svg-card)" stroke={bitA & bitB ? 'var(--svg-accent)' : 'var(--svg-stroke)'} strokeWidth="1.5" />
                      <text x="248" y="158" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">AND 1</text>

                      <line x1="246" y1="77" x2="340" y2="77" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
                      <line x1="295" y1="77" x2="295" y2="120" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <line x1="295" y1="120" x2="340" y2="120" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />

                      <line x1="310" y1="190" x2="310" y2="95" stroke={bitCin ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <line x1="310" y1="95" x2="340" y2="95" stroke={bitCin ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />

                      <rect x="340" y="58" width="76" height="50" fill="var(--svg-card)" stroke={sumBit ? 'var(--svg-emerald)' : 'var(--svg-stroke)'} strokeWidth="1.5" />
                      <text x="378" y="87" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">XOR 2</text>

                      <rect x="340" y="116" width="76" height="44" fill="var(--svg-card)" stroke={bitCin & xorAB ? 'var(--svg-accent)' : 'var(--svg-stroke)'} strokeWidth="1.5" />
                      <text x="378" y="142" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">AND 2</text>

                      <line x1="416" y1="138" x2="460" y2="138" stroke={bitCin & xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <line x1="286" y1="154" x2="460" y2="154" stroke={bitA & bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
                      <rect x="460" y="124" width="68" height="44" fill="var(--svg-card)" stroke={coutBit ? 'var(--svg-emerald)' : 'var(--svg-stroke)'} strokeWidth="1.5" />
                      <text x="494" y="150" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">OR</text>

                      <line x1="416" y1="83" x2="555" y2="83" stroke={sumBit ? 'var(--svg-emerald)' : 'var(--svg-border)'} strokeWidth="2" />
                      <line x1="528" y1="146" x2="555" y2="146" stroke={coutBit ? 'var(--svg-emerald)' : 'var(--svg-border)'} strokeWidth="2" />

                      <text x="20" y="64" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">A</text>
                      <text x="20" y="99" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">B</text>
                      <text x="14" y="194" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">Cin</text>

                      <text x="562" y="87" fill={sumBit ? 'var(--svg-emerald)' : 'var(--svg-muted)'} fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        S={sumBit}
                      </text>
                      <text x="562" y="150" fill={coutBit ? 'var(--svg-emerald)' : 'var(--svg-muted)'} fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                        C={coutBit}
                      </text>
                    </svg>
                  </div>

                  <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] px-3 sm:px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 font-mono-console text-[11px]">
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Equation (Sum)</div>
                      <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5">A ⊕ B ⊕ Cin = {sumBit}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Equation (Cout)</div>
                      <div className="text-[#0066CC] dark:text-[#60A5FA] mt-0.5">AB + Cin(A⊕B) = {coutBit}</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Binary Result</div>
                      <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5 tabular-nums">
                        {bitA}+{bitB}+{bitCin} = {coutBit}{sumBit}₂ ({bitA + bitB + bitCin})
                      </div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Critical Path</div>
                      <div className="mt-0.5">
                        <span className="inline-block px-1.5 py-0.5 bg-[#00BB88]/15 text-[#047857] dark:text-[#34D399] text-[10px]">
                          2 Gate Delays
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'compiler' && (
                <>
                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] dark:border-[#1E293B] pb-3 font-mono-console text-[11.5px] sm:text-[12px]">
                      <span className="text-[#0066CC] dark:text-[#60A5FA]">AST &amp; Strength-Reduction Pipeline</span>
                      <span className="text-[#52525B] dark:text-[#94A3B8]">let x = (a + b) * 4;</span>
                    </div>

                    <svg
                      viewBox="0 0 600 250"
                      className="w-full h-auto my-4"
                      role="img"
                      aria-label="Abstract Syntax Tree lowering diagram"
                    >
                      <line x1="300" y1="45" x2="190" y2="105" stroke="var(--svg-border)" strokeWidth="1.5" />
                      <line x1="300" y1="45" x2="410" y2="105" stroke="var(--svg-accent)" strokeWidth="1.5" />
                      <line x1="410" y1="105" x2="325" y2="165" stroke="var(--svg-accent)" strokeWidth="1.5" />
                      <line x1="410" y1="105" x2="495" y2="165" stroke="var(--svg-border)" strokeWidth="1.5" />
                      <line x1="325" y1="165" x2="275" y2="215" stroke="var(--svg-border)" strokeWidth="1.5" />
                      <line x1="325" y1="165" x2="375" y2="215" stroke="var(--svg-border)" strokeWidth="1.5" />

                      {[
                        { x: 300, y: 45, t: 'Assign (=)', accent: true },
                        { x: 190, y: 105, t: 'Ident (x)', accent: false },
                        { x: 410, y: 105, t: 'Mul (*) -> shl 2', accent: true },
                        { x: 325, y: 165, t: 'Add (+)', accent: true },
                        { x: 495, y: 165, t: 'Const (4)', accent: false },
                        { x: 275, y: 215, t: 'Ident (a)', accent: false },
                        { x: 375, y: 215, t: 'Ident (b)', accent: false },
                      ].map((n) => (
                        <g key={n.t} transform={`translate(${n.x},${n.y})`}>
                          <rect
                            x="-58"
                            y="-14"
                            width="116"
                            height="28"
                            fill={n.accent ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                            stroke={n.accent ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                            strokeWidth="1.2"
                          />
                          <text
                            x="0"
                            y="4"
                            textAnchor="middle"
                            fill="var(--svg-text)"
                            fontSize="10"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {n.t}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>

                  <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] px-3 sm:px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 font-mono-console text-[11px]">
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Parser</div>
                      <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5">Pratt LL(1)</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">SSA Lowering</div>
                      <div className="text-[#0066CC] dark:text-[#60A5FA] mt-0.5">t1 = shl t0, 2</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">RISC-V Output</div>
                      <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5">slli x10, x10, 2</div>
                    </div>
                    <div>
                      <div className="text-[#6B7280] dark:text-[#94A3B8]">Cycles Saved</div>
                      <div className="mt-0.5">
                        <span className="inline-block px-1.5 py-0.5 bg-[#00BB88]/15 text-[#047857] dark:text-[#34D399] text-[10px]">
                          -3 ALU Cycles
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Right: Docked CSE Interactive REPL */}
            <div
              className="lg:col-span-5 min-w-0 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between min-h-[340px] sm:min-h-[430px]"
              onClick={() => {
                if (!window.getSelection()?.toString()) {
                  inputRef.current?.focus();
                }
              }}
            >
              <div className="px-3 sm:px-4 py-2.5 border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F4F4F5] dark:bg-[#0C1324]">
                <div className="flex items-center gap-2 text-[12px] font-mono-console text-[#52525B] dark:text-[#94A3B8] min-w-0">
                  <Terminal className="w-3.5 h-3.5 text-[#0077E6] dark:text-[#38BDF8] shrink-0" />
                  <span className="truncate">cse-sh · {formatPromptPath(cwd)}</span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
                  {(['ls', 'pwd', 'subjects', 'run os', 'help'] as const).map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        runCommand(cmd);
                      }}
                      className="px-2.5 sm:px-2 min-h-[36px] sm:min-h-0 sm:py-0.5 text-[11px] sm:text-[10px] font-mono-console bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] hover:border-[#A1A1AA] dark:hover:border-[#38BDF8]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>

              {/* Terminal Output Buffer */}
              <div
                ref={terminalBodyRef}
                className="flex-1 p-3 sm:p-4 overflow-y-auto max-h-[260px] sm:max-h-[340px] font-mono-console text-[11px] sm:text-[11.5px] leading-[1.55] space-y-3"
              >
                {history.length === 0 && (
                  <div className="text-[#6B7280] dark:text-[#94A3B8]">
                    Terminal cleared. Try &quot;ls&quot;, &quot;pwd&quot;, &quot;subjects&quot;, &quot;cd os&quot;, or &quot;help&quot;.
                  </div>
                )}
                {history.map((entry) => (
                  <div key={entry.id} className="space-y-1">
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

              {/* Interactive Prompt */}
              <form
                onSubmit={handleSubmit}
                className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] px-3 sm:px-4 py-2.5 flex items-center gap-2 font-mono-console text-[16px] sm:text-[12px]"
              >
                <span className="text-[#0066CC] dark:text-[#38BDF8] shrink-0 max-w-[96px] sm:max-w-[140px] truncate text-[12px]">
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
                  placeholder="Try ls, pwd, cd os, cat README.md, run dbms..."
                  aria-label="Run CSE workbench command"
                  className="w-full min-w-0 bg-transparent text-[16px] sm:text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] placeholder-[#9CA3AF] dark:placeholder-[#64748B] focus:outline-none"
                />
                <span className="w-2 h-4 bg-[#0077E6] dark:bg-[#38BDF8] animate-cursor-blink shrink-0" aria-hidden="true" />
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
