export type BlogCategory =
  | 'Compilers & PL'
  | 'Systems & Hardware'
  | 'Algorithms & DSA'
  | 'Computer Networks'
  | 'Discrete Maths & AI';

export interface BlogArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  code?: {
    title: string;
    snippet: string;
  };
}

export interface BlogPost {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  category: BlogCategory;
  publishedAt: string;
  readTime: string;
  subjectContext: string;
  schematic:
    | 'ssa'
    | 'pipeline'
    | 'tcp'
    | 'csr'
    | 'cdcl'
    | 'bplus'
    | 'mmu'
    | 'amortized'
    | 'automata'
    | 'induction'
    | 'asymptotic';
  summary: string;
  keyTakeaways: string[];
  sections: BlogArticleSection[];
}

export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  'Compilers & PL',
  'Systems & Hardware',
  'Algorithms & DSA',
  'Computer Networks',
  'Discrete Maths & AI',
] as const;

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'dominance-frontiers-ssa-ir',
    index: '01',
    title: 'Computing Dominance Frontiers for SSA Form from Scratch',
    subtitle:
      'How KindoCC constructs Cytron dominance trees, places minimal phi nodes, and runs strength reduction before emitting RISC-V assembly.',
    category: 'Compilers & PL',
    publishedAt: 'Nov 2026',
    readTime: '8 min read',
    subjectContext: 'Compiler Design · Rust',
    schematic: 'ssa',
    summary:
      'A practical walkthrough of building Static Single Assignment (SSA) IR without LLVM—from Lengauer-Tarjan dominators to variable renaming over control-flow graphs.',
    keyTakeaways: [
      'Every variable reaches exactly one static assignment site, turning use-def chains into O(1) lookups.',
      'Iterated dominance frontiers restrict phi-node placement strictly to minimal merge points.',
      'Combining SSA constant propagation with power-of-two shift reduction cuts loop ALU cycles by 3.4x.',
    ],
    sections: [
      {
        id: 'why-ssa',
        heading: 'Why Static Single Assignment Matters',
        paragraphs: [
          'In naive three-address code, tracking whether a register holds an outdated value across branches requires iterative dataflow bitvectors for every pass. When building KindoCC in Rust, switching the middle-end IR to Static Single Assignment eliminated redundant liveness recomputation across constant folding, dead-code elimination, and copy propagation.',
          'Under SSA, every temporary value has a single immutable definition. When two control-flow paths converge at a join block, a special phi instruction merges the incoming versions based on which predecessor block transferred control.',
        ],
      },
      {
        id: 'dominance-frontiers',
        heading: 'Dominance Trees & Iterated Frontiers',
        paragraphs: [
          'A basic block D dominates block B if every path from the entry block to B must pass through D. To avoid inserting unnecessary phi nodes at every join block in the CFG, we compute the dominance frontier DF(X)—the set of blocks where X’s dominance stops.',
          'Whenever a variable is assigned inside block X, a phi node is required at every block in DF(X), and since that phi node itself acts as a new definition, we iterate until reaching a fixed point using a simple worklist.',
        ],
        code: {
          title: 'dominance_frontier.rs',
          snippet: `pub fn compute_df(cfg: &Cfg, idom: &[usize]) -> Vec<Vec<usize>> {
    let mut df = vec![Vec::new(); cfg.blocks.len()];
    for b in 0..cfg.blocks.len() {
        let preds = &cfg.preds[b];
        if preds.len() < 2 {
            continue;
        }
        for &p in preds {
            let mut runner = p;
            while runner != idom[b] {
                if !df[runner].contains(&b) {
                    df[runner].push(b);
                }
                runner = idom[runner];
            }
        }
    }
    df
}`,
        },
      },
      {
        id: 'lowering-riscv',
        heading: 'Strength Reduction & RISC-V Codegen',
        paragraphs: [
          'Once SSA renaming completes via a preorder walk over the dominator tree, algebraic optimizations become straightforward pattern matches over value graphs. Multiplication by constant powers of two lowers directly into arithmetic left shifts, and loop-invariant address calculations hoist cleanly out of inner blocks.',
          'Finally, before emitting RV64IM assembly, phi copies are destructed along critical edges and mapped into physical registers with a Chaitin-Briggs graph coloring allocator.',
        ],
      },
    ],
  },
  {
    slug: 'riscv-hazard-forwarding-artix7',
    index: '02',
    title: 'Eliminating RAW Stalls in a 5-Stage RV32I Pipeline',
    subtitle:
      'Designing EX/MEM and MEM/WB forwarding paths alongside a 2-bit saturating Branch Target Buffer in SystemVerilog.',
    category: 'Systems & Hardware',
    publishedAt: 'Oct 2026',
    readTime: '7 min read',
    subjectContext: 'COA & Digital Logic · SystemVerilog',
    schematic: 'pipeline',
    summary:
      'How a centralized hazard detection and forwarding unit brought CPI down to 1.14 at 115 MHz on an Artix-7 FPGA without relying on compiler NOP padding.',
    keyTakeaways: [
      'EX/MEM forwarding takes priority over MEM/WB to guarantee the freshest producer result.',
      'Load-use hazards remain the single true 1-cycle stall case requiring pipeline bubble injection.',
      'A 64-entry 2-bit saturating BTB removes 68% of branch misprediction penalties.',
    ],
    sections: [
      {
        id: 'data-hazards',
        heading: 'Read-After-Write (RAW) Forwarding Paths',
        paragraphs: [
          'In a classic 5-stage RISC-V pipeline (IF, ID, EX, MEM, WB), back-to-back dependent ALU instructions would stall for up to three cycles if the Execute stage waited for Register File writeback. By wiring multiplexers directly from the EX/MEM and MEM/WB pipeline registers back into ALU operand inputs A and B, nearly all ALU-to-ALU dependencies resolve in zero extra cycles.',
          'Care must be taken with Register x0 (zero register), which is hardwired to zero in RISC-V. Our forwarding comparator explicitly excludes rd == 5’d0 so instructions writing to x0 never hijack an active operand bus.',
        ],
        code: {
          title: 'forwarding_unit.sv',
          snippet: `always_comb begin
  forward_a = 2'b00;
  if (ex_mem_reg_write && (ex_mem_rd != 5'd0) && (ex_mem_rd == id_ex_rs1))
    forward_a = 2'b10; // EX/MEM priority
  else if (mem_wb_reg_write && (mem_wb_rd != 5'd0) && (mem_wb_rd == id_ex_rs1))
    forward_a = 2'b01; // MEM/WB fallback
end`,
        },
      },
      {
        id: 'load-use-and-btb',
        heading: 'Load-Use Interlocks & Branch Prediction',
        paragraphs: [
          'Unlike ALU outputs, a load instruction (LW) only produces data at the end of the MEM stage. If the immediately following instruction consumes that register, forwarding cannot travel backward in time—the Hazard Detection Unit freezes PC and IF/ID for one cycle while flushing ID/EX control signals into a clean bubble.',
          'To handle control hazards, pairing static backward-taken hints with a lightweight 2-bit saturating Branch Target Buffer kept loop branches predicting accurately across Verilator cosine and quicksort benchmarks.',
        ],
      },
    ],
  },
  {
    slug: 'userspace-tcp-aimd-tun',
    index: '03',
    title: 'Implementing RFC 793 TCP & AIMD Congestion Over Linux TUN',
    subtitle:
      'Bypassing the Linux kernel network stack to build Ethernet, IPv4, ARP, ICMP, and reliable TCP streams from raw frames.',
    category: 'Computer Networks',
    publishedAt: 'Sep 2026',
    readTime: '9 min read',
    subjectContext: 'Computer Networks · C11',
    schematic: 'tcp',
    summary:
      'Notes on sequence number wraparound, ring-buffer reassembly, Jacobson/Karels RTT smoothing, and handling 15% packet loss in userspace.',
    keyTakeaways: [
      'Modular L2–L4 header parsing keeps checksum verification and endianness conversion isolated.',
      'Sliding-window sequence arithmetic must handle 32-bit unsigned wraparound cleanly.',
      'Triple duplicate ACK fast retransmit preserves throughput under moderate packet loss.',
    ],
    sections: [
      {
        id: 'raw-tun-framing',
        heading: 'Reading Raw Frames from /dev/net/tun',
        paragraphs: [
          'Opening a TUN character device hands your C program raw Layer-3 IPv4 packets directly from the kernel routing table without touching kernel TCP sockets. Every incoming buffer must be validated for version, header length (IHL), and ones-complement checksum before dispatching to ICMP or TCP handlers.',
          'Keeping zero-copy buffer slices around the L4 payload avoids unnecessary heap allocations along the hot receive path.',
        ],
      },
      {
        id: 'aimd-and-sack',
        heading: 'Congestion Window Dynamics & Fast Recovery',
        paragraphs: [
          'During Slow Start, each acknowledged segment expands cwnd by one MSS, doubling throughput per RTT until reaching ssthresh. Beyond ssthresh, congestion avoidance increments cwnd additively by roughly one MSS per RTT.',
          'When three duplicate ACKs arrive for an unacknowledged sequence number, waiting for a coarse retransmission timeout would starve the link. Instead, we halve ssthresh, retransmit the missing segment immediately, and enter Fast Recovery.',
        ],
        code: {
          title: 'tcp_congestion.c',
          snippet: `void on_triple_dup_ack(tcp_sock_t *sk) {
    sk->ssthresh = max_u32(sk->cwnd / 2, 2 * TCP_MSS);
    sk->cwnd = sk->ssthresh + 3 * TCP_MSS;
    tcp_retransmit_segment(sk, sk->snd_una);
    sk->in_fast_recovery = true;
}`,
        },
      },
    ],
  },
  {
    slug: 'contraction-hierarchies-csr',
    index: '04',
    title: 'Why CSR Adjacency Beats Pointer Graphs by 2,300x',
    subtitle:
      'Scaling shortest-path routing on 24M-edge road networks using Compressed Sparse Row memory layouts and Contraction Hierarchies.',
    category: 'Algorithms & DSA',
    publishedAt: 'Aug 2026',
    readTime: '6 min read',
    subjectContext: 'Design & Analysis of Algorithms · C++20',
    schematic: 'csr',
    summary:
      'Replacing std::vector<std::vector<Edge>> with flat cache-aligned CSR arrays and bidirectional shortcut graphs drops continental query latency from 1.9s to 0.82ms.',
    keyTakeaways: [
      'Pointer-heavy adjacency lists stall CPU L1/L2 prefetchers on every edge traversal.',
      'Compressed Sparse Row (CSR) stores all out-edges contiguously using two flat arrays: offsets and targets.',
      'Node contraction precomputes highway shortcuts so bidirectional Dijkstra visits ~400 vertices instead of millions.',
    ],
    sections: [
      {
        id: 'cache-locality',
        heading: 'Eliminating Cache Misses with CSR',
        paragraphs: [
          'Standard textbook adjacency lists allocate a separate heap vector per vertex. On a 24-million-edge OpenStreetMap road graph, traversing neighbors forces random DRAM pointer chases that cost hundreds of CPU cycles per cache miss.',
          'In Compressed Sparse Row format, all outgoing edges of vertex u occupy indices offset[u] through offset[u + 1] - 1 in a single contiguous edge array. Sequential iteration triggers hardware spatial prefetching and cuts memory usage under 1.2 GB.',
        ],
        code: {
          title: 'csr_relax.cpp',
          snippet: `for (uint32_t e = offsets[u]; e < offsets[u + 1]; ++e) {
    uint32_t v = targets[e];
    uint32_t nd = dist[u] + weights[e];
    if (nd < dist[v]) {
        dist[v] = nd;
        pq.push({nd, v});
    }
}`,
        },
      },
      {
        id: 'bidirectional-ch',
        heading: 'Upward Bidirectional Search on Shortcuts',
        paragraphs: [
          'During preprocessing, vertices are ordered by an edge-difference heuristic and contracted one by one. Whenever contracting node v would break a shortest path u -> v -> w, a direct shortcut edge (u, w) with weight w(u,v) + w(v,w) is inserted.',
          'At query time, forward Dijkstra only traverses upward edges in the forward graph while backward Dijkstra traverses upward edges in the reverse graph—converging at a peak node in under a millisecond.',
        ],
      },
    ],
  },
  {
    slug: 'cdcl-two-watched-literals',
    index: '05',
    title: 'Two-Watched-Literals & 1-UIP Backjumping in CDCL SAT',
    subtitle:
      'Making Boolean satisfiability solvers scale to 14,800-clause DIMACS benchmarks without scanning every clause on each assignment.',
    category: 'Discrete Maths & AI',
    publishedAt: 'Jul 2026',
    readTime: '8 min read',
    subjectContext: 'Discrete Maths & AI · Python / C++',
    schematic: 'cdcl',
    summary:
      'How lazy Two-Watched-Literal indexing and implication-graph resolution turn exponential DPLL search into targeted non-chronological conflict learning.',
    keyTakeaways: [
      'A clause only needs inspection when one of its two watched literals becomes false.',
      'Backtracking never touches watch pointers, making undo an O(1) trail pop.',
      'Resolving along the 1-UIP cut yields compact learned clauses that prune future search branches.',
    ],
    sections: [
      {
        id: 'two-watched-literals',
        heading: 'Why Two Watches Are Enough',
        paragraphs: [
          'In naive DPLL, assigning a single variable requires checking every clause containing its negation to detect unit propagation or conflict. On large graph-coloring CNF instances, 90% of solver runtime is wasted scanning clauses that remain unresolved.',
          'With Two-Watched-Literals (2-WL), each clause maintains pointers to just two non-false literals. As long as both watches are not false, the clause cannot be unit or falsified. Only when a watched literal becomes false do we scan the clause for another non-false replacement—and crucially, backtracking requires zero updates to the watch lists.',
        ],
      },
      {
        id: 'conflict-analysis',
        heading: '1-UIP Resolution & Non-Chronological Backjumping',
        paragraphs: [
          'When Boolean Constraint Propagation reaches a conflicting clause, the solver walks backward along the implication trail, resolving the conflict clause with the antecedent reason clauses of implied literals at the current decision level until only one literal at that level remains (the First Unique Implication Point).',
          'Adding that learned clause permanently blocks the dead-end subspace and lets the solver backjump directly to the second-highest decision level present in the learned clause.',
        ],
        code: {
          title: 'cdcl_conflict.py',
          snippet: `def analyze_conflict(trail, conflict_clause, level, reason):
    learned = set(conflict_clause)
    cur_lvl = trail.decision_level()
    while sum(1 for l in learned if level[abs(l)] == cur_lvl) > 1:
        lit = trail.pop_last()
        if -lit in learned and reason.get(abs(lit)) is not None:
            learned = (learned - {-lit}) | (set(reason[abs(lit)]) - {lit})
    backjump_lvl = max((level[abs(l)] for l in learned if level[abs(l)] < cur_lvl), default=0)
    return learned, backjump_lvl`,
        },
      },
    ],
  },
  {
    slug: 'slotted-page-bplus-latch-crabbing',
    index: '06',
    title: 'Designing 4KB Slotted-Page B+ Trees with Latch Crabbing',
    subtitle:
      'Building disk-aligned storage pages, sibling splits, and safe concurrent reader/writer traversals in Go.',
    category: 'Systems & Hardware',
    publishedAt: 'Jun 2026',
    readTime: '7 min read',
    subjectContext: 'DBMS & Data Structures · Go',
    schematic: 'bplus',
    summary:
      'Packing 254 keys per 4KB disk page with binary intra-page slot directories, linked leaf scans, and optimistic latch crabbing.',
    keyTakeaways: [
      'Fixed 4096-byte pages align directly with OS virtual memory and NVMe block boundaries.',
      'Storing sorted slot offsets instead of shifting raw record bytes keeps intra-page inserts fast.',
      'Releasing parent latches early whenever a child page is split-safe prevents root lock contention.',
    ],
    sections: [
      {
        id: 'slotted-layout',
        heading: '4KB Slotted Page Binary Layout',
        paragraphs: [
          'Disk-backed B+ Trees minimize I/O by maximizing node fanout per 4KB block. Instead of storing sparse Go structs on disk, each page begins with a compact 24-byte header (PageID, LSN, PageType, KeyCount, NextPageID) followed by an array of fixed-size slot descriptors growing downward while variable-length keys and payloads grow upward from the page tail.',
          'Because slots remain sorted by key, point lookups perform binary search inside L1 cache across ~254 entries in less than 150 nanoseconds before descending to the child page ID.',
        ],
      },
      {
        id: 'latch-crabbing',
        heading: 'Safe Latch Crabbing for Concurrent Writes',
        paragraphs: [
          'Locking the entire B+ Tree with a coarse global mutex serializes every query. Using latch crabbing, an inserter acquires a write latch on a child page and immediately checks whether the child is safe (strictly below maximum key capacity so it will not split).',
          'As soon as a child is proven split-safe, all ancestor latches held above it are released immediately—keeping the root page uncontended for concurrent readers.',
        ],
        code: {
          title: 'bplus_split.go',
          snippet: `func (t *BPlusTree) splitLeaf(leaf *LeafPage) (uint64, []byte) {
    mid := len(leaf.Keys) / 2
    right := t.allocLeafPage()
    right.Keys = append(right.Keys, leaf.Keys[mid:]...)
    leaf.Keys = leaf.Keys[:mid]
    right.NextPageID = leaf.NextPageID
    leaf.NextPageID = right.PageID
    return right.PageID, right.Keys[0]
}`,
        },
      },
    ],
  },
  {
    slug: 'sv39-virtual-memory-tlb',
    index: '07',
    title: 'Virtual Memory Fundamentals: Multi-Level Page Tables & TLBs',
    subtitle:
      'How an operating system isolates every process inside a private address space without making every memory load 4x slower.',
    category: 'Systems & Hardware',
    publishedAt: 'Nov 2026',
    readTime: '7 min read',
    subjectContext: 'Operating Systems · C / RISC-V Sv39',
    schematic: 'mmu',
    summary:
      'Breaking down virtual pages, physical frames, 3-level radix page table walks, page fault handling, and why Translation Lookaside Buffers keep hit rates above 99%.',
    keyTakeaways: [
      'A linear page table for a 64-bit address space would waste gigabytes per process; radix trees only allocate populated subtrees.',
      'In RISC-V Sv39, each 4KB page splits a 39-bit virtual address into three 9-bit VPN indices plus a 12-bit page offset.',
      'Because a 3-level page walk needs three extra DRAM reads per instruction, hardware caches recent translations in a fast TLB.',
    ],
    sections: [
      {
        id: 'address-space-illusion',
        heading: 'Why Every Process Gets Its Own Private Memory Map',
        paragraphs: [
          'Without virtual memory, two running programs linking their stacks at 0x7FFF0000 would overwrite each other in physical RAM. Virtual memory solves isolation and relocation simultaneously by inserting a hardware Memory Management Unit (MMU) between CPU load/store addresses and physical DRAM.',
          'The OS divides virtual addresses into fixed 4096-byte pages and physical RAM into 4096-byte frames. The lower 12 bits form the byte offset inside a page and pass straight through untouched, while the upper Virtual Page Number (VPN) bits are translated by kernel-managed page tables.',
        ],
      },
      {
        id: 'radix-page-walk',
        heading: 'Walking a 3-Level Sv39 Page Table',
        paragraphs: [
          'A single flat array covering 512 GiB of virtual space would hold 134 million entries per process even if the program only uses three pages. Splitting the 27-bit VPN into three 9-bit chunks (VPN[2], VPN[1], VPN[0]) lets each 4KB page table hold exactly 512 8-byte Page Table Entries (PTEs).',
          'Starting from the root physical page stored in the satp control register, the MMU reads one PTE per level. Permission bits (R, W, X, U, V) enforce read-only code segments and user/kernel privilege boundaries on every access.',
        ],
        code: {
          title: 'sv39_walk.c',
          snippet: `uint64_t translate_sv39(uint64_t satp_ppn, uint64_t vaddr) {
    uint64_t *pt = (uint64_t *)(satp_ppn << 12);
    for (int level = 2; level >= 0; level--) {
        uint64_t idx = (vaddr >> (12 + 9 * level)) & 0x1FF;
        uint64_t pte = pt[idx];
        if (!(pte & PTE_V)) return PAGE_FAULT;
        if (pte & (PTE_R | PTE_W | PTE_X)) {
            return ((pte >> 10) << 12) | (vaddr & 0xFFF);
        }
        pt = (uint64_t *)((pte >> 10) << 12);
    }
    return PAGE_FAULT;
}`,
        },
      },
      {
        id: 'tlb-and-asid',
        heading: 'TLB Caching & Context-Switch Costs',
        paragraphs: [
          'Performing three dependent DRAM lookups before reading a single integer would cut CPU memory throughput by 75%. Hardware eliminates this overhead with the Translation Lookaside Buffer (TLB)—a small, fully associative SRAM cache mapping VPNs directly to physical frame numbers in one cycle.',
          'When the OS switches processes, tagging TLB entries with an Address Space Identifier (ASID) avoids flushing valid translations for background services, preserving warm cache hit rates.',
        ],
      },
    ],
  },
  {
    slug: 'amortized-analysis-dynamic-arrays',
    index: '08',
    title: 'Asymptotic Bounds & Amortized O(1) Analysis Explained',
    subtitle:
      'Why doubling a dynamic array on overflow stays constant-time on average, and how the potential method proves worst-case sequence bounds.',
    category: 'Algorithms & DSA',
    publishedAt: 'Nov 2026',
    readTime: '6 min read',
    subjectContext: 'Data Structures & Algorithms · C++',
    schematic: 'amortized',
    summary:
      'Connecting Big-O, Omega, and Theta notation to concrete accounting and potential-function proofs for std::vector growth, splay operations, and binary counters.',
    keyTakeaways: [
      'Growing an array by a fixed constant k elements per resize degrades N appends to quadratic O(N^2) time.',
      'Doubling capacity makes the sum of resize copies a geometric series bounded strictly by 2N.',
      'Potential functions Phi(D) formalize saved work as energy that pays for rare expensive restructurings.',
    ],
    sections: [
      {
        id: 'why-constant-growth-fails',
        heading: 'Additive Growth vs. Geometric Doubling',
        paragraphs: [
          'Suppose a list resizes by adding +16 slots whenever full. Appending 160,000 items triggers 10,000 reallocations copying 16 + 32 + 48 + ... items—an arithmetic series summing to Theta(N^2 / 16). Even though individual pushes look cheap, total runtime explodes.',
          'When capacity doubles instead (1, 2, 4, ..., 2^k), the total number of elements copied across N insertions is 1 + 2 + 4 + ... + N < 2N. Dividing total work by N operations guarantees O(1) amortized cost per append.',
        ],
      },
      {
        id: 'potential-method',
        heading: 'Proving O(1) via the Potential Method',
        paragraphs: [
          'In formal amortized analysis, we define a non-negative potential function Phi(D_i) capturing stored "credit" in the data structure after step i. The amortized cost of operation i equals its actual cost c_i plus the change in potential: c_hat_i = c_i + Phi(D_i) - Phi(D_{i-1}).',
          'For a dynamic table with size n and capacity c (always n >= c/2 after the first push), choosing Phi = 2n - c gives Phi = 0 right after a resize (n = c/2) and Phi = c right before overflow (n = c). That stored potential of c units exactly pays for copying all c elements during expansion.',
        ],
        code: {
          title: 'dynamic_array_push.cpp',
          snippet: `template <typename T>
void push_back_doubling(DynArray<T>& arr, const T& val) {
    if (arr.size == arr.cap) {
        size_t next_cap = arr.cap == 0 ? 1 : arr.cap * 2;
        T* next_buf = new T[next_cap];
        for (size_t i = 0; i < arr.size; ++i)
            next_buf[i] = std::move(arr.data[i]); // Paid by Phi = 2*size - cap
        delete[] arr.data;
        arr.data = next_buf;
        arr.cap = next_cap;
    }
    arr.data[arr.size++] = val;
}`,
        },
      },
    ],
  },
  {
    slug: 'nfa-to-dfa-subset-construction',
    index: '09',
    title: 'Theory of Computation: Regex -> Thompson NFA -> Subset DFA',
    subtitle:
      'Understanding why deterministic finite automata scan megabytes of source tokens in strict linear O(n) time without regex backtracking.',
    category: 'Compilers & PL',
    publishedAt: 'Oct 2026',
    readTime: '7 min read',
    subjectContext: 'Theory of Computation · Python',
    schematic: 'automata',
    summary:
      'Tracing regular language closure, epsilon-closures, Thompson NFA building blocks, and powerset determinization used inside every production lexer.',
    keyTakeaways: [
      'Thompson construction converts any regular expression of length m into an NFA with at most 2m states.',
      'Subset construction turns nondeterministic state sets into single deterministic DFA states ahead of time.',
      'Unlike backtracking regex engines, a DFA never revisits an input byte—eliminating ReDoS catastrophic backtracking.',
    ],
    sections: [
      {
        id: 'thompson-nfa',
        heading: 'Composing Regular Expressions into NFAs',
        paragraphs: [
          'Every regular expression builds from three base rules: concatenation (ab), alternation (a|b), and Kleene star (a*). Ken Thompson showed each operator maps cleanly onto a small Nondeterministic Finite Automaton fragment with one start state, one accept state, and lightweight epsilon-transitions requiring no input character.',
          'While easy to construct, simulating an NFA directly tracks an active set of up to O(|Q|) states on every input byte—leading to O(n * m) scan time.',
        ],
      },
      {
        id: 'subset-determinization',
        heading: 'Powerset Construction & Linear-Time Lexing',
        paragraphs: [
          'Because finite automata have no stack memory, every NFA recognizes the exact same class of Regular Languages as an equivalent Deterministic Finite Automaton (DFA). Subset construction precomputes every reachable set of NFA states—starting from epsilon_closure({q0})—and turns each distinct set into one DFA state.',
          'Once determinized and minimized via Hopcroft partitioning, a lexer becomes a flat transition table lookup: state = table[state][ch]. Scanning a 10 MB source file takes one pass with zero backtracking.',
        ],
        code: {
          title: 'subset_construction.py',
          snippet: `def subset_construct(nfa_start, alphabet, eps_closure, move):
    q0 = frozenset(eps_closure({nfa_start}))
    worklist, seen, dfa_trans = [q0], {q0}, {}
    while worklist:
        state_set = worklist.pop()
        for sym in alphabet:
            nxt = frozenset(eps_closure(move(state_set, sym)))
            if not nxt:
                continue
            dfa_trans[(state_set, sym)] = nxt
            if nxt not in seen:
                seen.add(nxt)
                worklist.append(nxt)
    return q0, dfa_trans`,
        },
      },
    ],
  },
  {
    slug: 'induction-recurrences-modular-math',
    index: '10',
    title: 'Discrete Math Foundations: Induction, Recurrences & Modular Inverse',
    subtitle:
      'The three mathematical tools behind algorithm correctness proofs, divide-and-conquer tight bounds, and RSA/hashing arithmetic.',
    category: 'Discrete Maths & AI',
    publishedAt: 'Oct 2026',
    readTime: '6 min read',
    subjectContext: 'Discrete Mathematics · Number Theory',
    schematic: 'induction',
    summary:
      'How structural induction verifies recursive trees and loop invariants, how the Master Theorem solves T(n) = aT(n/b) + f(n), and how Extended Euclid computes multiplicative inverses mod m.',
    keyTakeaways: [
      'Loop invariants are mathematical induction in disguise: Initialization (base), Maintenance (step), Termination (conclusion).',
      'The Master Theorem compares leaf recursion work n^(log_b a) directly against per-level combine work f(n).',
      'Modular inverse a^(-1) mod m exists if and only if gcd(a, m) = 1, computed in O(log m) steps via Extended Euclid.',
    ],
    sections: [
      {
        id: 'induction-invariants',
        heading: 'Structural Induction & Loop Invariants',
        paragraphs: [
          'Every proof that binary search returns the true index or that a binary tree with N internal nodes has N + 1 leaves relies on induction. Weak induction assumes P(k) holds to establish P(k + 1), while strong induction assumes P(0)...P(k) simultaneously—essential when splitting problems in half as in MergeSort.',
          'For imperative loops, replacing recursion with a loop invariant requires checking three identical steps: the invariant holds before iteration 0, every loop body preserves it, and loop exit implies the desired postcondition.',
        ],
      },
      {
        id: 'extended-euclid-mod-inv',
        heading: 'Extended Euclidean Algorithm & Modular Division',
        paragraphs: [
          'In modular arithmetic—used across rolling polynomial hashes, hash tables, and public-key cryptography—addition, subtraction, and multiplication behave normally modulo m, but naive integer division fails. To divide by a modulo m, you multiply by the modular inverse x satisfying a*x = 1 (mod m).',
          'Bézout’s identity guarantees integer solutions (x, y) to a*x + m*y = gcd(a, m). When gcd(a, m) = 1, x mod m gives the unique inverse in logarithmic time.',
        ],
        code: {
          title: 'mod_inverse.py',
          snippet: `def extended_gcd(a: int, b: int) -> tuple[int, int, int]:
    if b == 0:
        return a, 1, 0
    g, x1, y1 = extended_gcd(b, a % b)
    return g, y1, x1 - (a // b) * y1

def mod_inverse(a: int, m: int) -> int:
    g, x, _ = extended_gcd(a, m)
    if g != 1:
        raise ValueError("Inverse exists only when gcd(a, m) == 1")
    return x % m`,
        },
      },
    ],
  },
  {
    slug: 'asymptotic-notations-fundamentals',
    index: '11',
    title: 'Asymptotic Notations Fundamentals: Big-O, Big-Omega & Big-Theta',
    subtitle:
      'Formal inequalities, dropping constant factors, growth-rate hierarchies, and why Big-O does not mean worst-case.',
    category: 'Algorithms & DSA',
    publishedAt: 'Nov 2026',
    readTime: '7 min read',
    subjectContext: 'Design & Analysis of Algorithms · Foundations',
    schematic: 'asymptotic',
    summary:
      'A ground-up guide to comparing algorithm scaling with O(g(n)), Omega(g(n)), and Theta(g(n)), finding explicit constants (c, n0), and avoiding common input-case misconceptions.',
    keyTakeaways: [
      'Asymptotic bounds compare how step counts grow as n -> infinity, independent of CPU clock speed or language overhead.',
      'f(n) is in Theta(g(n)) if and only if f(n) is both O(g(n)) (upper-bounded) and Omega(g(n)) (lower-bounded) past some n0.',
      'Big-O, Omega, and Theta describe mathematical bounds—not best/worst/average inputs; every input case can have all three bounds.',
    ],
    sections: [
      {
        id: 'dropping-constants',
        heading: 'Why We Measure Growth Rate Instead of Milliseconds',
        paragraphs: [
          'Timing a sorting routine in wall-clock milliseconds depends on CPU clock frequency, compiler flags, and background OS load. Asymptotic notation abstracts hardware away by counting elementary operations as input size n grows toward infinity.',
          'When evaluating T(n) = 3n^2 + 12n + 40, the quadratic term 3n^2 rapidly dwarfs 12n + 40 for large inputs. Stripping lower-order terms and leading constants focuses purely on the dominant scaling curve, placing T(n) cleanly inside Theta(n^2).',
        ],
      },
      {
        id: 'big-o-omega-theta',
        heading: 'Formal Inequalities: O, Omega, and Theta',
        paragraphs: [
          'Upper Bound — Big-O: We write f(n) = O(g(n)) if there exist positive constants c and n0 such that 0 <= f(n) <= c * g(n) for every n >= n0. This guarantees f(n) grows no faster than a constant multiple of g(n) asymptotically.',
          'Lower & Tight Bounds — Big-Omega & Big-Theta: Similarly, f(n) = Omega(g(n)) means f(n) >= c1 * g(n) for all n >= n0 (it grows at least as fast as g(n)). When f(n) is sandwiched between c1 * g(n) and c2 * g(n) past n0, we write f(n) = Theta(g(n)), representing an exact asymptotic growth class.',
        ],
        code: {
          title: 'asymptotic_witness.py',
          snippet: `def verify_theta_bounds(f, g, c1: float, c2: float, n0: int, n_max: int = 200) -> bool:
    """Checks c1 * g(n) <= f(n) <= c2 * g(n) across [n0, n_max]."""
    for n in range(n0, n_max + 1):
        fn, gn = f(n), g(n)
        if not (c1 * gn <= fn <= c2 * gn):
            return False
    return True

# Example: f(n) = 3n^2 + 10n + 8 is Theta(n^2) with c1=3, c2=5, n0=6
is_tight = verify_theta_bounds(lambda n: 3*n*n + 10*n + 8, lambda n: n*n, 3.0, 5.0, 6)`,
        },
      },
      {
        id: 'cases-vs-bounds',
        heading: 'Growth Hierarchy & Clearing Up Input-Case Myths',
        paragraphs: [
          'A frequent exam and interview mistake is equating Big-O with worst-case and Big-Omega with best-case. In reality, each input regime (best, average, worst) is its own function of n and can have upper, lower, and tight bounds: for example, standard Insertion Sort has best-case runtime Theta(n) on already-sorted arrays and worst-case runtime Theta(n^2) on reverse-sorted arrays.',
          'Across engineering problems, keep the strict growth ladder memorized from fastest to slowest: O(1) < O(log log n) < O(log n) < O(sqrt(n)) < O(n) < O(n log n) < O(n^2) < O(n^3) < O(2^n) < O(n!).',
        ],
      },
    ],
  },
];
