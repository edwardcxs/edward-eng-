import { useState } from 'react';
import { Plus, RotateCcw, Search, Trash2 } from 'lucide-react';

type DsMode = 'bst' | 'heap' | 'stackqueue';

interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
}

interface DataStructuresVisualizerProps {
  onLog?: (cmd: string, lines: string[]) => void;
}

function insertBst(root: BstNode | null, val: number): BstNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) return { ...root, left: insertBst(root.left, val) };
  if (val > root.val) return { ...root, right: insertBst(root.right, val) };
  return root;
}

function buildBst(values: number[]): BstNode | null {
  return values.reduce<BstNode | null>((acc, v) => insertBst(acc, v), null);
}

function searchPath(root: BstNode | null, target: number): number[] {
  const path: number[] = [];
  let curr = root;
  while (curr) {
    path.push(curr.val);
    if (target === curr.val) break;
    curr = target < curr.val ? curr.left : curr.right;
  }
  return path;
}

function inorder(root: BstNode | null, out: number[] = []): number[] {
  if (!root) return out;
  inorder(root.left, out);
  out.push(root.val);
  inorder(root.right, out);
  return out;
}

interface PositionedNode {
  val: number;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

function layoutBst(
  node: BstNode | null,
  x: number,
  y: number,
  dx: number,
  parentX?: number,
  parentY?: number,
  acc: PositionedNode[] = []
): PositionedNode[] {
  if (!node) return acc;
  acc.push({ val: node.val, x, y, parentX, parentY });
  layoutBst(node.left, x - dx, y + 60, Math.max(28, dx * 0.54), x, y, acc);
  layoutBst(node.right, x + dx, y + 60, Math.max(28, dx * 0.54), x, y, acc);
  return acc;
}

const DEFAULT_BST = [45, 22, 70, 12, 34, 58, 84];
const DEFAULT_HEAP = [8, 14, 19, 28, 36, 42, 55];

export default function DataStructuresVisualizer({ onLog }: DataStructuresVisualizerProps) {
  const [mode, setMode] = useState<DsMode>('bst');

  // BST State
  const [bstValues, setBstValues] = useState<number[]>(DEFAULT_BST);
  const [bstInput, setBstInput] = useState<string>('30');
  const [bstHighlight, setBstHighlight] = useState<number[]>([45, 22, 34]);
  const [bstStatus, setBstStatus] = useState<string>('Search path highlighted: 45 → 22 → 34');

  // Min-Heap State
  const [heap, setHeap] = useState<number[]>(DEFAULT_HEAP);
  const [heapInput, setHeapInput] = useState<string>('11');
  const [heapStatus, setHeapStatus] = useState<string>('Min element at root: heap[0] = 8');

  // Stack & Queue State
  const [items, setItems] = useState<number[]>([10, 24, 38, 52]);
  const [sqInput, setSqInput] = useState<string>('64');
  const [sqKind, setSqKind] = useState<'stack' | 'queue'>('stack');

  const bstRoot = buildBst(bstValues);
  const positionedBst = layoutBst(bstRoot, 290, 38, 125);
  const bstInorder = inorder(bstRoot);

  const handleBstInsert = () => {
    const val = Number.parseInt(bstInput, 10);
    if (Number.isNaN(val)) return;
    if (!bstValues.includes(val)) {
      const next = [...bstValues, val];
      setBstValues(next);
      const root = buildBst(next);
      const path = searchPath(root, val);
      setBstHighlight(path);
      const sorted = inorder(root);
      setBstStatus(`Inserted ${val} via path ${path.join(' → ')}`);
      onLog?.(`bst insert ${val}`, [`Path: ${path.join(' -> ')}`, `In-order: [${sorted.join(', ')}]`]);
    } else {
      const path = searchPath(bstRoot, val);
      setBstHighlight(path);
      setBstStatus(`${val} already exists (path: ${path.join(' → ')})`);
    }
    setBstInput(String(Math.floor(10 + Math.random() * 85)));
  };

  const handleBstSearch = () => {
    const val = Number.parseInt(bstInput, 10);
    if (Number.isNaN(val)) return;
    const path = searchPath(bstRoot, val);
    setBstHighlight(path);
    const found = path[path.length - 1] === val;
    setBstStatus(
      found
        ? `Found ${val} in ${path.length} hops (${path.join(' → ')})`
        : `${val} not found (visited ${path.join(' → ')})`
    );
    onLog?.(`bst search ${val}`, [
      found ? `FOUND ${val} via [${path.join(' -> ')}]` : `MISS ${val} after [${path.join(' -> ')}]`,
    ]);
  };

  const handleHeapPush = () => {
    const val = Number.parseInt(heapInput, 10);
    if (Number.isNaN(val)) return;
    const next = [...heap, val];
    let i = next.length - 1;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (next[p] <= next[i]) break;
      [next[p], next[i]] = [next[i], next[p]];
      i = p;
    }
    setHeap(next);
    setHeapStatus(`Pushed ${val} & sifted up · Min = ${next[0]}`);
    onLog?.(`heap push ${val}`, [`Min-Heap array: [${next.join(', ')}]`]);
    setHeapInput(String(Math.floor(5 + Math.random() * 60)));
  };

  const handleHeapPop = () => {
    if (heap.length === 0) return;
    const min = heap[0];
    const next = [...heap];
    const last = next.pop()!;
    if (next.length > 0) {
      next[0] = last;
      let i = 0;
      while (true) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let smallest = i;
        if (l < next.length && next[l] < next[smallest]) smallest = l;
        if (r < next.length && next[r] < next[smallest]) smallest = r;
        if (smallest === i) break;
        [next[i], next[smallest]] = [next[smallest], next[i]];
        i = smallest;
      }
    }
    setHeap(next);
    setHeapStatus(
      next.length > 0
        ? `Extracted min=${min} · New root=${next[0]}`
        : `Extracted min=${min} · Heap empty`
    );
    onLog?.('heap extract_min', [`Popped ${min} | Array: [${next.join(', ')}]`]);
  };

  const handleSqPush = () => {
    const val = Number.parseInt(sqInput, 10);
    if (Number.isNaN(val)) return;
    const next = [...items.slice(-7), val];
    setItems(next);
    onLog?.(`${sqKind} push ${val}`, [`[${next.join(', ')}]`]);
    setSqInput(String(Math.floor(10 + Math.random() * 89)));
  };

  const handleSqPop = () => {
    if (items.length === 0) return;
    const next = [...items];
    const removed = sqKind === 'stack' ? next.pop() : next.shift();
    setItems(next);
    onLog?.(`${sqKind} pop`, [`Removed ${removed} -> [${next.join(', ')}]`]);
  };

  return (
    <div className="flex flex-col">
      {/* Sub-navigation Toolbar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 font-mono-console text-[11.5px]">
          {(
            [
              { id: 'bst', label: 'Binary Search Tree' },
              { id: 'heap', label: 'Binary Min-Heap' },
              { id: 'stackqueue', label: 'Stack & Queue' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMode(t.id)}
              className={`px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[6px] cursor-pointer transition-colors ${
                mode === t.id
                  ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                  : 'bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <span className="font-mono-console text-[11.5px] text-[#047857] dark:text-[#34D399] font-medium">
          {mode === 'bst' ? 'O(log n) avg lookup' : mode === 'heap' ? 'O(1) peek · O(log n) pop' : 'O(1) push / pop'}
        </span>
      </div>

      {/* Mode 1: BST Two-Zone Split */}
      {mode === 'bst' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B]">
            <svg
              viewBox="0 0 580 250"
              className="w-full h-auto border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]"
              role="img"
              aria-label="Binary Search Tree visualization"
            >
              {positionedBst.map(
                (n) =>
                  n.parentX !== undefined &&
                  n.parentY !== undefined && (
                    <line
                      key={`edge-${n.val}`}
                      x1={n.parentX}
                      y1={n.parentY}
                      x2={n.x}
                      y2={n.y}
                      stroke={bstHighlight.includes(n.val) ? 'var(--svg-accent)' : 'var(--svg-border)'}
                      strokeWidth={bstHighlight.includes(n.val) ? 2 : 1.3}
                    />
                  )
              )}
              {positionedBst.map((n) => {
                const active = bstHighlight.includes(n.val);
                return (
                  <g key={`node-${n.val}`} transform={`translate(${n.x},${n.y})`}>
                    <circle
                      r="18"
                      fill={active ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                      stroke={active ? 'var(--svg-accent)' : 'var(--svg-muted)'}
                      strokeWidth={active ? 2 : 1.3}
                    />
                    <text
                      x="0"
                      y="4"
                      textAnchor="middle"
                      fill="var(--svg-text)"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {n.val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-4 font-mono-console">
            <div className="space-y-4">
              <div className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">BST Operations</div>
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <input
                  type="number"
                  value={bstInput}
                  onChange={(e) => setBstInput(e.target.value)}
                  aria-label="BST node value"
                  className="w-24 sm:w-20 h-10 sm:h-9 px-2.5 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[16px] sm:text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleBstInsert}
                  className="px-3 h-10 sm:h-9 rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] inline-flex items-center gap-1 cursor-pointer hover:opacity-85"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert</span>
                </button>
                <button
                  type="button"
                  onClick={handleBstSearch}
                  className="px-3 h-10 sm:h-9 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0066CC] dark:text-[#38BDF8] inline-flex items-center gap-1 cursor-pointer hover:border-[#0077E6] dark:hover:border-[#38BDF8]"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBstValues(DEFAULT_BST);
                    setBstHighlight([45, 22, 34]);
                    setBstStatus('Reset to balanced 7-node BST');
                  }}
                  className="px-3 sm:px-2.5 h-10 sm:h-9 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] inline-flex items-center justify-center cursor-pointer"
                  aria-label="Reset BST"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3.5 space-y-2 text-[11.5px]">
                <div className="text-[#0A0A0A] dark:text-[#F1F5F9]">{bstStatus}</div>
                <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8]">
                  In-order: <span className="text-[#047857] dark:text-[#34D399]">{bstInorder.join(', ')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Min-Heap Two-Zone Split */}
      {mode === 'heap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B]">
            <svg
              viewBox="0 0 560 220"
              className="w-full h-auto border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]"
              role="img"
              aria-label="Binary Min-Heap tree diagram"
            >
              {heap.slice(0, 15).map((val, idx) => {
                const level = Math.floor(Math.log2(idx + 1));
                const levelStart = Math.pow(2, level) - 1;
                const posInLevel = idx - levelStart;
                const cols = Math.pow(2, level);
                const x = ((posInLevel + 0.5) / cols) * 520 + 20;
                const y = 34 + level * 54;

                const pIdx = Math.floor((idx - 1) / 2);
                const pLevel = Math.floor(Math.log2(pIdx + 1));
                const pStart = Math.pow(2, pLevel) - 1;
                const pPos = pIdx - pStart;
                const px = ((pPos + 0.5) / Math.pow(2, pLevel)) * 520 + 20;
                const py = 34 + pLevel * 54;

                return (
                  <g key={`${idx}-${val}`}>
                    {idx > 0 && (
                      <line x1={px} y1={py} x2={x} y2={y} stroke="var(--svg-muted)" strokeWidth="1.3" />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r="17"
                      fill={idx === 0 ? 'var(--svg-node-success)' : 'var(--svg-card)'}
                      stroke={idx === 0 ? 'var(--svg-emerald)' : 'var(--svg-accent)'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={x}
                      y={y + 4}
                      textAnchor="middle"
                      fill="var(--svg-text)"
                      fontSize="11.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-4 font-mono-console">
            <div className="space-y-4">
              <div className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">Min-Heap Operations</div>
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <input
                  type="number"
                  value={heapInput}
                  onChange={(e) => setHeapInput(e.target.value)}
                  aria-label="Min-Heap push value"
                  className="w-24 sm:w-20 h-10 sm:h-9 px-2.5 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[16px] sm:text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleHeapPush}
                  className="px-3 h-10 sm:h-9 rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] inline-flex items-center gap-1 cursor-pointer hover:opacity-85"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Push</span>
                </button>
                <button
                  type="button"
                  onClick={handleHeapPop}
                  className="px-3 h-10 sm:h-9 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0066CC] dark:text-[#38BDF8] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Extract-Min</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHeap(DEFAULT_HEAP);
                    setHeapStatus('Reset Min-Heap · root = 8');
                  }}
                  className="px-3 sm:px-2.5 h-10 sm:h-9 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] inline-flex items-center justify-center cursor-pointer"
                  aria-label="Reset heap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3.5 space-y-2.5 text-[11.5px]">
                <div className="text-[#0A0A0A] dark:text-[#F1F5F9]">{heapStatus}</div>
                <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap gap-1.5 tabular-nums text-[#52525B] dark:text-[#94A3B8]">
                  {heap.map((v, i) => (
                    <span
                      key={`${i}-${v}`}
                      className="px-2 py-1 border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]"
                    >
                      [{i}]: <strong className="text-[#0A0A0A] dark:text-[#F1F5F9]">{v}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Stack & Queue Two-Zone Split */}
      {mode === 'stackqueue' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-center">
            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-4 sm:p-6 flex flex-wrap items-center gap-2 sm:gap-2.5 min-h-[150px] sm:min-h-[180px] font-mono-console">
              {items.length === 0 && (
                <span className="text-[12px] text-[#6B7280] dark:text-[#94A3B8]">
                  Empty container — add elements on the right.
                </span>
              )}
              {items.map((v, idx) => {
                const isHead = sqKind === 'queue' && idx === 0;
                const isTail = idx === items.length - 1;
                return (
                  <div
                    key={`${idx}-${v}`}
                    className={`px-3 sm:px-4 py-2.5 sm:py-3 border text-center min-w-[58px] sm:min-w-[68px] ${
                      isHead || isTail
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8]'
                        : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#0A0A0A] dark:text-[#F1F5F9]'
                    }`}
                  >
                    <div className="text-[15px] font-semibold tabular-nums">{v}</div>
                    <div className="text-[10px] text-[#52525B] dark:text-[#94A3B8] mt-0.5">
                      {sqKind === 'stack'
                        ? isTail
                          ? 'TOP'
                          : `idx ${idx}`
                        : isHead
                          ? 'HEAD'
                          : isTail
                            ? 'TAIL'
                            : `idx ${idx}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] space-y-4 font-mono-console">
            <div className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">Container Controls</div>

            <div className="grid grid-cols-2 gap-1.5 text-[11.5px]">
              <button
                type="button"
                onClick={() => setSqKind('stack')}
                className={`min-h-[40px] sm:min-h-0 sm:py-2 rounded-[6px] border cursor-pointer transition-colors ${
                  sqKind === 'stack'
                    ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                    : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                }`}
              >
                Stack (LIFO)
              </button>
              <button
                type="button"
                onClick={() => setSqKind('queue')}
                className={`min-h-[40px] sm:min-h-0 sm:py-2 rounded-[6px] border cursor-pointer transition-colors ${
                  sqKind === 'queue'
                    ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                    : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                }`}
              >
                Queue (FIFO)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <input
                type="number"
                value={sqInput}
                onChange={(e) => setSqInput(e.target.value)}
                aria-label="Stack or Queue value"
                className="w-24 sm:w-20 h-10 sm:h-9 px-2.5 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[16px] sm:text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSqPush}
                className="px-3 h-10 sm:h-9 rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] cursor-pointer hover:opacity-85"
              >
                {sqKind === 'stack' ? 'Push' : 'Enqueue'}
              </button>
              <button
                type="button"
                onClick={handleSqPop}
                className="px-3 h-10 sm:h-9 rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0066CC] dark:text-[#38BDF8] cursor-pointer"
              >
                {sqKind === 'stack' ? 'Pop' : 'Dequeue'}
              </button>
            </div>

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] px-3.5 py-2.5 text-[11.5px] text-[#52525B] dark:text-[#94A3B8] tabular-nums">
              Length: <strong className="text-[#0A0A0A] dark:text-[#F1F5F9]">{items.length}</strong> ·{' '}
              {sqKind === 'stack' ? 'Last-In First-Out' : 'First-In First-Out'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
