import { useState, useMemo } from 'react';
import { Check, Copy, Play, RotateCcw, StepForward } from 'lucide-react';
import { CSE_PROJECTS } from '../../data/portfolioData';

interface AcademicBuildsVisualizerProps {
  onLog: (command: string, output: string[]) => void;
}

type BuildId =
  | 'stop-and-wait-c'
  | 'full-adder-c'
  | 'postfix-stack-c'
  | 'dijkstra-c'
  | 'round-robin-c'
  | 'rd-parser-c';

interface TimelinePacket {
  id: number;
  frameNum: number;
  seq: 0 | 1;
  status: 'ACKED' | 'DROPPED';
}

const POSTFIX_PRESETS = ['3 4 + 2 *', '9 2 - 3 * 5 +', '8 4 / 6 + 2 *'];

const DIJKSTRA_GRAPH = [
  [0, 4, 2, 0, 0],
  [4, 0, 1, 5, 0],
  [2, 1, 0, 8, 10],
  [0, 5, 8, 0, 2],
  [0, 0, 10, 2, 0],
];

export default function AcademicBuildsVisualizer({
  onLog,
}: AcademicBuildsVisualizerProps) {
  const [selectedId, setSelectedId] = useState<BuildId>('stop-and-wait-c');
  const [copied, setCopied] = useState(false);

  // 1. Stop-and-Wait ARQ state
  const [lossyMode, setLossyMode] = useState<boolean>(true);
  const [sawSeq, setSawSeq] = useState<0 | 1>(0);
  const [sawFrame, setSawFrame] = useState<number>(1);
  const [sawAttempt, setSawAttempt] = useState<number>(1);
  const [sawEvents, setSawEvents] = useState<TimelinePacket[]>([
    { id: 1, frameNum: 1, seq: 0, status: 'ACKED' },
  ]);

  // 2. 4-Bit Ripple-Carry Full Adder state
  const [adderA, setAdderA] = useState<number>(5); // 0101
  const [adderB, setAdderB] = useState<number>(3); // 0011
  const [adderCin, setAdderCin] = useState<0 | 1>(0);

  // 3. Postfix Stack Evaluator state
  const [postfixExpr, setPostfixExpr] = useState<string>(POSTFIX_PRESETS[0]);
  const [postfixStep, setPostfixStep] = useState<number>(5);

  // 4. Dijkstra Matrix state
  const [dijkSrc, setDijkSrc] = useState<number>(0);

  // 5. Round-Robin OS Scheduler state
  const [rrQuantum, setRrQuantum] = useState<number>(2);
  const [rrBursts, setRrBursts] = useState<[number, number, number]>([5, 3, 4]);

  // 6. Recursive Descent Parser state
  const [rdInput, setRdInput] = useState<string>('3 + 4 * (2 + 1)');

  const activeProject =
    CSE_PROJECTS.find((p) => p.id === selectedId) ?? CSE_PROJECTS[0];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeProject.codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // --- Stop-and-Wait handlers ---
  const stepStopAndWait = (forceDrop = false) => {
    const dropped = forceDrop || (lossyMode && sawAttempt % 3 === 2);
    const nextAttempt = sawAttempt + 1;
    setSawAttempt(nextAttempt);

    if (dropped) {
      setSawEvents((prev) => [
        ...prev.slice(-5),
        { id: Date.now() + Math.random(), frameNum: sawFrame, seq: sawSeq, status: 'DROPPED' },
      ]);
      onLog('./stop_and_wait', [
        `[TX] Frame #${sawFrame} (seq=${sawSeq}) -> TIMEOUT (packet lost)`,
        `[ARQ] Holding seq=${sawSeq} for retransmission`,
      ]);
    } else {
      const nextSeq = (sawSeq ^ 1) as 0 | 1;
      setSawEvents((prev) => [
        ...prev.slice(-5),
        { id: Date.now() + Math.random(), frameNum: sawFrame, seq: sawSeq, status: 'ACKED' },
      ]);
      onLog('./stop_and_wait', [
        `[TX] Frame #${sawFrame} (seq=${sawSeq}) -> [RX] ACK(${nextSeq}) OK`,
      ]);
      setSawSeq(nextSeq);
      setSawFrame((f) => f + 1);
    }
  };

  const resetStopAndWait = () => {
    setSawSeq(0);
    setSawFrame(1);
    setSawAttempt(1);
    setSawEvents([]);
  };

  // --- 4-bit Full Adder computation ---
  const adderStages = useMemo(() => {
    const stages: { bit: number; a: number; b: number; cin: number; sum: number; cout: number }[] = [];
    let c: number = adderCin;
    for (let i = 0; i < 4; i++) {
      const a = (adderA >> i) & 1;
      const b = (adderB >> i) & 1;
      const axb = a ^ b;
      const sum = axb ^ c;
      const cout = (a & b) | (c & axb);
      stages.push({ bit: i, a, b, cin: c, sum, cout });
      c = cout;
    }
    return {
      stages,
      totalSum: stages.reduce((acc, s) => acc | (s.sum << s.bit), 0),
      finalCout: c,
    };
  }, [adderA, adderB, adderCin]);

  // --- Postfix Stack Evaluator simulation ---
  const postfixSimulation = useMemo(() => {
    const tokens = postfixExpr.trim().split(/\s+/).filter(Boolean);
    const steps: { token: string; stack: number[]; opDesc: string }[] = [];
    const st: number[] = [];
    for (const tok of tokens) {
      if (/^-?\d+$/.test(tok)) {
        const val = Number(tok);
        st.push(val);
        steps.push({ token: tok, stack: [...st], opDesc: `push(${val})` });
      } else if (['+', '-', '*', '/'].includes(tok) && st.length >= 2) {
        const b = st.pop()!;
        const a = st.pop()!;
        const res =
          tok === '+'
            ? a + b
            : tok === '-'
              ? a - b
              : tok === '*'
                ? a * b
                : b !== 0
                  ? Math.trunc(a / b)
                  : 0;
        st.push(res);
        steps.push({ token: tok, stack: [...st], opDesc: `${a} ${tok} ${b} -> ${res}` });
      }
    }
    return { tokens, steps };
  }, [postfixExpr]);

  const clampedPostfixStep = Math.min(
    Math.max(1, postfixStep),
    Math.max(1, postfixSimulation.steps.length)
  );
  const activePostfixState =
    postfixSimulation.steps[clampedPostfixStep - 1] ?? {
      token: '-',
      stack: [],
      opDesc: 'Empty',
    };

  // --- Dijkstra Matrix computation ---
  const dijkstraResult = useMemo(() => {
    const n = DIJKSTRA_GRAPH.length;
    const dist = Array(n).fill(Infinity);
    const vis = Array(n).fill(false);
    const prev: (number | null)[] = Array(n).fill(null);
    dist[dijkSrc] = 0;

    for (let step = 0; step < n - 1; step++) {
      let u = -1;
      for (let i = 0; i < n; i++) {
        if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
      }
      if (u === -1 || dist[u] === Infinity) break;
      vis[u] = true;
      for (let v = 0; v < n; v++) {
        const w = DIJKSTRA_GRAPH[u][v];
        if (w > 0 && dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          prev[v] = u;
        }
      }
    }
    return { dist, prev };
  }, [dijkSrc]);

  // --- Round-Robin Scheduler simulation ---
  const rrSimulation = useMemo(() => {
    const rem = [...rrBursts];
    const ct = [0, 0, 0];
    const gantt: { pid: string; start: number; end: number }[] = [];
    let t = 0;
    let safety = 0;
    while (rem.some((r) => r > 0) && safety++ < 60) {
      for (let i = 0; i < 3; i++) {
        if (rem[i] > 0) {
          const slice = Math.min(rrQuantum, rem[i]);
          gantt.push({ pid: `P${i + 1}`, start: t, end: t + slice });
          t += slice;
          rem[i] -= slice;
          if (rem[i] === 0) ct[i] = t;
        }
      }
    }
    const rows = rrBursts.map((bt, i) => ({
      pid: `P${i + 1}`,
      bt,
      ct: ct[i],
      tat: ct[i],
      wt: ct[i] - bt,
    }));
    const avgWt = rows.reduce((s, r) => s + r.wt, 0) / 3;
    const avgTat = rows.reduce((s, r) => s + r.tat, 0) / 3;
    return { gantt, rows, avgWt, avgTat, totalTime: t };
  }, [rrQuantum, rrBursts]);

  // --- Recursive Descent Parser evaluation ---
  const rdResult = useMemo(() => {
    let idx = 0;
    const trace: string[] = [];
    const skipWs = () => {
      while (idx < rdInput.length && rdInput[idx] === ' ') idx++;
    };
    const parseFactor = (): number => {
      skipWs();
      if (rdInput[idx] === '(') {
        idx++;
        const v = parseExpr();
        skipWs();
        if (rdInput[idx] !== ')') throw new Error(`Expected ')' at pos ${idx}`);
        idx++;
        trace.push(`factor() -> (${v})`);
        return v;
      }
      const start = idx;
      if (rdInput[idx] === '-') idx++;
      while (idx < rdInput.length && /\d/.test(rdInput[idx])) idx++;
      if (idx === start || (idx === start + 1 && rdInput[start] === '-')) {
        throw new Error(`Unexpected token near '${rdInput[idx] ?? 'EOF'}'`);
      }
      const num = Number(rdInput.slice(start, idx));
      trace.push(`factor() -> ${num}`);
      return num;
    };
    const parseTerm = (): number => {
      let v = parseFactor();
      while (true) {
        skipWs();
        const op = rdInput[idx];
        if (op !== '*' && op !== '/') break;
        idx++;
        const r = parseFactor();
        v = op === '*' ? v * r : r !== 0 ? Math.trunc(v / r) : 0;
        trace.push(`term()   ${op} -> ${v}`);
      }
      return v;
    };
    const parseExpr = (): number => {
      let v = parseTerm();
      while (true) {
        skipWs();
        const op = rdInput[idx];
        if (op !== '+' && op !== '-') break;
        idx++;
        const r = parseTerm();
        v = op === '+' ? v + r : v - r;
        trace.push(`expr()   ${op} -> ${v}`);
      }
      return v;
    };
    try {
      const value = parseExpr();
      skipWs();
      if (idx < rdInput.length) {
        throw new Error(`Trailing char '${rdInput[idx]}'`);
      }
      return { ok: true as const, value, trace };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Parse error',
        trace,
      };
    }
  }, [rdInput]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12">
      {/* Left 7 Cols: Build Switcher + Interactive Lab Canvas */}
      <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] space-y-5">
        {/* C Builds Selector */}
        <div className="flex flex-wrap items-center gap-1.5 font-mono-console">
          {CSE_PROJECTS.map((proj) => {
            const active = proj.id === selectedId;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  setSelectedId(proj.id as BuildId);
                  setCopied(false);
                }}
                className={`px-2.5 py-1 rounded-[6px] border text-[11px] cursor-pointer transition-colors ${
                  active
                    ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                    : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {proj.codeTitle}
              </button>
            );
          })}
        </div>

        {/* 1. STOP-AND-WAIT ARQ LAB */}
        {selectedId === 'stop-and-wait-c' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono-console text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                Stop-and-Wait ARQ · Window = 1 Frame · 1-Bit Seq ({sawSeq})
              </div>
              <div className="flex flex-wrap items-center gap-1.5 font-mono-console text-[11px]">
                <button
                  type="button"
                  onClick={() => setLossyMode((m) => !m)}
                  className={`px-2.5 py-1 rounded-[6px] border cursor-pointer ${
                    lossyMode
                      ? 'border-[#D97706] dark:border-[#FBBF24] bg-[#FEF7ED] dark:bg-[#1C140A] text-[#B45309] dark:text-[#FBBF24]'
                      : 'border-[#059669] dark:border-[#10B981] bg-[#ECFDF5] dark:bg-[#081F1A] text-[#047857] dark:text-[#34D399]'
                  }`}
                >
                  Channel: {lossyMode ? 'Lossy' : 'Clean'}
                </button>
                <button
                  type="button"
                  onClick={() => stepStopAndWait(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Send Frame #{sawFrame}</span>
                </button>
                <button
                  type="button"
                  onClick={() => stepStopAndWait(true)}
                  className="px-2.5 py-1 rounded-[6px] border border-[#DC2626]/40 bg-[#FEF2F2] dark:bg-[#2B1215] text-[#DC2626] dark:text-[#F87171] cursor-pointer"
                >
                  Drop Packet
                </button>
                <button
                  type="button"
                  onClick={resetStopAndWait}
                  aria-label="Reset Stop-and-Wait simulation"
                  className="p-1.5 rounded-[6px] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-4 space-y-2 font-mono-console text-[11.5px] min-h-[190px]">
              {sawEvents.length === 0 ? (
                <div className="text-[#6B7280] dark:text-[#94A3B8]">
                  Ready at seq=0. Click &quot;Send Frame #1&quot; or &quot;Drop Packet&quot; to step ARQ.
                </div>
              ) : (
                sawEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-wrap items-center justify-between gap-2 border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] px-3 py-2"
                  >
                    <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">
                      [TX] Frame #{ev.frameNum} (seq={ev.seq})
                    </span>
                    {ev.status === 'ACKED' ? (
                      <span className="text-[#047857] dark:text-[#34D399] font-medium">
                        -&gt; [RX] ACK({ev.seq ^ 1}) Received
                      </span>
                    ) : (
                      <span className="text-[#DC2626] dark:text-[#F87171] font-medium">
                        -&gt; TIMEOUT · Retransmit seq={ev.seq}
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* 2. 4-BIT RIPPLE-CARRY FULL ADDER LAB */}
        {selectedId === 'full-adder-c' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-console">
              <span className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                4-Bit Ripple-Carry Full Adder ({adderA} + {adderB} + {adderCin} ={' '}
                {adderStages.totalSum + (adderStages.finalCout << 4)})
              </span>
              <button
                type="button"
                onClick={() => {
                  const nextCin = adderCin === 0 ? 1 : 0;
                  setAdderCin(nextCin);
                  onLog('./full_adder', [
                    `ripple_add4(${adderA}, ${adderB}, cin=${nextCin}) -> sum=${adderStages.totalSum}, cout=${adderStages.finalCout}`,
                  ]);
                }}
                className="px-2.5 py-1 rounded-[6px] border border-[#0077E6]/40 dark:border-[#38BDF8]/40 bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] text-[11px] cursor-pointer"
              >
                Cin = {adderCin} (Toggle)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-console text-[11.5px]">
              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3 space-y-2">
                <div className="text-[#52525B] dark:text-[#94A3B8]">Operand A = {adderA} (binary)</div>
                <div className="flex items-center gap-1.5">
                  {[3, 2, 1, 0].map((bit) => {
                    const val = (adderA >> bit) & 1;
                    return (
                      <button
                        key={bit}
                        type="button"
                        onClick={() => setAdderA((a) => a ^ (1 << bit))}
                        className={`flex-1 py-1.5 border text-center font-semibold cursor-pointer ${
                          val
                            ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8]'
                            : 'border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                        }`}
                      >
                        A{bit}={val}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3 space-y-2">
                <div className="text-[#52525B] dark:text-[#94A3B8]">Operand B = {adderB} (binary)</div>
                <div className="flex items-center gap-1.5">
                  {[3, 2, 1, 0].map((bit) => {
                    const val = (adderB >> bit) & 1;
                    return (
                      <button
                        key={bit}
                        type="button"
                        onClick={() => setAdderB((b) => b ^ (1 << bit))}
                        className={`flex-1 py-1.5 border text-center font-semibold cursor-pointer ${
                          val
                            ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8]'
                            : 'border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                        }`}
                      >
                        B{bit}={val}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-console text-[11px]">
              {[...adderStages.stages].reverse().map((s) => (
                <div
                  key={s.bit}
                  className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3 space-y-1"
                >
                  <div className="text-[#0066CC] dark:text-[#38BDF8] font-medium">FA Bit {s.bit}</div>
                  <div className="text-[#52525B] dark:text-[#94A3B8]">
                    {s.a} + {s.b} + Cin({s.cin})
                  </div>
                  <div className="text-[#047857] dark:text-[#34D399] font-semibold">
                    S={s.sum} · Cout={s.cout}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. POSTFIX STACK EVALUATOR LAB */}
        {selectedId === 'postfix-stack-c' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-console">
              <span className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                Array Stack RPN Evaluation
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {POSTFIX_PRESETS.map((ex) => (
                  <button
                    key={ex}
                    type="button"
                    onClick={() => {
                      setPostfixExpr(ex);
                      setPostfixStep(1);
                    }}
                    className={`px-2 py-1 rounded-[6px] border text-[11px] cursor-pointer ${
                      postfixExpr === ex
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8]'
                        : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8]'
                    }`}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono-console text-[11px]">
              <button
                type="button"
                onClick={() => setPostfixStep((s) => Math.max(1, s - 1))}
                className="px-2.5 py-1 rounded-[6px] border border-[#D4D4D8] dark:border-[#2D3B55] cursor-pointer"
              >
                Prev Step
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = Math.min(postfixSimulation.steps.length, clampedPostfixStep + 1);
                  setPostfixStep(next);
                  const st = postfixSimulation.steps[next - 1];
                  if (st) onLog('./postfix_eval', [`token='${st.token}' -> ${st.opDesc} · st=[${st.stack.join(', ')}]`]);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium cursor-pointer"
              >
                <StepForward className="w-3 h-3" />
                <span>Next Token ({clampedPostfixStep}/{postfixSimulation.steps.length})</span>
              </button>
              <span className="text-[#047857] dark:text-[#34D399]">
                Op: {activePostfixState.opDesc}
              </span>
            </div>

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-4 font-mono-console text-[12px] space-y-2">
              <div className="text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                st[0..top] (Bottom -&gt; Top)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {activePostfixState.stack.map((val, i) => (
                  <div
                    key={`${i}-${val}`}
                    className={`px-3 py-2 border ${
                      i === activePostfixState.stack.length - 1
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                        : 'border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] text-[#0A0A0A] dark:text-[#F1F5F9]'
                    }`}
                  >
                    st[{i}] = {val}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. DIJKSTRA MATRIX LAB */}
        {selectedId === 'dijkstra-c' && (
          <div className="space-y-4 font-mono-console">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                5x5 Weighted Matrix Dijkstra (Source Node {dijkSrc})
              </span>
              <div className="flex items-center gap-1.5 text-[11px]">
                {[0, 1, 2, 3, 4].map((node) => (
                  <button
                    key={node}
                    type="button"
                    onClick={() => {
                      setDijkSrc(node);
                      onLog('./dijkstra', [`Running dijkstra(src=${node}) on 5-vertex matrix`]);
                    }}
                    className={`px-2.5 py-1 rounded-[6px] border cursor-pointer ${
                      dijkSrc === node
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                        : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8]'
                    }`}
                  >
                    Src {node}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2 text-[11.5px]">
              {dijkstraResult.dist.map((d, node) => (
                <div
                  key={node}
                  className={`border p-3 text-center ${
                    node === dijkSrc
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342]'
                      : 'border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]'
                  }`}
                >
                  <div className="text-[#6B7280] dark:text-[#94A3B8] text-[10.5px]">Node {node}</div>
                  <div className="mt-1 font-semibold text-[#0A0A0A] dark:text-[#F1F5F9]">
                    dist={d}
                  </div>
                  <div className="text-[10px] text-[#047857] dark:text-[#34D399]">
                    prev={dijkstraResult.prev[node] ?? '-'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. ROUND-ROBIN OS SCHEDULER LAB */}
        {selectedId === 'round-robin-c' && (
          <div className="space-y-4 font-mono-console">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                Preemptive Round-Robin · Quantum = {rrQuantum} ms
              </span>
              <div className="flex items-center gap-1.5 text-[11px]">
                {[1, 2, 3, 4].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setRrQuantum(q);
                      onLog('./round_robin', [`Quantum=${q}ms -> Avg WT=${rrSimulation.avgWt.toFixed(2)}ms`]);
                    }}
                    className={`px-2.5 py-1 rounded-[6px] border cursor-pointer ${
                      rrQuantum === q
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                        : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8]'
                    }`}
                  >
                    q={q}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {rrBursts.map((bt, idx) => (
                <div
                  key={idx}
                  className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-2.5 flex items-center justify-between"
                >
                  <span>P{idx + 1} Burst: {bt}ms</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRrBursts((prev) => {
                          const next = [...prev] as [number, number, number];
                          next[idx] = Math.max(1, next[idx] - 1);
                          return next;
                        })
                      }
                      className="w-5 h-5 border border-[#D4D4D8] dark:border-[#1E293B] cursor-pointer"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setRrBursts((prev) => {
                          const next = [...prev] as [number, number, number];
                          next[idx] = Math.min(9, next[idx] + 1);
                          return next;
                        })
                      }
                      className="w-5 h-5 border border-[#D4D4D8] dark:border-[#1E293B] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Gantt Bar */}
            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3 space-y-2">
              <div className="text-[10.5px] text-[#6B7280] dark:text-[#94A3B8]">
                Gantt Dispatch Timeline (Total = {rrSimulation.totalTime} ms · Avg WT ={' '}
                {rrSimulation.avgWt.toFixed(2)} ms)
              </div>
              <div className="flex items-stretch gap-1 overflow-x-auto pb-1">
                {rrSimulation.gantt.map((g, i) => (
                  <div
                    key={`${g.pid}-${i}`}
                    style={{ flexGrow: g.end - g.start }}
                    className="min-w-[44px] border border-[#0077E6]/40 dark:border-[#38BDF8]/40 bg-white dark:bg-[#0A0F1E] px-2 py-1.5 text-center text-[10.5px]"
                  >
                    <div className="font-semibold text-[#0A0A0A] dark:text-[#F1F5F9]">{g.pid}</div>
                    <div className="text-[9.5px] text-[#6B7280] dark:text-[#94A3B8]">
                      {g.start}–{g.end}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. RECURSIVE DESCENT PARSER LAB */}
        {selectedId === 'rd-parser-c' && (
          <div className="space-y-4 font-mono-console">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
                Live LL(1) Recursive-Descent Evaluator
              </span>
              <span
                className={`text-[12px] font-semibold ${
                  rdResult.ok
                    ? 'text-[#047857] dark:text-[#34D399]'
                    : 'text-[#DC2626] dark:text-[#F87171]'
                }`}
              >
                {rdResult.ok ? `Result = ${rdResult.value}` : rdResult.error}
              </span>
            </div>

            <input
              type="text"
              value={rdInput}
              onChange={(e) => setRdInput(e.target.value)}
              aria-label="Arithmetic expression for C recursive-descent parser"
              className="w-full h-9 px-3 border border-[#D4D4D8] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] text-[12.5px] text-[#0A0A0A] dark:text-[#F1F5F9] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
            />

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] p-3 space-y-1 text-[11px] max-h-[170px] overflow-y-auto">
              {rdResult.trace.map((line, i) => (
                <div key={i} className="text-[#52525B] dark:text-[#CBD5E1]">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right 5 Cols: C11 Reference Code & Lab Details */}
      <div className="lg:col-span-5 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-4 font-mono-console text-[11.5px]">
        <div className="space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10.5px] text-[#0066CC] dark:text-[#38BDF8]">
                {activeProject.subject} · {activeProject.courseContext}
              </div>
              <div className="text-[13px] font-sans font-medium text-[#0A0A0A] dark:text-[#F1F5F9] mt-0.5">
                {activeProject.title}
              </div>
            </div>
          </div>

          <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]">
            <div className="px-3 py-2 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] flex items-center justify-between">
              <span className="text-[11px] text-[#52525B] dark:text-[#94A3B8]">
                {activeProject.codeTitle}
              </span>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1 text-[11px] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" />
                    <span className="text-[#047857] dark:text-[#34D399]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 text-[10.5px] leading-[1.55] text-[#18181B] dark:text-[#E2E8F0] overflow-auto max-h-[240px]">
              <code>{activeProject.codeSnippet}</code>
            </pre>
          </div>
        </div>

        <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-[#6B7280] dark:text-[#94A3B8]">
            {activeProject.primaryMetric}
          </span>
          <button
            type="button"
            onClick={() =>
              onLog(`./${activeProject.codeTitle.replace('.c', '')}`, [
                `[PASS] ${activeProject.title} (${activeProject.primaryMetric})`,
                ...activeProject.implementationNotes.map((n) => `  + ${n}`),
              ])
            }
            className="px-2.5 py-1 rounded-[6px] border border-[#0077E6]/40 dark:border-[#38BDF8]/40 bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium cursor-pointer"
          >
            Log Build Trace
          </button>
        </div>
      </div>
    </div>
  );
}
