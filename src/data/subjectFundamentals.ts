export type SubjectIconKey =
  | 'eng-math'
  | 'discrete-math'
  | 'prob-stats'
  | 'basic-electronics'
  | 'prog-c'
  | 'cpp'
  | 'java'
  | 'python'
  | 'data-structures'
  | 'algorithms'
  | 'daa'
  | 'software-eng'
  | 'digital-logic'
  | 'coa'
  | 'comp-arch'
  | 'os'
  | 'dbms'
  | 'parallel-computing'
  | 'distributed-systems'
  | 'toc'
  | 'compiler-design'
  | 'computer-networks'
  | 'info-theory'
  | 'cryptography';

export type FundamentalIconKey =
  | 'concept'
  | 'math'
  | 'structure'
  | 'hardware'
  | 'network'
  | 'security'
  | 'speed'
  | 'memory'
  | 'check';

export interface SubjectFundamentalPoint {
  title: string;
  detail: string;
  icon: FundamentalIconKey;
}

export interface SubjectFundamentalsData {
  subjectIcon: SubjectIconKey;
  coreInvariant: string;
  fundamentals: SubjectFundamentalPoint[];
}

export const SUBJECT_FUNDAMENTALS: Record<string, SubjectFundamentalsData> = {
  'eng-math': {
    subjectIcon: 'eng-math',
    coreInvariant: 'A·v = λ·v  |  L{f(t)} = ∫₀^∞ e^(-st) f(t) dt',
    fundamentals: [
      {
        title: 'Linear Algebra & Spaces',
        detail: 'Vectors, matrices, rank, eigenvalues, and SVD model transformations, graphics, and ML features.',
        icon: 'math',
      },
      {
        title: 'Multivariable Calculus',
        detail: 'Gradients, Jacobians, and Hessians quantify rates of change and power optimization.',
        icon: 'concept',
      },
      {
        title: 'Differential Equations',
        detail: 'ODEs and PDEs describe continuous-time circuits, signals, diffusion, and control systems.',
        icon: 'speed',
      },
      {
        title: 'Integral Transforms',
        detail: 'Laplace and Fourier transforms convert differential equations into algebraic frequency domains.',
        icon: 'check',
      },
    ],
  },
  'discrete-math': {
    subjectIcon: 'discrete-math',
    coreInvariant: 'Base P(0) ∧ (P(k) ⇒ P(k+1))  ⇒  ∀n ∈ ℕ, P(n)',
    fundamentals: [
      {
        title: 'Propositional & Predicate Logic',
        detail: 'Truth tables, quantifiers, and inference rules formalize program correctness and circuit design.',
        icon: 'concept',
      },
      {
        title: 'Sets, Relations & Functions',
        detail: 'Equivalence relations, partial orders, and bijections underpin type systems and databases.',
        icon: 'structure',
      },
      {
        title: 'Induction & Recurrences',
        detail: 'Weak/strong induction proves loop invariants and solves recursive step-count equations.',
        icon: 'math',
      },
      {
        title: 'Graphs & Modular Arithmetic',
        detail: 'Trees, Euler/Hamiltonian paths, and gcd/modular inverses drive routing and cryptography.',
        icon: 'network',
      },
    ],
  },
  'prob-stats': {
    subjectIcon: 'prob-stats',
    coreInvariant: 'P(A|B) = P(B|A)·P(A) / P(B)',
    fundamentals: [
      {
        title: 'Probability Axioms & Bayes',
        detail: 'Conditional probability updates belief as evidence arrives—core to filtering and inference.',
        icon: 'math',
      },
      {
        title: 'Random Variables & Expectation',
        detail: 'PMF/PDF, mean E[X], and variance Var(X) bound average-case runtime and hash collisions.',
        icon: 'concept',
      },
      {
        title: 'Standard Distributions',
        detail: 'Bernoulli, Binomial, Poisson, and Gaussian curves model packet arrivals and hardware noise.',
        icon: 'speed',
      },
      {
        title: 'Markov Chains & Queuing',
        detail: 'State transition matrices analyze cache hit ratios, server load, and steady-state latency.',
        icon: 'check',
      },
    ],
  },
  'basic-electronics': {
    subjectIcon: 'basic-electronics',
    coreInvariant: 'V = I·R  |  Id = k·((Vgs - Vth)·Vds - Vds²/2)',
    fundamentals: [
      {
        title: 'Circuit Laws & Networks',
        detail: 'Ohm’s law plus Kirchhoff’s KVL and KCL solve voltage and current across any resistive mesh.',
        icon: 'math',
      },
      {
        title: 'Semiconductors & Diodes',
        detail: 'PN-junction barrier potentials enable rectification, voltage clamping, and signal protection.',
        icon: 'hardware',
      },
      {
        title: 'BJT & MOSFET Switching',
        detail: 'Transistors act as nanoscale voltage-controlled switches forming complementary CMOS logic gates.',
        icon: 'speed',
      },
      {
        title: 'Op-Amps & Filters',
        detail: 'Negative feedback amplifiers condition analog sensor voltages before ADC sampling.',
        icon: 'check',
      },
    ],
  },
  'prog-c': {
    subjectIcon: 'prog-c',
    coreInvariant: 'Stack (LIFO) vs. Heap (malloc/free) · Zero Hidden Runtime',
    fundamentals: [
      {
        title: 'Pointers & Address Arithmetic',
        detail: 'Direct virtual-address dereferencing links arrays, strings, and hardware memory-mapped I/O.',
        icon: 'memory',
      },
      {
        title: 'Manual Memory Lifetime',
        detail: 'Understanding stack frames vs. heap blocks prevents leaks, dangling pointers, and overflows.',
        icon: 'hardware',
      },
      {
        title: 'Structs, Unions & Bitwise Ops',
        detail: 'Packed byte layouts and bitmasks parse network headers, ELF binaries, and device registers.',
        icon: 'structure',
      },
      {
        title: 'POSIX & Compilation Model',
        detail: 'Preprocessing, compilation, assembly, and linking map C directly onto OS syscalls.',
        icon: 'check',
      },
    ],
  },
  cpp: {
    subjectIcon: 'cpp',
    coreInvariant: 'RAII: Resource Acquisition Is Initialization (Zero-Cost)',
    fundamentals: [
      {
        title: 'RAII & Deterministic Cleanup',
        detail: 'Destructors automatically release memory, file handles, and mutex locks at scope exit.',
        icon: 'memory',
      },
      {
        title: 'Value & Move Semantics',
        detail: 'Rvalue references transfer ownership of heap buffers without expensive deep copies.',
        icon: 'speed',
      },
      {
        title: 'Templates & Generic STL',
        detail: 'Compile-time monomorphization pairs type safety with flat vector/map/algorithm performance.',
        icon: 'structure',
      },
      {
        title: 'Atomics & Memory Order',
        detail: 'std::atomic and hardware fences build lock-free concurrency across multi-core CPUs.',
        icon: 'check',
      },
    ],
  },
  java: {
    subjectIcon: 'java',
    coreInvariant: 'Source (.java) -> Bytecode (.class) -> JVM JIT Machine Code',
    fundamentals: [
      {
        title: 'OOP & Interface Contracts',
        detail: 'Encapsulation, polymorphism, and interfaces separate API contracts from concrete implementations.',
        icon: 'structure',
      },
      {
        title: 'JVM & Garbage Collection',
        detail: 'Generational heaps (Young/Old) reclaim unreachable objects automatically with generational collectors.',
        icon: 'memory',
      },
      {
        title: 'Generics & Collections',
        detail: 'Parameterized types plus ArrayList, HashMap, and ConcurrentHashMap enforce compile-time safety.',
        icon: 'concept',
      },
      {
        title: 'Threads & Virtual Concurrency',
        detail: 'Monitors, ExecutorService, and CompletableFuture coordinate high-throughput backend tasks.',
        icon: 'speed',
      },
    ],
  },
  python: {
    subjectIcon: 'python',
    coreInvariant: 'Everything Is an Object · Duck Typing & Protocol Iteration',
    fundamentals: [
      {
        title: 'Dynamic Typing & References',
        detail: 'Variables bind names to typed objects; distinguishing mutability prevents aliasing bugs.',
        icon: 'concept',
      },
      {
        title: 'Comprehensions & Generators',
        detail: 'yield produces lazy O(1)-memory streams across massive datasets and file pipelines.',
        icon: 'memory',
      },
      {
        title: 'Data Model & Decorators',
        detail: 'Dunder protocols (__iter__, __enter__) and first-class functions enable clean context managers.',
        icon: 'structure',
      },
      {
        title: 'Asyncio & Vectorization',
        detail: 'Single-threaded event loops scale I/O while C-backed NumPy arrays speed up numerical math.',
        icon: 'speed',
      },
    ],
  },
  'data-structures': {
    subjectIcon: 'data-structures',
    coreInvariant: 'Access vs. Search vs. Insert vs. Memory Locality Tradeoff',
    fundamentals: [
      {
        title: 'Arrays, Stacks & Queues',
        detail: 'Contiguous O(1) indexed blocks vs. strict LIFO/FIFO ordering form every higher structure.',
        icon: 'memory',
      },
      {
        title: 'Trees & Self-Balancing BSTs',
        detail: 'AVL, Red-Black, and B+ trees preserve O(log n) height for ordered search and disk pages.',
        icon: 'structure',
      },
      {
        title: 'Hashing & Collision Strategy',
        detail: 'Hash functions with chaining or open addressing deliver expected O(1) key-value lookup.',
        icon: 'speed',
      },
      {
        title: 'Heaps, Tries & Graphs',
        detail: 'Priority heaps schedule tasks, tries index prefixes, and CSR/adjacency lists model networks.',
        icon: 'network',
      },
    ],
  },
  algorithms: {
    subjectIcon: 'algorithms',
    coreInvariant: 'Correctness Invariant + Optimal Substructure -> Bounded Runtime',
    fundamentals: [
      {
        title: 'Sorting & Binary Search',
        detail: 'MergeSort/QuickSort achieve O(n log n) ordering while binary search halves monotonic domains.',
        icon: 'speed',
      },
      {
        title: 'Graph Traversal (BFS / DFS)',
        detail: 'Level-order BFS finds unweighted shortest paths; DFS discovers cycles and topological order.',
        icon: 'network',
      },
      {
        title: 'Shortest Paths & MSTs',
        detail: 'Dijkstra, Bellman-Ford, Kruskal, and Prim optimize network routing and minimum-cost trees.',
        icon: 'structure',
      },
      {
        title: 'Greedy & Dynamic Programming',
        detail: 'Greedy commits locally; DP memoizes overlapping subproblems to avoid exponential recomputation.',
        icon: 'concept',
      },
    ],
  },
  daa: {
    subjectIcon: 'daa',
    coreInvariant: 'T(n) = a·T(n/b) + f(n)  |  c₁·g(n) ≤ f(n) ≤ c₂·g(n)',
    fundamentals: [
      {
        title: 'Asymptotic Notation (O, Ω, Θ)',
        detail: 'Upper, lower, and tight sandwich bounds classify growth independently of hardware speed.',
        icon: 'math',
      },
      {
        title: 'Master Theorem & Recurrences',
        detail: 'Recursion-tree balancing compares leaf branching n^(log_b a) against per-level combine cost.',
        icon: 'concept',
      },
      {
        title: 'Amortized & Flow Analysis',
        detail: 'Potential functions prove O(1) average costs; Max-Flow Min-Cut solves matching and capacity.',
        icon: 'speed',
      },
      {
        title: 'P, NP & NP-Completeness',
        detail: 'Polynomial-time reductions identify intractable problems requiring heuristics or approximation.',
        icon: 'check',
      },
    ],
  },
  'software-eng': {
    subjectIcon: 'software-eng',
    coreInvariant: 'High Cohesion + Loose Coupling + Automated Verification',
    fundamentals: [
      {
        title: 'Modularity & Clean Interfaces',
        detail: 'Small, single-responsibility modules isolate change and shrink cognitive load across teams.',
        icon: 'structure',
      },
      {
        title: 'Version Control & Trunk Workflow',
        detail: 'Atomic commits, code review, and feature branches keep production builds reproducible.',
        icon: 'concept',
      },
      {
        title: 'Testing Pyramid & TDD',
        detail: 'Unit, integration, and property tests catch regressions before bugs reach production users.',
        icon: 'check',
      },
      {
        title: 'CI/CD & Observability',
        detail: 'Automated pipelines lint, compile, benchmark, and deploy with structured error diagnostics.',
        icon: 'speed',
      },
    ],
  },
  'digital-logic': {
    subjectIcon: 'digital-logic',
    coreInvariant: 'Combinational: Y = f(X)  |  Sequential: Q(next) = δ(Q, X, CLK)',
    fundamentals: [
      {
        title: 'Boolean Algebra & Universal Gates',
        detail: 'De Morgan’s laws simplify logic; NAND and NOR gates alone synthesize any Boolean function.',
        icon: 'math',
      },
      {
        title: 'K-Maps & Minimization',
        detail: 'Karnaugh maps eliminate redundant literals to reduce silicon gate count and propagation delay.',
        icon: 'speed',
      },
      {
        title: 'Combinational Building Blocks',
        detail: 'Multiplexers, decoders, full adders, and carry-lookahead ALUs compute within one clock cycle.',
        icon: 'hardware',
      },
      {
        title: 'Flip-Flops & State Machines',
        detail: 'Edge-triggered D flip-flops add clock memory, forming Mealy and Moore sequential controllers.',
        icon: 'check',
      },
    ],
  },
  coa: {
    subjectIcon: 'coa',
    coreInvariant: 'CPU Time = Instruction Count × CPI × Clock Cycle Time',
    fundamentals: [
      {
        title: 'ISA & Binary Encoding',
        detail: 'RISC load-store instructions define registers, addressing modes, and two’s-complement math.',
        icon: 'hardware',
      },
      {
        title: '5-Stage Datapath & Control',
        detail: 'IF, ID, EX, MEM, and WB overlap multiple instructions simultaneously to raise throughput.',
        icon: 'speed',
      },
      {
        title: 'Pipeline Hazards & Forwarding',
        detail: 'Bypass paths resolve RAW data dependencies; interlocks and branch prediction curb control stalls.',
        icon: 'structure',
      },
      {
        title: 'Memory Hierarchy & Caches',
        detail: 'SRAM L1/L2 caches exploit spatial and temporal locality to bridge the CPU–DRAM speed gap.',
        icon: 'memory',
      },
    ],
  },
  'comp-arch': {
    subjectIcon: 'comp-arch',
    coreInvariant: 'ILP + DLP + TLP Balanced Under Power & Thermal Envelopes',
    fundamentals: [
      {
        title: 'Superscalar Out-of-Order Core',
        detail: 'Register renaming and reorder buffers execute independent instructions around cache misses.',
        icon: 'speed',
      },
      {
        title: 'Speculative Branch Prediction',
        detail: 'TAGE/BTB predictors guess jump targets ahead of resolution to keep wide pipelines fed.',
        icon: 'hardware',
      },
      {
        title: 'Cache Coherence (MESI)',
        detail: 'Snooping and directory protocols ensure every CPU core observes a consistent view of memory.',
        icon: 'memory',
      },
      {
        title: 'SIMD & GPU Accelerators',
        detail: 'Wide vector lanes and SIMT warps multiply FLOPS per watt for matrix and media kernels.',
        icon: 'check',
      },
    ],
  },
  os: {
    subjectIcon: 'os',
    coreInvariant: 'CPU Virtualization + Memory Virtualization + Concurrency + I/O',
    fundamentals: [
      {
        title: 'Processes, Threads & Scheduling',
        detail: 'Context switching and CFS time-sharing multiplex finite CPU cores fairly across tasks.',
        icon: 'speed',
      },
      {
        title: 'Virtual Memory & Page Tables',
        detail: 'Multi-level radix page tables and hardware TLBs isolate private process address spaces.',
        icon: 'memory',
      },
      {
        title: 'Synchronization & Deadlock',
        detail: 'Mutexes, condition variables, and lock ordering prevent race conditions and Coffman deadlocks.',
        icon: 'security',
      },
      {
        title: 'VFS & Crash-Safe Storage',
        detail: 'Inodes, page caches, and journaling file systems preserve data integrity across power loss.',
        icon: 'hardware',
      },
    ],
  },
  dbms: {
    subjectIcon: 'dbms',
    coreInvariant: 'ACID Guarantees · Relational Algebra · 4KB Slotted Pages',
    fundamentals: [
      {
        title: 'Relational Model & SQL',
        detail: 'Selection, projection, and joins map declarative queries onto algebraic execution plans.',
        icon: 'structure',
      },
      {
        title: 'Normalization & B+ Tree Indexes',
        detail: 'Functional dependencies eliminate update anomalies while B+ trees enable fast range scans.',
        icon: 'speed',
      },
      {
        title: 'Transactions & MVCC',
        detail: 'Serializability and snapshot isolation let concurrent readers and writers proceed safely.',
        icon: 'memory',
      },
      {
        title: 'Write-Ahead Logging (ARIES)',
        detail: 'Sequential redo/undo log records guarantee atomicity and durability after crashes.',
        icon: 'check',
      },
    ],
  },
  'parallel-computing': {
    subjectIcon: 'parallel-computing',
    coreInvariant: 'Amdahl Speedup ≤ 1 / ((1 - p) + p / N)',
    fundamentals: [
      {
        title: 'Amdahl vs. Gustafson Scaling',
        detail: 'Serial fractions cap fixed-problem speedup while scaled workloads utilize massive core counts.',
        icon: 'math',
      },
      {
        title: 'Shared Memory & False Sharing',
        detail: 'OpenMP threads share address space; padding prevents cache-line ping-pong across cores.',
        icon: 'memory',
      },
      {
        title: 'Message Passing (MPI)',
        detail: 'Broadcast, scatter/gather, and AllReduce coordinate distributed clusters with zero shared RAM.',
        icon: 'network',
      },
      {
        title: 'GPU Kernels & Barriers',
        detail: 'Coalesced global memory loads and warp-aligned branching unlock thousands of ALU threads.',
        icon: 'speed',
      },
    ],
  },
  'distributed-systems': {
    subjectIcon: 'distributed-systems',
    coreInvariant: 'CAP: During a Partition, Choose Consistency (CP) or Availability (AP)',
    fundamentals: [
      {
        title: 'Logical Clocks & Ordering',
        detail: 'Lamport timestamps and vector clocks establish causal happens-before order without synced clocks.',
        icon: 'concept',
      },
      {
        title: 'Consensus (Raft & Paxos)',
        detail: 'Quorum voting and monotonic terms elect a single leader despite crashed nodes and packet drops.',
        icon: 'check',
      },
      {
        title: 'Replication & Partitioning',
        detail: 'Consistent hashing shards keys smoothly across nodes while quorums replicate state safely.',
        icon: 'network',
      },
      {
        title: 'Idempotency & Fault Recovery',
        detail: 'Retries with idempotency keys and leases handle partial failures and split-brain hazards.',
        icon: 'security',
      },
    ],
  },
  toc: {
    subjectIcon: 'toc',
    coreInvariant: 'Regular (DFA) ⊂ Context-Free (PDA) ⊂ Decidable (TM) ⊂ RE',
    fundamentals: [
      {
        title: 'Finite Automata (DFA / NFA)',
        detail: 'Memoryless state machines recognize regular expressions in linear O(n) single-pass scans.',
        icon: 'speed',
      },
      {
        title: 'Context-Free Grammars & PDAs',
        detail: 'Adding a single stack parses nested parentheses, expressions, and programming language syntax.',
        icon: 'structure',
      },
      {
        title: 'Turing Machines & Church-Turing',
        detail: 'An unbounded tape models every computable algorithm across modern electronic computers.',
        icon: 'concept',
      },
      {
        title: 'Decidability & Halting Problem',
        detail: 'Diagonalization proves fundamental limits: no program can decide halting for all arbitrary code.',
        icon: 'math',
      },
    ],
  },
  'compiler-design': {
    subjectIcon: 'compiler-design',
    coreInvariant: 'Tokens -> AST -> Typed SSA IR -> Machine Code',
    fundamentals: [
      {
        title: 'Lexing & Parsing',
        detail: 'DFA scanners emit tokens; LL/LR/Pratt parsers turn flat tokens into hierarchical syntax trees.',
        icon: 'structure',
      },
      {
        title: 'Semantic & Type Analysis',
        detail: 'Symbol tables resolve lexical scopes and verify type invariants prior to code generation.',
        icon: 'check',
      },
      {
        title: 'SSA Intermediate Form',
        detail: 'Single-assignment variables and phi nodes make constant folding and dead-code removal clean.',
        icon: 'concept',
      },
      {
        title: 'Register Allocation & Codegen',
        detail: 'Interference graph coloring maps virtual temps onto physical CPU registers and instructions.',
        icon: 'hardware',
      },
    ],
  },
  'computer-networks': {
    subjectIcon: 'computer-networks',
    coreInvariant: 'Encapsulation: Application -> TCP/UDP -> IP -> Ethernet Frame',
    fundamentals: [
      {
        title: 'Layered Protocol Stack',
        detail: 'Separating physical links, IP routing, and transport streams lets each layer evolve independently.',
        icon: 'structure',
      },
      {
        title: 'IP Addressing & Longest-Prefix',
        detail: 'CIDR subnets, ARP, and BGP/OSPF routing tables forward packets hop-by-hop across networks.',
        icon: 'network',
      },
      {
        title: 'Reliable TCP & Congestion Control',
        detail: 'Sequence numbers, cumulative ACKs, and AIMD windows turn lossy IP packets into ordered streams.',
        icon: 'speed',
      },
      {
        title: 'DNS, HTTP & TLS',
        detail: 'Hierarchical name resolution and encrypted transport sockets underpin modern web traffic.',
        icon: 'security',
      },
    ],
  },
  'info-theory': {
    subjectIcon: 'info-theory',
    coreInvariant: 'H(X) = -∑ p(x)·log₂ p(x)  |  C = B·log₂(1 + SNR)',
    fundamentals: [
      {
        title: 'Shannon Entropy',
        detail: 'Entropy quantifies average surprise per symbol and sets the hard lower bound on compression.',
        icon: 'math',
      },
      {
        title: 'Lossless Prefix Coding',
        detail: 'Huffman and arithmetic encoders assign shorter bitstrings to frequent symbols cleanly.',
        icon: 'speed',
      },
      {
        title: 'Channel Capacity Theorem',
        detail: 'Noisy links can transmit arbitrarily reliably below capacity C using structured redundancy.',
        icon: 'network',
      },
      {
        title: 'Error-Correcting Codes',
        detail: 'Hamming distance, parity checks, and Reed-Solomon codes detect and repair flipped bits.',
        icon: 'check',
      },
    ],
  },
  cryptography: {
    subjectIcon: 'cryptography',
    coreInvariant: 'Confidentiality + Integrity + Authenticity (Kerckhoffs Principle)',
    fundamentals: [
      {
        title: 'Symmetric Authenticated Encryption',
        detail: 'AES-GCM and ChaCha20-Poly1305 protect both secrecy and tamper detection with shared keys.',
        icon: 'security',
      },
      {
        title: 'Asymmetric Key Exchange & Signatures',
        detail: 'Diffie-Hellman and Ed25519 establish shared secrets and verify identity over untrusted links.',
        icon: 'network',
      },
      {
        title: 'Cryptographic Hash Functions',
        detail: 'Collision-resistant SHA digests power Merkle trees, password KDFs, and integrity checks.',
        icon: 'math',
      },
      {
        title: 'Systems & Binary Hardening',
        detail: 'ASLR, stack canaries, non-executable pages, and TLS 1.3 close classic exploit classes.',
        icon: 'check',
      },
    ],
  },
};
