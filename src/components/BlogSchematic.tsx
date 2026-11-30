import type { BlogPost } from '../data/blogData';

interface BlogSchematicProps {
  type: BlogPost['schematic'];
  compact?: boolean;
}

export default function BlogSchematic({ type, compact = false }: BlogSchematicProps) {
  const heightClass = compact ? 'h-[150px]' : 'h-[210px] sm:h-[240px]';

  switch (type) {
    case 'ssa':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="SSA dominance frontier and phi-node control flow diagram"
        >
          <line x1="120" y1="68" x2="260" y2="42" stroke="var(--svg-border)" strokeWidth="1.5" />
          <line x1="120" y1="132" x2="260" y2="158" stroke="var(--svg-border)" strokeWidth="1.5" />
          <line x1="260" y1="42" x2="395" y2="100" stroke="var(--svg-accent)" strokeWidth="1.8" />
          <line x1="260" y1="158" x2="395" y2="100" stroke="var(--svg-accent)" strokeWidth="1.8" />
          {[
            { x: 100, y: 100, label: 'B0: Entry', sub: 'x0 = init', active: false },
            { x: 260, y: 42, label: 'B1: Then', sub: 'x1 = x0 + 1', active: true },
            { x: 260, y: 158, label: 'B2: Else', sub: 'x2 = x0 * 2', active: false },
            { x: 410, y: 100, label: 'B3: Join DF', sub: 'x3 = phi(x1, x2)', active: true },
          ].map((node) => (
            <g key={node.label} transform={`translate(${node.x}, ${node.y})`}>
              <rect
                x="-64"
                y="-22"
                width="128"
                height="44"
                fill={node.active ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={node.active ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text
                x="0"
                y="-4"
                textAnchor="middle"
                fill="var(--svg-text)"
                fontSize="10"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                {node.label}
              </text>
              <text
                x="0"
                y="12"
                textAnchor="middle"
                fill={node.active ? 'var(--svg-accent-text)' : 'var(--svg-muted)'}
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {node.sub}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'pipeline':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="5-stage RISC-V pipeline with EX/MEM forwarding path"
        >
          {[
            { x: 36, label: 'IF', sub: 'PC+4' },
            { x: 132, label: 'ID', sub: 'Decode' },
            { x: 228, label: 'EX', sub: 'ALU' },
            { x: 324, label: 'MEM', sub: 'D-Cache' },
            { x: 420, label: 'WB', sub: 'RegFile' },
          ].map((stage, idx, arr) => (
            <g key={stage.label}>
              <rect
                x={stage.x}
                y="46"
                width="68"
                height="62"
                fill={stage.label === 'EX' ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={stage.label === 'EX' ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text
                x={stage.x + 34}
                y="74"
                textAnchor="middle"
                fill="var(--svg-text)"
                fontSize="12"
                fontWeight="600"
                fontFamily="JetBrains Mono, monospace"
              >
                {stage.label}
              </text>
              <text
                x={stage.x + 34}
                y="92"
                textAnchor="middle"
                fill="var(--svg-muted)"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
              >
                {stage.sub}
              </text>
              {idx < arr.length - 1 && (
                <line
                  x1={stage.x + 68}
                  y1="77"
                  x2={stage.x + 96}
                  y2="77"
                  stroke="var(--svg-accent)"
                  strokeWidth="1.4"
                />
              )}
            </g>
          ))}
          <path
            d="M358 108 L358 148 L262 148 L262 108"
            fill="none"
            stroke="var(--svg-emerald)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <text
            x="310"
            y="168"
            textAnchor="middle"
            fill="var(--svg-emerald)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            EX/MEM Forwarding Bypass (0 Stall Cycles)
          </text>
        </svg>
      );

    case 'tcp':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="TCP AIMD congestion window and fast recovery curve"
        >
          <line x1="56" y1="162" x2="476" y2="162" stroke="var(--svg-border)" strokeWidth="1.2" />
          <line x1="56" y1="30" x2="56" y2="162" stroke="var(--svg-border)" strokeWidth="1.2" />
          <line x1="56" y1="88" x2="476" y2="88" stroke="var(--svg-stroke)" strokeWidth="1" strokeDasharray="4 4" />
          <path
            d="M56 154 Q110 144 150 48 L150 96 L275 54 L275 104 L445 64"
            fill="none"
            stroke="var(--svg-accent)"
            strokeWidth="2.2"
          />
          <circle cx="150" cy="48" r="4" fill="var(--svg-danger)" />
          <circle cx="275" cy="54" r="4" fill="var(--svg-emerald)" />
          <text x="162" y="45" fill="var(--svg-danger)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            3x Dup ACK
          </text>
          <text x="286" y="51" fill="var(--svg-emerald)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Fast Recovery
          </text>
          <text x="466" y="82" textAnchor="end" fill="var(--svg-muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            ssthresh
          </text>
          <text x="64" y="40" fill="var(--svg-muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            cwnd (MSS)
          </text>
        </svg>
      );

    case 'csr':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="Compressed Sparse Row flat adjacency memory layout"
        >
          <text x="40" y="44" fill="var(--svg-muted)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            offsets[] (Contiguous Vertex Index)
          </text>
          {[0, 2, 5, 7, 11].map((val, i) => (
            <g key={val} transform={`translate(${40 + i * 86}, 54)`}>
              <rect
                width="80"
                height="32"
                fill={i === 1 ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={i === 1 ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
              />
              <text x="40" y="20" textAnchor="middle" fill="var(--svg-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">
                [{i}] = {val}
              </text>
            </g>
          ))}
          <text x="40" y="122" fill="var(--svg-accent-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            targets[] &amp; weights[] (L1 Cache Sequential Slice)
          </text>
          {['v3:4', 'v7:2', 'v1:5', 'v4:1', 'v9:3', 'v2:6', 'v8:2'].map((edge, i) => (
            <g key={edge} transform={`translate(${40 + i * 62}, 132)`}>
              <rect
                width="58"
                height="34"
                fill={i >= 2 && i <= 4 ? 'var(--svg-node-success)' : 'var(--svg-card)'}
                stroke={i >= 2 && i <= 4 ? 'var(--svg-emerald)' : 'var(--svg-border)'}
              />
              <text x="29" y="21" textAnchor="middle" fill="var(--svg-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {edge}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'cdcl':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="CDCL 1-UIP implication graph and conflict backjumping"
        >
          <line x1="90" y1="62" x2="230" y2="100" stroke="var(--svg-accent)" strokeWidth="1.5" />
          <line x1="90" y1="142" x2="230" y2="100" stroke="var(--svg-stroke)" strokeWidth="1.4" />
          <line x1="230" y1="100" x2="385" y2="100" stroke="var(--svg-danger)" strokeWidth="1.8" />
          {[
            { x: 90, y: 62, label: 'x1 @ 3', accent: false },
            { x: 90, y: 142, label: 'x4 @ 1', accent: false },
            { x: 230, y: 100, label: '1-UIP: x7', accent: true },
            { x: 400, y: 100, label: 'Conflict K', accent: false },
          ].map((n) => (
            <g key={n.label} transform={`translate(${n.x}, ${n.y})`}>
              <rect
                x="-56"
                y="-18"
                width="112"
                height="36"
                fill={n.label.includes('Conflict') ? 'var(--svg-node-danger)' : n.accent ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={n.label.includes('Conflict') ? 'var(--svg-danger)' : n.accent ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text x="0" y="4" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                {n.label}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'bplus':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="4KB Slotted-Page B+ Tree leaf linkage diagram"
        >
          <line x1="260" y1="62" x2="115" y2="122" stroke="var(--svg-accent)" strokeWidth="1.4" />
          <line x1="260" y1="62" x2="260" y2="122" stroke="var(--svg-stroke)" strokeWidth="1.2" />
          <line x1="260" y1="62" x2="405" y2="122" stroke="var(--svg-stroke)" strokeWidth="1.2" />
          <line x1="175" y1="142" x2="200" y2="142" stroke="var(--svg-emerald)" strokeWidth="1.8" />
          <line x1="320" y1="142" x2="345" y2="142" stroke="var(--svg-emerald)" strokeWidth="1.8" />
          <rect x="180" y="30" width="160" height="32" fill="var(--svg-node-active)" stroke="var(--svg-accent)" strokeWidth="1.2" />
          <text x="260" y="50" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            ROOT [ 32 | 64 ]
          </text>
          {[
            { x: 55, label: '[08|16|24]' },
            { x: 200, label: '[32|48|56]' },
            { x: 345, label: '[64|80|96]' },
          ].map((leaf) => (
            <g key={leaf.label}>
              <rect x={leaf.x} y="124" width="120" height="34" fill="var(--svg-card)" stroke="var(--svg-stroke)" strokeWidth="1.2" />
              <text x={leaf.x + 60} y="145" textAnchor="middle" fill="var(--svg-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {leaf.label}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'mmu':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="RISC-V Sv39 virtual address translation and TLB hit path"
        >
          <text x="34" y="34" fill="var(--svg-muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            39-bit Virtual Address Split
          </text>
          {[
            { x: 34, w: 96, label: 'VPN[2]', bits: '9b' },
            { x: 134, w: 96, label: 'VPN[1]', bits: '9b' },
            { x: 234, w: 96, label: 'VPN[0]', bits: '9b' },
            { x: 334, w: 152, label: 'Page Offset', bits: '12b' },
          ].map((part, i) => (
            <g key={part.label}>
              <rect
                x={part.x}
                y="44"
                width={part.w}
                height="34"
                fill={i < 3 ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={i < 3 ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.2"
              />
              <text x={part.x + part.w / 2} y="60" textAnchor="middle" fill="var(--svg-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
                {part.label}
              </text>
              <text x={part.x + part.w / 2} y="73" textAnchor="middle" fill="var(--svg-muted)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
                {part.bits}
              </text>
            </g>
          ))}
          <line x1="182" y1="78" x2="182" y2="118" stroke="var(--svg-emerald)" strokeWidth="1.6" />
          <line x1="410" y1="78" x2="410" y2="118" stroke="var(--svg-border)" strokeWidth="1.4" strokeDasharray="3 3" />
          <rect x="64" y="118" width="236" height="42" fill="var(--svg-node-success)" stroke="var(--svg-emerald)" strokeWidth="1.2" />
          <text x="182" y="137" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            TLB Fast Hit -&gt; PPN (44b)
          </text>
          <text x="182" y="151" textAnchor="middle" fill="var(--svg-emerald)" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
            1-cycle bypass · skips 3-level walk
          </text>
          <rect x="334" y="118" width="152" height="42" fill="var(--svg-card)" stroke="var(--svg-stroke)" strokeWidth="1.2" />
          <text x="410" y="143" textAnchor="middle" fill="var(--svg-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            Direct Offset [11:0]
          </text>
        </svg>
      );

    case 'amortized':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="Dynamic array doubling capacity and amortized O(1) potential curve"
        >
          <line x1="56" y1="158" x2="476" y2="158" stroke="var(--svg-border)" strokeWidth="1.2" />
          <line x1="56" y1="32" x2="56" y2="158" stroke="var(--svg-border)" strokeWidth="1.2" />
          {[
            { x: 76, h: 14, cap: '1' },
            { x: 112, h: 24, cap: '2' },
            { x: 164, h: 42, cap: '4' },
            { x: 244, h: 74, cap: '8' },
            { x: 372, h: 112, cap: '16' },
          ].map((bar) => (
            <g key={bar.cap}>
              <rect
                x={bar.x}
                y={158 - bar.h}
                width="20"
                height={bar.h}
                fill="var(--svg-node-active)"
                stroke="var(--svg-accent)"
                strokeWidth="1.2"
              />
              <text x={bar.x + 10} y="174" textAnchor="middle" fill="var(--svg-muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                2^{Math.log2(Number(bar.cap))}
              </text>
            </g>
          ))}
          <line x1="56" y1="132" x2="470" y2="132" stroke="var(--svg-emerald)" strokeWidth="1.6" strokeDasharray="5 3" />
          <text x="466" y="124" textAnchor="end" fill="var(--svg-emerald)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Amortized Cost = O(1) (3 credits/push)
          </text>
          <text x="68" y="46" fill="var(--svg-muted)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            Copy Spike on Resize
          </text>
        </svg>
      );

    case 'automata':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="Subset construction converting Thompson NFA states into deterministic DFA"
        >
          <line x1="126" y1="100" x2="214" y2="100" stroke="var(--svg-accent)" strokeWidth="1.6" />
          <line x1="298" y1="100" x2="378" y2="100" stroke="var(--svg-emerald)" strokeWidth="1.6" />
          <path d="M256 68 C240 34, 272 34, 256 68" fill="none" stroke="var(--svg-stroke)" strokeWidth="1.4" />
          <text x="256" y="34" textAnchor="middle" fill="var(--svg-muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            'a'
          </text>
          <text x="170" y="92" textAnchor="middle" fill="var(--svg-accent-text)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            'a'
          </text>
          <text x="338" y="92" textAnchor="middle" fill="var(--svg-emerald)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            'b'
          </text>
          <circle cx="90" cy="100" r="34" fill="var(--svg-card)" stroke="var(--svg-stroke)" strokeWidth="1.3" />
          <text x="90" y="97" textAnchor="middle" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            S0
          </text>
          <text x="90" y="111" textAnchor="middle" fill="var(--svg-muted)" fontSize="8" fontFamily="JetBrains Mono, monospace">
            {'{q0,q1}'}
          </text>
          <circle cx="256" cy="100" r="38" fill="var(--svg-node-active)" stroke="var(--svg-accent)" strokeWidth="1.4" />
          <text x="256" y="97" textAnchor="middle" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            S1
          </text>
          <text x="256" y="111" textAnchor="middle" fill="var(--svg-accent-text)" fontSize="8" fontFamily="JetBrains Mono, monospace">
            {'{q1,q2,q3}'}
          </text>
          <circle cx="420" cy="100" r="38" fill="var(--svg-node-success)" stroke="var(--svg-emerald)" strokeWidth="1.4" />
          <circle cx="420" cy="100" r="32" fill="none" stroke="var(--svg-emerald)" strokeWidth="1" />
          <text x="420" y="97" textAnchor="middle" fill="var(--svg-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            S2*
          </text>
          <text x="420" y="111" textAnchor="middle" fill="var(--svg-emerald)" fontSize="8" fontFamily="JetBrains Mono, monospace">
            ACCEPT
          </text>
        </svg>
      );

    case 'induction':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="Mathematical induction chain and recurrence divide-and-conquer tree"
        >
          {[
            { x: 42, title: 'Base Case', sub: 'P(0) holds', active: false },
            { x: 196, title: 'Inductive Step', sub: 'P(k) -> P(k+1)', active: true },
            { x: 350, title: 'Universal', sub: 'For all n >= 0', active: false },
          ].map((box, idx) => (
            <g key={box.title}>
              <rect
                x={box.x}
                y="42"
                width="126"
                height="56"
                fill={box.active ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                stroke={box.active ? 'var(--svg-accent)' : 'var(--svg-stroke)'}
                strokeWidth="1.3"
              />
              <text x={box.x + 63} y="66" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                {box.title}
              </text>
              <text x={box.x + 63} y="84" textAnchor="middle" fill={box.active ? 'var(--svg-accent-text)' : 'var(--svg-muted)'} fontSize="9" fontFamily="JetBrains Mono, monospace">
                {box.sub}
              </text>
              {idx < 2 && (
                <line
                  x1={box.x + 126}
                  y1="70"
                  x2={box.x + 154}
                  y2="70"
                  stroke="var(--svg-accent)"
                  strokeWidth="1.6"
                />
              )}
            </g>
          ))}
          <rect x="74" y="126" width="372" height="36" fill="var(--svg-node-success)" stroke="var(--svg-emerald)" strokeWidth="1.2" />
          <text x="260" y="148" textAnchor="middle" fill="var(--svg-text)" fontSize="10" fontFamily="JetBrains Mono, monospace">
            gcd(a, m) = 1  &lt;=&gt;  a * x = 1 (mod m) via Extended Euclid
          </text>
        </svg>
      );

    case 'asymptotic':
      return (
        <svg
          viewBox="0 0 520 200"
          className={`w-full ${heightClass} bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]`}
          role="img"
          aria-label="Big-Theta sandwich bounds showing c1 g(n) <= f(n) <= c2 g(n) beyond n0"
        >
          <line x1="56" y1="162" x2="476" y2="162" stroke="var(--svg-border)" strokeWidth="1.2" />
          <line x1="56" y1="26" x2="56" y2="162" stroke="var(--svg-border)" strokeWidth="1.2" />
          {/* Threshold n0 vertical guide */}
          <line x1="176" y1="30" x2="176" y2="162" stroke="var(--svg-stroke)" strokeWidth="1.1" strokeDasharray="4 3" />
          <text x="176" y="177" textAnchor="middle" fill="var(--svg-accent-text)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            n0 (threshold)
          </text>
          {/* c2 * g(n) upper Big-O bound */}
          <path
            d="M56 154 C140 132, 270 96, 456 32"
            fill="none"
            stroke="var(--svg-danger)"
            strokeWidth="1.6"
            strokeDasharray="5 3"
          />
          {/* f(n) actual cost */}
          <path
            d="M56 118 C115 112, 145 130, 176 116 C255 98, 345 78, 456 58"
            fill="none"
            stroke="var(--svg-accent)"
            strokeWidth="2.2"
          />
          {/* c1 * g(n) lower Big-Omega bound */}
          <path
            d="M56 158 C145 148, 285 124, 456 88"
            fill="none"
            stroke="var(--svg-emerald)"
            strokeWidth="1.6"
            strokeDasharray="5 3"
          />
          <circle cx="176" cy="116" r="3.5" fill="var(--svg-accent)" />
          <text x="456" y="25" textAnchor="end" fill="var(--svg-danger)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            c2·g(n)  [O upper]
          </text>
          <text x="456" y="51" textAnchor="end" fill="var(--svg-accent-text)" fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            f(n) = Theta(g(n))
          </text>
          <text x="456" y="106" textAnchor="end" fill="var(--svg-emerald)" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            c1·g(n)  [Omega lower]
          </text>
          <text x="66" y="38" fill="var(--svg-muted)" fontSize="9" fontFamily="JetBrains Mono, monospace">
            Ops(n)
          </text>
        </svg>
      );
  }
}
