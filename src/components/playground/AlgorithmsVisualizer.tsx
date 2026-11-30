import { useState, useEffect } from 'react';
import { Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import { GRAPH_NODES, GRAPH_EDGES, type GraphNode } from '../../data/portfolioData';

type AlgoMode = 'dijkstra' | 'sorting';
type SortKind = 'bubble' | 'selection' | 'insertion';

interface AlgorithmsVisualizerProps {
  highlightPath: boolean;
  onTogglePath: () => void;
  onLog?: (cmd: string, lines: string[]) => void;
}

const INITIAL_ARRAY = [64, 25, 82, 14, 48, 91, 33, 57, 19, 73];
const DIJKSTRA_ORDER = ['S', 'B', 'A', 'D', 'T'];

export default function AlgorithmsVisualizer({
  highlightPath,
  onTogglePath,
  onLog,
}: AlgorithmsVisualizerProps) {
  const [mode, setMode] = useState<AlgoMode>('dijkstra');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('T');
  const [dijkstraStep, setDijkstraStep] = useState<number>(4);

  // Sorting visualizer state
  const [sortKind, setSortKind] = useState<SortKind>('bubble');
  const [arr, setArr] = useState<number[]>(INITIAL_ARRAY);
  const [compareIdx, setCompareIdx] = useState<[number, number] | null>(null);
  const [sortedCount, setSortedCount] = useState<number>(0);
  const [passIdx, setPassIdx] = useState<number>(0);
  const [innerIdx, setInnerIdx] = useState<number>(0);
  const [comparisons, setComparisons] = useState<number>(0);
  const [swaps, setSwaps] = useState<number>(0);
  const [isSorting, setIsSorting] = useState<boolean>(false);

  const selectedNode: GraphNode =
    GRAPH_NODES.find((n) => n.id === selectedNodeId) ?? GRAPH_NODES[0];

  const visitedCount = Math.min(DIJKSTRA_ORDER.length, dijkstraStep + 1);
  const visitedSet = new Set(DIJKSTRA_ORDER.slice(0, visitedCount));

  const shuffleArray = () => {
    setIsSorting(false);
    const next = Array.from({ length: 10 }, () => Math.floor(12 + Math.random() * 85));
    setArr(next);
    setCompareIdx(null);
    setSortedCount(0);
    setPassIdx(0);
    setInnerIdx(0);
    setComparisons(0);
    setSwaps(0);
    onLog?.('sort shuffle', [`Array reset: [${next.join(', ')}]`]);
  };

  const stepSort = () => {
    const n = arr.length;
    if (sortedCount >= n - 1 && passIdx >= n - 1) {
      setIsSorting(false);
      setCompareIdx(null);
      return;
    }

    const nextArr = [...arr];
    if (sortKind === 'bubble') {
      const i = passIdx;
      const j = innerIdx;
      if (i >= n - 1) {
        setSortedCount(n);
        setIsSorting(false);
        setCompareIdx(null);
        return;
      }
      setCompareIdx([j, j + 1]);
      setComparisons((c) => c + 1);
      if (nextArr[j] > nextArr[j + 1]) {
        [nextArr[j], nextArr[j + 1]] = [nextArr[j + 1], nextArr[j]];
        setArr(nextArr);
        setSwaps((s) => s + 1);
      }
      if (j + 1 >= n - 1 - i) {
        setPassIdx(i + 1);
        setInnerIdx(0);
        setSortedCount(i + 1);
      } else {
        setInnerIdx(j + 1);
      }
    } else if (sortKind === 'selection') {
      const i = passIdx;
      if (i >= n - 1) {
        setSortedCount(n);
        setIsSorting(false);
        setCompareIdx(null);
        return;
      }
      let minIdx = i;
      for (let k = i + 1; k < n; k++) {
        if (nextArr[k] < nextArr[minIdx]) minIdx = k;
      }
      setCompareIdx([i, minIdx]);
      setComparisons((c) => c + (n - 1 - i));
      if (minIdx !== i) {
        [nextArr[i], nextArr[minIdx]] = [nextArr[minIdx], nextArr[i]];
        setArr(nextArr);
        setSwaps((s) => s + 1);
      }
      setPassIdx(i + 1);
      setSortedCount(i + 1);
    } else {
      const i = passIdx + 1;
      if (i >= n) {
        setSortedCount(n);
        setIsSorting(false);
        setCompareIdx(null);
        return;
      }
      const key = nextArr[i];
      let j = i - 1;
      let comps = 0;
      let swps = 0;
      while (j >= 0 && nextArr[j] > key) {
        nextArr[j + 1] = nextArr[j];
        j--;
        comps++;
        swps++;
      }
      nextArr[j + 1] = key;
      setCompareIdx([j + 1, i]);
      setArr(nextArr);
      setComparisons((c) => c + Math.max(1, comps));
      setSwaps((s) => s + swps);
      setPassIdx(i);
      setSortedCount(i + 1);
    }
  };

  useEffect(() => {
    if (!isSorting || mode !== 'sorting') return;
    const timer = setTimeout(() => {
      stepSort();
    }, 180);
    return () => clearTimeout(timer);
  });

  return (
    <div className="flex flex-col">
      {/* Sub-navigation Toolbar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 font-mono-console text-[11.5px]">
          <button
            type="button"
            onClick={() => {
              setIsSorting(false);
              setMode('dijkstra');
            }}
            className={`px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[6px] cursor-pointer transition-colors ${
              mode === 'dijkstra'
                ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                : 'bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Dijkstra Shortest Path
          </button>
          <button
            type="button"
            onClick={() => setMode('sorting')}
            className={`px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[6px] cursor-pointer transition-colors ${
              mode === 'sorting'
                ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                : 'bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Sorting Visualizer
          </button>
        </div>

        <div className="font-mono-console text-[11.5px] text-[#52525B] dark:text-[#94A3B8] tabular-nums">
          {mode === 'dijkstra'
            ? `Visited ${visitedCount}/5 vertices · O((V+E) log V)`
            : `${sortKind[0].toUpperCase()}${sortKind.slice(1)} Sort · ${comparisons} cmp · ${swaps} swaps`}
        </div>
      </div>

      {/* Mode 1: Dijkstra Two-Zone Split */}
      {mode === 'dijkstra' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 Cols: Interactive Weighted Graph */}
          <div className="lg:col-span-8 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B]">
            <svg
              viewBox="0 0 640 360"
              className="w-full h-auto block select-none border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]"
              role="img"
              aria-label="Interactive Dijkstra weighted directed graph visualizer"
            >
              <defs>
                <pattern id="algo-grid-theme" width="24" height="24" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="0.8" fill="var(--svg-grid-dot)" />
                </pattern>
              </defs>
              <rect width="640" height="360" fill="url(#algo-grid-theme)" />

              {GRAPH_EDGES.map((edge) => {
                const from = GRAPH_NODES.find((n) => n.id === edge.from);
                const to = GRAPH_NODES.find((n) => n.id === edge.to);
                if (!from || !to) return null;
                const isOptimal =
                  highlightPath &&
                  edge.onShortestPath &&
                  visitedSet.has(edge.from) &&
                  visitedSet.has(edge.to);
                const midX = (from.x + to.x) / 2;
                const midY = (from.y + to.y) / 2 - 15;

                return (
                  <g key={edge.id}>
                    <line
                      x1={from.x}
                      y1={from.y - 20}
                      x2={to.x}
                      y2={to.y - 20}
                      stroke={isOptimal ? 'var(--svg-accent)' : 'var(--svg-border)'}
                      strokeWidth={isOptimal ? 2.2 : 1.25}
                    />
                    {isOptimal && (
                      <line
                        x1={from.x}
                        y1={from.y - 20}
                        x2={to.x}
                        y2={to.y - 20}
                        stroke="var(--svg-text)"
                        strokeWidth={1.3}
                        className="animate-packet-flow"
                        opacity={0.45}
                      />
                    )}
                    <rect
                      x={midX - 18}
                      y={midY - 15}
                      width="36"
                      height="20"
                      fill="var(--svg-card)"
                      stroke={isOptimal ? 'var(--svg-accent)' : 'var(--svg-border)'}
                      strokeWidth="1"
                    />
                    <text
                      x={midX}
                      y={midY - 1.5}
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

              {GRAPH_NODES.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isVisited = visitedSet.has(node.id);
                const onOptimal = highlightPath && ['S', 'B', 'D', 'T'].includes(node.id);
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y - 20})`}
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
                      fill={
                        isSelected
                          ? 'var(--svg-node-active)'
                          : isVisited
                            ? 'var(--svg-card)'
                            : 'var(--svg-muted-card)'
                      }
                      stroke={
                        isSelected
                          ? 'var(--svg-accent)'
                          : onOptimal && isVisited
                            ? 'var(--svg-text)'
                            : 'var(--svg-muted)'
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
                      {isVisited ? `dist=${node.dist} · prev=${node.prev ?? '∅'}` : 'dist=∞'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right 4 Cols: Relaxation Controls & Vertex Inspector */}
          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-5 font-mono-console">
            <div className="space-y-4">
              <div className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                Priority Queue Relaxation
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setDijkstraStep((s) => (s >= 4 ? 0 : s + 1))}
                  className="px-3 min-h-[40px] sm:min-h-[36px] rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] cursor-pointer hover:opacity-85"
                >
                  Step Relax ({visitedCount}/5)
                </button>
                <button
                  type="button"
                  onClick={onTogglePath}
                  className="px-3 min-h-[40px] sm:min-h-[36px] rounded-[6px] border border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#0A0A0A] dark:text-[#F1F5F9] cursor-pointer hover:bg-[#F4F4F5] dark:hover:bg-[#0C1324]"
                >
                  {highlightPath ? 'Hide Optimal' : 'Show Optimal'}
                </button>
              </div>

              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] divide-y divide-[#E4E4E7] dark:divide-[#1E293B] text-[11.5px]">
                <div className="px-3.5 py-2.5 flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Selected Vertex</span>
                  <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">{selectedNode.label}</span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between tabular-nums">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Shortest Dist</span>
                  <span className="text-[#0066CC] dark:text-[#38BDF8] font-semibold">
                    d[{selectedNode.id}] = {visitedSet.has(selectedNode.id) ? selectedNode.dist : '∞'}
                  </span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Predecessor</span>
                  <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">
                    {selectedNode.prev ? `Node ${selectedNode.prev}` : 'Root Source'}
                  </span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Optimal Chain</span>
                  <span className="text-[#047857] dark:text-[#34D399] font-medium">S → B → D → T (8)</span>
                </div>
              </div>
            </div>

            <p className="text-[12px] font-sans text-[#52525B] dark:text-[#94A3B8] leading-[1.5]">
              Click any vertex on the graph to inspect its shortest distance and predecessor pointer.
            </p>
          </div>
        </div>
      ) : (
        /* Mode 2: Sorting Two-Zone Split */
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 Cols: Bar Array Stage */}
          <div className="lg:col-span-8 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between space-y-4">
            <div className="h-48 sm:h-60 bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B] p-2.5 sm:p-4 flex items-end gap-1 sm:gap-2">
              {arr.map((val, idx) => {
                const isComparing = compareIdx && (compareIdx[0] === idx || compareIdx[1] === idx);
                const isDone =
                  sortKind === 'bubble'
                    ? idx >= arr.length - sortedCount
                    : idx < sortedCount;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
                    <span className="text-[9.5px] sm:text-[11px] font-mono-console text-[#0A0A0A] dark:text-[#F1F5F9] mb-1 tabular-nums">
                      {val}
                    </span>
                    <div
                      className={`w-full transition-all duration-150 ${
                        isComparing
                          ? 'bg-[#0077E6] dark:bg-[#38BDF8]'
                          : isDone
                            ? 'bg-[#00BB88] dark:bg-[#34D399]'
                            : 'bg-[#D4D4D8] dark:bg-[#334155]'
                      }`}
                      style={{ height: `${Math.max(12, val)}%` }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono-console text-[11px] text-[#52525B] dark:text-[#94A3B8]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#0077E6] dark:bg-[#38BDF8] inline-block" /> Comparing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#00BB88] dark:bg-[#34D399] inline-block" /> Sorted Partition
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#D4D4D8] dark:bg-[#334155] inline-block" /> Unsorted
              </span>
            </div>
          </div>

          {/* Right 4 Cols: Algorithm Controls & Counters */}
          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-5 font-mono-console">
            <div className="space-y-4">
              <div>
                <div className="text-[11.5px] text-[#6B7280] dark:text-[#94A3B8] mb-2">Sorting Algorithm</div>
                <div className="grid grid-cols-3 gap-1.5 text-[11.5px]">
                  {(['bubble', 'selection', 'insertion'] as SortKind[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setSortKind(k);
                        shuffleArray();
                      }}
                      className={`min-h-[38px] sm:min-h-0 sm:py-2 rounded-[6px] border capitalize cursor-pointer transition-colors ${
                        sortKind === k
                          ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                          : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11.5px] text-[#6B7280] dark:text-[#94A3B8] mb-2">Execution</div>
                <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                  <button
                    type="button"
                    onClick={() => setIsSorting((p) => !p)}
                    className="px-3 min-h-[40px] sm:min-h-[36px] rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
                  >
                    {isSorting ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
                    <span>{isSorting ? 'Pause' : 'Auto Sort'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stepSort}
                    disabled={isSorting}
                    className="px-3 min-h-[40px] sm:min-h-[36px] rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0A0A0A] dark:text-[#F1F5F9] disabled:opacity-50 cursor-pointer"
                  >
                    Step
                  </button>
                  <button
                    type="button"
                    onClick={shuffleArray}
                    className="px-2.5 min-h-[40px] sm:min-h-[36px] rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Shuffle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSorting(false);
                      setArr(INITIAL_ARRAY);
                      setCompareIdx(null);
                      setSortedCount(0);
                      setPassIdx(0);
                      setInnerIdx(0);
                      setComparisons(0);
                      setSwaps(0);
                    }}
                    aria-label="Reset array"
                    className="px-2.5 min-h-[40px] sm:min-h-[36px] rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] inline-flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] divide-y divide-[#E4E4E7] dark:divide-[#1E293B] text-[11.5px] tabular-nums">
                <div className="px-3.5 py-2.5 flex justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Comparisons</span>
                  <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-semibold">{comparisons}</span>
                </div>
                <div className="px-3.5 py-2.5 flex justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Swaps / Shifts</span>
                  <span className="text-[#0066CC] dark:text-[#38BDF8] font-semibold">{swaps}</span>
                </div>
                <div className="px-3.5 py-2.5 flex flex-wrap justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">Worst-Case Time</span>
                  <span className="text-[#047857] dark:text-[#34D399]">O(n²) · O(1) Space</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
