import { useState } from 'react';
import { Check, Play, RotateCcw } from 'lucide-react';

interface PipelineCheck {
  id: string;
  stage: string;
  command: string;
  duration: string;
  detail: string;
}

const COMPILER_STAGES: PipelineCheck[] = [
  {
    id: 'lexer-dfa',
    stage: 'Lexical & Pratt Parsing',
    command: 'kindocc --emit-ast src/quicksort.kl',
    duration: '0.4s',
    detail: '142 tokens matched via minimized DFA · LL(1) AST built with 0 syntax ambiguities',
  },
  {
    id: 'type-check',
    stage: 'Hindley-Milner Type Inference',
    command: 'kindocc --verify-types --strict',
    duration: '0.9s',
    detail: 'All generic array bounds and recursion base cases verified sound',
  },
  {
    id: 'ssa-opt',
    stage: 'SSA IR & Dead-Code Elimination',
    command: 'kindocc --opt-level=2 --emit-ssa',
    duration: '1.2s',
    detail: 'Dominance frontiers computed · 18 redundant instructions folded',
  },
  {
    id: 'riscv-sim',
    stage: 'RISC-V Codegen & Verilator RTL',
    command: 'verilator --cc rv32i_core.sv --run quicksort.bin',
    duration: '3.1s',
    detail: 'RV32I pipeline retired 4,120 instructions at 1.14 CPI · checksum verified',
  },
];

export default function AutomationBand() {
  const [activeTab, setActiveTab] = useState<'ir' | 'proof' | 'verilog'>('ir');
  const [simStep, setSimStep] = useState<number>(4);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const runCompilerPipeline = () => {
    if (isRunning) return;
    setIsRunning(true);
    setSimStep(0);

    COMPILER_STAGES.forEach((_, idx) => {
      setTimeout(() => {
        setSimStep(idx + 1);
        if (idx === COMPILER_STAGES.length - 1) {
          setIsRunning(false);
        }
      }, (idx + 1) * 420);
    });
  };

  return (
    <section id="compiler" className="py-12 sm:py-20 md:py-[120px] border-b border-[#E4E4E7] dark:border-[#1E293B]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 mb-7 sm:mb-12">
          <div className="max-w-[680px]">
            <h2 className="font-display-walsheim text-[26px] sm:text-[34px] md:text-[44px] font-medium leading-[1.1] tracking-[-0.04em] text-[#0A0A0A] dark:text-[#F1F5F9] text-balance">
              From mathematical proofs to compiled silicon.
            </h2>
            <p className="mt-3 sm:mt-4 text-[14px] leading-[1.6] text-[#52525B] dark:text-[#94A3B8]">
              Bridging abstract computer science theory and physical execution—from
              recurrence proofs and SSA compiler optimization passes down to SystemVerilog
              instruction pipelines.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={runCompilerPipeline}
              disabled={isRunning}
              className="bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] rounded-[8px] min-h-[44px] sm:min-h-0 sm:h-[34px] px-4 sm:px-3 text-[12.5px] sm:text-[12px] font-medium hover:opacity-85 disabled:opacity-50 transition-opacity duration-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {isRunning ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                  <span>Compiling...</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Run Compiler Pass</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Multi-Pass Compiler & RTL Verification Console */}
        <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left: 4-Stage Execution Pipeline */}
          <div className="lg:col-span-5 min-w-0 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] p-4 sm:p-6 space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between text-[12px] font-mono-console">
              <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">KindoCC → RV32I Pipeline</span>
              <span className="text-[#52525B] dark:text-[#94A3B8] tabular-nums">{simStep}/4 stages</span>
            </div>

            <div className="space-y-3">
              {COMPILER_STAGES.map((stage, idx) => {
                const completed = simStep > idx;
                const runningThis = isRunning && simStep === idx;
                return (
                  <div
                    key={stage.id}
                    className={`border p-3.5 transition-colors duration-200 ${
                      completed
                        ? 'border-[#D4D4D8] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E]'
                        : runningThis
                          ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342]'
                          : 'border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] opacity-60'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[13px] font-medium text-[#0A0A0A] dark:text-[#F1F5F9] min-w-0">
                        <span
                          className={`w-4 h-4 shrink-0 inline-flex items-center justify-center text-[10px] font-mono-console ${
                            completed
                              ? 'bg-[#00BB88]/20 text-[#047857] dark:text-[#34D399]'
                              : runningThis
                                ? 'bg-[#0077E6]/20 dark:bg-[#38BDF8]/20 text-[#0066CC] dark:text-[#38BDF8]'
                                : 'bg-[#E4E4E7] dark:bg-[#1E293B] text-[#6B7280] dark:text-[#94A3B8]'
                          }`}
                        >
                          {completed ? <Check className="w-3 h-3" /> : idx + 1}
                        </span>
                        <span>{stage.stage}</span>
                      </div>
                      <span className="font-mono-console text-[11px] text-[#6B7280] dark:text-[#94A3B8] tabular-nums shrink-0">
                        {stage.duration}
                      </span>
                    </div>
                    <div className="mt-2 font-mono-console text-[11px] text-[#0066CC] dark:text-[#60A5FA] truncate">
                      $ {stage.command}
                    </div>
                    <div className="mt-1 text-[12px] text-[#52525B] dark:text-[#94A3B8]">
                      {stage.detail}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive IR / Math Proof / Verilog Tabbed Code Inspector */}
          <div className="lg:col-span-7 min-w-0 bg-white dark:bg-[#0A0F1E] flex flex-col justify-between">
            <div className="border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#F4F4F5] dark:bg-[#0C1324] px-3 sm:px-5 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar max-w-full">
                <button
                  type="button"
                  onClick={() => setActiveTab('ir')}
                  className={`px-2.5 min-h-[38px] sm:min-h-0 sm:py-1 text-[11.5px] sm:text-[12px] font-mono-console cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'ir'
                      ? 'bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium'
                      : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  ssa_lowering.ir
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('proof')}
                  className={`px-2.5 min-h-[38px] sm:min-h-0 sm:py-1 text-[11.5px] sm:text-[12px] font-mono-console cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'proof'
                      ? 'bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium'
                      : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  master_theorem.txt
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('verilog')}
                  className={`px-2.5 min-h-[38px] sm:min-h-0 sm:py-1 text-[11.5px] sm:text-[12px] font-mono-console cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'verilog'
                      ? 'bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium'
                      : 'text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  alu_cla.sv
                </button>
              </div>
              <span className="text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8] shrink-0">
                CSE Lab Artifact
              </span>
            </div>

            <div className="p-4 sm:p-5 font-mono-console text-[11px] sm:text-[12px] leading-[1.65] overflow-x-auto flex-1">
              {activeTab === 'ir' && (
                <pre className="text-[#3F3F46] dark:text-[#CBD5E1]">
                  <code>
                    <span className="text-[#0066CC] dark:text-[#60A5FA]">fn @partition(i32* %arr, i32 %lo, i32 %hi) -&gt; i32 {'{\n'}</span>
                    <span>entry:{'\n'}</span>
                    <span>  %pivot = load i32, i32* %arr[%hi]{'\n'}</span>
                    <span className="text-[#047857] dark:text-[#34D399]">  %i0 = sub i32 %lo, 1{'\n'}</span>
                    <span>  br label %loop.cond{'\n'}</span>
                    <span>loop.cond:{'\n'}</span>
                    <span>  %j = phi i32 [ %lo, %entry ], [ %j.next, %loop.body ]{'\n'}</span>
                    <span>  %cmp = icmp slt i32 %j, %hi{'\n'}</span>
                    <span>  br i1 %cmp, label %loop.body, label %exit{'\n'}</span>
                    <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">{'}'}</span>
                  </code>
                </pre>
              )}

              {activeTab === 'proof' && (
                <pre className="text-[#3F3F46] dark:text-[#CBD5E1]">
                  <code>
                    <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">Theorem: Recurrence T(n) = 2T(n/2) + Θ(n) for MergeSort{'\n'}</span>
                    <span>-------------------------------------------------------{'\n'}</span>
                    <span>a = 2, b = 2 =&gt; n^(log_b a) = n^(log_2 2) = n^1{'\n'}</span>
                    <span className="text-[#0066CC] dark:text-[#60A5FA]">Case 2 of Master Theorem: f(n) = Θ(n^(log_b a) * log^0 n){'\n'}</span>
                    <span className="text-[#047857] dark:text-[#34D399]">Therefore T(n) = Θ(n log n) tight asymptotic bound.{'\n\n'}</span>
                    <span className="text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">Graph Invariant (BFS / Dijkstra):{'\n'}</span>
                    <span>∀ (u, v) ∈ E with w(u, v) ≥ 0: d[v] ≤ d[u] + w(u, v)</span>
                  </code>
                </pre>
              )}

              {activeTab === 'verilog' && (
                <pre className="text-[#3F3F46] dark:text-[#CBD5E1]">
                  <code>
                    <span className="text-[#0066CC] dark:text-[#60A5FA]">module cla_adder_4bit ({'\n'}</span>
                    <span>  input  logic [3:0] a, b,{'\n'}</span>
                    <span>  input  logic       cin,{'\n'}</span>
                    <span>  output logic [3:0] sum,{'\n'}</span>
                    <span>  output logic       cout{'\n'}</span>
                    <span>);{'\n'}</span>
                    <span className="text-[#047857] dark:text-[#34D399]">  logic [3:0] g = a &amp; b; // Generate{'\n'}</span>
                    <span className="text-[#047857] dark:text-[#34D399]">  logic [3:0] p = a ^ b; // Propagate{'\n'}</span>
                    <span>  assign cout = g[3] | (p[3] &amp; g[2]) | ...;{'\n'}</span>
                    <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">endmodule</span>
                  </code>
                </pre>
              )}
            </div>

            <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-console text-[#6B7280] dark:text-[#94A3B8]">
              <span>Verified with Rust cargo test &amp; Verilator 5.0</span>
              <span className="text-[#047857] dark:text-[#34D399] font-medium">0 Warnings · 0 Hazard Stalls</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
