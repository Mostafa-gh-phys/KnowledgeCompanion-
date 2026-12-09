export type LatexInlineNode =
  | {type: 'text'; value: string}
  | {type: 'math'; latex: string}
  | {type: 'bold'; children: LatexInlineNode[]}
  | {type: 'italic'; children: LatexInlineNode[]}
  | {type: 'code'; value: string}
  | {type: 'underline'; children: LatexInlineNode[]}
  | {type: 'link'; href: string; label: LatexInlineNode[]}
  | {type: 'cite'; keys: string}
  | {type: 'ref'; label: string}
  | {type: 'linebreak'};

export type LatexBlockNode =
  | {type: 'titleblock'; title?: string; author?: string; date?: string}
  | {type: 'heading'; level: 1 | 2 | 3 | 4; numberLabel?: string; children: LatexInlineNode[]}
  | {type: 'paragraph'; children: LatexInlineNode[]}
  | {type: 'display-math'; latex: string; eqNumber?: number; label?: string}
  | {type: 'list'; ordered: boolean; items: LatexInlineNode[][]}
  | {type: 'tabular'; align: Array<'left' | 'center' | 'right'>; rows: Array<{cells: LatexInlineNode[][]; borderBottom?: boolean}>}
  | {type: 'callout'; kind: string; title?: string; body: LatexBlockNode[]}
  | {type: 'blockquote'; body: LatexBlockNode[]}
  | {type: 'code'; language?: string; code: string}
  | {type: 'hr'};

export interface ParsedLatexDocument {
  macrosCount: number;
  blocks: LatexBlockNode[];
}

interface MacroDef {
  name: string;
  argCount: number;
  body: string;
}

function readBracedArg(src: string, startIdx: number): {value: string; nextIdx: number} | null {
  let i = startIdx;
  while (i < src.length && /\s/.test(src[i])) i++;
  if (src[i] !== '{') return null;
  let depth = 0;
  const contentStart = i + 1;
  for (; i < src.length; i++) {
    if (src[i] === '\\' && (src[i + 1] === '{' || src[i + 1] === '}')) {
      i++;
      continue;
    }
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) {
        return {value: src.slice(contentStart, i), nextIdx: i + 1};
      }
    }
  }
  return null;
}

function readOptionalBracketArg(src: string, startIdx: number): {value: string; nextIdx: number} | null {
  let i = startIdx;
  while (i < src.length && /\s/.test(src[i])) i++;
  if (src[i] !== '[') return null;
  const close = src.indexOf(']', i + 1);
  if (close === -1) return null;
  return {value: src.slice(i + 1, close), nextIdx: close + 1};
}

/**
 * Strips unescaped % LaTeX line comments while preserving \% literals and verbatim blocks.
 */
export function stripLatexComments(src: string): string {
  const lines = src.split('\n');
  let inVerbatim = false;
  return lines
    .map((line) => {
      if (/\\begin\{(verbatim|lstlisting)\}/.test(line)) inVerbatim = true;
      if (inVerbatim) {
        if (/\\end\{(verbatim|lstlisting)\}/.test(line)) inVerbatim = false;
        return line;
      }
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '\\') {
          i++;
          continue;
        }
        if (line[i] === '%') {
          return line.slice(0, i);
        }
      }
      return line;
    })
    .join('\n');
}

/**
 * Extracts and expands \newcommand{\cmd}[n]{body} definitions.
 */
export function extractAndExpandMacros(src: string): {expanded: string; macrosCount: number} {
  const macros: MacroDef[] = [];
  let cleaned = '';
  let i = 0;

  while (i < src.length) {
    if (src.startsWith('\\newcommand', i) || src.startsWith('\\renewcommand', i)) {
      const cmdLen = src.startsWith('\\newcommand', i) ? 11 : 13;
      let cursor = i + cmdLen;
      const nameArg = readBracedArg(src, cursor);
      let macroName = '';
      if (nameArg) {
        macroName = nameArg.value.trim();
        cursor = nameArg.nextIdx;
      } else {
        const m = src.slice(cursor).match(/^\s*(\\[a-zA-Z]+)/);
        if (m) {
          macroName = m[1];
          cursor += m[0].length;
        }
      }
      const countOpt = readOptionalBracketArg(src, cursor);
      let argCount = 0;
      if (countOpt) {
        argCount = Math.max(0, Math.min(9, parseInt(countOpt.value, 10) || 0));
        cursor = countOpt.nextIdx;
      }
      const bodyArg = readBracedArg(src, cursor);
      if (macroName && bodyArg) {
        macros.push({name: macroName, argCount, body: bodyArg.value});
        i = bodyArg.nextIdx;
        continue;
      }
    }
    cleaned += src[i];
    i++;
  }

  let expanded = cleaned;
  for (const macro of macros) {
    if (macro.argCount === 0) {
      const escaped = macro.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`${escaped}(?![a-zA-Z])`, 'g');
      expanded = expanded.replace(re, macro.body);
    } else {
      let out = '';
      let idx = 0;
      while (idx < expanded.length) {
        if (
          expanded.startsWith(macro.name, idx) &&
          !/[a-zA-Z]/.test(expanded[idx + macro.name.length] || '')
        ) {
          let cursor = idx + macro.name.length;
          const args: string[] = [];
          let ok = true;
          for (let a = 0; a < macro.argCount; a++) {
            const arg = readBracedArg(expanded, cursor);
            if (!arg) {
              ok = false;
              break;
            }
            args.push(arg.value);
            cursor = arg.nextIdx;
          }
          if (ok) {
            let replaced = macro.body;
            args.forEach((val, aIdx) => {
              replaced = replaced.replaceAll(`#${aIdx + 1}`, val);
            });
            out += replaced;
            idx = cursor;
            continue;
          }
        }
        out += expanded[idx];
        idx++;
      }
      expanded = out;
    }
  }

  return {expanded, macrosCount: macros.length};
}

function normalizeTextPunctuation(raw: string): string {
  return raw
    .replace(/~/g, '\u00A0')
    .replace(/``/g, '\u201C')
    .replace(/''/g, '\u201D')
    .replace(/---/g, '\u2014')
    .replace(/--/g, '\u2013')
    .replace(/\\%/g, '%')
    .replace(/\\&/g, '&')
    .replace(/\\_/g, '_')
    .replace(/\\#/g, '#')
    .replace(/\\\$/g, '$');
}

export function parseLatexInline(input: string): LatexInlineNode[] {
  const nodes: LatexInlineNode[] = [];
  let i = 0;
  let textBuf = '';

  const flushText = () => {
    if (!textBuf) return;
    nodes.push({type: 'text', value: normalizeTextPunctuation(textBuf)});
    textBuf = '';
  };

  while (i < input.length) {
    // Escaped dollar
    if (input[i] === '\\' && input[i + 1] === '$') {
      textBuf += '$';
      i += 2;
      continue;
    }

    // Inline math \( ... \)
    if (input[i] === '\\' && input[i + 1] === '(') {
      const end = input.indexOf('\\)', i + 2);
      if (end !== -1) {
        flushText();
        nodes.push({type: 'math', latex: input.slice(i + 2, end).trim()});
        i = end + 2;
        continue;
      }
    }

    // Inline math $ ... $
    if (input[i] === '$') {
      let end = i + 1;
      let found = -1;
      while (end < input.length) {
        if (input[end] === '\\' && input[end + 1] === '$') {
          end += 2;
          continue;
        }
        if (input[end] === '$') {
          found = end;
          break;
        }
        end++;
      }
      if (found !== -1 && found > i + 1) {
        flushText();
        nodes.push({type: 'math', latex: input.slice(i + 1, found).trim()});
        i = found + 1;
        continue;
      }
    }

    // Line break \\
    if (input[i] === '\\' && input[i + 1] === '\\') {
      flushText();
      nodes.push({type: 'linebreak'});
      i += 2;
      continue;
    }

    // Commands with braces
    if (input[i] === '\\') {
      const cmdMatch = input.slice(i).match(/^\\([a-zA-Z]+)\*?/);
      if (cmdMatch) {
        const cmd = cmdMatch[1];
        const afterCmd = i + cmdMatch[0].length;

        if (cmd === 'textbf' || cmd === 'mathbf') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            flushText();
            nodes.push({type: 'bold', children: parseLatexInline(arg.value)});
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'textit' || cmd === 'emph') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            flushText();
            nodes.push({type: 'italic', children: parseLatexInline(arg.value)});
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'texttt' || cmd === 'verb') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            flushText();
            nodes.push({type: 'code', value: arg.value});
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'underline') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            flushText();
            nodes.push({type: 'underline', children: parseLatexInline(arg.value)});
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'cite' || cmd === 'citep' || cmd === 'citet') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            flushText();
            nodes.push({type: 'cite', keys: arg.value.trim()});
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'ref' || cmd === 'eqref') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            flushText();
            nodes.push({
              type: 'ref',
              label: cmd === 'eqref' ? `(${arg.value.trim()})` : arg.value.trim(),
            });
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'label') {
          const arg = readBracedArg(input, afterCmd);
          if (arg) {
            i = arg.nextIdx;
            continue;
          }
        }
        if (cmd === 'href') {
          const urlArg = readBracedArg(input, afterCmd);
          if (urlArg) {
            const labelArg = readBracedArg(input, urlArg.nextIdx);
            if (labelArg) {
              flushText();
              nodes.push({
                type: 'link',
                href: urlArg.value.trim(),
                label: parseLatexInline(labelArg.value),
              });
              i = labelArg.nextIdx;
              continue;
            }
          }
        }
        if (cmd === 'url') {
          const urlArg = readBracedArg(input, afterCmd);
          if (urlArg) {
            flushText();
            nodes.push({
              type: 'link',
              href: urlArg.value.trim(),
              label: [{type: 'code', value: urlArg.value.trim()}],
            });
            i = urlArg.nextIdx;
            continue;
          }
        }
        if (cmd === 'LaTeX') {
          flushText();
          nodes.push({type: 'text', value: 'LaTeX'});
          i = afterCmd;
          continue;
        }
        if (cmd === 'TeX') {
          flushText();
          nodes.push({type: 'text', value: 'TeX'});
          i = afterCmd;
          continue;
        }
      }
    }

    textBuf += input[i];
    i++;
  }

  flushText();
  return nodes;
}

function parseTabularEnvironment(body: string, colSpec: string): LatexBlockNode {
  const align: Array<'left' | 'center' | 'right'> = [];
  for (const ch of colSpec) {
    if (ch === 'l') align.push('left');
    else if (ch === 'c') align.push('center');
    else if (ch === 'r') align.push('right');
  }

  const rawRows = body
    .replace(/\\(toprule|midrule|bottomrule|hline)/g, '\n__HLINE__\n')
    .split(/\\\\/);

  const rows: Array<{cells: LatexInlineNode[][]; borderBottom?: boolean}> = [];
  for (let rIdx = 0; rIdx < rawRows.length; rIdx++) {
    const cleanedRow = rawRows[rIdx].replace(/__HLINE__/g, '').trim();
    if (!cleanedRow) continue;
    const nextHasHline =
      rawRows[rIdx].includes('__HLINE__') || (rawRows[rIdx + 1]?.includes('__HLINE__') ?? false);

    // Split by unescaped &
    const rawCells: string[] = [];
    let current = '';
    let inMath = false;
    for (let i = 0; i < cleanedRow.length; i++) {
      if (cleanedRow[i] === '\\' && cleanedRow[i + 1] === '&') {
        current += '\\&';
        i++;
        continue;
      }
      if (cleanedRow[i] === '$' && cleanedRow[i - 1] !== '\\') {
        inMath = !inMath;
      }
      if (cleanedRow[i] === '&' && !inMath) {
        rawCells.push(current.trim());
        current = '';
        continue;
      }
      current += cleanedRow[i];
    }
    rawCells.push(current.trim());

    rows.push({
      cells: rawCells.map((cell) => parseLatexInline(cell)),
      borderBottom: nextHasHline,
    });
  }

  return {type: 'tabular', align, rows};
}

function parseListItems(body: string): LatexInlineNode[][] {
  const parts = body.split(/\\item(?![a-zA-Z])/).slice(1);
  return parts.map((item) => parseLatexInline(item.trim().replace(/\s+/g, ' ')));
}

const MATH_ENV_MAP: Record<string, {wrap?: string; numbered: boolean}> = {
  equation: {numbered: true},
  'equation*': {numbered: false},
  align: {wrap: 'aligned', numbered: true},
  'align*': {wrap: 'aligned', numbered: false},
  gather: {wrap: 'gathered', numbered: true},
  'gather*': {wrap: 'gathered', numbered: false},
  multline: {wrap: 'gathered', numbered: true},
  'multline*': {wrap: 'gathered', numbered: false},
  eqnarray: {wrap: 'aligned', numbered: true},
  'eqnarray*': {wrap: 'aligned', numbered: false},
};

const CALLOUT_ENVS = new Set([
  'theorem',
  'lemma',
  'proposition',
  'corollary',
  'definition',
  'remark',
  'example',
  'proof',
  'abstract',
]);

/**
 * Parses a full LaTeX document or snippet into structured blocks for the in-app Local LaTeX Engine.
 * If the input is a single raw math expression without document commands, renders it as display math.
 */
export function parseLatexDocument(rawSource: string): ParsedLatexDocument {
  const uncommented = stripLatexComments(rawSource);
  const {expanded, macrosCount} = extractAndExpandMacros(uncommented);

  // Check if metadata exists before stripping preamble
  let docTitle: string | undefined;
  let docAuthor: string | undefined;
  let docDate: string | undefined;

  const titleMatch = expanded.match(/\\title\{([\s\S]*?)\}/);
  if (titleMatch) docTitle = titleMatch[1].trim();
  const authorMatch = expanded.match(/\\author\{([\s\S]*?)\}/);
  if (authorMatch) docAuthor = authorMatch[1].trim();
  const dateMatch = expanded.match(/\\date\{([\s\S]*?)\}/);
  if (dateMatch) docDate = dateMatch[1].trim();

  // Extract body between \begin{document} and \end{document} if present
  let body = expanded;
  const beginDoc = expanded.indexOf('\\begin{document}');
  if (beginDoc !== -1) {
    const endDoc = expanded.indexOf('\\end{document}', beginDoc);
    body = expanded.slice(
      beginDoc + '\\begin{document}'.length,
      endDoc !== -1 ? endDoc : expanded.length
    );
  } else {
    // Strip standalone preamble commands if user didn't include \begin{document}
    body = body
      .replace(/\\documentclass(\[[^\]]*\])?\{[^}]*\}/g, '')
      .replace(/\\usepackage(\[[^\]]*\])?\{[^}]*\}/g, '')
      .replace(/\\(title|author|date)\{[^}]*\}/g, '');
  }

  // If input looks purely like raw math (e.g., an EquationView expression with no text environments), render cleanly
  const trimmedBody = body.trim();
  if (
    trimmedBody &&
    !trimmedBody.includes('$') &&
    !/\\(section|subsection|subsubsection|paragraph|maketitle|textbf|textit|emph|begin\{(document|itemize|enumerate|tabular|quote|verbatim|abstract|theorem|lemma|definition|proof)\})/.test(
      trimmedBody
    )
  ) {
    const mathBody = trimmedBody
      .replace(/^\\\[/, '')
      .replace(/\\\]$/, '')
      .trim();
    return {
      macrosCount,
      blocks: [{type: 'display-math', latex: mathBody}],
    };
  }

  const blocks: LatexBlockNode[] = [];
  let secCount = 0;
  let subSecCount = 0;
  let subSubSecCount = 0;
  let eqCount = 0;

  let i = 0;
  let paraBuf = '';

  const flushParagraph = () => {
    const cleaned = paraBuf
      .replace(/\\maketitle\b/g, '')
      .trim();
    if (!cleaned) {
      paraBuf = '';
      return;
    }
    const paragraphs = cleaned.split(/\n\s*\n/);
    for (const p of paragraphs) {
      const single = p.trim();
      if (!single) continue;
      // Handle Markdown-style headings gracefully if user switches existing note to Local LaTeX
      if (/^#{1,3}\s+/.test(single) && !single.includes('\n')) {
        const lvl = single.startsWith('### ') ? 3 : single.startsWith('## ') ? 2 : 1;
        blocks.push({
          type: 'heading',
          level: lvl,
          children: parseLatexInline(single.replace(/^#{1,3}\s+/, '')),
        });
      } else {
        blocks.push({
          type: 'paragraph',
          children: parseLatexInline(single.replace(/\s*\n\s*/g, ' ')),
        });
      }
    }
    paraBuf = '';
  };

  while (i < body.length) {
    // 1. \maketitle
    if (body.startsWith('\\maketitle', i) && !/[a-zA-Z]/.test(body[i + 10] || '')) {
      flushParagraph();
      if (docTitle || docAuthor || docDate) {
        blocks.push({type: 'titleblock', title: docTitle, author: docAuthor, date: docDate});
      }
      i += 10;
      continue;
    }

    // 2. \hrule or \noindent\rule...
    if (body.startsWith('\\hrule', i) && !/[a-zA-Z]/.test(body[i + 6] || '')) {
      flushParagraph();
      blocks.push({type: 'hr'});
      i += 6;
      continue;
    }

    // 3. Section headings
    const secMatch = body
      .slice(i)
      .match(/^\\(section|subsection|subsubsection|paragraph)(\*)?/);
    if (secMatch) {
      const kind = secMatch[1];
      const starred = Boolean(secMatch[2]);
      const arg = readBracedArg(body, i + secMatch[0].length);
      if (arg) {
        flushParagraph();
        let numberLabel: string | undefined;
        let level: 1 | 2 | 3 | 4 = 1;
        if (kind === 'section') {
          level = 1;
          if (!starred) {
            secCount++;
            subSecCount = 0;
            subSubSecCount = 0;
            numberLabel = `${secCount}`;
          }
        } else if (kind === 'subsection') {
          level = 2;
          if (!starred) {
            subSecCount++;
            subSubSecCount = 0;
            numberLabel = `${secCount}.${subSecCount}`;
          }
        } else if (kind === 'subsubsection') {
          level = 3;
          if (!starred) {
            subSubSecCount++;
            numberLabel = `${secCount}.${subSecCount}.${subSubSecCount}`;
          }
        } else {
          level = 4;
        }
        blocks.push({
          type: 'heading',
          level,
          numberLabel,
          children: parseLatexInline(arg.value),
        });
        i = arg.nextIdx;
        continue;
      }
    }

    // 4. Display math \[ ... \] and $$ ... $$
    if (body[i] === '\\' && body[i + 1] === '[') {
      const end = body.indexOf('\\]', i + 2);
      if (end !== -1) {
        flushParagraph();
        blocks.push({type: 'display-math', latex: body.slice(i + 2, end).trim()});
        i = end + 2;
        continue;
      }
    }
    if (body[i] === '$' && body[i + 1] === '$') {
      const end = body.indexOf('$$', i + 2);
      if (end !== -1) {
        flushParagraph();
        blocks.push({type: 'display-math', latex: body.slice(i + 2, end).trim()});
        i = end + 2;
        continue;
      }
    }

    // 5. \begin{env} ... \end{env}
    if (body.startsWith('\\begin{', i)) {
      const envHeader = body.slice(i).match(/^\\begin\{([a-zA-Z*]+)\}/);
      if (envHeader) {
        const envName = envHeader[1];
        const closeTag = `\\end{${envName}}`;
        const closeIdx = body.indexOf(closeTag, i + envHeader[0].length);
        if (closeIdx !== -1) {
          let contentStart = i + envHeader[0].length;
          const optTitle = readOptionalBracketArg(body, contentStart);
          if (optTitle && CALLOUT_ENVS.has(envName)) {
            contentStart = optTitle.nextIdx;
          }
          const inner = body.slice(contentStart, closeIdx);
          const afterEnd = closeIdx + closeTag.length;

          // Math environment
          if (MATH_ENV_MAP[envName]) {
            flushParagraph();
            const cfg = MATH_ENV_MAP[envName];
            const labelMatch = inner.match(/\\label\{([^}]+)\}/);
            let cleanMath = inner.replace(/\\label\{[^}]+\}/g, '').trim();
            if (cfg.wrap) {
              cleanMath = `\\begin{${cfg.wrap}}\n${cleanMath}\n\\end{${cfg.wrap}}`;
            }
            if (cfg.numbered) eqCount++;
            blocks.push({
              type: 'display-math',
              latex: cleanMath,
              eqNumber: cfg.numbered ? eqCount : undefined,
              label: labelMatch?.[1],
            });
            i = afterEnd;
            continue;
          }

          // Tabular
          if (envName === 'tabular') {
            flushParagraph();
            const colArg = readBracedArg(body, i + envHeader[0].length);
            const tableBody = colArg
              ? body.slice(colArg.nextIdx, closeIdx)
              : inner;
            blocks.push(parseTabularEnvironment(tableBody, colArg?.value ?? ''));
            i = afterEnd;
            continue;
          }

          // Table wrapper (center/caption around tabular)
          if (envName === 'table') {
            flushParagraph();
            const innerParsed = parseLatexDocument(
              inner.replace(/\\centering\b/g, '').replace(/\\caption\{([^}]*)\}/g, '\n\n\\textbf{Table:} $1\n\n')
            );
            blocks.push(...innerParsed.blocks);
            i = afterEnd;
            continue;
          }

          // Lists
          if (envName === 'itemize' || envName === 'enumerate') {
            flushParagraph();
            blocks.push({
              type: 'list',
              ordered: envName === 'enumerate',
              items: parseListItems(inner),
            });
            i = afterEnd;
            continue;
          }

          // Verbatim / Code
          if (envName === 'verbatim' || envName === 'lstlisting') {
            flushParagraph();
            blocks.push({
              type: 'code',
              language: envName === 'lstlisting' ? 'tex' : undefined,
              code: inner.replace(/^\n|\n$/g, ''),
            });
            i = afterEnd;
            continue;
          }

          // Quote
          if (envName === 'quote' || envName === 'quotation') {
            flushParagraph();
            const nested = parseLatexDocument(inner);
            blocks.push({type: 'blockquote', body: nested.blocks});
            i = afterEnd;
            continue;
          }

          // Callouts (theorem, definition, proof, abstract, etc.)
          if (CALLOUT_ENVS.has(envName)) {
            flushParagraph();
            const nested = parseLatexDocument(inner);
            blocks.push({
              type: 'callout',
              kind: envName.charAt(0).toUpperCase() + envName.slice(1),
              title: optTitle?.value,
              body: nested.blocks,
            });
            i = afterEnd;
            continue;
          }

          // Center / minipage / unknown layout wrapper -> unwrap inner
          if (envName === 'center' || envName === 'flushleft' || envName === 'minipage') {
            flushParagraph();
            const nested = parseLatexDocument(inner);
            blocks.push(...nested.blocks);
            i = afterEnd;
            continue;
          }
        }
      }
    }

    paraBuf += body[i];
    i++;
  }

  flushParagraph();

  // Prepend titleblock automatically if \title existed without \maketitle
  if (
    (docTitle || docAuthor) &&
    !blocks.some((b) => b.type === 'titleblock')
  ) {
    blocks.unshift({type: 'titleblock', title: docTitle, author: docAuthor, date: docDate});
  }

  return {macrosCount, blocks};
}

function inlineNodesToMarkdown(nodes: LatexInlineNode[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
          return node.value;
        case 'math':
          return `$${node.latex}$`;
        case 'bold':
          return `**${inlineNodesToMarkdown(node.children)}**`;
        case 'italic':
          return `*${inlineNodesToMarkdown(node.children)}*`;
        case 'underline':
          return `*${inlineNodesToMarkdown(node.children)}*`;
        case 'code':
          return `\`${node.value}\``;
        case 'link':
          return `[${inlineNodesToMarkdown(node.label)}](${node.href})`;
        case 'cite':
          return `[${node.keys}]`;
        case 'ref':
          return node.label;
        case 'linebreak':
          return '  \n';
      }
    })
    .join('');
}

function blocksToMarkdown(
  blocks: LatexBlockNode[],
  stats: {equations: number; tables: number}
): string[] {
  const out: string[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case 'titleblock': {
        const lines: string[] = [];
        if (block.title) lines.push(`# ${block.title}`);
        const meta = [block.author, block.date].filter(Boolean).join(' · ');
        if (meta) lines.push(`*${meta}*`);
        if (lines.length > 0) out.push(lines.join('\n\n'));
        break;
      }
      case 'heading': {
        const hashes = '#'.repeat(Math.min(4, block.level));
        const num = block.numberLabel ? `${block.numberLabel} ` : '';
        out.push(`${hashes} ${num}${inlineNodesToMarkdown(block.children)}`);
        break;
      }
      case 'paragraph': {
        const text = inlineNodesToMarkdown(block.children).trim();
        if (text) out.push(text);
        break;
      }
      case 'display-math': {
        stats.equations += 1;
        out.push(`$$\n${block.latex}\n$$`);
        break;
      }
      case 'list': {
        const lines = block.items.map((item, idx) =>
          block.ordered
            ? `${idx + 1}. ${inlineNodesToMarkdown(item)}`
            : `- ${inlineNodesToMarkdown(item)}`
        );
        if (lines.length > 0) out.push(lines.join('\n'));
        break;
      }
      case 'tabular': {
        if (block.rows.length === 0) break;
        stats.tables += 1;
        const colCount = Math.max(...block.rows.map((r) => r.cells.length), block.align.length, 1);
        const padCells = (cells: LatexInlineNode[][]) => {
          const row = cells.map((c) => inlineNodesToMarkdown(c).replace(/\|/g, '\\|').trim() || ' ');
          while (row.length < colCount) row.push(' ');
          return `| ${row.join(' | ')} |`;
        };
        const sepRow = Array.from({length: colCount}, (_, i) => {
          const a = block.align[i];
          if (a === 'center') return ':---:';
          if (a === 'right') return '---:';
          return ':---';
        });
        const headerLine = padCells(block.rows[0].cells);
        const sepLine = `| ${sepRow.join(' | ')} |`;
        const bodyLines = block.rows.slice(1).map((r) => padCells(r.cells));
        out.push([headerLine, sepLine, ...bodyLines].join('\n'));
        break;
      }
      case 'callout': {
        const header = `> **${block.kind}${block.title ? ` (${block.title})` : ''}:**`;
        const bodyChunks = blocksToMarkdown(block.body, stats);
        const quotedBody = bodyChunks
          .join('\n\n')
          .split('\n')
          .map((l) => (l.trim() ? `> ${l}` : '>'))
          .join('\n');
        out.push(quotedBody ? `${header}\n>\n${quotedBody}` : header);
        break;
      }
      case 'blockquote': {
        const bodyChunks = blocksToMarkdown(block.body, stats);
        const quoted = bodyChunks
          .join('\n\n')
          .split('\n')
          .map((l) => (l.trim() ? `> ${l}` : '>'))
          .join('\n');
        if (quoted) out.push(quoted);
        break;
      }
      case 'code': {
        out.push(`\`\`\`${block.language ?? ''}\n${block.code}\n\`\`\``);
        break;
      }
      case 'hr': {
        out.push('---');
        break;
      }
    }
  }

  return out;
}

export interface ConvertedLatexImport {
  title?: string;
  markdown: string;
  macrosExpanded: number;
  equationCount: number;
  tableCount: number;
}

/**
 * Converts a full LaTeX (.tex) document or snippet into GFM Markdown + MathJax 3 syntax
 * suitable for Typed Notebooks, expanding \newcommand macros and preserving equations & tables.
 */
export function convertLatexToMarkdown(
  rawSource: string,
  fallbackTitle?: string
): ConvertedLatexImport {
  const parsed = parseLatexDocument(rawSource || '');
  const titleBlock = parsed.blocks.find((b) => b.type === 'titleblock');
  const title =
    (titleBlock && titleBlock.type === 'titleblock' && titleBlock.title) ||
    fallbackTitle;

  const stats = {equations: 0, tables: 0};
  const chunks = blocksToMarkdown(parsed.blocks, stats);
  const markdown = chunks.join('\n\n').trim() || rawSource.trim();

  return {
    title,
    markdown,
    macrosExpanded: parsed.macrosCount,
    equationCount: stats.equations,
    tableCount: stats.tables,
  };
}

