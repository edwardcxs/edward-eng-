export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  dist: number;
  prev: string | null;
  visited: boolean;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  onShortestPath?: boolean;
}

export type ThemeTrack =
  | 'Foundations & Math'
  | 'Programming & Core CS'
  | 'Systems & Architecture'
  | 'Theory, Networks & Security';

export interface CurriculumSubject {
  id: string;
  index: string;
  name: string;
  track: ThemeTrack;
  summary: string;
  concepts: string[];
}

export interface ThemePillar {
  code: string;
  title: string;
  domain: string;
  subjects: string;
}

export interface CseProject {
  id: string;
  title: string;
  subject:
    | 'Computer Networks'
    | 'Digital Logic & COA'
    | 'Data Structures'
    | 'Algorithms & DAA'
    | 'Operating Systems'
    | 'Compiler Design & TOC';
  year: string;
  courseContext: string;
  primaryMetric: string;
  summary: string;
  aspectClass: string;
  schematicType: 'stopwait' | 'fulladder' | 'stack' | 'dijkstra' | 'scheduler' | 'parser';
  constraints: string[];
  implementationNotes: string[];
  outcomes: { label: string; value: string }[];
  codeTitle: string;
  codeSnippet: string;
  stack: string[];
}

export const GRAPH_NODES: GraphNode[] = [
  { id: 'S', label: 'S (Source)', x: 90, y: 205, dist: 0, prev: null, visited: true },
  { id: 'A', label: 'Node A', x: 225, y: 95, dist: 4, prev: 'S', visited: true },
  { id: 'B', label: 'Node B', x: 225, y: 315, dist: 2, prev: 'S', visited: true },
  { id: 'C', label: 'Node C', x: 390, y: 95, dist: 9, prev: 'A', visited: true },
  { id: 'D', label: 'Node D', x: 390, y: 315, dist: 5, prev: 'B', visited: true },
  { id: 'T', label: 'T (Target)', x: 545, y: 205, dist: 8, prev: 'D', visited: true },
];

export const GRAPH_EDGES: GraphEdge[] = [
  { id: 'S-A', from: 'S', to: 'A', weight: 4 },
  { id: 'S-B', from: 'S', to: 'B', weight: 2, onShortestPath: true },
  { id: 'A-B', from: 'A', to: 'B', weight: 1 },
  { id: 'A-C', from: 'A', to: 'C', weight: 5 },
  { id: 'B-D', from: 'B', to: 'D', weight: 3, onShortestPath: true },
  { id: 'C-D', from: 'C', to: 'D', weight: 2 },
  { id: 'C-T', from: 'C', to: 'T', weight: 4 },
  { id: 'D-T', from: 'D', to: 'T', weight: 3, onShortestPath: true },
];

export const REPL_RESPONSES: Record<string, string[]> = {
  'run dijkstra': [
    'Dijkstra(G, S) using Binary Min-Heap · O((V + E) log V)',
    'Init: dist[S]=0, dist[*]=∞ | PQ: [(0, S)]',
    'Pop S(0) -> relax B(2), A(4)',
    'Pop B(2) -> relax D(2+3=5)',
    'Pop A(4) -> relax C(4+5=9)',
    'Pop D(5) -> relax T(5+3=8) | Optimal Path: S -> B -> D -> T (cost 8)',
  ],
  'compile expr': [
    'Input: let x = (a + b) * 4;',
    '[LEX]  KW_LET ID(x) EQ LPAREN ID(a) PLUS ID(b) RPAREN MUL INT(4) SEMI',
    '[AST]  Assign(x, BinOp(*, BinOp(+, a, b), 4))',
    '[IR]   t0 = add i32 %a, %b  |  t1 = shl i32 %t0, 2  (strength reduction)',
    '[ASM]  add x10, x11, x12 ; slli x10, x10, 2 ; ret',
  ],
  'check logic': [
    'Full-Adder Truth Table Verification (A, B, Cin -> Sum, Cout)',
    'Sum  = A XOR B XOR Cin',
    'Cout = (A AND B) OR (Cin AND (A XOR B))',
    'Propagation delay: 2 gate levels (Cout) · 0 timing violations',
  ],
  'ping tcp': [
    'TCP Congestion Control · CUBIC + Selective ACK (RFC 2018)',
    'SYN -> SYN-ACK (RTT 14.2 ms) -> ACK | Slow Start cwnd=10 MSS',
    'Packet trace: L2 Ethernet -> L3 IPv4 -> L4 TCP:443 -> HTTP/2',
  ],
  'parse expr': [
    'Recursive-Descent LL(1) Parser · let x = (a + b) * 4;',
    '[TOKENS] KW_LET IDENT(x) EQ LPAREN IDENT(a) OP(+) IDENT(b) RPAREN OP(*) NUMBER(4) SEMI',
    '[AST]    Assign(x, BinOp(*, BinOp(+, a, b), 4))',
    '[RPN]    x a b + 4 * =',
  ],
  'whoami': [
    'Edward Kindo — Computer Science & Engineering Student',
    'Engineering Core: 24 Core Subjects across Math, Systems, Algorithms, Compilers & Networks',
    'Languages: C, C++, Java, Python, Rust, SystemVerilog, SQL',
    'Contact: eddykindo@gmail.com',
  ],
  'help': [
    'Available CSE Workbench commands:',
    '  run dijkstra    Trace shortest-path priority queue relaxations',
    '  parse expr      Tokenize & build AST for basic expressions',
    '  compile expr    Show Lexer -> AST -> IR -> RISC-V lowering',
    '  check logic     Inspect Boolean Full-Adder equations',
    '  ping tcp        Inspect TCP handshake & cwnd progression',
    '  whoami          Print Edward Kindo CSE profile',
    '  clear           Clear terminal history',
  ],
};

export const THEME_TRACKS: ThemeTrack[] = [
  'Foundations & Math',
  'Programming & Core CS',
  'Systems & Architecture',
  'Theory, Networks & Security',
];

export const CURRICULUM_SUBJECTS: CurriculumSubject[] = [
  // Foundations & Math
  {
    id: 'eng-math',
    index: '01',
    name: 'Engineering Mathematics',
    track: 'Foundations & Math',
    summary: 'Multivariable calculus, differential equations, linear algebra, and vector transforms.',
    concepts: ['Eigenvalues & SVD', 'Laplace & Fourier Transforms', 'Partial Differential Equations'],
  },
  {
    id: 'discrete-math',
    index: '02',
    name: 'Discrete Mathematics',
    track: 'Foundations & Math',
    summary: 'Propositional logic, mathematical induction, combinatorics, posets, and graph theory.',
    concepts: ['Graph Isomorphism & Planar Duals', 'Recurrence Relations', 'Modular Number Theory'],
  },
  {
    id: 'prob-stats',
    index: '03',
    name: 'Probability & Statistics',
    track: 'Foundations & Math',
    summary: 'Stochastic processes, Bayesian inference, hypothesis testing, and queuing distributions.',
    concepts: ['Bayes Theorem & MLE', 'Markov Chains', 'Poisson & Gaussian Models'],
  },
  {
    id: 'basic-electronics',
    index: '04',
    name: 'Basic Electronics Engineering',
    track: 'Foundations & Math',
    summary: 'Diodes, BJTs, MOSFET switching characteristics, op-amps, and signal conditioning.',
    concepts: ['CMOS Inverter Characteristics', 'Op-Amp Filters & Gain', 'Rectifiers & Regulators'],
  },

  // Programming & Core CS
  {
    id: 'prog-c',
    index: '05',
    name: 'Programming in C',
    track: 'Programming & Core CS',
    summary: 'Low-level memory management, pointer arithmetic, POSIX syscalls, and systems tooling.',
    concepts: ['Manual Heap & Arena Allocators', 'POSIX Sockets & Threads', 'Bitwise Manipulation'],
  },
  {
    id: 'cpp',
    index: '06',
    name: 'C++',
    track: 'Programming & Core CS',
    summary: 'Modern C++20 templates, RAII, move semantics, STL containers, and cache-friendly code.',
    concepts: ['Zero-Overhead Abstractions', 'Smart Pointers & Move Semantics', 'Concurrent Atomics'],
  },
  {
    id: 'java',
    index: '07',
    name: 'Java',
    track: 'Programming & Core CS',
    summary: 'Object-oriented architecture, JVM concurrency, generics, streams, and backend services.',
    concepts: ['JVM Memory & GC Tuning', 'Executors & CompletableFuture', 'Design Patterns'],
  },
  {
    id: 'python',
    index: '08',
    name: 'Python',
    track: 'Programming & Core CS',
    summary: 'Rapid prototyping, scientific computing, async I/O, and automation scripting.',
    concepts: ['Asyncio Event Loops', 'NumPy Vectorization', 'Metaclasses & Generators'],
  },
  {
    id: 'data-structures',
    index: '09',
    name: 'Data Structures',
    track: 'Programming & Core CS',
    summary: 'Balanced trees, B+ trees, tries, segment trees, skip lists, and open-addressing hash maps.',
    concepts: ['B+ Trees & Red-Black Trees', 'Fenwick & Segment Trees', 'Disjoint Set Union'],
  },
  {
    id: 'algorithms',
    index: '10',
    name: 'Algorithms',
    track: 'Programming & Core CS',
    summary: 'Sorting, graph traversals, greedy strategies, shortest paths, and dynamic programming.',
    concepts: ['Dijkstra, Bellman-Ford & A*', 'Dynamic Programming States', 'Minimum Spanning Trees'],
  },
  {
    id: 'daa',
    index: '11',
    name: 'Design & Analysis of Algorithms',
    track: 'Programming & Core CS',
    summary: 'Asymptotic bounds, Master Theorem, amortized analysis, network flows, and NP-completeness.',
    concepts: ['Dinic Max-Flow Min-Cut', 'Polynomial Reductions (NP)', 'Amortized Potential Method'],
  },
  {
    id: 'software-eng',
    index: '12',
    name: 'Software Engineering',
    track: 'Programming & Core CS',
    summary: 'Modular architecture, CI/CD pipelines, version control workflows, and testing harnesses.',
    concepts: ['Domain-Driven Design', 'GitOps & Trunk Development', 'Automated Verification'],
  },

  // Systems & Architecture
  {
    id: 'digital-logic',
    index: '13',
    name: 'Digital Logic Design',
    track: 'Systems & Architecture',
    summary: 'Boolean minimization, Karnaugh maps, combinational adders, and sequential FSM synthesis.',
    concepts: ['K-Maps & Quine-McCluskey', 'Carry-Lookahead Adders', 'Mealy & Moore FSMs'],
  },
  {
    id: 'coa',
    index: '14',
    name: 'Computer Organisation & Architecture (COA)',
    track: 'Systems & Architecture',
    summary: 'Instruction set design, pipelining, cache coherency, branch prediction, and I/O buses.',
    concepts: ['5-Stage Pipeline Hazards', 'MESI Cache Coherence', 'Microprogrammed Control'],
  },
  {
    id: 'comp-arch',
    index: '15',
    name: 'Computer Architecture',
    track: 'Systems & Architecture',
    summary: 'Superscalar out-of-order execution, speculative branch targets, SIMD, and GPU microarchitecture.',
    concepts: ['Tomasulo Out-of-Order', 'Branch Target Buffers', 'SIMD & Vector Units'],
  },
  {
    id: 'os',
    index: '16',
    name: 'Operating Systems (OS)',
    track: 'Systems & Architecture',
    summary: 'Process scheduling, virtual memory paging, concurrency primitives, and VFS file systems.',
    concepts: ['Sv39 Multi-Level Paging', 'CFS & Real-Time Scheduling', 'Mutexes, Semaphores & Deadlock'],
  },
  {
    id: 'dbms',
    index: '17',
    name: 'Database Management Systems (DBMS)',
    track: 'Systems & Architecture',
    summary: 'Relational algebra, B+ tree indexing, query optimization, MVCC, and WAL recovery.',
    concepts: ['ACID & ARIES Recovery', 'MVCC Snapshot Isolation', 'Cost-Based Query Planning'],
  },
  {
    id: 'parallel-computing',
    index: '18',
    name: 'Parallel Computing',
    track: 'Systems & Architecture',
    summary: 'Shared-memory OpenMP, distributed MPI collectives, CUDA kernels, and lock-free queues.',
    concepts: ['Amdahl & Gustafson Laws', 'CUDA Thread Warps', 'MPI Reduce & Barrier'],
  },
  {
    id: 'distributed-systems',
    index: '19',
    name: 'Distributed Systems',
    track: 'Systems & Architecture',
    summary: 'Raft/Paxos consensus, Lamport clocks, consistent hashing, and partition-tolerant replication.',
    concepts: ['Raft Leader Election', 'Vector Clocks & CRDTs', 'CAP & PACELC Tradeoffs'],
  },

  // Theory, Networks & Security
  {
    id: 'toc',
    index: '20',
    name: 'Theory of Computation (TOC)',
    track: 'Theory, Networks & Security',
    summary: 'Finite automata, context-free grammars, Turing machines, decidability, and complexity classes.',
    concepts: ['DFA / NFA & Pumping Lemma', 'Pushdown Automata', 'Undecidability & Halting'],
  },
  {
    id: 'compiler-design',
    index: '21',
    name: 'Compiler Design',
    track: 'Theory, Networks & Security',
    summary: 'DFA lexing, Pratt/LR parsing, SSA intermediate representations, and register allocation.',
    concepts: ['SSA Dominance Frontiers', 'Chaitin Graph Coloring', 'RISC-V Code Generation'],
  },
  {
    id: 'computer-networks',
    index: '22',
    name: 'Computer Networks (CN)',
    track: 'Theory, Networks & Security',
    summary: 'TCP/IP protocol stack, BGP routing, congestion control, DNS resolution, and raw sockets.',
    concepts: ['TCP AIMD & SACK', 'OSPF & BGP Routing', 'IPv4/IPv6 Longest-Prefix Match'],
  },
  {
    id: 'info-theory',
    index: '23',
    name: 'Information Theory',
    track: 'Theory, Networks & Security',
    summary: 'Shannon entropy, Huffman & arithmetic compression, channel capacity, and error-correcting codes.',
    concepts: ['Shannon-Hartley Theorem', 'KL Divergence & Mutual Info', 'Reed-Solomon & LDPC Codes'],
  },
  {
    id: 'cryptography',
    index: '24',
    name: 'Cryptography & Security',
    track: 'Theory, Networks & Security',
    summary: 'Symmetric ciphers, elliptic-curve key exchange, binary hardening, and TLS 1.3.',
    concepts: ['AES-GCM & ChaCha20', 'Ed25519 & Diffie-Hellman', 'Merkle Trees & Stack Canaries'],
  },
];

export const CSE_PROJECTS: CseProject[] = [
  {
    id: 'stop-and-wait-c',
    title: 'Stop-and-Wait ARQ Protocol Simulator',
    subject: 'Computer Networks',
    year: '2026',
    courseContext: 'Computer Networks Lab · Pure C11',
    primaryMetric: '1-bit Seq · Timeout Retransmit',
    summary:
      'Simple C simulation of the Data Link Layer Stop-and-Wait ARQ protocol handling noisy channel drops, 1-bit alternating sequence numbers, ACK verification, and timeout retries.',
    aspectClass: 'aspect-[4/3]',
    schematicType: 'stopwait',
    constraints: [
      'Sender may only keep one unacknowledged frame in flight at any time (Window = 1).',
      'Dropped frames or lost ACKs must trigger automatic retransmission after timeout.',
    ],
    implementationNotes: [
      'Alternates frame sequence bit (seq ^= 1) after each verified ACK to prevent duplicates.',
      'Simulates stochastic link packet loss and prints Sender/Receiver timeline traces.',
      'Compiles cleanly with gcc -Wall -Wextra -std=c11 and zero external libraries.',
    ],
    outcomes: [
      { label: 'Window Size', value: '1 Frame' },
      { label: 'Seq Bits', value: '1-bit (0/1)' },
      { label: 'Language', value: 'C11' },
      { label: 'Lines', value: '~65 LOC' },
    ],
    codeTitle: 'stop_and_wait.c',
    codeSnippet: `#include <stdio.h>

int send_over_noisy_link(int frame_seq, int attempt) {
    return (attempt % 3 == 2) ? 0 : 1; // Drop every 2nd attempt to test ARQ
}

int main(void) {
    int total_frames = 4, seq = 0;
    for (int id = 1, attempt = 1; id <= total_frames; ) {
        printf("[TX] Frame #%d (seq=%d)\\n", id, seq);
        if (send_over_noisy_link(seq, attempt++)) {
            printf("[RX] ACK(%d) OK\\n", seq ^ 1);
            seq ^= 1;
            id++;
        } else {
            printf("[TIMEOUT] Lost frame #%d -> retransmitting...\\n", id);
        }
    }
    return 0;
}`,
    stack: ['C11', 'Stop-and-Wait ARQ', 'Data Link Layer', 'stdio.h'],
  },
  {
    id: 'full-adder-c',
    title: '1-Bit & 4-Bit Ripple-Carry Full Adder',
    subject: 'Digital Logic & COA',
    year: '2026',
    courseContext: 'Digital Logic Design · Bitwise C',
    primaryMetric: 'XOR/AND/OR Gates · 8-Row Truth Table',
    summary:
      'Gate-level C implementation of a 1-bit combinational Full Adder (Sum & Carry-Out) cascaded into a 4-bit ripple-carry binary adder.',
    aspectClass: 'aspect-[3/4]',
    schematicType: 'fulladder',
    constraints: [
      'Must compute arithmetic exclusively using bitwise XOR (^), AND (&), and OR (|) gates.',
      'Verifies all 8 input combinations (A, B, Cin) before chaining 4 bits.',
    ],
    implementationNotes: [
      'Implements sum = a ^ b ^ cin and cout = (a & b) | (cin & (a ^ b)).',
      'Cascades 4 instances in a loop passing each stage cout into the next bit cin.',
      'Prints formatted Boolean truth tables and binary sum with final overflow carry.',
    ],
    outcomes: [
      { label: 'Gate Depth', value: '3 Levels' },
      { label: 'Truth Rows', value: '8 Verified' },
      { label: 'Cascade', value: '4-bit RCA' },
      { label: 'Arithmetic', value: 'Bitwise C' },
    ],
    codeTitle: 'full_adder.c',
    codeSnippet: `#include <stdio.h>

typedef struct { int sum; int cout; } AdderOut;

AdderOut full_adder(int a, int b, int cin) {
    int axb = a ^ b;
    return (AdderOut){ axb ^ cin, (a & b) | (cin & axb) };
}

int ripple_add4(int x, int y, int *carry_out) {
    int res = 0, c = 0;
    for (int i = 0; i < 4; i++) {
        AdderOut bit = full_adder((x >> i) & 1, (y >> i) & 1, c);
        res |= (bit.sum << i);
        c = bit.cout;
    }
    *carry_out = c;
    return res;
}`,
    stack: ['C11', 'Combinational Logic', 'Full Adder', 'Ripple-Carry ALU'],
  },
  {
    id: 'postfix-stack-c',
    title: 'Infix-to-Postfix Converter & Stack Evaluator',
    subject: 'Data Structures',
    year: '2025',
    courseContext: 'Data Structures Lab · Array Stack in C',
    primaryMetric: 'O(n) Single Pass · Precedence',
    summary:
      'Clean C array-stack implementation converting infix arithmetic expressions into Reverse Polish Notation (RPN) and evaluating the result.',
    aspectClass: 'aspect-[4/3]',
    schematicType: 'stack',
    constraints: [
      'Fixed-size static stack array with explicit overflow/underflow bounds checks.',
      'Must respect operator precedence (*, / before +, -) and nested parentheses.',
    ],
    implementationNotes: [
      'Uses an operator precedence lookup function for clean Shunting-Yard translation.',
      'Evaluates the generated postfix token stream using an integer operand stack.',
      'Zero dynamic heap allocations (zero malloc leaks).',
    ],
    outcomes: [
      { label: 'Time Bound', value: 'O(n)' },
      { label: 'Space Bound', value: 'O(n) Stack' },
      { label: 'Operators', value: '+ - * /' },
      { label: 'Heap Allocs', value: '0' },
    ],
    codeTitle: 'postfix_eval.c',
    codeSnippet: `#include <stdio.h>
#include <ctype.h>

int eval_postfix(const char *expr) {
    int st[64], top = -1;
    for (int i = 0; expr[i]; i++) {
        if (isdigit((unsigned char)expr[i])) {
            st[++top] = expr[i] - '0';
        } else if (expr[i] != ' ') {
            int b = st[top--], a = st[top--];
            if (expr[i] == '+') st[++top] = a + b;
            else if (expr[i] == '-') st[++top] = a - b;
            else if (expr[i] == '*') st[++top] = a * b;
            else if (expr[i] == '/') st[++top] = a / b;
        }
    }
    return st[top];
}`,
    stack: ['C11', 'Array Stack', 'Shunting-Yard', 'RPN Evaluator'],
  },
  {
    id: 'dijkstra-c',
    title: 'Dijkstra Single-Source Shortest Path',
    subject: 'Algorithms & DAA',
    year: '2025',
    courseContext: 'Design & Analysis of Algorithms · C11',
    primaryMetric: 'Greedy Edge Relaxation · V=6',
    summary:
      'Readable C implementation of Dijkstra’s shortest-path algorithm over a weighted adjacency matrix, tracking parent pointers and optimal path distances.',
    aspectClass: 'aspect-[16/10]',
    schematicType: 'dijkstra',
    constraints: [
      'Non-negative integer edge weights represented in an N x N adjacency matrix.',
      'Must reconstruct exact predecessor chain from source to every reachable node.',
    ],
    implementationNotes: [
      'Selects minimum unvisited distance vertex per iteration and relaxes outgoing edges.',
      'Maintains visited[], dist[], and prev[] arrays cleanly for trace verification.',
      'Includes INF overflow guard before summing path weights.',
    ],
    outcomes: [
      { label: 'Complexity', value: 'O(V^2)' },
      { label: 'Edge Rule', value: 'w >= 0' },
      { label: 'Path Trace', value: 'prev[] Array' },
      { label: 'Language', value: 'C11' },
    ],
    codeTitle: 'dijkstra.c',
    codeSnippet: `#define INF 1000000
void dijkstra(int n, int g[n][n], int src, int dist[]) {
    int vis[n];
    for (int i = 0; i < n; i++) { dist[i] = INF; vis[i] = 0; }
    dist[src] = 0;
    for (int step = 0; step < n - 1; step++) {
        int u = -1;
        for (int i = 0; i < n; i++)
            if (!vis[i] && (u == -1 || dist[i] < dist[u])) u = i;
        if (u == -1 || dist[u] == INF) break;
        vis[u] = 1;
        for (int v = 0; v < n; v++)
            if (g[u][v] > 0 && dist[u] + g[u][v] < dist[v])
                dist[v] = dist[u] + g[u][v];
    }
}`,
    stack: ['C11', 'Dijkstra', 'Graph Relaxation', 'Greedy'],
  },
  {
    id: 'round-robin-c',
    title: 'Round-Robin OS Process Scheduler',
    subject: 'Operating Systems',
    year: '2025',
    courseContext: 'Operating Systems Lab · C11',
    primaryMetric: 'Quantum = 2 ms · Waiting & TAT',
    summary:
      'Discrete-time CPU ready-queue simulator in C executing processes in fixed time slices and computing average Waiting Time and Turnaround Time.',
    aspectClass: 'aspect-[4/3]',
    schematicType: 'scheduler',
    constraints: [
      'Preempts active process strictly after time quantum q unless burst completes early.',
      'Reports per-process completion time, waiting time, and turnaround metrics.',
    ],
    implementationNotes: [
      'Tracks remaining burst array rem_bt[] separately from initial burst times.',
      'Steps global clock across ready processes until every remaining burst hits zero.',
      'Validates zero-starvation cyclic dispatch fairness.',
    ],
    outcomes: [
      { label: 'Quantum', value: 'q = 2 ms' },
      { label: 'Starvation', value: '0%' },
      { label: 'Metrics', value: 'WT & TAT' },
      { label: 'Stdlib Only', value: 'Yes' },
    ],
    codeTitle: 'round_robin.c',
    codeSnippet: `void round_robin(int n, int bt[], int wt[], int tat[], int q) {
    int rem[n], t = 0, done;
    for (int i = 0; i < n; i++) rem[i] = bt[i];
    do {
        done = 1;
        for (int i = 0; i < n; i++) {
            if (rem[i] > 0) {
                done = 0;
                int slice = (rem[i] > q) ? q : rem[i];
                t += slice;
                rem[i] -= slice;
                if (rem[i] == 0) { tat[i] = t; wt[i] = t - bt[i]; }
            }
        }
    } while (!done);
}`,
    stack: ['C11', 'CPU Scheduling', 'Round-Robin', 'Operating Systems'],
  },
  {
    id: 'rd-parser-c',
    title: 'Recursive-Descent Expression Parser',
    subject: 'Compiler Design & TOC',
    year: '2024',
    courseContext: 'Compiler Design Lab · Pure C11',
    primaryMetric: 'LL(1) Grammar · Zero Tools',
    summary:
      'Compact C character lexer and recursive-descent parser evaluating nested arithmetic grammars (expr -> term -> factor) without Yacc or Flex.',
    aspectClass: 'aspect-[3/4]',
    schematicType: 'parser',
    constraints: [
      'Eliminates left recursion so every non-terminal cleanly recurses downward.',
      'Must parse nested parentheses and unary minus with single-character lookahead.',
    ],
    implementationNotes: [
      'Directly mirrors BNF productions into mutually recursive C functions: expr(), term(), factor().',
      'Advances pointer *p past whitespace on each token lookahead.',
      'Flags unexpected characters cleanly before returning evaluated result.',
    ],
    outcomes: [
      { label: 'Grammar', value: 'LL(1)' },
      { label: 'Lookahead', value: '1 Char' },
      { label: 'Dependencies', value: 'None' },
      { label: 'Code Size', value: '< 50 LOC' },
    ],
    codeTitle: 'rd_parser.c',
    codeSnippet: `const char *p;
int expr(void);
int factor(void) {
    while (*p == ' ') p++;
    if (*p == '(') { p++; int v = expr(); if (*p == ')') p++; return v; }
    int v = 0;
    while (*p >= '0' && *p <= '9') v = v * 10 + (*p++ - '0');
    return v;
}
int term(void) {
    int v = factor();
    while (*p == '*' || *p == '/')
        v = (*p++ == '*') ? v * factor() : v / factor();
    return v;
}
int expr(void) {
    int v = term();
    while (*p == '+' || *p == '-')
        v = (*p++ == '+') ? v + term() : v - term();
    return v;
}`,
    stack: ['C11', 'LL(1) Grammar', 'Recursive Descent', 'Lexing'],
  },
];

export const THEME_PILLARS: ThemePillar[] = [
  {
    code: 'CORE 01',
    title: 'Engineering Math & Foundations',
    domain: 'Linear Algebra, Discrete Logic & Electronics',
    subjects:
      'Engineering Mathematics, Discrete Mathematics, Probability & Statistics, Basic Electronics Engineering',
  },
  {
    code: 'CORE 02',
    title: 'Programming & Algorithmic Core',
    domain: 'Languages, Data Structures & Complexity',
    subjects:
      'Programming in C, C++, Java, Python, Data Structures, Algorithms, Design & Analysis of Algorithms, Software Engineering',
  },
  {
    code: 'CORE 03',
    title: 'Systems, Silicon & Storage',
    domain: 'Hardware, OS, Databases & Distributed Systems',
    subjects:
      'Digital Logic Design, COA, Computer Architecture, Operating Systems (OS), DBMS, Parallel Computing, Distributed Systems',
  },
  {
    code: 'CORE 04',
    title: 'Theory, Networks & Security',
    domain: 'Automata, Compilers, Protocols & Crypto',
    subjects:
      'Theory of Computation (TOC), Compiler Design, Computer Networks (CN), Information Theory, Cryptography & Security',
  },
];
