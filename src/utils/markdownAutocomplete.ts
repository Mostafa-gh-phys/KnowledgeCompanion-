export type MarkdownSnippetCategory =
  | 'Headings'
  | 'Formatting'
  | 'Lists & Tasks'
  | 'Tables & Blocks'
  | 'Links & Math';

export interface MarkdownSnippet {
  command: string;
  aliases: string[];
  label: string;
  syntaxBadge: string;
  insert: string;
  description: string;
  category: MarkdownSnippetCategory;
}

export const MARKDOWN_SNIPPETS: MarkdownSnippet[] = [
  // Headings
  {
    command: '/h1',
    aliases: ['#', 'h1', 'heading1', 'title'],
    label: 'Heading 1',
    syntaxBadge: '# Title',
    insert: '# |$0|',
    description: 'Top-level Markdown heading',
    category: 'Headings',
  },
  {
    command: '/h2',
    aliases: ['##', 'h2', 'heading2', 'section'],
    label: 'Heading 2',
    syntaxBadge: '## Section',
    insert: '## |$0|',
    description: 'Major section heading',
    category: 'Headings',
  },
  {
    command: '/h3',
    aliases: ['###', 'h3', 'heading3', 'subsection'],
    label: 'Heading 3',
    syntaxBadge: '### Sub',
    insert: '### |$0|',
    description: 'Subsection heading',
    category: 'Headings',
  },
  {
    command: '/h4',
    aliases: ['####', 'h4', 'heading4'],
    label: 'Heading 4',
    syntaxBadge: '#### Sub',
    insert: '#### |$0|',
    description: 'Minor topic heading',
    category: 'Headings',
  },

  // Formatting
  {
    command: '/bold',
    aliases: ['**', 'strong', 'bold'],
    label: 'Bold Text',
    syntaxBadge: '**text**',
    insert: '**|$0|**',
    description: 'Bold emphasis (also auto-detects concepts)',
    category: 'Formatting',
  },
  {
    command: '/italic',
    aliases: ['*', 'em', 'italic'],
    label: 'Italic Text',
    syntaxBadge: '*text*',
    insert: '*|$0|*',
    description: 'Italic emphasis',
    category: 'Formatting',
  },
  {
    command: '/strike',
    aliases: ['~~', 'del', 'strikethrough'],
    label: 'Strikethrough',
    syntaxBadge: '~~text~~',
    insert: '~~|$0|~~',
    description: 'GFM strikethrough text',
    category: 'Formatting',
  },
  {
    command: '/inlinecode',
    aliases: ['`', 'code', 'mono'],
    label: 'Inline Code',
    syntaxBadge: '`code`',
    insert: '`|$0|`',
    description: 'Inline monospace code span',
    category: 'Formatting',
  },

  // Lists & Tasks
  {
    command: '/ul',
    aliases: ['-', 'bullet', 'list'],
    label: 'Bullet List',
    syntaxBadge: '- item',
    insert: '- |$0|\n- ',
    description: 'Unordered bulleted list',
    category: 'Lists & Tasks',
  },
  {
    command: '/ol',
    aliases: ['1.', 'numbered', 'ordered'],
    label: 'Numbered List',
    syntaxBadge: '1. item',
    insert: '1. |$0|\n2. ',
    description: 'Ordered numbered list',
    category: 'Lists & Tasks',
  },
  {
    command: '/task',
    aliases: ['- [', '- [ ]', 'todo', 'checkbox', 'task'],
    label: 'Task Checklist',
    syntaxBadge: '- [ ] todo',
    insert: '- [ ] |$0|\n- [ ] ',
    description: 'GFM interactive checklist items',
    category: 'Lists & Tasks',
  },
  {
    command: '/done',
    aliases: ['- [x]', 'checked', 'done'],
    label: 'Completed Task',
    syntaxBadge: '- [x] done',
    insert: '- [x] |$0|',
    description: 'Checked GFM task item',
    category: 'Lists & Tasks',
  },

  // Tables & Blocks
  {
    command: '/table',
    aliases: ['|', '||', 'tbl', 'table'],
    label: 'GFM Table (3-col)',
    syntaxBadge: '| A | B | C |',
    insert:
      '| Quantity | Expression | Units |\n| :--- | :---: | ---: |\n| |$0| | $x$ | dimensionless |',
    description: 'Aligned GitHub-Flavored Markdown table',
    category: 'Tables & Blocks',
  },
  {
    command: '/table2',
    aliases: ['|', '2col'],
    label: 'Definition Table (2-col)',
    syntaxBadge: '| Key | Val |',
    insert: '| Symbol | Description |\n| :--- | :--- |\n| |$0| | |',
    description: 'Two-column symbol or concept table',
    category: 'Tables & Blocks',
  },
  {
    command: '/code',
    aliases: ['```', '```python', 'python', 'codeblock'],
    label: 'Code Block (Python)',
    syntaxBadge: '```python',
    insert: '```python\n|$0|\n```',
    description: 'Syntax-labeled fenced Python code block',
    category: 'Tables & Blocks',
  },
  {
    command: '/texblock',
    aliases: ['```', '```tex', 'tex'],
    label: 'Code Block (TeX)',
    syntaxBadge: '```tex',
    insert: '```tex\n|$0|\n```',
    description: 'Fenced LaTeX source code snippet',
    category: 'Tables & Blocks',
  },
  {
    command: '/bash',
    aliases: ['```', '```bash', 'sh'],
    label: 'Code Block (Shell)',
    syntaxBadge: '```bash',
    insert: '```bash\n|$0|\n```',
    description: 'Fenced terminal / bash snippet',
    category: 'Tables & Blocks',
  },
  {
    command: '/quote',
    aliases: ['>', 'blockquote'],
    label: 'Blockquote',
    syntaxBadge: '> quote',
    insert: '> |$0|',
    description: 'Indented Markdown blockquote',
    category: 'Tables & Blocks',
  },
  {
    command: '/callout',
    aliases: ['>', 'note', 'theorem', 'callout'],
    label: 'Note / Callout Block',
    syntaxBadge: '> **Note:**',
    insert: '> **Note:** |$0|',
    description: 'Highlighted theorem or remark blockquote',
    category: 'Tables & Blocks',
  },
  {
    command: '/hr',
    aliases: ['---', 'divider', 'rule'],
    label: 'Horizontal Divider',
    syntaxBadge: '---',
    insert: '\n---\n\n|$0|',
    description: 'Section divider line',
    category: 'Tables & Blocks',
  },

  // Links & Math
  {
    command: '/link',
    aliases: ['[]', 'url', 'href'],
    label: 'Markdown Link',
    syntaxBadge: '[label](url)',
    insert: '[|$0|](https://)',
    description: 'External or anchor Markdown hyperlink',
    category: 'Links & Math',
  },
  {
    command: '/image',
    aliases: ['![', 'img', 'figure'],
    label: 'Embedded Image',
    syntaxBadge: '![alt](url)',
    insert: '![|$0|](https://)',
    description: 'Embed figure or diagram image by URL',
    category: 'Links & Math',
  },
  {
    command: '/wiki',
    aliases: ['[[', 'concept', 'wikilink'],
    label: 'Concept WikiLink',
    syntaxBadge: '[[Concept]]',
    insert: '[[|$0|]]',
    description: 'Link or auto-detect a project concept',
    category: 'Links & Math',
  },
  {
    command: '/math',
    aliases: ['$$', 'equation', 'display'],
    label: 'Display MathJax Block',
    syntaxBadge: '$$ ... $$',
    insert: '$$\n|$0|\n$$',
    description: 'Centered MathJax 3 display equation',
    category: 'Links & Math',
  },
  {
    command: '/inlinemath',
    aliases: ['$', 'inline'],
    label: 'Inline MathJax',
    syntaxBadge: '$ ... $',
    insert: '$|$0|$',
    description: 'Inline MathJax 3 expression',
    category: 'Links & Math',
  },
  {
    command: '/align',
    aliases: ['$$', 'aligned', 'steps'],
    label: 'Aligned Equations',
    syntaxBadge: 'aligned',
    insert: '$$\n\\begin{aligned}\n  |$0| &= \\\\\n  &= \n\\end{aligned}\n$$',
    description: 'Multi-line aligned MathJax 3 derivation',
    category: 'Links & Math',
  },
];

export interface MarkdownTriggerMatch {
  mode: 'slash' | 'wikilink' | 'line-prefix';
  query: string;
  startIndex: number;
}

/**
 * Detects active Markdown triggers preceding cursorPos:
 * - Slash commands: `/table`, `/h2`, `/`
 * - WikiLinks: `[[Quant`
 * - Line-start Markdown syntax: `#`, `##`, ```` ``` ````, `- [`, `>`, `|`, `$$`
 */
export function extractMarkdownTrigger(
  text: string,
  cursorPos: number
): MarkdownTriggerMatch | null {
  if (cursorPos <= 0 || cursorPos > text.length) return null;
  const before = text.slice(0, cursorPos);

  // 1. WikiLink [[Concept
  const wikiMatch = before.match(/\[\[([^\]\n]*)$/);
  if (wikiMatch) {
    const token = wikiMatch[0];
    return {
      mode: 'wikilink',
      query: wikiMatch[1],
      startIndex: cursorPos - token.length,
    };
  }

  // 2. Slash command at start of text or after whitespace / opening paren
  const slashMatch = before.match(/(?:^|[\s(])(\/[a-zA-Z0-9_-]*)$/);
  if (slashMatch) {
    const token = slashMatch[1];
    return {
      mode: 'slash',
      query: token,
      startIndex: cursorPos - token.length,
    };
  }

  // 3. Line-start Markdown constructs
  const lastNewline = before.lastIndexOf('\n');
  const currentLine = before.slice(lastNewline + 1);
  const trimmed = currentLine.trimStart();
  const leadingSpaces = currentLine.length - trimmed.length;
  const lineStartIdx = lastNewline + 1 + leadingSpaces;

  if (
    /^#{1,4}$/.test(trimmed) ||
    /^```[a-zA-Z]*$/.test(trimmed) ||
    /^- \[ ?$/.test(trimmed) ||
    /^>$/.test(trimmed) ||
    /^\|\|?$/.test(trimmed) ||
    /^\$\$$/.test(trimmed)
  ) {
    return {
      mode: 'line-prefix',
      query: trimmed,
      startIndex: lineStartIdx,
    };
  }

  return null;
}

export interface MarkdownSuggestionItem {
  command: string;
  insert: string;
  syntaxBadge: string;
  description: string;
  category: string;
}

export function filterMarkdownSnippets(
  trigger: MarkdownTriggerMatch,
  limit = 9,
  conceptTitles: string[] = []
): MarkdownSuggestionItem[] {
  if (trigger.mode === 'wikilink') {
    const q = trigger.query.trim().toLowerCase();
    const matchedConcepts = conceptTitles
      .filter((title) => !q || title.toLowerCase().includes(q))
      .slice(0, limit)
      .map((title) => ({
        command: `[[${title}]]`,
        insert: `[[${title}]]|$0|`,
        syntaxBadge: 'Concept',
        description: 'Link existing project concept',
        category: 'WikiLink',
      }));

    if (matchedConcepts.length > 0) return matchedConcepts;
    if (trigger.query.trim()) {
      return [
        {
          command: `[[${trigger.query.trim()}]]`,
          insert: `[[${trigger.query.trim()}]]|$0|`,
          syntaxBadge: 'New Link',
          description: 'Insert concept WikiLink reference',
          category: 'WikiLink',
        },
      ];
    }
    return [
      {
        command: '[[Concept Name]]',
        insert: '[[|$0|]]',
        syntaxBadge: '[[...]]',
        description: 'Link a concept in this notebook',
        category: 'WikiLink',
      },
    ];
  }

  const q = trigger.query.toLowerCase();

  if (trigger.mode === 'slash') {
    if (q === '/') {
      return MARKDOWN_SNIPPETS.slice(0, limit).map((s) => ({
        command: s.command,
        insert: s.insert,
        syntaxBadge: s.syntaxBadge,
        description: s.description,
        category: s.category,
      }));
    }
    const term = q.slice(1);
    const exactPrefix: MarkdownSnippet[] = [];
    const aliasMatch: MarkdownSnippet[] = [];
    const descMatch: MarkdownSnippet[] = [];

    for (const snip of MARKDOWN_SNIPPETS) {
      if (snip.command.toLowerCase().startsWith(q)) {
        exactPrefix.push(snip);
      } else if (
        snip.aliases.some((a) => a.toLowerCase().includes(term)) ||
        snip.label.toLowerCase().includes(term)
      ) {
        aliasMatch.push(snip);
      } else if (snip.description.toLowerCase().includes(term)) {
        descMatch.push(snip);
      }
    }

    return [...exactPrefix, ...aliasMatch, ...descMatch]
      .slice(0, limit)
      .map((s) => ({
        command: s.command,
        insert: s.insert,
        syntaxBadge: s.syntaxBadge,
        description: s.description,
        category: s.category,
      }));
  }

  // line-prefix mode
  const matches = MARKDOWN_SNIPPETS.filter((snip) =>
    snip.aliases.some((alias) => {
      const a = alias.toLowerCase();
      if (q.startsWith('```')) return a.startsWith('```') && a.includes(q.slice(3));
      return a === q || a.startsWith(q);
    })
  );

  return matches.slice(0, limit).map((s) => ({
    command: s.label,
    insert: s.insert,
    syntaxBadge: s.syntaxBadge,
    description: s.description,
    category: s.category,
  }));
}

export interface MarkdownHelpEntry {
  title: string;
  syntax: string;
  insert: string;
  note: string;
}

export interface MarkdownHelpGroup {
  group: string;
  entries: MarkdownHelpEntry[];
}

export const MARKDOWN_HELP_GROUPS: MarkdownHelpGroup[] = [
  {
    group: 'Headings & Emphasis',
    entries: [
      {title: 'Headings (H1–H4)', syntax: '# H1   ## H2   ### H3', insert: '## |$0|', note: 'Supports nested math like ## $\\hbar \\to 0$'},
      {title: 'Bold & Italic', syntax: '**bold**   *italic*', insert: '**|$0|**', note: 'Double asterisks bolds & highlights concept terms'},
      {title: 'Strikethrough & Code', syntax: '~~del~~   `inline`', insert: '`|$0|`', note: 'GFM strikethrough and monospace inline spans'},
      {title: 'Concept WikiLink', syntax: '[[Concept Name]]', insert: '[[|$0|]]', note: 'Links concept & feeds Auto-detect'},
    ],
  },
  {
    group: 'Lists, Tasks & Dividers',
    entries: [
      {title: 'Bullet & Numbered List', syntax: '- item   1. step', insert: '- |$0|\n- ', note: 'Supports nested lists and inline math'},
      {title: 'Task Checklist', syntax: '- [ ] todo   - [x] done', insert: '- [ ] |$0|\n- [ ] ', note: 'Interactive GFM checkboxes in preview'},
      {title: 'Blockquote / Callout', syntax: '> **Note:** text', insert: '> **Note:** |$0|', note: 'Clean scientific callout block'},
      {title: 'Horizontal Rule', syntax: '---', insert: '\n---\n\n|$0|', note: 'Separates sections'},
    ],
  },
  {
    group: 'GFM Tables & Code Fences',
    entries: [
      {
        title: 'Aligned Table',
        syntax: '| A | B | / | :--- | :---: | ---: |',
        insert: '| Symbol | Meaning | Units |\n| :--- | :--- | ---: |\n| |$0| | | |',
        note: 'Left (:---), center (:---:), right (---:) alignment + inline math',
      },
      {
        title: 'Fenced Code Block',
        syntax: '```python ... ```',
        insert: '```python\n|$0|\n```',
        note: 'Optional language label; skips $ math parsing inside code',
      },
    ],
  },
  {
    group: 'MathJax 3 & Shortcuts',
    entries: [
      {title: 'Inline & Escaped $', syntax: '$E = mc^2$   \\$10', insert: '$|$0|$', note: 'Use \\$ for a literal currency dollar sign'},
      {title: 'Display MathJax 3', syntax: '$$ ... $$', insert: '$$\n|$0|\n$$', note: 'AMS, physics (\\dv, \\pdv, \\ket), braket, cancel'},
      {title: 'Slash & TeX Triggers', syntax: '/table   \\frac   [[', insert: '/|$0|', note: 'Type / for Markdown, \\ for LaTeX, [[ for concepts'},
    ],
  },
];
