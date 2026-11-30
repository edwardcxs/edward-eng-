import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface BgpLatencyPoint {
  node: string;
  asn: string;
  loopback: string;
  pingMs: number;
  p99Ms: number;
}

const BASE_BGP_LATENCY: BgpLatencyPoint[] = [
  { node: 'Spine-01', asn: 'AS 65000', loopback: '10.255.0.1', pingMs: 0.41, p99Ms: 0.68 },
  { node: 'Spine-02', asn: 'AS 65000', loopback: '10.255.0.2', pingMs: 0.46, p99Ms: 0.74 },
  { node: 'Leaf-01', asn: 'AS 65101', loopback: '10.255.1.1', pingMs: 0.84, p99Ms: 1.32 },
  { node: 'Leaf-02', asn: 'AS 65102', loopback: '10.255.1.2', pingMs: 0.96, p99Ms: 1.54 },
  { node: 'Leaf-03', asn: 'AS 65103', loopback: '10.255.1.3', pingMs: 1.42, p99Ms: 2.18 },
  { node: 'Border-GW', asn: 'AS 65200', loopback: '10.255.9.1', pingMs: 1.94, p99Ms: 2.86 },
];

function LatencyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: BgpLatencyPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] px-3 py-2.5 shadow-sm font-mono-console text-[11px] text-[#0A0A0A] dark:text-[#F1F5F9] tabular-nums">
      <div className="font-semibold">
        {item.node} <span className="text-[#6B7280] dark:text-[#94A3B8] font-normal">· {item.asn}</span>
      </div>
      <div className="text-[10.5px] text-[#6B7280] dark:text-[#94A3B8] mt-0.5">{item.loopback}</div>
      <div className="mt-2 space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#0066CC] dark:text-[#38BDF8]">Avg Ping</span>
          <span className="font-semibold">{item.pingMs.toFixed(2)} ms</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#047857] dark:text-[#34D399]">p99 Burst</span>
          <span className="font-semibold">{item.p99Ms.toFixed(2)} ms</span>
        </div>
      </div>
    </div>
  );
}

export default function BentoTelemetryGrid() {
  const [dsView, setDsView] = useState<'trees' | 'graphs'>('trees');
  const [latencyData, setLatencyData] = useState<BgpLatencyPoint[]>(BASE_BGP_LATENCY);
  const [sweepCount, setSweepCount] = useState<number>(1);

  const handlePingSweep = () => {
    setLatencyData(
      BASE_BGP_LATENCY.map((pt) => {
        const jitter = (Math.random() - 0.35) * 0.24;
        const burstExtra = 0.28 + Math.random() * 0.65;
        const nextPing = Number(Math.max(0.28, pt.pingMs + jitter).toFixed(2));
        const nextP99 = Number((nextPing + burstExtra * (pt.node.includes('Border') ? 1.45 : 1)).toFixed(2));
        return { ...pt, pingMs: nextPing, p99Ms: nextP99 };
      })
    );
    setSweepCount((c) => c + 1);
  };

  const avgRtt = (
    latencyData.reduce((acc, item) => acc + item.pingMs, 0) / latencyData.length
  ).toFixed(2);
  const peakP99 = Math.max(...latencyData.map((item) => item.p99Ms)).toFixed(2);

  return (
    <section id="disciplines" className="py-12 sm:py-20 md:py-[120px] border-b border-[#E4E4E7] dark:border-[#1E293B]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-12">
          <div className="max-w-[660px]">
            <h2 className="font-display-walsheim text-[26px] sm:text-[34px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              Every CSE discipline, wired into one workspace.
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8]">
              Interactive benchmarks and architectural models across Algorithms, Data
              Structures, Compiler Design, Discrete Mathematics, Computer Networks, and
              Digital Logic.
            </p>
          </div>

          <div className="inline-flex border border-[#D4D4D8] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] shrink-0 self-start">
            <button
              type="button"
              onClick={() => setDsView('trees')}
              className={`px-3.5 min-h-[40px] sm:min-h-0 sm:h-[32px] text-[12px] font-mono-console cursor-pointer transition-colors ${
                dsView === 'trees'
                  ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                  : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Trees &amp; Heaps
            </button>
            <button
              type="button"
              onClick={() => setDsView('graphs')}
              className={`px-3.5 min-h-[40px] sm:min-h-0 sm:h-[32px] text-[12px] font-mono-console cursor-pointer transition-colors ${
                dsView === 'graphs'
                  ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                  : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Graphs &amp; Sets
            </button>
          </div>
        </div>

        {/* 8-Item Asymmetric 3-Column Flush Bento Grid (0px gap, 0px radius) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 border-t border-l border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
          {/* Cell 1: Algorithms Complexity & Runtime Meter */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between min-h-[220px] sm:min-h-[260px]">
            <div className="p-5 sm:p-6 pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">Algorithms &amp; Complexity</h3>
                <span className="px-2 py-0.5 text-[11px] font-mono-console bg-[#00BB88]/15 text-[#047857] dark:text-[#34D399] whitespace-nowrap">
                  O(n log n) Verified
                </span>
              </div>
              <p className="mt-1.5 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
                Empirical runtime scaling across 10⁶ element benchmarks.
              </p>
            </div>
            <div className="bg-[#FAFAFA] dark:bg-[#070B16] border-t border-[#E4E4E7] dark:border-[#1E293B] p-5 font-mono-console text-[11px] space-y-2.5">
              <div className="flex items-center justify-between text-[#52525B] dark:text-[#94A3B8]">
                <span>Contraction Hierarchies</span>
                <span className="text-[#0A0A0A] dark:text-[#F1F5F9] tabular-nums">0.82 ms · O(log V)</span>
              </div>
              <div className="w-full h-1.5 bg-[#E4E4E7] dark:bg-[#1E293B]">
                <div className="h-full bg-[#00BB88] dark:bg-[#34D399] w-[94%]" />
              </div>
              <div className="flex items-center justify-between text-[#52525B] dark:text-[#94A3B8]">
                <span>Dinic Max-Flow (V=10⁴)</span>
                <span className="text-[#0A0A0A] dark:text-[#F1F5F9] tabular-nums">14.6 ms · O(E√V)</span>
              </div>
              <div className="w-full h-1.5 bg-[#E4E4E7] dark:bg-[#1E293B]">
                <div className="h-full bg-[#0077E6] dark:bg-[#38BDF8] w-[88%]" />
              </div>
            </div>
          </div>

          {/* Cell 2 (Tall Middle Card, row-span-2): Compiler Design Pipeline with Corner Accent Wash */}
          <div className="min-w-0 lg:row-span-2 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between min-h-0 sm:min-h-[420px] bg-gradient-to-r from-[#0099FF]/[0.08] via-[#FAFAFA]/85 to-[#FAFAFA]/85 dark:from-[#38BDF8]/[0.10] dark:via-[#0A0F1E] dark:to-[#070B16]">
            <div className="p-4 sm:p-6">
              <div className="text-[12px] font-mono-console text-[#0066CC] dark:text-[#38BDF8]">
                Compiler Design · TOC &amp; PL
              </div>
              <h3 className="mt-2 font-display-walsheim text-[21px] sm:text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-[#0A0A0A] dark:text-[#F1F5F9]">
                Multi-pass SSA compiler &amp; register allocator
              </h3>
              <p className="mt-2.5 text-[13px] leading-[1.55] text-[#52525B] dark:text-[#94A3B8]">
                Deterministic Thompson DFA lexing, Pratt parsing, dominance-frontier SSA
                construction, and Chaitin-Briggs graph coloring.
              </p>
            </div>

            {/* Embedded Vector Compiler Pass Schematic */}
            <div className="px-4 sm:px-6 pb-4">
              <svg
                viewBox="0 0 320 230"
                className="w-full h-auto border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#070B16]"
                role="img"
                aria-label="Compiler front-end to back-end pipeline diagram"
              >
                {[
                  { y: 24, title: 'DFA Lexer + Pratt AST', sub: 'Token Stream -> Typed Tree', accent: false },
                  { y: 78, title: 'SSA IR + Dominator Tree', sub: 'Phi Nodes & Dead Code Elim', accent: true },
                  { y: 132, title: 'Chaitin Graph Coloring', sub: '16-Reg Liveness Interference', accent: false },
                  { y: 186, title: 'RV64IM Code Emission', sub: 'RISC-V Binary & ELF', accent: true },
                ].map((stage, idx, arr) => (
                  <g key={stage.title}>
                    <rect
                      x="28"
                      y={stage.y}
                      width="264"
                      height="34"
                      fill={stage.accent ? 'var(--svg-node-active)' : 'var(--svg-bg)'}
                      stroke={stage.accent ? 'var(--svg-accent)' : 'var(--svg-border)'}
                      strokeWidth="1"
                    />
                    <text
                      x="40"
                      y={stage.y + 15}
                      fill="var(--svg-text)"
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {stage.title}
                    </text>
                    <text
                      x="40"
                      y={stage.y + 27}
                      fill="var(--svg-muted)"
                      fontSize="8"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {stage.sub}
                    </text>
                    {idx < arr.length - 1 && (
                      <line
                        x1="160"
                        y1={stage.y + 34}
                        x2="160"
                        y2={stage.y + 54}
                        stroke="var(--svg-accent)"
                        strokeWidth="1.2"
                      />
                    )}
                  </g>
                ))}
              </svg>
            </div>

            <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-white/80 dark:bg-[#070B16]/85 px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 font-mono-console text-[11px] text-[#52525B] dark:text-[#94A3B8] tabular-nums">
              <span>7 Optimization Passes</span>
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">3.4x Loop Speedup</span>
            </div>
          </div>

          {/* Cell 3: Data Structures Table (Trees vs Graphs toggle) */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between min-h-[210px] sm:min-h-[260px]">
            <div className="p-4 sm:p-6 pb-4">
              <h3 className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">
                Data Structures: {dsView === 'trees' ? 'Trees & Heaps' : 'Graphs & Sets'}
              </h3>
              <p className="mt-1.5 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
                From-scratch implementations benchmarked for cache locality.
              </p>
            </div>
            <div className="bg-[#FAFAFA] dark:bg-[#070B16] border-t border-[#E4E4E7] dark:border-[#1E293B] p-4 font-mono-console text-[10.5px] sm:text-[11px] tabular-nums">
              <div className="grid grid-cols-3 gap-2 text-[#6B7280] dark:text-[#94A3B8] pb-2 border-b border-[#E4E4E7] dark:border-[#1E293B]">
                <span>Structure</span>
                <span>Lookup</span>
                <span className="text-right">Insert</span>
              </div>
              {(dsView === 'trees'
                ? [
                    ['B+ Tree (4KB)', 'O(log_B n)', 'O(log_B n)'],
                    ['Segment Tree', 'O(log n)', 'O(log n)'],
                    ['4-ary Min-Heap', 'O(1) min', 'O(log_4 n)'],
                  ]
                : [
                    ['Disjoint Set (DSU)', 'O(α(n))', 'O(α(n))'],
                    ['CSR Adjacency', 'O(1) edge', 'O(V + E)'],
                    ['Bloom Filter', 'O(k) bits', 'O(k) hash'],
                  ]
              ).map(([name, lookup, insert]) => (
                <div
                  key={name}
                  className="grid grid-cols-3 gap-2 py-2 border-b border-[#E4E4E7]/70 dark:border-[#1E293B]/70 last:border-b-0 text-[#52525B] dark:text-[#94A3B8]"
                >
                  <span className="text-[#0A0A0A] dark:text-[#F1F5F9] truncate">{name}</span>
                  <span className="truncate">{lookup}</span>
                  <span className="text-right text-[#047857] dark:text-[#34D399] font-medium truncate">{insert}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cell 4: Digital Logic Glass Accent Tiles */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between min-h-[210px] sm:min-h-[240px]">
            <div className="p-5 sm:p-6 pb-4">
              <h3 className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">Digital Logic &amp; RISC-V</h3>
              <p className="mt-1.5 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
                Synthesized SystemVerilog RV32I core verified on Artix-7 FPGA.
              </p>
            </div>
            <div className="p-4 sm:p-5 pt-0 grid grid-cols-2 gap-2.5 sm:gap-3">
              <div className="p-3.5 sm:p-4 border border-[#0088EE]/35 dark:border-[#38BDF8]/35 bg-[#0099FF]/10 dark:bg-[#38BDF8]/10 backdrop-blur-xs">
                <div className="text-[11px] font-mono-console text-[#0066CC] dark:text-[#38BDF8]">Measured CPI</div>
                <div className="mt-2 font-display-walsheim text-[24px] sm:text-[28px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] leading-none tabular-nums">
                  1.14
                </div>
              </div>
              <div className="p-3.5 sm:p-4 border border-[#0088EE]/35 dark:border-[#38BDF8]/35 bg-[#0099FF]/10 dark:bg-[#38BDF8]/10 backdrop-blur-xs">
                <div className="text-[11px] font-mono-console text-[#0066CC] dark:text-[#38BDF8]">Clock Speed</div>
                <div className="mt-2 font-display-walsheim text-[24px] sm:text-[28px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] leading-none tabular-nums">
                  115 MHz
                </div>
              </div>
            </div>
          </div>

          {/* Cell 5: Discrete Maths Oversized Gradient Numeral */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between min-h-[210px] sm:min-h-[240px] relative overflow-hidden">
            <div className="p-5 sm:p-6 pb-2">
              <h3 className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">Discrete Maths &amp; SAT</h3>
              <p className="mt-1.5 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
                CNF clauses resolved in 1-UIP CDCL solver &amp; Hopcroft DFA benchmarks.
              </p>
            </div>
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex items-baseline gap-2">
              <span className="font-display-walsheim text-[48px] sm:text-[64px] font-medium leading-[0.85] tracking-[-0.04em] tabular-nums bg-gradient-to-b from-[#0A0A0A] to-[#0A0A0A]/25 dark:from-[#F1F5F9] dark:to-[#38BDF8]/45 bg-clip-text text-transparent">
                14.8k
              </span>
              <span className="font-mono-console text-[12px] sm:text-[13px] text-[#0066CC] dark:text-[#38BDF8]">CNF clauses</span>
            </div>
          </div>

          {/* Cell 6: Rare Editorial Times New Roman Serif Interruption */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-5 sm:p-6 flex flex-col justify-between min-h-[200px] sm:min-h-[230px]">
            <div className="text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8]">
              Study Notebook · Discrete Mathematics
            </div>
            <blockquote className="my-4 font-editorial-serif text-[19px] sm:text-[21px] leading-[1.3] text-[#0A0A0A] dark:text-[#F1F5F9] italic">
              &ldquo;Every clean abstraction in software rests on a tight invariant in mathematics and logic.&rdquo;
            </blockquote>
            <div className="text-[12px] text-[#52525B] dark:text-[#94A3B8]">
              Edward Kindo · Notes on Automata &amp; Graph Theory
            </div>
          </div>

          {/* Cell 7: Computer Networks TCP Stack Telemetry */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between min-h-[200px] sm:min-h-[230px]">
            <div className="p-5 sm:p-6 pb-3">
              <h3 className="text-[15px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">Computer Networks Stack</h3>
              <p className="mt-1 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
                Userspace RFC 793 TCP state machine over raw Linux TUN frames.
              </p>
            </div>
            <div className="bg-[#FAFAFA] dark:bg-[#070B16] border-t border-[#E4E4E7] dark:border-[#1E293B] p-4 sm:p-5 grid grid-cols-3 gap-2 sm:gap-3 font-mono-console text-[10.5px] sm:text-[11px] tabular-nums">
              <div className="min-w-0">
                <div className="text-[#6B7280] dark:text-[#94A3B8] truncate">SYN RTT</div>
                <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-1 font-medium">0.41 ms</div>
              </div>
              <div className="min-w-0">
                <div className="text-[#6B7280] dark:text-[#94A3B8] truncate">Congestion</div>
                <div className="text-[#047857] dark:text-[#34D399] mt-1 font-medium truncate">AIMD / SACK</div>
              </div>
              <div className="min-w-0">
                <div className="text-[#6B7280] dark:text-[#94A3B8] truncate">Loss Tolerated</div>
                <div className="text-[#0A0A0A] dark:text-[#F1F5F9] mt-1 font-medium">15%</div>
              </div>
            </div>
          </div>

          {/* Cell 8: Glass Plain Card — Operating Systems & Virtual Memory */}
          <div className="min-w-0 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] p-5 sm:p-6 flex flex-col justify-between min-h-[200px] sm:min-h-[230px] bg-[#0099FF]/10 dark:bg-[#38BDF8]/10 backdrop-blur-xs">
            <div>
              <div className="text-[11px] font-mono-console text-[#0066CC] dark:text-[#38BDF8]">
                Operating Systems &amp; Concurrency
              </div>
              <h3 className="mt-2 font-display-walsheim text-[20px] sm:text-[22px] font-medium leading-[1.15] text-[#0A0A0A] dark:text-[#F1F5F9]">
                4-level paging, CFS scheduler &amp; lock-free ring buffers.
              </h3>
            </div>
            <div className="mt-6 flex items-center justify-between gap-2 text-[11.5px] sm:text-[12px] font-mono-console text-[#0A0A0A] dark:text-[#F1F5F9] border-t border-[#0088EE]/25 dark:border-[#38BDF8]/25 pt-3 tabular-nums">
              <span>Sv39 MMU · TLB</span>
              <span className="font-medium text-[#0066CC] dark:text-[#38BDF8]">99.2% Hit Rate</span>
            </div>
          </div>

          {/* Cell 9 (Full-Width Row): Recharts Network Latency Trend Line Chart across BGP Backbone Nodes */}
          <div className="min-w-0 md:col-span-2 lg:col-span-3 border-r border-b border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
            <div className="p-5 sm:p-6 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E4E4E7] dark:border-[#1E293B]">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono-console text-[11px] text-[#52525B] dark:text-[#94A3B8]">
                  <span className="text-[#0066CC] dark:text-[#38BDF8]">BGP Backbone Telemetry</span>
                  <span aria-hidden="true">·</span>
                  <span>eBGP / MP-BGP Probe Sweep #{sweepCount}</span>
                </div>
                <h3 className="mt-1.5 text-[16px] sm:text-[18px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9]">
                  Network Latency
                </h3>
                <p className="mt-1 text-[13px] text-[#52525B] dark:text-[#94A3B8]">
                  Simulated ICMP ping times (ms) across the BGP backbone nodes from core route reflectors to border gateway.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-mono-console text-[11.5px] tabular-nums shrink-0">
                <div>
                  <div className="text-[#6B7280] dark:text-[#94A3B8] text-[10.5px]">Mean RTT</div>
                  <div className="text-[#0066CC] dark:text-[#38BDF8] font-semibold mt-0.5">{avgRtt} ms</div>
                </div>
                <div>
                  <div className="text-[#6B7280] dark:text-[#94A3B8] text-[10.5px]">Peak p99</div>
                  <div className="text-[#047857] dark:text-[#34D399] font-semibold mt-0.5">{peakP99} ms</div>
                </div>
                <button
                  type="button"
                  onClick={handlePingSweep}
                  className="inline-flex items-center gap-1.5 px-3 min-h-[38px] sm:min-h-0 sm:h-[32px] border border-[#D4D4D8] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] text-[#0A0A0A] dark:text-[#F1F5F9] hover:border-[#0077E6] dark:hover:border-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resample Ping</span>
                </button>
              </div>
            </div>

            <div className="bg-[#FAFAFA] dark:bg-[#070B16] p-4 sm:p-6">
              <div className="h-[220px] sm:h-[245px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={latencyData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                    <CartesianGrid stroke="var(--svg-border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="node"
                      tick={{ fill: 'var(--svg-muted)', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                      axisLine={{ stroke: 'var(--svg-border)' }}
                      tickLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      width={46}
                      unit=" ms"
                      tick={{ fill: 'var(--svg-muted)', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                      axisLine={false}
                      tickLine={false}
                      domain={[0, 'auto']}
                    />
                    <Tooltip
                      content={<LatencyTooltip />}
                      cursor={{ stroke: 'var(--svg-border)', strokeWidth: 1, strokeDasharray: '4 4' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="pingMs"
                      name="Avg Ping (ms)"
                      stroke="var(--svg-accent)"
                      strokeWidth={2.2}
                      dot={{ r: 3.5, fill: 'var(--svg-card)', stroke: 'var(--svg-accent)', strokeWidth: 2 }}
                      activeDot={{ r: 5, fill: 'var(--svg-accent)' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="p99Ms"
                      name="p99 Burst (ms)"
                      stroke="var(--svg-emerald)"
                      strokeWidth={1.8}
                      strokeDasharray="5 3"
                      dot={{ r: 3, fill: 'var(--svg-card)', stroke: 'var(--svg-emerald)', strokeWidth: 1.8 }}
                      activeDot={{ r: 4.5, fill: 'var(--svg-emerald)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 pt-3 border-t border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-3 font-mono-console text-[11px] text-[#52525B] dark:text-[#94A3B8]">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-0.5 bg-[#0077E6] dark:bg-[#38BDF8] inline-block" aria-hidden="true" />
                    <span>Avg Ping RTT (ms)</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-0.5 border-b-2 border-dashed border-[#047857] dark:border-[#34D399] inline-block" aria-hidden="true" />
                    <span>p99 Burst Latency (ms)</span>
                  </span>
                </div>
                <span className="tabular-nums">AS 65000 Core → AS 65200 Edge · 6 Nodes</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
