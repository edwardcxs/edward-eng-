import { useState } from 'react';
import { RotateCcw, Send, Zap } from 'lucide-react';

interface NetworksVisualizerProps {
  onLog?: (cmd: string, lines: string[]) => void;
}

const HANDSHAKE_STEPS = [
  {
    step: 0,
    packet: 'IDLE (LISTEN / CLOSED)',
    clientState: 'CLOSED',
    serverState: 'LISTEN',
    seq: '—',
    ack: '—',
    detail: 'Server bound to :443 waiting for incoming SYN segment.',
  },
  {
    step: 1,
    packet: 'SYN (seq=100, MSS=1460)',
    clientState: 'SYN_SENT',
    serverState: 'LISTEN',
    seq: '100',
    ack: '0',
    detail: 'Client transmits SYN with ISN=100 and SACK permitted option.',
  },
  {
    step: 2,
    packet: 'SYN-ACK (seq=300, ack=101)',
    clientState: 'SYN_SENT',
    serverState: 'SYN_RCVD',
    seq: '300',
    ack: '101',
    detail: 'Server acknowledges Client ISN+1 and sends Server ISN=300.',
  },
  {
    step: 3,
    packet: 'ACK (seq=101, ack=301)',
    clientState: 'ESTABLISHED',
    serverState: 'ESTABLISHED',
    seq: '101',
    ack: '301',
    detail: '3-Way Handshake complete (RTT = 0.41 ms). Congestion window cwnd=10.',
  },
  {
    step: 4,
    packet: 'PSH+DATA (1,460 B) -> ACK',
    clientState: 'ESTABLISHED',
    serverState: 'ESTABLISHED',
    seq: '101..1561',
    ack: '301',
    detail: 'Encrypted TLS 1.3 / HTTP/2 frame delivered via userspace TUN/TAP.',
  },
] as const;

export default function NetworksVisualizer({ onLog }: NetworksVisualizerProps) {
  const [handshakeStep, setHandshakeStep] = useState<number>(3);
  const [cwndHistory, setCwndHistory] = useState<number[]>([2, 4, 8, 12, 13, 14]);
  const [ssthresh, setSsthresh] = useState<number>(10);
  const [selectedLayer, setSelectedLayer] = useState<'L2' | 'L3' | 'L4' | 'L7'>('L4');

  const currentCwnd = cwndHistory[cwndHistory.length - 1];
  const currentPhase = currentCwnd < ssthresh ? 'Slow Start (2×)' : 'Congestion Avoidance (+1)';
  const currentStep = HANDSHAKE_STEPS[handshakeStep];

  const advanceHandshake = () => {
    const next = (handshakeStep + 1) % HANDSHAKE_STEPS.length;
    setHandshakeStep(next);
    const info = HANDSHAKE_STEPS[next];
    onLog?.(`tcp step ${next}`, [
      `[TCP] ${info.packet}`,
      `Client: ${info.clientState} | Server: ${info.serverState}`,
    ]);
  };

  const sendRttBurst = () => {
    const nextCwnd =
      currentCwnd < ssthresh ? Math.min(28, currentCwnd * 2) : Math.min(28, currentCwnd + 1);
    setCwndHistory((prev) => [...prev.slice(-11), nextCwnd]);
    onLog?.('tcp rtt_burst', [
      `[AIMD] Phase: ${currentCwnd < ssthresh ? 'Slow Start' : 'Congestion Avoidance'}`,
      `cwnd updated: ${currentCwnd} -> ${nextCwnd} MSS (ssthresh=${ssthresh})`,
    ]);
  };

  const simulatePacketLoss = () => {
    const newSsthresh = Math.max(2, Math.floor(currentCwnd / 2));
    const recoveredCwnd = newSsthresh + 3;
    setSsthresh(newSsthresh);
    setCwndHistory((prev) => [...prev.slice(-11), recoveredCwnd]);
    onLog?.('tcp fast_retransmit', [
      '[TCP] 3x Duplicate ACKs detected -> Fast Retransmit triggered',
      `ssthresh = cwnd/2 = ${newSsthresh} | Fast Recovery cwnd = ${recoveredCwnd} MSS`,
    ]);
  };

  const resetNetworks = () => {
    setHandshakeStep(1);
    setSsthresh(10);
    setCwndHistory([2, 4, 8]);
  };

  const LAYER_DETAILS: Record<'L2' | 'L3' | 'L4' | 'L7', { title: string; fields: string }> = {
    L2: {
      title: 'L2 Ethernet II Frame (14 B header)',
      fields: 'Dst MAC: 02:42:ac:11:00:02 | Src MAC: 52:54:00:1a:3f:09 | EtherType: 0x0800 (IPv4)',
    },
    L3: {
      title: 'L3 IPv4 Packet (20 B header)',
      fields: 'Src: 10.0.0.12 -> Dst: 172.16.4.80 | TTL: 64 | Proto: 6 (TCP) | Checksum: OK',
    },
    L4: {
      title: 'L4 TCP Segment (RFC 793 · 20 B + SACK)',
      fields: `SrcPort: 51824 -> DstPort: 443 | Seq: ${currentStep.seq} | Ack: ${currentStep.ack} | cwnd: ${currentCwnd} MSS`,
    },
    L7: {
      title: 'L7 TLS 1.3 / HTTP/2 Stream',
      fields: 'AEAD ChaCha20-Poly1305 | ALPN: h2 | Stream #1 HEADERS + DATA (1,460 B)',
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12">
      {/* Left 7 Cols: TCP 3-Way Handshake Sequence Simulator */}
      <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] flex flex-col justify-between space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono-console text-[12px] text-[#0066CC] dark:text-[#38BDF8] font-medium">
              RFC 793 TCP State Machine &amp; Handshake
            </div>
            <div className="text-[12px] text-[#52525B] dark:text-[#94A3B8] mt-0.5">
              Step through SYN, SYN-ACK, ACK, and encrypted payload delivery.
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono-console text-[11.5px]">
            <button
              type="button"
              onClick={advanceHandshake}
              className="px-3 min-h-[38px] sm:min-h-[34px] rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85 whitespace-nowrap"
            >
              <Send className="w-3 h-3" />
              <span>Next Step</span>
            </button>
            <button
              type="button"
              onClick={resetNetworks}
              className="px-2.5 min-h-[38px] sm:min-h-[34px] rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Clickable step selector bar */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-1 font-mono-console text-[11px] sm:text-[10.5px]">
          {HANDSHAKE_STEPS.map((s) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setHandshakeStep(s.step)}
              className={`min-h-[38px] sm:min-h-0 sm:py-1.5 px-1.5 rounded-[5px] border text-center truncate cursor-pointer transition-colors ${
                handshakeStep === s.step
                  ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                  : 'border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              {s.step === 0 ? '0 IDLE' : s.step === 1 ? '1 SYN' : s.step === 2 ? '2 SYN-ACK' : s.step === 3 ? '3 ACK' : '4 DATA'}
            </button>
          ))}
        </div>

        <svg
          viewBox="0 0 600 190"
          className="w-full h-auto bg-[#FAFAFA] dark:bg-[#070B16] border border-[#E4E4E7] dark:border-[#1E293B]"
          role="img"
          aria-label="TCP 3-way handshake sequence diagram"
        >
          <rect x="40" y="12" width="135" height="30" fill="var(--svg-node-active)" stroke="var(--svg-accent)" strokeWidth="1.3" />
          <text x="107" y="31" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            Client ({currentStep.clientState})
          </text>
          <line x1="107" y1="42" x2="107" y2="178" stroke="var(--svg-border)" strokeWidth="1.5" strokeDasharray="4 3" />

          <rect x="425" y="12" width="135" height="30" fill="var(--svg-node-success)" stroke="var(--svg-emerald)" strokeWidth="1.3" />
          <text x="492" y="31" textAnchor="middle" fill="var(--svg-text)" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            Server ({currentStep.serverState})
          </text>
          <line x1="492" y1="42" x2="492" y2="178" stroke="var(--svg-border)" strokeWidth="1.5" strokeDasharray="4 3" />

          <line
            x1="107"
            y1="62"
            x2="492"
            y2="78"
            stroke={handshakeStep >= 1 ? 'var(--svg-accent)' : 'var(--svg-border)'}
            strokeWidth={handshakeStep === 1 ? 2.4 : 1.5}
          />
          <text
            x="300"
            y="64"
            textAnchor="middle"
            fill={handshakeStep >= 1 ? 'var(--svg-accent-text)' : 'var(--svg-muted)'}
            fontSize="10"
            fontWeight={handshakeStep === 1 ? '700' : '500'}
            fontFamily="JetBrains Mono, monospace"
          >
            1. SYN (seq=100) →
          </text>

          <line
            x1="492"
            y1="96"
            x2="107"
            y2="112"
            stroke={handshakeStep >= 2 ? 'var(--svg-emerald)' : 'var(--svg-border)'}
            strokeWidth={handshakeStep === 2 ? 2.4 : 1.5}
          />
          <text
            x="300"
            y="98"
            textAnchor="middle"
            fill={handshakeStep >= 2 ? 'var(--svg-emerald)' : 'var(--svg-muted)'}
            fontSize="10"
            fontWeight={handshakeStep === 2 ? '700' : '500'}
            fontFamily="JetBrains Mono, monospace"
          >
            ← 2. SYN-ACK (seq=300, ack=101)
          </text>

          <line
            x1="107"
            y1="130"
            x2="492"
            y2="146"
            stroke={handshakeStep >= 3 ? 'var(--svg-accent)' : 'var(--svg-border)'}
            strokeWidth={handshakeStep === 3 ? 2.4 : 1.5}
          />
          <text
            x="300"
            y="132"
            textAnchor="middle"
            fill={handshakeStep >= 3 ? 'var(--svg-accent-text)' : 'var(--svg-muted)'}
            fontSize="10"
            fontWeight={handshakeStep === 3 ? '700' : '500'}
            fontFamily="JetBrains Mono, monospace"
          >
            3. ACK (ack=301) [ESTABLISHED] →
          </text>

          <line
            x1="107"
            y1="162"
            x2="492"
            y2="174"
            stroke={handshakeStep >= 4 ? 'var(--svg-emerald)' : 'var(--svg-border)'}
            strokeWidth={handshakeStep === 4 ? 2.4 : 1.5}
          />
          <text
            x="300"
            y="162"
            textAnchor="middle"
            fill={handshakeStep >= 4 ? 'var(--svg-emerald)' : 'var(--svg-muted)'}
            fontSize="10"
            fontWeight={handshakeStep === 4 ? '700' : '500'}
            fontFamily="JetBrains Mono, monospace"
          >
            4. PSH+DATA (1,460 B TLS 1.3) →
          </text>
        </svg>

        <div className="pt-2 border-t border-[#E4E4E7] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 font-mono-console text-[11.5px]">
          <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">{currentStep.detail}</span>
          <span className="text-[#0066CC] dark:text-[#38BDF8] tabular-nums">Step {handshakeStep}/4</span>
        </div>
      </div>

      {/* Right 5 Cols: Congestion Control + Packet Encapsulation */}
      <div className="lg:col-span-5 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col divide-y divide-[#E4E4E7] dark:divide-[#1E293B]">
        {/* Top Right: cwnd AIMD */}
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-console text-[11.5px]">
            <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">Congestion Control (cwnd)</span>
            <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{currentPhase}</span>
          </div>

          <div className="h-28 bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] px-3 pt-4 pb-1.5 flex items-end gap-1.5">
            {cwndHistory.map((val, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-[9.5px] font-mono-console text-[#52525B] dark:text-[#94A3B8] mb-1 tabular-nums">
                  {val}
                </span>
                <div
                  className={`w-full transition-all duration-200 ${
                    val >= ssthresh ? 'bg-[#0077E6] dark:bg-[#38BDF8]' : 'bg-[#00BB88] dark:bg-[#34D399]'
                  }`}
                  style={{ height: `${Math.max(10, Math.min(100, (val / 28) * 100))}%` }}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-console text-[11px]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={sendRttBurst}
                className="px-2.5 min-h-[38px] sm:min-h-[32px] rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] cursor-pointer hover:opacity-85"
              >
                +1 RTT Burst
              </button>
              <button
                type="button"
                onClick={simulatePacketLoss}
                className="px-2.5 min-h-[38px] sm:min-h-[32px] rounded-[6px] bg-[#FFF1F2] dark:bg-[#2D1119] border border-[#FECDD3] dark:border-[#7F1D1D] text-[#BE123C] dark:text-[#FDA4AF] inline-flex items-center gap-1 cursor-pointer hover:bg-[#FFE4E6] dark:hover:bg-[#3F1521]"
              >
                <Zap className="w-3 h-3" />
                <span>3 Dup-ACK</span>
              </button>
            </div>
            <span className="text-[#52525B] dark:text-[#94A3B8] tabular-nums">
              cwnd={currentCwnd} · ssthresh={ssthresh}
            </span>
          </div>
        </div>

        {/* Bottom Right: L2-L7 Encapsulation Inspector */}
        <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between font-mono-console text-[11.5px]">
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">Packet Encapsulation</span>
              <span className="text-[#047857] dark:text-[#34D399] tabular-nums">MTU 1500 B</span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 font-mono-console text-[11.5px]">
              {(['L2', 'L3', 'L4', 'L7'] as const).map((layer) => (
                <button
                  key={layer}
                  type="button"
                  onClick={() => setSelectedLayer(layer)}
                  className={`min-h-[38px] sm:min-h-0 sm:py-2 rounded-[6px] border text-center cursor-pointer transition-colors ${
                    selectedLayer === layer
                      ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                      : 'border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {layer}
                </button>
              ))}
            </div>

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3 font-mono-console text-[11px] space-y-1">
              <div className="text-[#0066CC] dark:text-[#38BDF8] font-medium">
                {LAYER_DETAILS[selectedLayer].title}
              </div>
              <div className="text-[#3F3F46] dark:text-[#CBD5E1] leading-[1.5] break-words">
                {LAYER_DETAILS[selectedLayer].fields}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
