import {
  CURRICULUM_SUBJECTS,
  REPL_RESPONSES,
  THEME_TRACKS,
  type CurriculumSubject,
  type ThemeTrack,
} from '../data/portfolioData';
import { SUBJECT_IMPLEMENTATIONS } from '../data/subjectImplementations';
import type { SandboxTab } from '../components/HeroCanvas';

export const SHELL_HOME = '/home/ekindo/cse-lab';

export const TRACK_SLUGS: Record<ThemeTrack, string> = {
  'Foundations & Math': 'foundations-math',
  'Programming & Core CS': 'programming-core',
  'Systems & Architecture': 'systems-arch',
  'Theory, Networks & Security': 'theory-networks',
};

const SLUG_TO_TRACK: Record<string, ThemeTrack> = Object.fromEntries(
  Object.entries(TRACK_SLUGS).map(([track, slug]) => [slug, track as ThemeTrack])
) as Record<string, ThemeTrack>;

const SUBJECT_ALIASES: Record<string, string> = {
  math: 'eng-math',
  dm: 'discrete-math',
  discrete: 'discrete-math',
  stats: 'prob-stats',
  prob: 'prob-stats',
  electronics: 'basic-electronics',
  c: 'prog-c',
  'c++': 'cpp',
  ds: 'data-structures',
  dsa: 'data-structures',
  algo: 'algorithms',
  dijkstra: 'algorithms',
  se: 'software-eng',
  logic: 'digital-logic',
  dld: 'digital-logic',
  arch: 'comp-arch',
  parallel: 'parallel-computing',
  cuda: 'parallel-computing',
  dist: 'distributed-systems',
  distributed: 'distributed-systems',
  raft: 'distributed-systems',
  compiler: 'compiler-design',
  cc: 'compiler-design',
  cn: 'computer-networks',
  networks: 'computer-networks',
  tcp: 'computer-networks',
  info: 'info-theory',
  crypto: 'cryptography',
  security: 'cryptography',
};

const BUILTIN_COMMANDS = [
  'ls',
  'll',
  'pwd',
  'cd',
  'cat',
  'head',
  'tree',
  'subjects',
  'find',
  'grep',
  'run',
  'open',
  'man',
  'echo',
  'whoami',
  'id',
  'hostname',
  'uname',
  'date',
  'env',
  'which',
  'history',
  'help',
  'clear',
];

export interface ShellExecutionResult {
  cwd: string;
  output: string[];
  clear?: boolean;
  openTab?: SandboxTab;
}

interface DirEntry {
  name: string;
  kind: 'dir' | 'file';
  hidden?: boolean;
  meta?: string;
  size: number;
  content?: string[];
}

export function formatPromptPath(cwd: string): string {
  if (cwd === SHELL_HOME) return '~';
  if (cwd.startsWith(`${SHELL_HOME}/`)) {
    return `~/${cwd.slice(SHELL_HOME.length + 1)}`;
  }
  return cwd || '/';
}

export function getSubjectPath(subject: CurriculumSubject): string {
  return `${SHELL_HOME}/${TRACK_SLUGS[subject.track]}/${subject.id}`;
}

export function resolveSubjectQuery(query: string): CurriculumSubject | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;

  const aliasTarget = SUBJECT_ALIASES[q];
  if (aliasTarget) {
    const byAlias = CURRICULUM_SUBJECTS.find((s) => s.id === aliasTarget);
    if (byAlias) return byAlias;
  }

  return (
    CURRICULUM_SUBJECTS.find((s) => s.id === q || s.index === q) ??
    CURRICULUM_SUBJECTS.find((s) => s.id.startsWith(q)) ??
    CURRICULUM_SUBJECTS.find((s) => s.name.toLowerCase().includes(q))
  );
}

function getSubjectEntries(subject: CurriculumSubject): DirEntry[] {
  const impl = SUBJECT_IMPLEMENTATIONS[subject.id];
  const readmeLines = [
    `[${subject.index}] ${subject.name}`,
    `Track: ${subject.track}`,
    `Summary: ${subject.summary}`,
    `Concepts: ${subject.concepts.join(' · ')}`,
    impl
      ? `Lab File: ${impl.filename} (${impl.language} · ${impl.metric})`
      : 'Lab File: N/A',
    `Commands: "cat ${impl?.filename ?? 'README.md'}", "run ${subject.id}", "open ${subject.id}"`,
  ];

  const entries: DirEntry[] = [
    {
      name: 'README.md',
      kind: 'file',
      meta: 'docs',
      size: readmeLines.join('\n').length,
      content: readmeLines,
    },
  ];

  if (impl) {
    entries.push({
      name: impl.filename,
      kind: 'file',
      meta: impl.language,
      size: impl.code.length,
      content: impl.code.split('\n'),
    });
    entries.push({
      name: 'output.log',
      kind: 'file',
      meta: impl.metric,
      size: impl.output.join('\n').length,
      content: impl.output,
    });
  }

  return entries;
}

function getRootReadmeContent(): string[] {
  return [
    'Edward Kindo — CSE Interactive Lab Filesystem',
    'Root: ~/cse-lab (24 core computer science & engineering subjects)',
    '',
    'Track Directories:',
    ...THEME_TRACKS.map((t) => {
      const count = CURRICULUM_SUBJECTS.filter((s) => s.track === t).length;
      return `  ${TRACK_SLUGS[t]}/  (${count} subjects) — ${t}`;
    }),
    '',
    'Quick Tips:',
    '  ls -l                   List current directory with metadata',
    '  cd <track|subject>      Navigate (e.g. "cd os", "cd systems-arch/dbms")',
    '  cat <file>              Read README.md, source files, or output.log',
    '  run <subject>           Execute any of the 24 core subject labs',
    '  subjects                List all 24 core subjects & indices',
  ];
}

function getDirectoryEntries(absPath: string): DirEntry[] | null {
  if (absPath === '/') {
    return [{ name: 'home', kind: 'dir', meta: 'root', size: 4096 }];
  }
  if (absPath === '/home') {
    return [{ name: 'ekindo', kind: 'dir', meta: 'user', size: 4096 }];
  }
  if (absPath === '/home/ekindo') {
    return [{ name: 'cse-lab', kind: 'dir', meta: '24 subjects', size: 4096 }];
  }
  if (absPath === SHELL_HOME) {
    const readme = getRootReadmeContent();
    const profile = [
      'export USER=ekindo',
      'export HOSTNAME=cse-lab',
      'export CORE_SUBJECTS=24',
      'export EMAIL=eddykindo@gmail.com',
    ];
    return [
      { name: '.profile', kind: 'file', hidden: true, meta: 'env', size: profile.join('\n').length, content: profile },
      ...THEME_TRACKS.map((track) => {
        const count = CURRICULUM_SUBJECTS.filter((s) => s.track === track).length;
        return {
          name: TRACK_SLUGS[track],
          kind: 'dir' as const,
          meta: `${count} subjects`,
          size: 4096,
        };
      }),
      {
        name: 'README.md',
        kind: 'file',
        meta: 'overview',
        size: readme.join('\n').length,
        content: readme,
      },
    ];
  }

  if (absPath.startsWith(`${SHELL_HOME}/`)) {
    const rel = absPath.slice(SHELL_HOME.length + 1);
    const parts = rel.split('/').filter(Boolean);

    if (parts.length === 1) {
      const track = SLUG_TO_TRACK[parts[0]];
      if (!track) return null;
      return CURRICULUM_SUBJECTS.filter((s) => s.track === track).map((s) => ({
        name: s.id,
        kind: 'dir',
        meta: `[${s.index}] ${s.name}`,
        size: 4096,
      }));
    }

    if (parts.length === 2) {
      const track = SLUG_TO_TRACK[parts[0]];
      if (!track) return null;
      const subject = CURRICULUM_SUBJECTS.find((s) => s.track === track && s.id === parts[1]);
      if (!subject) return null;
      return getSubjectEntries(subject);
    }
  }

  return null;
}

function getFileEntry(absPath: string): DirEntry | null {
  const lastSlash = absPath.lastIndexOf('/');
  if (lastSlash < 0) return null;
  const parent = lastSlash === 0 ? '/' : absPath.slice(0, lastSlash);
  const name = absPath.slice(lastSlash + 1);
  const entries = getDirectoryEntries(parent);
  if (!entries) return null;
  return entries.find((e) => e.kind === 'file' && e.name === name) ?? null;
}

export function normalizePosixPath(rawTarget: string, cwd: string): string {
  let base: string[];
  let raw = rawTarget.trim();

  if (!raw || raw === '~') {
    return SHELL_HOME;
  }
  if (raw.startsWith('~/')) {
    base = SHELL_HOME.split('/').filter(Boolean);
    raw = raw.slice(2);
  } else if (raw.startsWith('/')) {
    base = [];
    raw = raw.slice(1);
  } else {
    base = cwd.split('/').filter(Boolean);
  }

  for (const seg of raw.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      if (base.length > 0) base.pop();
    } else {
      base.push(seg);
    }
  }

  return `/${base.join('/')}`;
}

function resolveFlexibleTarget(
  target: string | undefined,
  cwd: string
): { type: 'dir'; path: string; entries: DirEntry[] } | { type: 'file'; path: string; entry: DirEntry } | null {
  if (!target || target === '.') {
    const entries = getDirectoryEntries(cwd);
    return entries ? { type: 'dir', path: cwd, entries } : null;
  }

  const normalized = normalizePosixPath(target, cwd);
  const dirEntries = getDirectoryEntries(normalized);
  if (dirEntries) {
    return { type: 'dir', path: normalized, entries: dirEntries };
  }
  const fileEntry = getFileEntry(normalized);
  if (fileEntry) {
    return { type: 'file', path: normalized, entry: fileEntry };
  }

  // Smart fallback: allow `cd os`, `ls algorithms`, `cat os/sv39_mmu_walk.c`, `cat os`
  const cleaned = target.replace(/\/+$/, '');
  const slashIdx = cleaned.indexOf('/');
  if (slashIdx > 0) {
    const head = cleaned.slice(0, slashIdx);
    const rest = cleaned.slice(slashIdx + 1);
    const subj = resolveSubjectQuery(head);
    if (subj) {
      const subPath = normalizePosixPath(`${getSubjectPath(subj)}/${rest}`, cwd);
      const subDir = getDirectoryEntries(subPath);
      if (subDir) return { type: 'dir', path: subPath, entries: subDir };
      const subFile = getFileEntry(subPath);
      if (subFile) return { type: 'file', path: subPath, entry: subFile };
    }
  } else {
    // Track partial match (e.g. "systems", "math", "theory")
    const trackMatch = Object.keys(SLUG_TO_TRACK).find(
      (slug) => slug === cleaned.toLowerCase() || slug.includes(cleaned.toLowerCase())
    );
    if (trackMatch) {
      const trackPath = `${SHELL_HOME}/${trackMatch}`;
      const entries = getDirectoryEntries(trackPath);
      if (entries) return { type: 'dir', path: trackPath, entries };
    }

    const subj = resolveSubjectQuery(cleaned);
    if (subj) {
      const subPath = getSubjectPath(subj);
      const entries = getDirectoryEntries(subPath);
      if (entries) return { type: 'dir', path: subPath, entries };
    }
  }

  return null;
}

function splitTokens(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

function getCurrentSubject(cwd: string): CurriculumSubject | undefined {
  if (!cwd.startsWith(`${SHELL_HOME}/`)) return undefined;
  const parts = cwd.slice(SHELL_HOME.length + 1).split('/').filter(Boolean);
  if (parts.length !== 2) return undefined;
  return CURRICULUM_SUBJECTS.find((s) => s.id === parts[1]);
}

function executeSingleCommand(
  rawSegment: string,
  cwd: string,
  commandHistory: string[]
): ShellExecutionResult {
  const trimmed = rawSegment.trim();
  if (!trimmed) return { cwd, output: [] };

  const lowerFull = trimmed.toLowerCase();
  if (lowerFull === 'clear' || lowerFull === 'cls') {
    return { cwd, output: [], clear: true };
  }

  // Exact legacy REPL presets (e.g. "run dijkstra", "compile expr", "check logic", "ping tcp", "parse expr")
  if (REPL_RESPONSES[lowerFull]) {
    let openTab: SandboxTab | undefined;
    if (lowerFull === 'run dijkstra') openTab = 'algorithms';
    else if (lowerFull === 'check logic') openTab = 'logic';
    else if (lowerFull === 'ping tcp') openTab = 'networks';
    else if (lowerFull === 'parse expr') openTab = 'parsing';
    else if (lowerFull === 'compile expr') openTab = 'compiler';
    return { cwd, output: REPL_RESPONSES[lowerFull], openTab };
  }

  const tokens = splitTokens(trimmed);
  const cmd = tokens[0].toLowerCase();
  const args = tokens.slice(1);

  if (cmd === 'pwd') {
    return { cwd, output: [cwd] };
  }

  if (cmd === 'whoami') {
    return { cwd, output: REPL_RESPONSES['whoami'] };
  }

  if (cmd === 'id') {
    return { cwd, output: ['uid=1000(ekindo) gid=1000(cse) groups=1000(cse),27(systems),42(compilers)'] };
  }

  if (cmd === 'hostname') {
    return { cwd, output: ['cse-lab.kindo.dev'] };
  }

  if (cmd === 'uname') {
    const all = args.includes('-a');
    return {
      cwd,
      output: [
        all
          ? 'CSE-OS 6.8.0-rv64 #24-Core SMP RISC-V64 / WebSandbox GNU/Linux'
          : 'CSE-OS',
      ],
    };
  }

  if (cmd === 'date') {
    return { cwd, output: [new Date().toUTCString()] };
  }

  if (cmd === 'echo') {
    const expanded = args.map((a) => {
      if (a === '$PWD') return cwd;
      if (a === '$HOME') return SHELL_HOME;
      if (a === '$USER') return 'ekindo';
      return a;
    });
    return { cwd, output: [expanded.join(' ')] };
  }

  if (cmd === 'env') {
    return {
      cwd,
      output: [
        'USER=ekindo',
        `HOME=${SHELL_HOME}`,
        `PWD=${cwd}`,
        'SHELL=/bin/cse-sh',
        'CORE_SUBJECTS=24',
        'CONTACT=eddykindo@gmail.com',
      ],
    };
  }

  if (cmd === 'which') {
    const target = args[0]?.toLowerCase();
    if (!target) return { cwd, output: ['usage: which <command>'] };
    if (BUILTIN_COMMANDS.includes(target)) {
      return { cwd, output: [`/usr/bin/${target} (cse-sh builtin)`] };
    }
    const subj = resolveSubjectQuery(target);
    if (subj) {
      const impl = SUBJECT_IMPLEMENTATIONS[subj.id];
      return { cwd, output: [`${getSubjectPath(subj)}/${impl?.filename ?? 'README.md'}`] };
    }
    return { cwd, output: [`${target} not found`] };
  }

  if (cmd === 'history') {
    if (commandHistory.length === 0) {
      return { cwd, output: ['(no command history yet)'] };
    }
    return {
      cwd,
      output: commandHistory.map((h, i) => `  ${String(i + 1).padStart(2, ' ')}  ${h}`),
    };
  }

  if (cmd === 'cd') {
    const target = args[0];
    if (!target || target === '~') {
      return { cwd: SHELL_HOME, output: [] };
    }
    const resolved = resolveFlexibleTarget(target, cwd);
    if (!resolved) {
      return { cwd, output: [`cd: no such directory or subject: ${target}`] };
    }
    if (resolved.type === 'file') {
      return { cwd, output: [`cd: not a directory: ${target}`] };
    }
    return { cwd: resolved.path, output: [] };
  }

  if (cmd === 'ls' || cmd === 'll') {
    const flags = args.filter((a) => a.startsWith('-')).join('');
    const showAll = flags.includes('a');
    const longFmt = cmd === 'll' || flags.includes('l');
    const pathArg = args.find((a) => !a.startsWith('-'));

    const resolved = resolveFlexibleTarget(pathArg, cwd);
    if (!resolved) {
      return { cwd, output: [`ls: cannot access '${pathArg}': No such file or directory`] };
    }
    if (resolved.type === 'file') {
      const f = resolved.entry;
      return {
        cwd,
        output: [
          longFmt
            ? `-rw-r--r--  ${String(f.size).padStart(5, ' ')}  ${f.name}  (${f.meta ?? 'file'})`
            : f.name,
        ],
      };
    }

    const visible = resolved.entries.filter((e) => showAll || !e.hidden);
    if (!longFmt) {
      return {
        cwd,
        output: [visible.map((e) => (e.kind === 'dir' ? `${e.name}/` : e.name)).join('  ')],
      };
    }

    return {
      cwd,
      output: visible.map((e) => {
        const perm = e.kind === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--';
        const nameCol = (e.kind === 'dir' ? `${e.name}/` : e.name).padEnd(24, ' ');
        const sizeCol = String(e.size).padStart(5, ' ');
        return `${perm}  ${sizeCol}  ${nameCol}  ${e.meta ?? ''}`.trimEnd();
      }),
    };
  }

  if (cmd === 'cat' || cmd === 'head' || cmd === 'less') {
    const target = args.find((a) => !a.startsWith('-'));
    if (!target) {
      return { cwd, output: [`usage: ${cmd} <file|subject>`] };
    }
    const resolved = resolveFlexibleTarget(target, cwd);
    if (!resolved) {
      return { cwd, output: [`${cmd}: ${target}: No such file or subject`] };
    }
    let lines: string[] = [];
    if (resolved.type === 'file') {
      lines = resolved.entry.content ?? [];
    } else {
      const readme = resolved.entries.find((e) => e.name === 'README.md');
      if (readme?.content) {
        lines = readme.content;
      } else {
        return { cwd, output: [`${cmd}: ${target}: Is a directory (try "ls ${target}")`] };
      }
    }
    if (cmd === 'head') {
      lines = lines.slice(0, 6);
    }
    return { cwd, output: lines };
  }

  if (cmd === 'tree') {
    const target = args[0];
    const resolved = resolveFlexibleTarget(target, cwd);
    if (!resolved || resolved.type !== 'dir') {
      return { cwd, output: [`tree: '${target ?? cwd}' is not a directory`] };
    }
    const lines: string[] = [formatPromptPath(resolved.path)];
    const entries = resolved.entries.filter((e) => !e.hidden);
    entries.forEach((entry, idx) => {
      const isLast = idx === entries.length - 1;
      const prefix = isLast ? '└── ' : '├── ';
      lines.push(`${prefix}${entry.name}${entry.kind === 'dir' ? '/' : ''}`);
      if (entry.kind === 'dir') {
        const childPath =
          resolved.path === '/' ? `/${entry.name}` : `${resolved.path}/${entry.name}`;
        const childEntries = getDirectoryEntries(childPath)?.filter((c) => !c.hidden) ?? [];
        const indent = isLast ? '    ' : '│   ';
        childEntries.forEach((child, cIdx) => {
          const cLast = cIdx === childEntries.length - 1;
          lines.push(
            `${indent}${cLast ? '└── ' : '├── '}${child.name}${child.kind === 'dir' ? '/' : ''}`
          );
        });
      }
    });
    return { cwd, output: lines };
  }

  if (cmd === 'subjects') {
    const filter = args.join(' ').trim().toLowerCase();
    const list = filter
      ? CURRICULUM_SUBJECTS.filter(
          (s) =>
            s.track.toLowerCase().includes(filter) ||
            TRACK_SLUGS[s.track].includes(filter) ||
            s.name.toLowerCase().includes(filter) ||
            s.id.includes(filter)
        )
      : CURRICULUM_SUBJECTS;

    if (list.length === 0) {
      return { cwd, output: [`No core subjects matched "${filter}".`] };
    }

    return {
      cwd,
      output: [
        `Core CSE Engineering Subjects (${list.length}/24):`,
        ...list.map((s) => {
          const impl = SUBJECT_IMPLEMENTATIONS[s.id];
          const idCol = s.id.padEnd(20, ' ');
          const fileCol = (impl?.filename ?? '').padEnd(22, ' ');
          return `  [${s.index}] ${idCol} ${fileCol} ${s.name}`;
        }),
      ],
    };
  }

  if (cmd === 'find' || cmd === 'grep') {
    const query = args.join(' ').trim().toLowerCase();
    if (!query) {
      return { cwd, output: [`usage: ${cmd} <keyword>`] };
    }
    const matches: string[] = [];
    for (const subj of CURRICULUM_SUBJECTS) {
      const impl = SUBJECT_IMPLEMENTATIONS[subj.id];
      const hay = [
        subj.id,
        subj.name,
        subj.track,
        subj.summary,
        ...subj.concepts,
        impl?.filename ?? '',
        impl?.code ?? '',
      ]
        .join('\n')
        .toLowerCase();

      if (hay.includes(query)) {
        const base = `~/${TRACK_SLUGS[subj.track]}/${subj.id}`;
        if (cmd === 'find') {
          matches.push(`${base}/${impl?.filename ?? 'README.md'}  (${subj.name})`);
        } else {
          const codeLine = impl?.code
            .split('\n')
            .find((l) => l.toLowerCase().includes(query));
          matches.push(
            codeLine
              ? `${base}/${impl!.filename}: ${codeLine.trim()}`
              : `${base}/README.md: ${subj.name} — ${subj.summary}`
          );
        }
      }
    }
    return {
      cwd,
      output:
        matches.length > 0
          ? matches.slice(0, 12)
          : [`${cmd}: 0 matches for "${args.join(' ')}" across 24 core subjects.`],
    };
  }

  if (cmd === 'man' || cmd === 'info') {
    const query = args.join(' ').trim();
    const subj = query ? resolveSubjectQuery(query) : getCurrentSubject(cwd);
    if (!subj) {
      return {
        cwd,
        output: query
          ? [`No manual entry for "${query}". Try "subjects" to see all 24 subject IDs.`]
          : ['usage: man <subject-id> (e.g. "man os", "man compiler-design", "man dbms")'],
      };
    }
    return { cwd, output: getSubjectEntries(subj)[0].content ?? [] };
  }

  if (cmd === 'run' || cmd === 'exec' || cmd.startsWith('./')) {
    const rawTarget = cmd.startsWith('./') ? cmd.slice(2) : args.join(' ').trim();
    const currSubj = getCurrentSubject(cwd);

    // If inside a subject dir and running `./filename` or bare `run`
    if (!rawTarget && currSubj) {
      const impl = SUBJECT_IMPLEMENTATIONS[currSubj.id];
      if (impl) {
        return { cwd, output: impl.output, openTab: impl.visualMode };
      }
    }

    if (currSubj && rawTarget) {
      const currImpl = SUBJECT_IMPLEMENTATIONS[currSubj.id];
      if (currImpl && currImpl.filename.toLowerCase() === rawTarget.toLowerCase()) {
        return { cwd, output: currImpl.output, openTab: currImpl.visualMode };
      }
    }

    const subj = rawTarget ? resolveSubjectQuery(rawTarget) : undefined;
    if (subj) {
      const impl = SUBJECT_IMPLEMENTATIONS[subj.id];
      if (impl) {
        return { cwd, output: impl.output, openTab: impl.visualMode };
      }
    }

    return {
      cwd,
      output: [
        rawTarget
          ? `run: unknown subject "${rawTarget}". Type "subjects" to list all 24 core labs.`
          : 'usage: run <subject-id> (e.g. "run os", "run dbms", "run eng-math")',
      ],
    };
  }

  if (cmd === 'open') {
    const target = args.join(' ').trim().toLowerCase();
    const labMap: Record<string, SandboxTab> = {
      logic: 'logic',
      gates: 'logic',
      networks: 'networks',
      network: 'networks',
      tcp: 'networks',
      algorithms: 'algorithms',
      algo: 'algorithms',
      dijkstra: 'algorithms',
      datastructures: 'datastructures',
      ds: 'datastructures',
      dsa: 'datastructures',
      bst: 'datastructures',
      heap: 'datastructures',
      parsing: 'parsing',
      parse: 'parsing',
      ast: 'parsing',
      compiler: 'compiler',
      ir: 'compiler',
      builds: 'compiler',
      academic: 'compiler',
      stopwait: 'networks',
      roundrobin: 'algorithms',
      c: 'compiler',
    };

    if (labMap[target]) {
      return {
        cwd,
        output: [`Opening interactive lab: ${labMap[target]}...`],
        openTab: labMap[target],
      };
    }

    const subj = resolveSubjectQuery(target);
    if (subj && SUBJECT_IMPLEMENTATIONS[subj.id]) {
      const impl = SUBJECT_IMPLEMENTATIONS[subj.id];
      return {
        cwd,
        output: [`Opened ${impl.visualMode} visualizer for [${subj.index}] ${subj.name}`],
        openTab: impl.visualMode,
      };
    }

    return {
      cwd,
      output: [
        'usage: open <logic|networks|algorithms|datastructures|parsing|compiler|subject-id>',
      ],
    };
  }

  if (cmd === 'help') {
    return {
      cwd,
      output: [
        'CSE Interactive Shell — 24 Core Engineering Subjects',
        'Filesystem Navigation:',
        '  pwd                    Print current working directory',
        '  ls [-la] [target]      List tracks, subjects, or files (e.g. "ls -l", "ls os")',
        '  cd <dir|subject>       Change directory (e.g. "cd os", "cd systems-arch", "cd ..")',
        '  cat <file|subject>     Inspect README.md, source code, or output.log',
        '  tree [dir]             Render directory tree of labs',
        '  find / grep <kw>       Search across all 24 core subjects & code',
        'Subject & Lab Execution:',
        '  subjects [track]       List all 24 core subjects & their lab files',
        '  run <subject>          Execute any subject lab (e.g. "run os", "run cpp", "run toc")',
        '  man <subject>          Show summary, concepts & lab metadata',
        '  open <lab|subject>     Switch interactive visualizer tab',
        '  clear | history        Clear screen or show command history (ArrowUp/Down, Tab)',
      ],
    };
  }

  // Allow typing a bare subject ID or alias directly (e.g., `os`, `dbms`, `compiler-design`)
  const directSubject = resolveSubjectQuery(trimmed);
  if (directSubject && SUBJECT_IMPLEMENTATIONS[directSubject.id]) {
    const impl = SUBJECT_IMPLEMENTATIONS[directSubject.id];
    return {
      cwd,
      output: [
        `[${directSubject.index}] ${directSubject.name} (${getSubjectPath(directSubject)})`,
        ...impl.output,
      ],
      openTab: impl.visualMode,
    };
  }

  return {
    cwd,
    output: [
      `cse-sh: command not found: ${tokens[0]}. Type "help", "ls", or "subjects".`,
    ],
  };
}

export function executeShellInput(
  rawInput: string,
  currentCwd: string,
  commandHistory: string[]
): ShellExecutionResult {
  const segments = rawInput
    .split(/\s*(?:&&|;)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return { cwd: currentCwd, output: [] };
  }

  let nextCwd = currentCwd;
  let combinedOutput: string[] = [];
  let clearFlag = false;
  let openTab: SandboxTab | undefined;

  for (const seg of segments) {
    const res = executeSingleCommand(seg, nextCwd, commandHistory);
    nextCwd = res.cwd;
    if (res.clear) {
      combinedOutput = [];
      clearFlag = true;
    } else if (res.output.length > 0) {
      combinedOutput.push(...res.output);
    }
    if (res.openTab) openTab = res.openTab;
  }

  return {
    cwd: nextCwd,
    output: combinedOutput,
    clear: clearFlag,
    openTab,
  };
}

export function autocompleteShellInput(
  input: string,
  cwd: string
): { completed: string; suggestions: string[] } {
  const hasLeadingSpace = /\s$/.test(input);
  const parts = input.trimStart().split(/\s+/);

  // Command completion on first token
  if (parts.length <= 1 && !hasLeadingSpace) {
    const prefix = (parts[0] ?? '').toLowerCase();
    const candidates = Array.from(
      new Set([
        ...BUILTIN_COMMANDS,
        ...CURRICULUM_SUBJECTS.map((s) => s.id),
      ])
    ).filter((c) => c.startsWith(prefix));

    if (candidates.length === 1) {
      return { completed: `${candidates[0]} `, suggestions: [] };
    }
    if (candidates.length > 1) {
      const common = longestCommonPrefix(candidates);
      return {
        completed: common.length > prefix.length ? common : input,
        suggestions: candidates.slice(0, 12),
      };
    }
    return { completed: input, suggestions: [] };
  }

  // Argument completion
  const lastRaw = hasLeadingSpace ? '' : parts[parts.length - 1];
  const lastSlash = lastRaw.lastIndexOf('/');
  const dirPart = lastSlash >= 0 ? lastRaw.slice(0, lastSlash + 1) : '';
  const namePrefix = lastSlash >= 0 ? lastRaw.slice(lastSlash + 1) : lastRaw;

  const baseDir =
    dirPart === '~/'
      ? SHELL_HOME
      : dirPart
        ? normalizePosixPath(dirPart, cwd)
        : cwd;

  const dirEntries = getDirectoryEntries(baseDir) ?? [];
  const entryNames = dirEntries
    .filter((e) => !e.hidden || namePrefix.startsWith('.'))
    .map((e) => (e.kind === 'dir' ? `${e.name}/` : e.name));

  // Include subject IDs for quick navigation/execution when no slash is typed
  const cmd = parts[0].toLowerCase();
  const extraSubjectIds =
    !dirPart && ['cd', 'ls', 'run', 'man', 'info', 'open', 'cat'].includes(cmd)
      ? CURRICULUM_SUBJECTS.map((s) => s.id)
      : [];

  const pool = Array.from(new Set([...entryNames, ...extraSubjectIds]));
  const matches = pool.filter((item) => item.toLowerCase().startsWith(namePrefix.toLowerCase()));

  if (matches.length === 0) {
    return { completed: input, suggestions: [] };
  }

  const head = hasLeadingSpace
    ? input
    : input.slice(0, input.length - lastRaw.length);

  if (matches.length === 1) {
    const suffix = matches[0].endsWith('/') ? '' : ' ';
    return {
      completed: `${head}${dirPart}${matches[0]}${suffix}`,
      suggestions: [],
    };
  }

  const common = longestCommonPrefix(matches);
  return {
    completed: common.length > namePrefix.length ? `${head}${dirPart}${common}` : input,
    suggestions: matches.slice(0, 14),
  };
}

function longestCommonPrefix(items: string[]): string {
  if (items.length === 0) return '';
  let prefix = items[0];
  for (let i = 1; i < items.length; i++) {
    while (!items[i].startsWith(prefix) && prefix.length > 0) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}
