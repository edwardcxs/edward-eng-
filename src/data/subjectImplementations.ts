import type { SandboxTab } from '../components/HeroCanvas';

export interface SubjectImplementation {
  subjectId: string;
  language: string;
  filename: string;
  metric: string;
  visualMode: SandboxTab;
  code: string;
  output: string[];
}

export const SUBJECT_IMPLEMENTATIONS: Record<string, SubjectImplementation> = {
  'eng-math': {
    subjectId: 'eng-math',
    language: 'Python',
    filename: 'svd_eigen.py',
    metric: 'O(mn²) · Singular Value',
    visualMode: 'algorithms',
    code: `import numpy as np

A = np.array([[3.0, 1.0], [1.0, 3.0]])
eigvals, eigvecs = np.linalg.eigh(A)
U, S, Vt = np.linalg.svd(A)
print("Eigenvalues:", eigvals, "| Singular:", S)`,
    output: [
      '$ python3 svd_eigen.py',
      'Matrix A (2x2 symmetric): [[3, 1], [1, 3]]',
      'Eigenvalues: [2.0, 4.0] | Condition kappa(A) = 2.0',
      'SVD Reconstruction error: 4.44e-16 (exact)',
    ],
  },
  'eng-physics': {
    subjectId: 'eng-physics',
    language: 'Python',
    filename: 'pn_diode_iv.py',
    metric: 'Shockley Model · 300K',
    visualMode: 'logic',
    code: `import math

Is, Vt, n = 1e-12, 0.02585, 1.2
for v in (0.5, 0.65, 0.7):
    i_d = Is * (math.exp(v / (n * Vt)) - 1.0)
    print(f"V={v:.2f}V -> I={i_d*1e3:.3f} mA")`,
    output: [
      '$ python3 pn_diode_iv.py',
      'V=0.50V -> I=0.010 mA',
      'V=0.65V -> I=1.264 mA',
      'V=0.70V -> I=6.338 mA (forward knee active)',
    ],
  },
  'eng-chemistry': {
    subjectId: 'eng-chemistry',
    language: 'Python',
    filename: 'nernst_cell.py',
    metric: 'E_cell · 298K',
    visualMode: 'algorithms',
    code: `import math

E0, R, T, F, n = 1.10, 8.314, 298.15, 96485.0, 2
Q = 0.05  # [Zn2+] / [Cu2+]
E = E0 - (R * T / (n * F)) * math.log(Q)
print(f"Daniell Cell Potential E = {E:.4f} V")`,
    output: [
      '$ python3 nernst_cell.py',
      'Standard E0 = 1.1000 V | Reaction Quotient Q = 0.05',
      'Daniell Cell Potential E = 1.1385 V',
    ],
  },
  'basic-electrical': {
    subjectId: 'basic-electrical',
    language: 'Python',
    filename: 'thevenin_rlc.py',
    metric: 'f₀ Resonance · AC',
    visualMode: 'logic',
    code: `import math

R, L, C = 10.0, 25e-3, 10e-6
f0 = 1.0 / (2.0 * math.pi * math.sqrt(L * C))
q_factor = (1.0 / R) * math.sqrt(L / C)
print(f"f0={f0:.2f} Hz | Q={q_factor:.2f}")`,
    output: [
      '$ python3 thevenin_rlc.py',
      'Series RLC: R=10 Ohm, L=25 mH, C=10 uF',
      'Resonant Frequency f0 = 318.31 Hz | Q-Factor = 5.00',
    ],
  },
  'basic-electronics': {
    subjectId: 'basic-electronics',
    language: 'Python',
    filename: 'cmos_inverter.py',
    metric: 'Vth=0.45V · Rail 1.8V',
    visualMode: 'logic',
    code: `vdd, vtn, vtp = 1.8, 0.45, -0.45
def region(vin):
    if vin < vtn: return "NMOS Cutoff / PMOS Linear -> Vout=1.8V"
    if vin > vdd + vtp: return "NMOS Linear / PMOS Cutoff -> Vout=0.0V"
    return "Saturation Transition Region"
print(region(0.2), "|", region(1.6))`,
    output: [
      '$ python3 cmos_inverter.py',
      'Vin=0.2V: NMOS Cutoff / PMOS Linear -> Vout=1.8V',
      'Vin=1.6V: NMOS Linear / PMOS Cutoff -> Vout=0.0V',
    ],
  },
  'eng-mechanics': {
    subjectId: 'eng-mechanics',
    language: 'Python',
    filename: 'truss_solver.py',
    metric: 'Static Equilibrium',
    visualMode: 'algorithms',
    code: `import numpy as np

# Reaction forces for simply supported beam (L=4m, P=10kN at x=1m)
L, P, a = 4.0, 10.0, 1.0
Rb = (P * a) / L
Ra = P - Rb
print(f"Ra = {Ra:.2f} kN, Rb = {Rb:.2f} kN")`,
    output: [
      '$ python3 truss_solver.py',
      'Beam L=4.0m | Load P=10.0 kN @ x=1.0m',
      'Ra = 7.50 kN | Rb = 2.50 kN | Sum(Fy) = 0.00',
    ],
  },
  'eng-graphics': {
    subjectId: 'eng-graphics',
    language: 'TypeScript',
    filename: 'iso_projection.ts',
    metric: '30° Isometric Matrix',
    visualMode: 'algorithms',
    code: `type Vec3 = [number, number, number];
export function toIsometric([x, y, z]: Vec3): [number, number] {
  const cos30 = Math.cos(Math.PI / 6);
  const sin30 = 0.5;
  return [(x - z) * cos30, y + (x + z) * sin30];
}`,
    output: [
      '$ tsx iso_projection.ts',
      'Input 3D Cube Vertex (10, 10, 0) -> 2D Iso (8.66, 15.00)',
      'Orthographic & isometric viewports aligned (0 distortion)',
    ],
  },
  'env-science': {
    subjectId: 'env-science',
    language: 'Python',
    filename: 'datacenter_pue.py',
    metric: 'PUE 1.14 · Carbon',
    visualMode: 'algorithms',
    code: `it_load_kw = 840.0
cooling_kw, power_loss_kw = 92.0, 25.6
total_kw = it_load_kw + cooling_kw + power_loss_kw
pue = total_kw / it_load_kw
print(f"Facility PUE = {pue:.3f} (Grid Carbon -18%)")`,
    output: [
      '$ python3 datacenter_pue.py',
      'IT Load: 840.0 kW | Total Facility: 957.6 kW',
      'Measured PUE = 1.140 | Carbon-aware workload shift: active',
    ],
  },
  'comm-skills': {
    subjectId: 'comm-skills',
    language: 'Markdown',
    filename: 'rfc_template.md',
    metric: 'RFC-004 Spec',
    visualMode: 'compiler',
    code: `# RFC-004: Zero-Copy Ring Buffer Transport
- Status: Approved
- Context: Eliminate kernel-to-user skb copies on 10GbE NICs
- Decision: Lock-free SPSC descriptor ring in shared hugepages
- Verification: 1.4M frames/s @ 0.02% p99 jitter`,
    output: [
      '$ doclint --strict rfc_template.md',
      'RFC-004 Schema Check: PASS (Context, Tradeoffs, Metrics)',
      'Peer Sign-off: Systems & Architecture Group',
    ],
  },
  'discrete-math': {
    subjectId: 'discrete-math',
    language: 'Python',
    filename: 'cdcl_unit_prop.py',
    metric: '14.8k Clauses · 2-WL',
    visualMode: 'logic',
    code: `def unit_propagate(clauses, assign):
    changed = True
    while changed:
        changed = False
        for c in clauses:
            unassigned = [l for l in c if l not in assign and -l not in assign]
            if not any(l in assign for l in c) and len(unassigned) == 1:
                assign.add(unassigned[0])
                changed = True
    return assign`,
    output: [
      '$ python3 cdcl_unit_prop.py',
      'DIMACS CNF loaded: 500 vars, 14,800 clauses',
      '1-UIP Conflict Learning + 2-WL: SAT in 11.4 ms',
    ],
  },
  'prob-stats': {
    subjectId: 'prob-stats',
    language: 'Python',
    filename: 'bayes_posterior.py',
    metric: 'MAP / MLE Inference',
    visualMode: 'algorithms',
    code: `prior = 0.02          # P(Fault)
likelihood = 0.96     # P(Alert | Fault)
false_pos = 0.04      # P(Alert | Healthy)
posterior = (likelihood * prior) / (likelihood * prior + false_pos * (1 - prior))
print(f"P(Fault | Alert) = {posterior:.4f}")`,
    output: [
      '$ python3 bayes_posterior.py',
      'Prior P(Fault)=0.02 | Likelihood=0.96 | FPR=0.04',
      'Posterior P(Fault | Alert) = 0.3288 (32.88%)',
    ],
  },
  'prog-c': {
    subjectId: 'prog-c',
    language: 'C',
    filename: 'arena_alloc.c',
    metric: 'O(1) Bump Alloc',
    visualMode: 'compiler',
    code: `typedef struct { uint8_t *buf; size_t cap, offset; } Arena;

void *arena_alloc(Arena *a, size_t size) {
    size_t aligned = (a->offset + 7) & ~((size_t)7);
    if (aligned + size > a->cap) return NULL;
    void *ptr = a->buf + aligned;
    a->offset = aligned + size;
    return ptr;
}`,
    output: [
      '$ gcc -O2 -fsanitize=address arena_alloc.c && ./a.out',
      'Allocated 64 KB aligned arena | 1,024 blocks in 0.04 ms',
      'AddressSanitizer: 0 memory leaks, 0 UB faults',
    ],
  },
  'cpp': {
    subjectId: 'cpp',
    language: 'C++',
    filename: 'ring_spsc.cpp',
    metric: 'Lock-Free C++20',
    visualMode: 'algorithms',
    code: `template <typename T, size_t N>
class SpscRing {
  std::array<T, N> buf_;
  alignas(64) std::atomic<size_t> head_{0}, tail_{0};
public:
  bool push(T v) {
    auto t = tail_.load(std::memory_order_relaxed);
    if ((t + 1) % N == head_.load(std::memory_order_acquire)) return false;
    buf_[t] = std::move(v);
    tail_.store((t + 1) % N, std::memory_order_release);
    return true;
  }
};`,
    output: [
      '$ g++ -std=c++20 -O3 -pthread ring_spsc.cpp && ./a.out',
      'Cache-line aligned SPSC Queue (64B padding)',
      'Throughput: 42.6M messages/sec across 2 pinned cores',
    ],
  },
  'java': {
    subjectId: 'java',
    language: 'Java',
    filename: 'AsyncBatchPipeline.java',
    metric: 'Virtual Threads · JDK21',
    visualMode: 'algorithms',
    code: `try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
  List<Future<String>> tasks = endpoints.stream()
      .map(ep -> exec.submit(() -> fetchMetric(ep)))
      .toList();
  for (var f : tasks) log.info(f.get());
}`,
    output: [
      '$ java --enable-preview AsyncBatchPipeline.java',
      'Dispatched 1,000 virtual threads across 8 carrier threads',
      'Completed batch fan-out in 38 ms (heap delta: +4.2 MB)',
    ],
  },
  'python': {
    subjectId: 'python',
    language: 'Python',
    filename: 'async_worker_pool.py',
    metric: 'Asyncio · Vectorized',
    visualMode: 'algorithms',
    code: `import asyncio

async def probe(host: str) -> tuple[str, float]:
    await asyncio.sleep(0.01)
    return host, 0.42

async def main():
    res = await asyncio.gather(*(probe(f"node-{i}") for i in range(4)))
    print(res)`,
    output: [
      '$ python3 async_worker_pool.py',
      "[('node-0', 0.42), ('node-1', 0.42), ('node-2', 0.42), ('node-3', 0.42)]",
      '4 concurrent coroutines resolved in 10.4 ms',
    ],
  },
  'data-structures': {
    subjectId: 'data-structures',
    language: 'Go',
    filename: 'bplus_split.go',
    metric: '4KB Slotted Pages',
    visualMode: 'datastructures',
    code: `func (t *BPlusTree) splitLeaf(leaf *LeafPage) (uint64, []byte) {
    mid := len(leaf.Keys) / 2
    right := t.allocLeafPage()
    right.Keys = append(right.Keys, leaf.Keys[mid:]...)
    right.NextPageID = leaf.NextPageID
    leaf.NextPageID = right.PageID
    return right.PageID, right.Keys[0]
}`,
    output: [
      '$ go test ./storage -run TestBPlusSplit -v',
      'Split 254-key leaf page at midpoint (4096B aligned)',
      'Range scan throughput: 1.4M keys/sec | Cache hit: 97.8%',
    ],
  },
  'algorithms': {
    subjectId: 'algorithms',
    language: 'C++',
    filename: 'dijkstra_ch.cpp',
    metric: 'O((V+E) log V)',
    visualMode: 'algorithms',
    code: `while (!pq.empty()) {
  auto [d, u] = pq.top(); pq.pop();
  if (d > dist[u]) continue;
  for (auto [v, w] : adj[u]) {
    if (dist[u] + w < dist[v]) {
      dist[v] = dist[u] + w;
      prev[v] = u;
      pq.push({dist[v], v});
    }
  }
}`,
    output: [
      '$ ./dijkstra_ch --src S --dst T',
      'Relaxed S->B (2), B->D (5), D->T (8)',
      'Optimal Path: S -> B -> D -> T | Total Weight = 8',
    ],
  },
  'daa': {
    subjectId: 'daa',
    language: 'C++',
    filename: 'dinic_maxflow.cpp',
    metric: 'O(E * sqrt(V))',
    visualMode: 'algorithms',
    code: `int dfs(int u, int pushed) {
  if (pushed == 0 || u == sink) return pushed;
  for (int &cid = ptr[u]; cid < adj[u].size(); ++cid) {
    auto &e = edges[adj[u][cid]];
    if (level[u] + 1 != level[e.v] || e.cap - e.flow < 1) continue;
    int tr = dfs(e.v, min(pushed, e.cap - e.flow));
    if (tr > 0) { e.flow += tr; edges[e.rev].flow -= tr; return tr; }
  }
  return 0;
}`,
    output: [
      '$ ./dinic_maxflow --nodes 10000',
      'Level graph phases: 14 | Augmenting paths pushed',
      'Max-Flow == Min-Cut = 1,842 units in 14.6 ms',
    ],
  },
  'software-eng': {
    subjectId: 'software-eng',
    language: 'YAML',
    filename: 'ci_verify.yml',
    metric: 'Trunk-Based CI',
    visualMode: 'compiler',
    code: `jobs:
  verify:
    steps:
      - run: cargo test --workspace --locked
      - run: tsc --noEmit && npm run build
      - run: verilator --lint-only rv32i_core.sv`,
    output: [
      '$ act -j verify',
      '[PASS] cargo test (240 tests, 0 failures)',
      '[PASS] tsc --noEmit + vite production build',
    ],
  },
  'software-testing': {
    subjectId: 'software-testing',
    language: 'Rust',
    filename: 'prop_fuzz_sort.rs',
    metric: '10,000 Prop Cases',
    visualMode: 'algorithms',
    code: `proptest! {
  #[test]
  fn sort_preserves_multiset_and_order(mut xs in prop::collection::vec(any::<i32>(), 0..256)) {
    let orig = xs.clone();
    quicksort(&mut xs);
    prop_assert!(xs.windows(2).all(|w| w[0] <= w[1]));
    prop_assert_eq!(xs.len(), orig.len());
  }
}`,
    output: [
      '$ cargo test prop_fuzz_sort',
      'Generated 10,000 randomized shrinking test vectors',
      'test result: ok. 100% invariant coverage · 0 counterexamples',
    ],
  },
  'digital-logic': {
    subjectId: 'digital-logic',
    language: 'SystemVerilog',
    filename: 'full_adder_1bit.sv',
    metric: '2 Gate Delays',
    visualMode: 'logic',
    code: `module full_adder (
  input  logic a, b, cin,
  output logic sum, cout
);
  logic xor_ab;
  assign xor_ab = a ^ b;
  assign sum    = xor_ab ^ cin;
  assign cout   = (a & b) | (cin & xor_ab);
endmodule`,
    output: [
      '$ verilator --lint-only full_adder_1bit.sv',
      'Exhaustive 8-row truth table check: PASS',
      'Critical path: 2 gate delays (XOR->AND->OR) · 0 glitches',
    ],
  },
  'coa': {
    subjectId: 'coa',
    language: 'SystemVerilog',
    filename: 'forwarding_unit.sv',
    metric: '1.14 CPI · RV32I',
    visualMode: 'logic',
    code: `always_comb begin
  forward_a = 2'b00;
  if (ex_mem_reg_write && (ex_mem_rd != 5'd0) && (ex_mem_rd == id_ex_rs1))
    forward_a = 2'b10; // EX/MEM hazard bypass
  else if (mem_wb_reg_write && (mem_wb_rd != 5'd0) && (mem_wb_rd == id_ex_rs1))
    forward_a = 2'b01; // MEM/WB hazard bypass
end`,
    output: [
      '$ verilator --cc rv32i_core.sv --run quicksort.bin',
      'RAW data hazards resolved via EX/MEM & MEM/WB forwarding',
      'Retired 4,120 instructions @ 1.14 CPI | 115 MHz Artix-7',
    ],
  },
  'comp-arch': {
    subjectId: 'comp-arch',
    language: 'C++',
    filename: 'btb_predictor.cpp',
    metric: '96.4% Branch Acc',
    visualMode: 'logic',
    code: `bool predict(uint32_t pc) {
  auto &entry = btb[pc & (BTB_SIZE - 1)];
  return entry.valid && entry.tag == (pc >> 10) && entry.ctr >= 2;
}
void update(uint32_t pc, bool taken) {
  auto &c = btb[pc & (BTB_SIZE - 1)].ctr;
  c = taken ? min(3, c + 1) : max(0, c - 1);
}`,
    output: [
      '$ ./btb_sim --trace spec_int.trace',
      '2-bit saturating Branch Target Buffer (1024 entries)',
      'Branch prediction accuracy: 96.4% (-68% pipeline flushes)',
    ],
  },
  'os': {
    subjectId: 'os',
    language: 'C',
    filename: 'sv39_mmu_walk.c',
    metric: '99.2% TLB Hit Rate',
    visualMode: 'logic',
    code: `uint64_t walk_sv39(uint64_t *root_pt, uint64_t va) {
  for (int lvl = 2; lvl >= 0; --lvl) {
    uint64_t vpn = (va >> (12 + 9 * lvl)) & 0x1FF;
    uint64_t pte = root_pt[vpn];
    if (!(pte & PTE_V)) return 0; // Page fault
    if (pte & (PTE_R | PTE_W | PTE_X)) return ((pte >> 10) << 12) | (va & 0xFFF);
    root_pt = (uint64_t *)((pte >> 10) << 12);
  }
  return 0;
}`,
    output: [
      '$ ./mmu_sim --mode sv39',
      '3-level Sv39 Page Walk: VPN[2] -> VPN[1] -> VPN[0]',
      'TLB Hit Rate: 99.2% | Average translation: 1.04 cycles',
    ],
  },
  'dbms': {
    subjectId: 'dbms',
    language: 'SQL',
    filename: 'mvcc_isolation.sql',
    metric: 'MVCC Snapshot',
    visualMode: 'datastructures',
    code: `BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM ledger WHERE account_id = 42;
UPDATE ledger SET balance = balance - 250 WHERE account_id = 42 AND balance >= 250;
COMMIT;`,
    output: [
      '$ psql -f mvcc_isolation.sql',
      'Snapshot xmin=1042 xmax=1045 assigned (0 write-skew anomalies)',
      'WAL segment flushed via fsync · ACID durability verified',
    ],
  },
  'parallel-computing': {
    subjectId: 'parallel-computing',
    language: 'C++',
    filename: 'matmul_simd.cu',
    metric: 'Shared-Mem Tiling',
    visualMode: 'algorithms',
    code: `__global__ void matmul_tiled(const float *A, const float *B, float *C, int N) {
  __shared__ float As[32][32], Bs[32][32];
  int row = blockIdx.y * 32 + threadIdx.y;
  int col = blockIdx.x * 32 + threadIdx.x;
  float acc = 0.0f;
  for (int t = 0; t < N / 32; ++t) {
    As[threadIdx.y][threadIdx.x] = A[row * N + t * 32 + threadIdx.x];
    Bs[threadIdx.y][threadIdx.x] = B[(t * 32 + threadIdx.y) * N + col];
    __syncthreads();
    for (int k = 0; k < 32; ++k) acc += As[threadIdx.y][k] * Bs[k][threadIdx.x];
    __syncthreads();
  }
  C[row * N + col] = acc;
}`,
    output: [
      '$ ./matmul_tiled --size 2048',
      '32x32 Shared Memory Tiling (0 bank conflicts)',
      'Speedup vs naive global kernel: 14.8x | 3.1 TFLOP/s',
    ],
  },
  'toc': {
    subjectId: 'toc',
    language: 'Python',
    filename: 'dfa_minimize.py',
    metric: 'Hopcroft O(n log n)',
    visualMode: 'parsing',
    code: `def accepts_dfa(trans, start, accept, word):
    state = start
    for ch in word:
        state = trans[(state, ch)]
    return state in accept

print(accepts_dfa({(0,'a'):1, (1,'b'):2}, 0, {2}, "ab"))`,
    output: [
      '$ python3 dfa_minimize.py',
      'Hopcroft partition refinement: 18 NFA states -> 5 minimal DFA states',
      'Word "ab" accepted in O(|w|) = 2 transitions',
    ],
  },
  'compiler-design': {
    subjectId: 'compiler-design',
    language: 'Rust',
    filename: 'ssa_const_fold.rs',
    metric: '3.4x Loop Speedup',
    visualMode: 'compiler',
    code: `pub fn fold_binop(op: BinOp, lhs: Value, rhs: Value) -> Option<i64> {
    match (op, lhs, rhs) {
        (BinOp::Add, Value::Const(a), Value::Const(b)) => Some(a.wrapping_add(b)),
        (BinOp::Mul, x, Value::Const(4)) => Some(shift_left_hint(x, 2)),
        _ => None,
    }
}`,
    output: [
      '$ kindocc --opt-level=2 --emit-ssa expr.kl',
      '[AST]  Assign(x, Mul(Add(a, b), 4))',
      '[SSA]  t0 = add a, b ; t1 = shl t0, 2',
      '[ASM]  add x10, x11, x12 ; slli x10, x10, 2 (-3 ALU cycles)',
    ],
  },
  'computer-networks': {
    subjectId: 'computer-networks',
    language: 'C',
    filename: 'tcp_congestion.c',
    metric: 'RFC 793 · 0.41ms RTT',
    visualMode: 'networks',
    code: `void on_triple_dup_ack(tcp_sock_t *sk) {
    sk->ssthresh = max(sk->cwnd / 2, 2 * TCP_MSS);
    sk->cwnd = sk->ssthresh + 3 * TCP_MSS;
    tcp_retransmit_segment(sk, sk->snd_una);
}`,
    output: [
      '$ ./tun_tcp_stack --iface tun0',
      'SYN -> SYN-ACK (0.41 ms) -> ACK [ESTABLISHED]',
      'Fast Retransmit triggered on 3 dup-ACKs | 15% packet loss recovered',
    ],
  },
  'info-theory': {
    subjectId: 'info-theory',
    language: 'Python',
    filename: 'shannon_huffman.py',
    metric: 'H(X) Entropy Bound',
    visualMode: 'compiler',
    code: `import math

probs = [0.5, 0.25, 0.125, 0.125]
entropy = -sum(p * math.log2(p) for p in probs)
avg_huffman_len = 0.5*1 + 0.25*2 + 0.125*3 + 0.125*3
print(f"H(X) = {entropy:.3f} bits | Huffman = {avg_huffman_len:.3f} bits")`,
    output: [
      '$ python3 shannon_huffman.py',
      'Shannon Entropy H(X) = 1.750 bits/symbol',
      'Optimal Huffman Prefix Code = 1.750 bits/symbol (100% efficiency)',
    ],
  },
  'cybersecurity': {
    subjectId: 'cybersecurity',
    language: 'C',
    filename: 'stack_canary_check.c',
    metric: 'ASLR + Stack Canary',
    visualMode: 'networks',
    code: `void secure_copy(const char *src, size_t max_len) {
    char buf[64];
    if (strnlen(src, max_len) >= sizeof(buf)) {
        abort_on_bounds_violation();
    }
    memcpy(buf, src, strnlen(src, sizeof(buf) - 1) + 1);
}`,
    output: [
      '$ checksec --file=./hardened_svc',
      'RELRO: Full | Stack Canary: Found | NX: Enabled | PIE: Enabled',
      'Fuzzing 50,000 malformed payloads: 0 buffer overflows',
    ],
  },
  'cryptography': {
    subjectId: 'cryptography',
    language: 'Python',
    filename: 'merkle_proof.py',
    metric: 'SHA-256 · O(log n)',
    visualMode: 'networks',
    code: `import hashlib

def h(data: bytes) -> bytes:
    return hashlib.sha256(data).digest()

root = h(h(b"tx0") + h(b"tx1"))
print("Merkle Root:", root.hex()[:16] + "...")`,
    output: [
      '$ python3 merkle_proof.py',
      'Merkle Root: 8f3b21a94e0c71d2...',
      'Inclusion proof verified in 2 SHA-256 hashes (O(log N))',
    ],
  },
  'blockchain': {
    subjectId: 'blockchain',
    language: 'Solidity',
    filename: 'EscrowStateMachine.sol',
    metric: 'BFT Deterministic',
    visualMode: 'compiler',
    code: `contract EscrowState {
    enum State { Locked, Released, Refunded }
    State public current = State.Locked;
    function release(address payable recipient) external {
        require(current == State.Locked, "Invalid state");
        current = State.Released;
        recipient.transfer(address(this).balance);
    }
}`,
    output: [
      '$ forge test --match-contract EscrowStateTest',
      '[PASS] testDeterministicTransition() (gas: 28,410)',
      '0 reentrancy vectors · Checks-Effects-Interactions verified',
    ],
  },
  'ai': {
    subjectId: 'ai',
    language: 'Python',
    filename: 'astar_heuristic.py',
    metric: 'Admissible f=g+h',
    visualMode: 'algorithms',
    code: `import heapq

def astar(start, goal, neighbors, h):
    pq, g = [(h(start), 0, start)], {start: 0}
    while pq:
        _, cost, u = heapq.heappop(pq)
        if u == goal: return cost
        for v, w in neighbors(u):
            if cost + w < g.get(v, 1e9):
                g[v] = cost + w
                heapq.heappush(pq, (cost + w + h(v), cost + w, v))`,
    output: [
      '$ python3 astar_heuristic.py',
      'Explored 312 states vs 4,890 in uniform-cost search',
      'Optimal path cost = 18.0 (93.6% search pruning)',
    ],
  },
  'ml': {
    subjectId: 'ml',
    language: 'Python',
    filename: 'ridge_sgd.py',
    metric: 'L2 Convex SGD',
    visualMode: 'algorithms',
    code: `def sgd_step(w, x, y, lr=0.05, l2=1e-3):
    pred = sum(wi * xi for wi, xi in zip(w, x))
    err = pred - y
    return [wi - lr * (err * xi + l2 * wi) for wi, xi in zip(w, x)]`,
    output: [
      '$ python3 ridge_sgd.py',
      'Epoch 100 | Train MSE: 0.0184 | Val R^2: 0.962',
      'Converged with L2 weight norm ||w|| = 1.41',
    ],
  },
  'deep-learning': {
    subjectId: 'deep-learning',
    language: 'Python',
    filename: 'scaled_dot_attn.py',
    metric: 'Self-Attention',
    visualMode: 'algorithms',
    code: `import numpy as np

def attention(Q, K, V):
    d_k = K.shape[-1]
    scores = (Q @ K.T) / np.sqrt(d_k)
    weights = np.exp(scores - scores.max(-1, keepdims=True))
    weights /= weights.sum(-1, keepdims=True)
    return weights @ V`,
    output: [
      '$ python3 scaled_dot_attn.py',
      'Q/K/V shape: (128, 64) | Softmax numerically stable',
      'Forward + backward pass: 0.88 ms on FP16 tensor core',
    ],
  },
  'data-science': {
    subjectId: 'data-science',
    language: 'Python',
    filename: 'ab_welch_test.py',
    metric: 'p < 0.01 Significant',
    visualMode: 'algorithms',
    code: `import math

mean_a, var_a, n_a = 14.2, 2.1, 500
mean_b, var_b, n_b = 13.4, 1.9, 500
t_stat = (mean_a - mean_b) / math.sqrt(var_a / n_a + var_b / n_b)
print(f"Welch t-statistic = {t_stat:.3f}")`,
    output: [
      '$ python3 ab_welch_test.py',
      'Control mean=14.2ms | Variant mean=13.4ms (N=500 each)',
      'Welch t-statistic = 8.944 (p < 0.0001, reject H0)',
    ],
  },
  'big-data': {
    subjectId: 'big-data',
    language: 'Python',
    filename: 'spark_window.py',
    metric: 'Columnar Arrow',
    visualMode: 'algorithms',
    code: `events_df = spark.read.parquet("s3://telemetry/2025/")
windowed = (events_df
  .withWatermark("ts", "10 seconds")
  .groupBy(window("ts", "1 minute"), "region")
  .agg(avg("latency_ms").alias("p50_ms")))`,
    output: [
      '$ spark-submit spark_window.py',
      'Scanned 48M Parquet rows via Arrow predicate pushdown',
      '1-minute sliding window aggregation finished in 2.3s',
    ],
  },
  'comp-vision': {
    subjectId: 'comp-vision',
    language: 'Python',
    filename: 'sobel_edges.py',
    metric: '3x3 Conv Kernel',
    visualMode: 'algorithms',
    code: `import numpy as np

Gx = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]])
Gy = Gx.T
def grad_mag(patch):
    return np.hypot(np.sum(patch * Gx), np.sum(patch * Gy))`,
    output: [
      '$ python3 sobel_edges.py',
      'Applied 3x3 Sobel + NMS edge detector on 1920x1080 frame',
      'Frame processing time: 4.1 ms (243 FPS)',
    ],
  },
  'nlp': {
    subjectId: 'nlp',
    language: 'Python',
    filename: 'bpe_tokenizer.py',
    metric: 'Subword BPE',
    visualMode: 'parsing',
    code: `def get_pair_stats(vocab):
    pairs = {}
    for word, freq in vocab.items():
        syms = word.split()
        for i in range(len(syms) - 1):
            pairs[(syms[i], syms[i + 1])] = pairs.get((syms[i], syms[i + 1]), 0) + freq
    return max(pairs, key=pairs.get)`,
    output: [
      '$ python3 bpe_tokenizer.py',
      'Merged top bigram ("t", "h") -> "th" (freq=18,420)',
      'Vocabulary size: 32,000 tokens | OOV rate: 0.0%',
    ],
  },
  'comp-graphics': {
    subjectId: 'comp-graphics',
    language: 'GLSL',
    filename: 'ray_sphere_bvh.glsl',
    metric: 'Ray-Sphere · BVH',
    visualMode: 'algorithms',
    code: `float intersectSphere(vec3 ro, vec3 rd, vec3 center, float r) {
  vec3 oc = ro - center;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - r * r;
  float h = b * b - c;
  return (h < 0.0) ? -1.0 : -b - sqrt(h);
}`,
    output: [
      '$ glslangValidator ray_sphere_bvh.glsl',
      'BVH depth: 12 | Average ray-box tests: 7.4 per primary ray',
      'PBR Path Tracer running @ 60 FPS (1280x720)',
    ],
  },
  'distributed-systems': {
    subjectId: 'distributed-systems',
    language: 'Go',
    filename: 'raft_vote.go',
    metric: 'Raft Consensus',
    visualMode: 'networks',
    code: `func (rf *Raft) RequestVote(args *VoteArgs, reply *VoteReply) {
  rf.mu.Lock()
  defer rf.mu.Unlock()
  if args.Term < rf.currentTerm { reply.VoteGranted = false; return }
  if rf.votedFor == -1 || rf.votedFor == args.CandidateId {
    rf.votedFor = args.CandidateId
    reply.VoteGranted = true
  }
}`,
    output: [
      '$ go test -race ./raft -run TestLeaderElection',
      '5-node cluster: Term 1 leader elected in 148 ms',
      'Partition healed · 0 split-brain commits (race detector clean)',
    ],
  },
  'cloud-computing': {
    subjectId: 'cloud-computing',
    language: 'C',
    filename: 'cgroup_ns_isolate.c',
    metric: 'Linux Namespaces',
    visualMode: 'networks',
    code: `int flags = CLONE_NEWPID | CLONE_NEWNET | CLONE_NEWNS | SIGCHLD;
pid_t pid = clone(container_entry, stack_top, flags, &cfg);
// Enforce CPU & Memory quotas via cgroup v2 hierarchy
write_cgroup("/sys/fs/cgroup/sandbox/memory.max", "268435456");`,
    output: [
      '$ sudo ./mini_container --mem 256M --cmd /bin/sh',
      'PID=1 isolated in private PID/NET/MNT namespace',
      'cgroup v2 memory.max=256 MiB enforced cleanly',
    ],
  },
  'web-dev': {
    subjectId: 'web-dev',
    language: 'TypeScript',
    filename: 'debounce_fetch.ts',
    metric: 'AbortController · SPA',
    visualMode: 'compiler',
    code: `export async function fetchWithCancel(url: string, ctrl: AbortController) {
  const res = await fetch(url, { signal: ctrl.signal });
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
    output: [
      '$ vitest run debounce_fetch.test.ts',
      'Stale in-flight requests aborted in < 1 ms (0 race conditions)',
      'Lighthouse Accessibility & Performance score: 100/100',
    ],
  },
  'mobile-computing': {
    subjectId: 'mobile-computing',
    language: 'TypeScript',
    filename: 'offline_crdt_sync.ts',
    metric: 'Offline-First LWW',
    visualMode: 'algorithms',
    code: `export function mergeLWW<T>(local: { v: T; ts: number }, remote: { v: T; ts: number }) {
  return remote.ts >= local.ts ? remote : local;
}`,
    output: [
      '$ tsx offline_crdt_sync.ts',
      'Reconciled 48 offline mutations upon LTE reconnect',
      'Deterministic Last-Write-Wins convergence verified',
    ],
  },
  'iot': {
    subjectId: 'iot',
    language: 'C',
    filename: 'freertos_i2c_task.c',
    metric: 'FreeRTOS · 100Hz',
    visualMode: 'logic',
    code: `void vSensorTask(void *pvParams) {
  TickType_t last = xTaskGetTickCount();
  for (;;) {
    i2c_read_imu(IMU_ADDR, &sample);
    xQueueSend(telemetryQueue, &sample, 0);
    vTaskDelayUntil(&last, pdMS_TO_TICKS(10)); // Deterministic 100 Hz
  }
}`,
    output: [
      '$ arm-none-eabi-size firmware.elf',
      'FreeRTOS 100 Hz IMU task active | DMA I2C bus @ 400 kHz',
      'Flash: 18.4 KB | RAM: 3.2 KB | Zero queue overruns',
    ],
  },
  'hci': {
    subjectId: 'hci',
    language: 'TypeScript',
    filename: 'fitts_law_model.ts',
    metric: 'Fitts Index of Diff',
    visualMode: 'algorithms',
    code: `export function fittsMovementTime(distancePx: number, widthPx: number, a = 50, b = 150) {
  const indexOfDifficulty = Math.log2(distancePx / widthPx + 1);
  return a + b * indexOfDifficulty; // ms
}`,
    output: [
      '$ tsx fitts_law_model.ts',
      'Target Width 44px vs 24px @ 200px reach: -28% predicted tap time',
      'WCAG 2.2 touch target compliance verified',
    ],
  },
  'robotics': {
    subjectId: 'robotics',
    language: 'Python',
    filename: 'pid_controller.py',
    metric: '1 kHz Control Loop',
    visualMode: 'logic',
    code: `class PID:
    def __init__(self, kp, ki, kd):
        self.kp, self.ki, self.kd = kp, ki, kd
        self.integral, self.prev_err = 0.0, 0.0
    def step(self, setpoint, measured, dt=0.001):
        err = setpoint - measured
        self.integral += err * dt
        deriv = (err - self.prev_err) / dt
        self.prev_err = err
        return self.kp * err + self.ki * self.integral + self.kd * deriv`,
    output: [
      '$ python3 pid_controller.py',
      'Step response (Kp=2.4, Ki=0.35, Kd=0.08): Settling time 0.34s',
      'Overshoot < 2.1% · Steady-state error: 0.001 rad',
    ],
  },
};
