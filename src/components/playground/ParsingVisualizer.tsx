import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

type ParseMode = 'expr' | 'shiftreduce';

interface Token {
  kind: 'KW_LET' | 'IDENT' | 'NUMBER' | 'OP' | 'LPAREN' | 'RPAREN' | 'EQ' | 'SEMI';
  lexeme: string;
  start: number;
  end: number;
}

type AstNode =
  | { kind: 'Assign'; name: string; value: AstNode }
  | { kind: 'BinOp'; op: string; left: AstNode; right: AstNode }
  | { kind: 'Ident'; name: string }
  | { kind: 'Number'; value: number };

interface PositionedAst {
  id: string;
  label: string;
  sub: string;
  accent: boolean;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

interface ParsingVisualizerProps {
  onLog?: (cmd: string, lines: string[]) => void;
}

const PRESET_EXPRS = [
  'let x = (a + b) * 4;',
  '(3 + 5) * 2 - 4',
  'a + b * c - d / 2',
  'let res = (p + 2) * (q - 1);',
] as const;

const SR_TRACES: Record<
  string,
  Array<{ stack: string; input: string; action: string }>
> = {
  'id + id * id': [
    { stack: '$', input: 'id + id * id $', action: 'Shift id' },
    { stack: '$ id', input: '+ id * id $', action: 'Reduce F → id' },
    { stack: '$ F', input: '+ id * id $', action: 'Reduce T → F' },
    { stack: '$ T', input: '+ id * id $', action: 'Reduce E → T' },
    { stack: '$ E', input: '+ id * id $', action: 'Shift +' },
    { stack: '$ E +', input: 'id * id $', action: 'Shift id' },
    { stack: '$ E + id', input: '* id $', action: 'Reduce F → id' },
    { stack: '$ E + F', input: '* id $', action: 'Reduce T → F' },
    { stack: '$ E + T', input: '* id $', action: 'Shift * (higher prec)' },
    { stack: '$ E + T *', input: 'id $', action: 'Shift id' },
    { stack: '$ E + T * id', input: '$', action: 'Reduce F → id' },
    { stack: '$ E + T * F', input: '$', action: 'Reduce T → T * F' },
    { stack: '$ E + T', input: '$', action: 'Reduce E → E + T' },
    { stack: '$ E', input: '$', action: 'ACCEPT' },
  ],
  '(id + id) * id': [
    { stack: '$', input: '( id + id ) * id $', action: 'Shift (' },
    { stack: '$ (', input: 'id + id ) * id $', action: 'Shift id' },
    { stack: '$ ( id', input: '+ id ) * id $', action: 'Reduce F → id' },
    { stack: '$ ( F', input: '+ id ) * id $', action: 'Reduce T → F' },
    { stack: '$ ( T', input: '+ id ) * id $', action: 'Reduce E → T' },
    { stack: '$ ( E', input: '+ id ) * id $', action: 'Shift +' },
    { stack: '$ ( E +', input: 'id ) * id $', action: 'Shift id' },
    { stack: '$ ( E + id', input: ') * id $', action: 'Reduce F → id' },
    { stack: '$ ( E + F', input: ') * id $', action: 'Reduce T → F' },
    { stack: '$ ( E + T', input: ') * id $', action: 'Reduce E → E + T' },
    { stack: '$ ( E', input: ') * id $', action: 'Shift )' },
    { stack: '$ ( E )', input: '* id $', action: 'Reduce F → ( E )' },
    { stack: '$ F', input: '* id $', action: 'Reduce T → F' },
    { stack: '$ T', input: '* id $', action: 'Shift *' },
    { stack: '$ T *', input: 'id $', action: 'Shift id' },
    { stack: '$ T * id', input: '$', action: 'Reduce F → id' },
    { stack: '$ T * F', input: '$', action: 'Reduce T → T * F' },
    { stack: '$ T', input: '$', action: 'Reduce E → T' },
    { stack: '$ E', input: '$', action: 'ACCEPT' },
  ],
};

function tokenize(src: string): { tokens: Token[]; error: string | null } {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      const start = i;
      while (i < src.length && /[0-9]/.test(src[i])) i++;
      tokens.push({ kind: 'NUMBER', lexeme: src.slice(start, i), start, end: i });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) i++;
      const word = src.slice(start, i);
      tokens.push({
        kind: word === 'let' ? 'KW_LET' : 'IDENT',
        lexeme: word,
        start,
        end: i,
      });
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ kind: 'OP', lexeme: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ kind: 'LPAREN', lexeme: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ kind: 'RPAREN', lexeme: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === '=') {
      tokens.push({ kind: 'EQ', lexeme: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    if (ch === ';') {
      tokens.push({ kind: 'SEMI', lexeme: ch, start: i, end: i + 1 });
      i++;
      continue;
    }
    return { tokens, error: `Lex error at col ${i + 1}: unexpected character '${ch}'` };
  }
  return { tokens, error: null };
}

function parseTokens(tokens: Token[]): {
  ast: AstNode | null;
  trace: string[];
  error: string | null;
} {
  if (tokens.length === 0) {
    return { ast: null, trace: [], error: 'Enter an expression to parse.' };
  }

  let pos = 0;
  const trace: string[] = [];
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseFactor = (): AstNode => {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of input in Factor');
    if (tok.kind === 'LPAREN') {
      consume();
      trace.push('Factor → "(" Expr ")"');
      const inner = parseExpr();
      const close = peek();
      if (!close || close.kind !== 'RPAREN') {
        throw new Error(`Expected ')' after expression at col ${tok.start + 1}`);
      }
      consume();
      return inner;
    }
    if (tok.kind === 'NUMBER') {
      consume();
      trace.push(`Factor → NUM(${tok.lexeme})`);
      return { kind: 'Number', value: Number(tok.lexeme) };
    }
    if (tok.kind === 'IDENT') {
      consume();
      trace.push(`Factor → ID(${tok.lexeme})`);
      return { kind: 'Ident', name: tok.lexeme };
    }
    throw new Error(`Unexpected token '${tok.lexeme}' at col ${tok.start + 1}`);
  };

  const parseTerm = (): AstNode => {
    let left = parseFactor();
    while (peek()?.kind === 'OP' && (peek()!.lexeme === '*' || peek()!.lexeme === '/')) {
      const op = consume().lexeme;
      const right = parseFactor();
      trace.push(`Term → Term '${op}' Factor`);
      left = { kind: 'BinOp', op, left, right };
    }
    return left;
  };

  const parseExpr = (): AstNode => {
    let left = parseTerm();
    while (peek()?.kind === 'OP' && (peek()!.lexeme === '+' || peek()!.lexeme === '-')) {
      const op = consume().lexeme;
      const right = parseTerm();
      trace.push(`Expr → Expr '${op}' Term`);
      left = { kind: 'BinOp', op, left, right };
    }
    return left;
  };

  try {
    let root: AstNode;
    if (peek()?.kind === 'KW_LET') {
      consume();
      const id = peek();
      if (!id || id.kind !== 'IDENT') {
        throw new Error("Expected identifier after 'let'");
      }
      consume();
      const eq = peek();
      if (!eq || eq.kind !== 'EQ') {
        throw new Error(`Expected '=' after identifier '${id.lexeme}'`);
      }
      consume();
      trace.push(`Stmt → let ${id.lexeme} = Expr`);
      const val = parseExpr();
      if (peek()?.kind === 'SEMI') consume();
      root = { kind: 'Assign', name: id.lexeme, value: val };
    } else {
      root = parseExpr();
      if (peek()?.kind === 'SEMI') consume();
    }

    if (pos < tokens.length) {
      const extra = tokens[pos];
      throw new Error(`Unexpected trailing token '${extra.lexeme}' at col ${extra.start + 1}`);
    }

    return { ast: root, trace, error: null };
  } catch (err) {
    return {
      ast: null,
      trace,
      error: err instanceof Error ? err.message : 'Syntax error',
    };
  }
}

function toRpn(node: AstNode): string {
  switch (node.kind) {
    case 'Number':
      return String(node.value);
    case 'Ident':
      return node.name;
    case 'BinOp':
      return `${toRpn(node.left)} ${toRpn(node.right)} ${node.op}`;
    case 'Assign':
      return `${node.name} ${toRpn(node.value)} =`;
  }
}

function evalNumeric(node: AstNode): number | null {
  switch (node.kind) {
    case 'Number':
      return node.value;
    case 'Ident':
    case 'Assign':
      return null;
    case 'BinOp': {
      const l = evalNumeric(node.left);
      const r = evalNumeric(node.right);
      if (l === null || r === null) return null;
      if (node.op === '+') return l + r;
      if (node.op === '-') return l - r;
      if (node.op === '*') return l * r;
      if (node.op === '/') return r === 0 ? null : Number((l / r).toFixed(3));
      return null;
    }
  }
}

function layoutAst(
  node: AstNode,
  x: number,
  y: number,
  dx: number,
  idPrefix: string,
  parentX?: number,
  parentY?: number,
  acc: PositionedAst[] = []
): PositionedAst[] {
  if (node.kind === 'Assign') {
    acc.push({
      id: idPrefix,
      label: 'Assign (=)',
      sub: 'stmt',
      accent: true,
      x,
      y,
      parentX,
      parentY,
    });
    acc.push({
      id: `${idPrefix}-l`,
      label: node.name,
      sub: 'ident',
      accent: false,
      x: x - dx,
      y: y + 60,
      parentX: x,
      parentY: y,
    });
    layoutAst(node.value, x + dx, y + 60, Math.max(46, dx * 0.56), `${idPrefix}-r`, x, y, acc);
  } else if (node.kind === 'BinOp') {
    acc.push({
      id: idPrefix,
      label: `Op (${node.op})`,
      sub: node.op === '*' || node.op === '/' ? 'term' : 'expr',
      accent: true,
      x,
      y,
      parentX,
      parentY,
    });
    layoutAst(node.left, x - dx, y + 60, Math.max(44, dx * 0.55), `${idPrefix}-l`, x, y, acc);
    layoutAst(node.right, x + dx, y + 60, Math.max(44, dx * 0.55), `${idPrefix}-r`, x, y, acc);
  } else if (node.kind === 'Ident') {
    acc.push({
      id: idPrefix,
      label: node.name,
      sub: 'ident',
      accent: false,
      x,
      y,
      parentX,
      parentY,
    });
  } else {
    acc.push({
      id: idPrefix,
      label: String(node.value),
      sub: 'num',
      accent: false,
      x,
      y,
      parentX,
      parentY,
    });
  }
  return acc;
}

export default function ParsingVisualizer({ onLog }: ParsingVisualizerProps) {
  const [mode, setMode] = useState<ParseMode>('expr');
  const [source, setSource] = useState<string>(PRESET_EXPRS[0]);
  const [srKey, setSrKey] = useState<'id + id * id' | '(id + id) * id'>('id + id * id');
  const [srStep, setSrStep] = useState<number>(5);

  const lexed = tokenize(source);
  const parsed = lexed.error ? { ast: null, trace: [], error: lexed.error } : parseTokens(lexed.tokens);
  const positioned = parsed.ast ? layoutAst(parsed.ast, 300, 38, 125, 'root') : [];
  const rpn = parsed.ast ? toRpn(parsed.ast) : null;
  const numericVal = parsed.ast ? evalNumeric(parsed.ast) : null;

  const srRows = SR_TRACES[srKey];
  const srCurrent = srRows[Math.min(srStep, srRows.length - 1)];

  const handleLogParse = () => {
    if (parsed.error || !parsed.ast) {
      onLog?.(`parse "${source}"`, [`[ERROR] ${parsed.error ?? 'Invalid syntax'}`]);
      return;
    }
    onLog?.(`parse "${source}"`, [
      `Tokens (${lexed.tokens.length}): ${lexed.tokens.map((t) => `${t.kind}(${t.lexeme})`).join(' ')}`,
      `Postfix RPN: ${rpn}${numericVal !== null ? ` = ${numericVal}` : ''}`,
    ]);
  };

  return (
    <div className="flex flex-col">
      {/* Sub-navigation Toolbar */}
      <div className="px-4 sm:px-6 py-3 border-b border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 font-mono-console text-[11.5px]">
          <button
            type="button"
            onClick={() => setMode('expr')}
            className={`px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[6px] cursor-pointer transition-colors ${
              mode === 'expr'
                ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                : 'bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Recursive-Descent &amp; AST
          </button>
          <button
            type="button"
            onClick={() => setMode('shiftreduce')}
            className={`px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 rounded-[6px] cursor-pointer transition-colors ${
              mode === 'shiftreduce'
                ? 'bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-medium'
                : 'bg-white dark:bg-[#0A0F1E] border border-[#E4E4E7] dark:border-[#1E293B] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            CFG Shift-Reduce Stack
          </button>
        </div>

        <div className="font-mono-console text-[11.5px] text-[#52525B] dark:text-[#94A3B8] tabular-nums">
          {mode === 'expr'
            ? `${lexed.tokens.length} tokens · ${parsed.error ? 'Syntax Error' : 'LL(1) Valid AST'}`
            : `Step ${srStep + 1}/${srRows.length} · ${srCurrent.action}`}
        </div>
      </div>

      {mode === 'expr' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Cols: Input + Token Strip + Live AST SVG */}
          <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] space-y-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder="e.g. let x = (a + b) * 4; or (3 + 5) * 2"
                  aria-label="Expression to tokenize and parse"
                  className="w-full sm:w-auto sm:flex-1 sm:min-w-[200px] h-10 sm:h-9 px-3 rounded-[6px] bg-[#FAFAFA] dark:bg-[#070B16] border border-[#D4D4D8] dark:border-[#2D3B55] font-mono-console text-[16px] sm:text-[12.5px] text-[#0A0A0A] dark:text-[#F1F5F9] placeholder-[#9CA3AF] dark:placeholder-[#64748B] focus:border-[#0077E6] dark:focus:border-[#38BDF8] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleLogParse}
                  className="px-3 h-10 sm:h-9 rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] font-mono-console text-[11.5px] inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85 shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Log Parse</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 font-mono-console text-[11px]">
                {PRESET_EXPRS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSource(preset)}
                    className={`px-2.5 min-h-[36px] sm:min-h-0 sm:py-1 rounded-[5px] border cursor-pointer transition-colors ${
                      source === preset
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-medium'
                        : 'border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8] hover:text-[#0A0A0A] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Lexer Token Stream */}
            <div className="space-y-1.5">
              <div className="font-mono-console text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                1. Lexer Token Stream
              </div>
              <div className="flex flex-wrap gap-1.5 p-3 border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16] font-mono-console text-[11px]">
                {lexed.tokens.length === 0 && (
                  <span className="text-[#6B7280] dark:text-[#94A3B8]">No tokens scanned.</span>
                )}
                {lexed.tokens.map((tok, i) => (
                  <div
                    key={`${tok.start}-${i}`}
                    className="px-2 py-1 border border-[#D4D4D8] dark:border-[#2D3B55] bg-white dark:bg-[#0A0F1E] flex items-center gap-1.5"
                  >
                    <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium">{tok.kind}</span>
                    <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">&ldquo;{tok.lexeme}&rdquo;</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live SVG AST */}
            <div className="space-y-1.5">
              <div className="font-mono-console text-[11px] text-[#6B7280] dark:text-[#94A3B8]">
                2. Abstract Syntax Tree (AST)
              </div>
              {parsed.error ? (
                <div className="border border-[#FECDD3] dark:border-[#7F1D1D] bg-[#FFF1F2] dark:bg-[#2D1119] p-4 font-mono-console text-[12px] text-[#BE123C] dark:text-[#FDA4AF]">
                  {parsed.error}
                </div>
              ) : (
                <svg
                  viewBox="0 0 600 250"
                  className="w-full h-auto border border-[#E4E4E7] dark:border-[#1E293B] bg-[#FAFAFA] dark:bg-[#070B16]"
                  role="img"
                  aria-label="Live parsed Abstract Syntax Tree"
                >
                  {positioned.map(
                    (n) =>
                      n.parentX !== undefined &&
                      n.parentY !== undefined && (
                        <line
                          key={`e-${n.id}`}
                          x1={n.parentX}
                          y1={n.parentY}
                          x2={n.x}
                          y2={n.y}
                          stroke={n.accent ? 'var(--svg-accent)' : 'var(--svg-border)'}
                          strokeWidth="1.5"
                        />
                      )
                  )}
                  {positioned.map((n) => (
                    <g key={n.id} transform={`translate(${n.x},${n.y})`}>
                      <rect
                        x="-42"
                        y="-16"
                        width="84"
                        height="32"
                        rx="4"
                        fill={n.accent ? 'var(--svg-node-active)' : 'var(--svg-card)'}
                        stroke={n.accent ? 'var(--svg-accent)' : 'var(--svg-muted)'}
                        strokeWidth="1.3"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fill="var(--svg-text)"
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {n.label}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Grammar, Derivation Steps & RPN */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] flex flex-col justify-between space-y-4 font-mono-console text-[11.5px]">
            <div className="space-y-4">
              <div>
                <div className="text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium mb-2">
                  LL(1) Arithmetic Grammar
                </div>
                <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3 space-y-1 text-[#52525B] dark:text-[#94A3B8] text-[11px] overflow-x-auto whitespace-nowrap">
                  <div>Stmt   → &apos;let&apos; id &apos;=&apos; Expr | Expr</div>
                  <div>Expr   → Term ((&apos;+&apos; | &apos;-&apos;) Term)*</div>
                  <div>Term   → Factor ((&apos;*&apos; | &apos;/&apos;) Factor)*</div>
                  <div>Factor → NUM | ID | &apos;(&apos; Expr &apos;)&apos;</div>
                </div>
              </div>

              <div>
                <div className="text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium mb-2">
                  Recursive-Descent Reductions ({parsed.trace.length})
                </div>
                <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3 max-h-[160px] overflow-y-auto space-y-1 text-[11px]">
                  {parsed.trace.length === 0 && (
                    <span className="text-[#6B7280] dark:text-[#94A3B8]">No active parse steps.</span>
                  )}
                  {parsed.trace.map((step, idx) => (
                    <div key={`${idx}-${step}`} className="text-[#3F3F46] dark:text-[#CBD5E1] tabular-nums">
                      <span className="text-[#9CA3AF] dark:text-[#64748B] mr-2">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-[#E4E4E7] dark:border-[#1E293B] pt-3 space-y-2">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[#6B7280] dark:text-[#94A3B8]">Postfix (RPN)</span>
                <span className="text-[#0066CC] dark:text-[#38BDF8] font-medium break-words text-right">{rpn ?? '—'}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2 tabular-nums">
                <span className="text-[#6B7280] dark:text-[#94A3B8]">Numeric Eval</span>
                <span className="text-[#047857] dark:text-[#34D399] font-semibold text-right">
                  {numericVal !== null ? numericVal : 'Symbolic (contains identifiers)'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Shift-Reduce Bottom-Up Parser Trace */
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-8 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E4E4E7] dark:border-[#1E293B] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-console">
              <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
                {(['id + id * id', '(id + id) * id'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setSrKey(k);
                      setSrStep(0);
                    }}
                    className={`px-3 min-h-[38px] sm:min-h-0 sm:py-1.5 rounded-[6px] border cursor-pointer transition-colors ${
                      srKey === k
                        ? 'border-[#0077E6] dark:border-[#38BDF8] bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                        : 'border-[#D4D4D8] dark:border-[#2D3B55] bg-[#FAFAFA] dark:bg-[#070B16] text-[#52525B] dark:text-[#94A3B8]'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setSrStep((s) => (s + 1 >= srRows.length ? 0 : s + 1))}
                  className="px-3 min-h-[38px] sm:min-h-[34px] rounded-[6px] bg-[#0A0A0A] dark:bg-[#38BDF8] text-white dark:text-[#050811] cursor-pointer hover:opacity-85"
                >
                  Step ({srStep + 1}/{srRows.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSrStep(0)}
                  className="px-2.5 min-h-[38px] sm:min-h-[34px] rounded-[6px] bg-white dark:bg-[#0A0F1E] border border-[#D4D4D8] dark:border-[#2D3B55] text-[#52525B] dark:text-[#94A3B8] inline-flex items-center justify-center cursor-pointer"
                  aria-label="Reset shift-reduce trace"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] font-mono-console text-[11.5px] tabular-nums max-h-[300px] overflow-auto">
              <div className="min-w-[340px] divide-y divide-[#E4E4E7] dark:divide-[#1E293B]">
                <div className="grid grid-cols-12 gap-2 px-3.5 py-2 bg-[#F4F4F5] dark:bg-[#0C1324] text-[#6B7280] dark:text-[#94A3B8] text-[11px] sticky top-0">
                  <span className="col-span-4">Parser Stack</span>
                  <span className="col-span-4">Input Buffer</span>
                  <span className="col-span-4 text-right">Action</span>
                </div>
                {srRows.slice(0, srStep + 1).map((row, idx) => {
                  const isLast = idx === srStep;
                  return (
                    <div
                      key={idx}
                      className={`grid grid-cols-12 gap-2 px-3.5 py-2 ${
                        isLast
                          ? 'bg-[#EBF5FF] dark:bg-[#0F2342] text-[#0066CC] dark:text-[#38BDF8] font-semibold'
                          : 'text-[#3F3F46] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <span className="col-span-4 truncate">{row.stack}</span>
                      <span className="col-span-4 truncate">{row.input}</span>
                      <span
                        className={`col-span-4 text-right ${
                          row.action === 'ACCEPT' ? 'text-[#047857] dark:text-[#34D399] font-bold' : ''
                        }`}
                      >
                        {row.action}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 p-4 sm:p-6 bg-[#FAFAFA] dark:bg-[#070B16] space-y-4 font-mono-console text-[11.5px]">
            <div className="text-[12px] text-[#0A0A0A] dark:text-[#F1F5F9] font-medium">
              Bottom-Up LR Grammar Rules
            </div>
            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3.5 space-y-1.5 text-[#52525B] dark:text-[#94A3B8]">
              <div>1. E → E + T</div>
              <div>2. E → T</div>
              <div>3. T → T * F</div>
              <div>4. T → F</div>
              <div>5. F → ( E ) | id</div>
            </div>

            <div className="border border-[#E4E4E7] dark:border-[#1E293B] bg-white dark:bg-[#0A0F1E] p-3.5 space-y-1.5">
              <div className="text-[#6B7280] dark:text-[#94A3B8] text-[10.5px]">Current Transition</div>
              <div className="text-[#047857] dark:text-[#34D399] font-semibold">{srCurrent.action}</div>
              <div className="text-[#52525B] dark:text-[#94A3B8] text-[11px]">
                Stack: <span className="text-[#0A0A0A] dark:text-[#F1F5F9]">{srCurrent.stack}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
