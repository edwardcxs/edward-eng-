import { useState } from 'react';

type GateType = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'XNOR' | 'NOT';
type LogicCircuitMode = 'gates' | 'fulladder' | 'ripple4';

const GATE_INFO: Record<
  GateType,
  { expr: string; desc: string; eval: (a: 0 | 1, b: 0 | 1) => 0 | 1 }
> = {
  AND: { expr: 'Y = A · B', desc: 'Outputs 1 only when both A and B are 1.', eval: (a, b) => (a & b) as 0 | 1 },
  OR: { expr: 'Y = A + B', desc: 'Outputs 1 when at least one input is 1.', eval: (a, b) => (a | b) as 0 | 1 },
  XOR: { expr: 'Y = A ⊕ B', desc: 'Outputs 1 when inputs differ (parity / sum).', eval: (a, b) => (a ^ b) as 0 | 1 },
  NAND: { expr: 'Y = ¬(A · B)', desc: 'Universal gate; outputs 0 only when A=1 and B=1.', eval: (a, b) => ((a & b) ^ 1) as 0 | 1 },
  NOR: { expr: 'Y = ¬(A + B)', desc: 'Universal gate; outputs 1 only when A=0 and B=0.', eval: (a, b) => ((a | b) ^ 1) as 0 | 1 },
  XNOR: { expr: 'Y = ¬(A ⊕ B)', desc: 'Equivalence gate; outputs 1 when A equals B.', eval: (a, b) => ((a ^ b) ^ 1) as 0 | 1 },
  NOT: { expr: 'Y = ¬A', desc: 'Inverter; negates input A (B unused).', eval: (a) => (a ^ 1) as 0 | 1 },
};

const FULL_ADDER_ROWS: Array<{ a: 0 | 1; b: 0 | 1; cin: 0 | 1 }> = [
  { a: 0, b: 0, cin: 0 },
  { a: 0, b: 0, cin: 1 },
  { a: 0, b: 1, cin: 0 },
  { a: 0, b: 1, cin: 1 },
  { a: 1, b: 0, cin: 0 },
  { a: 1, b: 0, cin: 1 },
  { a: 1, b: 1, cin: 0 },
  { a: 1, b: 1, cin: 1 },
];

interface LogicGatesVisualizerProps {
  bitCin: 0 | 1;
  onChangeBitCin: (next: 0 | 1) => void;
  onLog?: (cmd: string, lines: string[]) => void;
}

export default function LogicGatesVisualizer({
  bitCin,
  onChangeBitCin,
  onLog,
}: LogicGatesVisualizerProps) {
  const [circuitMode, setCircuitMode] = useState<LogicCircuitMode>('gates');

  // Single-gate explorer
  const [gate, setGate] = useState<GateType>('XOR');
  const [gateA, setGateA] = useState<0 | 1>(1);
  const [gateB, setGateB] = useState<0 | 1>(0);

  // 1-Bit Full Adder
  const [bitA, setBitA] = useState<0 | 1>(1);
  const [bitB, setBitB] = useState<0 | 1>(1);

  // 4-Bit Ripple-Carry Adder
  const [vecA, setVecA] = useState<number>(6);
  const [vecB, setVecB] = useState<number>(5);
  const [vecCin, setVecCin] = useState<0 | 1>(0);

  const info = GATE_INFO[gate];
  const gateOut = info.eval(gateA, gateB);

  const xorAB = (bitA ^ bitB) as 0 | 1;
  const sumBit = (xorAB ^ bitCin) as 0 | 1;
  const coutBit = ((bitA & bitB) | (bitCin & xorAB)) as 0 | 1;

  const rippleStages = [0, 1, 2, 3].reduce<
    Array<{ bit: number; a: number; b: number; cin: number; sum: number; cout: number }>
  >((acc, bit) => {
    const a = (vecA >> bit) & 1;
    const b = (vecB >> bit) & 1;
    const cin = bit === 0 ? vecCin : acc[bit - 1].cout;
    const sum = a ^ b ^ cin;
    const cout = (a & b) | (cin & (a ^ b));
    acc.push({ bit, a, b, cin, sum, cout });
    return acc;
  }, []);

  const vecSum4 = rippleStages.reduce((acc, s) => acc | (s.sum << s.bit), 0);
  const vecCout4 = rippleStages[3].cout;
  const vecTotal = vecA + vecB + vecCin;

  const selectGate = (g: GateType) => {
    setGate(g);
    const out = GATE_INFO[g].eval(gateA, gateB);
    onLog?.(`gate ${g.toLowerCase()} ${gateA} ${gateB}`, [
      `[${g}] ${GATE_INFO[g].expr}`,
      `Inputs: A=${gateA}${g !== 'NOT' ? `, B=${gateB}` : ''} -> Output Y=${out}`,
    ]);
  };

  return (
    <div className="flex flex-col">
      {/* Sub-navigation Toolbar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar font-mono-console text-[11.5px]">
          {(
            [
              { id: 'gates', label: 'Logic Gates (7)' },
              { id: 'fulladder', label: '1-Bit Full Adder' },
              { id: 'ripple4', label: '4-Bit Ripple-Carry' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setCircuitMode(m.id)}
              className={`px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[6px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                circuitMode === m.id
                  ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                  : 'bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="font-mono-console text-[11.5px] text-[#52525B] dark:text-[#94A3B8] tabular-nums">
          {circuitMode === 'gates' && (
            <span>
              {info.expr} · Out{' '}
              <strong
                className={
                  gateOut
                    ? 'text-[#047857] dark:text-[#34D399]'
                    : 'text-[#0A0A0A] dark:text-[#F1F5F9]'
                }
              >
                Y={gateOut}
              </strong>
            </span>
          )}
          {circuitMode === 'fulladder' && (
            <span>
              Sum=<strong className="text-[#047857] dark:text-[#34D399]">{sumBit}</strong> · Cout=
              <strong className="text-[#0066CC] dark:text-[#38BDF8]">{coutBit}</strong> · 2 gate delays
            </span>
          )}
          {circuitMode === 'ripple4' && (
            <span>
              {vecA} + {vecB} + {vecCin} ={' '}
              <strong className="text-[#047857] dark:text-[#34D399]">{vecTotal}</strong> (0x
              {vecTotal.toString(16).toUpperCase()})
            </span>
          )}
        </div>
      </div>

      {/* Mode 1: Single Gate Explorer (Two-Zone Split) */}
      {circuitMode === 'gates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Cols: Gate Selector + Live Schematic */}
          <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1 font-mono-console">
                {(Object.keys(GATE_INFO) as GateType[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => selectGate(g)}
                    className={`px-2.5 min-h-[38px] sm:min-h-0 sm:py-1 rounded-[6px] text-[11.5px] cursor-pointer transition-colors ${
                      gate === g
                        ? 'bg-[#0077E6] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                        : 'bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 font-mono-console text-[12px]">
                <button
                  type="button"
                  onClick={() => setGateA((p) => (p === 0 ? 1 : 0))}
                  className={`min-h-[38px] sm:min-h-[34px] px-3 rounded-[6px] border cursor-pointer transition-colors ${
                    gateA === 1
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                      : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8]'
                  }`}
                >
                  A={gateA}
                </button>
                {gate !== 'NOT' && (
                  <button
                    type="button"
                    onClick={() => setGateB((p) => (p === 0 ? 1 : 0))}
                    className={`min-h-[38px] sm:min-h-[34px] px-3 rounded-[6px] border cursor-pointer transition-colors ${
                      gateB === 1
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                        : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8]'
                    }`}
                  >
                    B={gateB}
                  </button>
                )}
              </div>
            </div>

            <svg
              viewBox="0 0 460 175"
              className="w-full h-auto bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]"
              role="img"
              aria-label={`${gate} logic gate diagram`}
            >
              {gate === 'NOT' ? (
                <>
                  <line x1="60" y1="88" x2="170" y2="88" stroke={gateA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2.5" />
                  <polygon points="170,52 170,124 258,88" fill="var(--svg-card)" stroke="var(--svg-text)" strokeWidth="1.8" />
                  <circle cx="266" cy="88" r="6" fill="var(--svg-card)" stroke="var(--svg-text)" strokeWidth="1.8" />
                  <line x1="272" y1="88" x2="395" y2="88" stroke={gateOut ? 'var(--svg-emerald)' : 'var(--svg-border)'} strokeWidth="2.5" />
                  <text x="26" y="92" fill="var(--svg-text)" fontSize="12" fontFamily="JetBrains Mono, monospace">A={gateA}</text>
                </>
              ) : (
                <>
                  <line x1="65" y1="62" x2="165" y2="62" stroke={gateA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2.5" />
                  <line x1="65" y1="114" x2="165" y2="114" stroke={gateB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2.5" />
                  <rect
                    x="165"
                    y="44"
                    width="115"
                    height="88"
                    rx={gate === 'AND' || gate === 'NAND' ? 20 : 8}
                    fill="var(--svg-card)"
                    stroke={gateOut ? 'var(--svg-emerald)' : 'var(--svg-text)'}
                    strokeWidth="1.8"
                  />
                  <text x="222" y="93" textAnchor="middle" fill="var(--svg-text)" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                    {gate}
                  </text>
                  {(gate === 'NAND' || gate === 'NOR' || gate === 'XNOR') && (
                    <circle cx="287" cy="88" r="6.5" fill="var(--svg-card)" stroke={gateOut ? 'var(--svg-emerald)' : 'var(--svg-text)'} strokeWidth="1.8" />
                  )}
                  <line
                    x1={gate === 'NAND' || gate === 'NOR' || gate === 'XNOR' ? 294 : 280}
                    y1="88"
                    x2="395"
                    y2="88"
                    stroke={gateOut ? 'var(--svg-emerald)' : 'var(--svg-border)'}
                    strokeWidth="2.5"
                  />
                  <text x="20" y="66" fill="var(--svg-text)" fontSize="12" fontFamily="JetBrains Mono, monospace">A={gateA}</text>
                  <text x="20" y="118" fill="var(--svg-text)" fontSize="12" fontFamily="JetBrains Mono, monospace">B={gateB}</text>
                </>
              )}
              <text x="406" y="92" fill={gateOut ? 'var(--svg-emerald)' : 'var(--svg-muted)'} fontSize="13.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                Y={gateOut}
              </text>
            </svg>

            <p className="text-[12.5px] text-[#52525B] dark:text-[#94A3B8]">
              <strong className="font-mono-console text-[#0A0A0A] dark:text-[#F1F5F9] mr-2">{info.expr}</strong>
              {info.desc}
            </p>
          </div>

          {/* Right 5 Cols: Truth Table */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-4">
            <div>
              <div className="text-[12px] font-mono-console font-medium text-[#0A0A0A] dark:text-[#F1F5F9] mb-2">
                {gate} Truth Table (click any row)
              </div>
              <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] font-mono-console text-[12px] tabular-nums divide-y divide-[#E4E4E7] dark:divide-[#1E293B]">
                <div
                  className={`grid ${
                    gate === 'NOT' ? 'grid-cols-2' : 'grid-cols-3'
                  } px-4 py-2 text-[#6B7280] dark:text-[#94A3B8] bg-[#F4F4F5] dark:bg-[#0C1324] text-[11px]`}
                >
                  <span>Input A</span>
                  {gate !== 'NOT' && <span>Input B</span>}
                  <span className="text-right">Output Y</span>
                </div>
                {(gate === 'NOT'
                  ? ([{ a: 0, b: 0 }, { a: 1, b: 0 }] as const)
                  : ([
                      { a: 0, b: 0 },
                      { a: 0, b: 1 },
                      { a: 1, b: 0 },
                      { a: 1, b: 1 },
                    ] as const)
                ).map((row) => {
                  const out = info.eval(row.a, row.b);
                  const isMatch = row.a === gateA && (gate === 'NOT' || row.b === gateB);
                  return (
                    <button
                      key={`${row.a}-${row.b}`}
                      type="button"
                      onClick={() => {
                        setGateA(row.a);
                        if (gate !== 'NOT') setGateB(row.b);
                      }}
                      className={`w-full grid ${
                        gate === 'NOT' ? 'grid-cols-2' : 'grid-cols-3'
                      } px-4 py-2.5 text-left cursor-pointer transition-colors ${
                        isMatch
                          ? 'bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                          : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:bg-[#FAFAFA] dark:hover:bg-[#0C1324]'
                      }`}
                    >
                      <span>{row.a}</span>
                      {gate !== 'NOT' && <span>{row.b}</span>}
                      <span className={`text-right ${out ? 'text-[#047857] dark:text-[#34D399]' : ''}`}>
                        {out}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E4E4E7] dark:border-[#1E293B] font-mono-console text-[11.5px] text-[#52525B] dark:text-[#94A3B8] flex items-center justify-between">
              <span>Signal State</span>
              <span
                className={
                  gateOut
                    ? 'text-[#047857] dark:text-[#34D399] font-semibold'
                    : 'text-[#52525B] dark:text-[#94A3B8]'
                }
              >
                {gateOut ? 'HIGH (1)' : 'LOW (0)'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: 1-Bit Full Adder (Two-Zone Split) */}
      {circuitMode === 'fulladder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Cols: Schematic & Switches */}
          <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[12px] font-mono-console text-[#0066CC] dark:text-[#38BDF8] font-medium">
                1-Bit Full Adder · Two Half-Adders + OR
              </div>
              <div className="flex items-center gap-2 font-mono-console text-[12px]">
                <button
                  type="button"
                  onClick={() => setBitA((p) => (p === 0 ? 1 : 0))}
                  className={`min-h-[38px] sm:min-h-[34px] px-3 rounded-[6px] border cursor-pointer transition-colors ${
                    bitA === 1
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                      : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8]'
                  }`}
                >
                  A={bitA}
                </button>
                <button
                  type="button"
                  onClick={() => setBitB((p) => (p === 0 ? 1 : 0))}
                  className={`min-h-[38px] sm:min-h-[34px] px-3 rounded-[6px] border cursor-pointer transition-colors ${
                    bitB === 1
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                      : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8]'
                  }`}
                >
                  B={bitB}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeBitCin(bitCin === 0 ? 1 : 0)}
                  className={`min-h-[38px] sm:min-h-[34px] px-3 rounded-[6px] border cursor-pointer transition-colors ${
                    bitCin === 1
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                      : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#F4F4F5] dark:bg-[#0C1324] text-[#52525B] dark:text-[#94A3B8]'
                  }`}
                >
                  Cin={bitCin}
                </button>
              </div>
            </div>

            <svg
              viewBox="0 0 600 245"
              className="w-full h-auto bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]"
              role="img"
              aria-label="Full Adder Boolean gate schematic"
            >
              <line x1="40" y1="60" x2="170" y2="60" stroke={bitA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
              <line x1="40" y1="95" x2="170" y2="95" stroke={bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
              <line x1="40" y1="190" x2="310" y2="190" stroke={bitCin ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
              <line x1="115" y1="60" x2="115" y2="145" stroke={bitA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="115" y1="145" x2="210" y2="145" stroke={bitA ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="135" y1="95" x2="135" y2="165" stroke={bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="135" y1="165" x2="210" y2="165" stroke={bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />

              <rect x="170" y="48" width="76" height="58" fill="var(--svg-card)" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-muted)'} strokeWidth="1.5" />
              <text x="208" y="81" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">XOR 1</text>

              <rect x="210" y="132" width="76" height="44" fill="var(--svg-card)" stroke={bitA & bitB ? 'var(--svg-accent)' : 'var(--svg-muted)'} strokeWidth="1.5" />
              <text x="248" y="158" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">AND 1</text>

              <line x1="246" y1="77" x2="340" y2="77" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="2" />
              <line x1="295" y1="77" x2="295" y2="120" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="295" y1="120" x2="340" y2="120" stroke={xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="310" y1="190" x2="310" y2="95" stroke={bitCin ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="310" y1="95" x2="340" y2="95" stroke={bitCin ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />

              <rect x="340" y="58" width="76" height="50" fill="var(--svg-card)" stroke={sumBit ? 'var(--svg-emerald)' : 'var(--svg-muted)'} strokeWidth="1.5" />
              <text x="378" y="87" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">XOR 2</text>

              <rect x="340" y="116" width="76" height="44" fill="var(--svg-card)" stroke={bitCin & xorAB ? 'var(--svg-accent)' : 'var(--svg-muted)'} strokeWidth="1.5" />
              <text x="378" y="142" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">AND 2</text>

              <line x1="416" y1="138" x2="460" y2="138" stroke={bitCin & xorAB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <line x1="286" y1="154" x2="460" y2="154" stroke={bitA & bitB ? 'var(--svg-accent)' : 'var(--svg-border)'} strokeWidth="1.5" />
              <rect x="460" y="124" width="68" height="44" fill="var(--svg-card)" stroke={coutBit ? 'var(--svg-emerald)' : 'var(--svg-muted)'} strokeWidth="1.5" />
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

            <div className="font-mono-console text-[11.5px] text-[#52525B] dark:text-[#94A3B8] flex flex-wrap items-center justify-between gap-2">
              <span>Sum = (A ⊕ B) ⊕ Cin = {sumBit}</span>
              <span>Cout = (A · B) + (Cin · (A ⊕ B)) = {coutBit}</span>
            </div>
          </div>

          {/* Right 5 Cols: 8-Row Truth Table */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16]">
            <div className="text-[12px] font-mono-console font-medium text-[#0A0A0A] dark:text-[#F1F5F9] mb-2">
              8-Row Full-Adder Truth Table (click row)
            </div>
            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] overflow-x-auto">
              <div className="min-w-[270px] font-mono-console text-[11.5px] tabular-nums divide-y divide-[#E4E4E7] dark:divide-[#1E293B]">
                <div className="grid grid-cols-5 px-3 sm:px-3.5 py-2 text-[#6B7280] dark:text-[#94A3B8] bg-[#F4F4F5] dark:bg-[#0C1324] text-[11px]">
                  <span>A</span>
                  <span>B</span>
                  <span>Cin</span>
                  <span>Sum</span>
                  <span className="text-right">Cout</span>
                </div>
                {FULL_ADDER_ROWS.map((r) => {
                  const rowSum = (r.a ^ r.b ^ r.cin) as 0 | 1;
                  const rowCout = ((r.a & r.b) | (r.cin & (r.a ^ r.b))) as 0 | 1;
                  const isMatch = r.a === bitA && r.b === bitB && r.cin === bitCin;
                  return (
                    <button
                      key={`${r.a}${r.b}${r.cin}`}
                      type="button"
                      onClick={() => {
                        setBitA(r.a);
                        setBitB(r.b);
                        onChangeBitCin(r.cin);
                      }}
                      className={`w-full grid grid-cols-5 px-3 sm:px-3.5 py-2.5 sm:py-2 text-left transition-colors cursor-pointer ${
                        isMatch
                          ? 'bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                          : 'bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:bg-[#FAFAFA] dark:hover:bg-[#0C1324]'
                      }`}
                    >
                      <span>{r.a}</span>
                      <span>{r.b}</span>
                      <span>{r.cin}</span>
                      <span className={rowSum ? 'text-[#047857] dark:text-[#34D399]' : ''}>{rowSum}</span>
                      <span className={`text-right ${rowCout ? 'text-[#0066CC] dark:text-[#38BDF8]' : ''}`}>
                        {rowCout}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: 4-Bit Ripple-Carry Adder (Two-Zone Split) */}
      {circuitMode === 'ripple4' && (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 6 Cols: Interactive Bit Vectors */}
          <div className="lg:col-span-6 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between space-y-5 font-mono-console">
            <div>
              <div className="text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium mb-1">
                4-Bit Ripple-Carry Adder Inputs
              </div>
              <p className="text-[12px] text-[#52525B] dark:text-[#94A3B8] font-sans">
                Toggle individual bits of A[3:0], B[3:0], and initial Carry-In C₀ to watch carry propagation across stages.
              </p>
            </div>

            <div className="space-y-3 text-[12px] tabular-nums">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]">
                <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">
                  A[3:0] = {vecA.toString(2).padStart(4, '0')}₂ ({vecA})
                </span>
                <div className="flex items-center gap-1.5">
                  {[3, 2, 1, 0].map((bit) => {
                    const on = ((vecA >> bit) & 1) === 1;
                    return (
                      <button
                        key={`a-${bit}`}
                        type="button"
                        onClick={() => setVecA((v) => v ^ (1 << bit))}
                        className={`w-10 h-10 sm:w-9 sm:h-9 rounded-[6px] border text-[12px] cursor-pointer transition-colors ${
                          on
                            ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                            : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {on ? 1 : 0}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]">
                <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">
                  B[3:0] = {vecB.toString(2).padStart(4, '0')}₂ ({vecB})
                </span>
                <div className="flex items-center gap-1.5">
                  {[3, 2, 1, 0].map((bit) => {
                    const on = ((vecB >> bit) & 1) === 1;
                    return (
                      <button
                        key={`b-${bit}`}
                        type="button"
                        onClick={() => setVecB((v) => v ^ (1 << bit))}
                        className={`w-10 h-10 sm:w-9 sm:h-9 rounded-[6px] border text-[12px] cursor-pointer transition-colors ${
                          on
                            ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                            : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {on ? 1 : 0}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]">
                <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">Initial Carry-In (C₀)</span>
                <button
                  type="button"
                  onClick={() => setVecCin((c) => (c === 0 ? 1 : 0))}
                  className={`px-3.5 h-10 sm:h-9 rounded-[6px] border text-[12px] cursor-pointer transition-colors ${
                    vecCin === 1
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                      : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8]'
                  }`}
                >
                  C₀ = {vecCin}
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 text-[12px] tabular-nums">
              <span className="text-[#52525B] dark:text-[#94A3B8]">
                Sum[3:0]:{' '}
                <strong className="text-[#047857] dark:text-[#34D399]">
                  {vecSum4.toString(2).padStart(4, '0')}₂
                </strong>
              </span>
              <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">
                Cout = {vecCout4} · Total = {vecTotal} (0x{vecTotal.toString(16).toUpperCase()})
              </span>
            </div>
          </div>

          {/* Right 6 Cols: Stage-by-Stage Carry Ripple Breakdown */}
          <div className="lg:col-span-6 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16]">
            <div className="text-[12px] font-mono-console font-medium text-[#0A0A0A] dark:text-[#F1F5F9] mb-3">
              Stage-by-Stage Carry Propagation (LSB → MSB)
            </div>
            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] overflow-x-auto">
              <div className="min-w-[300px] font-mono-console text-[12px] tabular-nums divide-y divide-[#E4E4E7] dark:divide-[#1E293B]">
                <div className="grid grid-cols-6 px-3 sm:px-3.5 py-2 text-[#6B7280] dark:text-[#94A3B8] bg-[#F4F4F5] dark:bg-[#0C1324] text-[11px]">
                  <span>Stage</span>
                  <span>Aᵢ</span>
                  <span>Bᵢ</span>
                  <span>Cᵢₙ</span>
                  <span>Sumᵢ</span>
                  <span className="text-right">Cₒᵤₜ</span>
                </div>
                {rippleStages.map((s) => (
                  <div key={s.bit} className="grid grid-cols-6 px-3 sm:px-3.5 py-3 text-[#0A0A0A] dark:text-[#F1F5F9]">
                    <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">FA {s.bit}</span>
                    <span>{s.a}</span>
                    <span>{s.b}</span>
                    <span>{s.cin}</span>
                    <span className={s.sum ? 'text-[#047857] dark:text-[#34D399] font-semibold' : ''}>
                      {s.sum}
                    </span>
                    <span className={`text-right ${s.cout ? 'text-[#0066CC] dark:text-[#38BDF8] font-semibold' : ''}`}>
                      {s.cout}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
