import {marked, type Token, type TokensList} from 'marked';

export interface ProtectedMathEntry {
  id: string;
  latex: string;
  displayMode: boolean;
}

const DISPLAY_ENVS = new Set([
  'equation',
  'equation*',
  'align',
  'align*',
  'gather',
  'gather*',
  'multline',
  'multline*',
  'eqnarray',
  'eqnarray*',
]);

/**
 * Protects LaTeX math regions ($$...$$, \[...\], $...$, \(...\), and display math environments)
 * outside fenced code blocks and inline code spans so Marked parses GFM tables, lists, emphasis,
 * and quotes without mangling underscores or asterisks inside LaTeX formulas.
 */
export function protectMarkdownMath(src: string): {
  protectedText: string;
  mathMap: Map<string, ProtectedMathEntry>;
} {
  const mathMap = new Map<string, ProtectedMathEntry>();
  let counter = 0;

  const allocPlaceholder = (latex: string, displayMode: boolean): string => {
    const id = `@@LCMATH_${displayMode ? 'B' : 'I'}_${counter++}@@`;
    mathMap.set(id, {id, latex: latex.trim(), displayMode});
    return id;
  };

  let out = '';
  let i = 0;
  const n = src.length;

  while (i < n) {
    // 1. Fenced code block at start of line (``` or ~~~)
    const atLineStart = i === 0 || src[i - 1] === '\n';
    if (atLineStart) {
      const fenceMatch = src.slice(i).match(/^[ \t]{0,3}(`{3,}|~{3,})/);
      if (fenceMatch) {
        const fence = fenceMatch[1];
        const fenceChar = fence[0];
        const fenceLen = fence.length;
        const firstNewline = src.indexOf('\n', i);
        if (firstNewline === -1) {
          out += src.slice(i);
          break;
        }
        let closeIdx = -1;
        let scan = firstNewline + 1;
        while (scan < n) {
          const nextNl = src.indexOf('\n', scan);
          const lineEnd = nextNl === -1 ? n : nextNl;
          const line = src.slice(scan, lineEnd);
          const closeRe = new RegExp(`^[ \\t]{0,3}${fenceChar}{${fenceLen},}[ \\t]*$`);
          if (closeRe.test(line)) {
            closeIdx = lineEnd;
            break;
          }
          if (nextNl === -1) break;
          scan = nextNl + 1;
        }
        const blockEnd = closeIdx === -1 ? n : closeIdx;
        out += src.slice(i, blockEnd);
        i = blockEnd;
        continue;
      }
    }

    // 2. Inline code span (`...` or ``...``)
    if (src[i] === '`') {
      let ticks = 0;
      while (i + ticks < n && src[i + ticks] === '`') ticks++;
      const closer = '`'.repeat(ticks);
      const end = src.indexOf(closer, i + ticks);
      if (end !== -1) {
        out += src.slice(i, end + ticks);
        i = end + ticks;
        continue;
      }
    }

    // 3. Escaped dollar \$
    if (src[i] === '\\' && src[i + 1] === '$') {
      out += '\\$';
      i += 2;
      continue;
    }

    // 4. Display math $$ ... $$
    if (src[i] === '$' && src[i + 1] === '$') {
      const end = src.indexOf('$$', i + 2);
      if (end !== -1) {
        const token = allocPlaceholder(src.slice(i + 2, end), true);
        out += token;
        i = end + 2;
        continue;
      }
    }

    // 5. Display math \[ ... \]
    if (src[i] === '\\' && src[i + 1] === '[') {
      const end = src.indexOf('\\]', i + 2);
      if (end !== -1) {
        const token = allocPlaceholder(src.slice(i + 2, end), true);
        out += token;
        i = end + 2;
        continue;
      }
    }

    // 6. Inline math \( ... \)
    if (src[i] === '\\' && src[i + 1] === '(') {
      const end = src.indexOf('\\)', i + 2);
      if (end !== -1) {
        const token = allocPlaceholder(src.slice(i + 2, end), false);
        out += token;
        i = end + 2;
        continue;
      }
    }

    // 7. Standalone LaTeX math environment \begin{equation}...\end{equation}
    if (src[i] === '\\' && src.startsWith('\\begin{', i)) {
      const envMatch = src.slice(i).match(/^\\begin\{([a-zA-Z*]+)\}/);
      if (envMatch && DISPLAY_ENVS.has(envMatch[1])) {
        const envName = envMatch[1];
        const closeTag = `\\end{${envName}}`;
        const closeIdx = src.indexOf(closeTag, i + envMatch[0].length);
        if (closeIdx !== -1) {
          const fullEnv = src.slice(i, closeIdx + closeTag.length);
          // Map equation/align* cleanly for KaTeX
          const normalized =
            envName === 'align' || envName === 'align*'
              ? fullEnv.replace(/\\begin\{align\*?\}/, '\\begin{aligned}').replace(/\\end\{align\*?\}/, '\\end{aligned}')
              : envName === 'gather' || envName === 'gather*'
                ? fullEnv.replace(/\\begin\{gather\*?\}/, '\\begin{gathered}').replace(/\\end\{gather\*?\}/, '\\end{gathered}')
                : envName === 'equation' || envName === 'equation*'
                  ? fullEnv.slice(envMatch[0].length, -closeTag.length)
                  : fullEnv;
          const token = allocPlaceholder(normalized, true);
          out += `\n\n${token}\n\n`;
          i = closeIdx + closeTag.length;
          continue;
        }
      }
    }

    // 8. Inline math $ ... $ (single line, non-empty, does not start/end with unescaped whitespace ambiguity)
    if (src[i] === '$') {
      let end = i + 1;
      let found = -1;
      while (end < n) {
        if (src[end] === '\\' && src[end + 1] === '$') {
          end += 2;
          continue;
        }
        if (src[end] === '\n') break;
        if (src[end] === '$') {
          found = end;
          break;
        }
        end++;
      }
      if (found !== -1 && found > i + 1) {
        const token = allocPlaceholder(src.slice(i + 1, found), false);
        out += token;
        i = found + 1;
        continue;
      }
    }

    out += src[i];
    i++;
  }

  return {protectedText: out, mathMap};
}

export function parseMarkdownWithMath(src: string): {
  tokens: TokensList;
  mathMap: Map<string, ProtectedMathEntry>;
} {
  const {protectedText, mathMap} = protectMarkdownMath(src);
  const tokens = marked.lexer(protectedText, {
    gfm: true,
    breaks: false,
  });
  return {tokens, mathMap};
}

export function splitPlaceholders(
  text: string,
  mathMap: Map<string, ProtectedMathEntry>
): Array<{type: 'text'; value: string} | {type: 'math'; entry: ProtectedMathEntry}> {
  if (!text.includes('@@LCMATH_')) {
    return [{type: 'text', value: text}];
  }
  const parts = text.split(/(@@LCMATH_[BI]_\d+@@)/g);
  const out: Array<{type: 'text'; value: string} | {type: 'math'; entry: ProtectedMathEntry}> = [];
  for (const part of parts) {
    if (!part) continue;
    const entry = mathMap.get(part);
    if (entry) {
      out.push({type: 'math', entry});
    } else {
      out.push({type: 'text', value: part});
    }
  }
  return out;
}

export function isSingleBlockMathToken(
  token: Token,
  mathMap: Map<string, ProtectedMathEntry>
): ProtectedMathEntry | null {
  if (token.type !== 'paragraph') return null;
  const raw = token.raw?.trim() ?? '';
  if (/^@@LCMATH_B_\d+@@$/.test(raw)) {
    return mathMap.get(raw) ?? null;
  }
  return null;
}

export function isSafeMarkdownUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}
