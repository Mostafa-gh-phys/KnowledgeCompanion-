export interface LatexSnippet {
  command: string;
  insert: string; // Uses |$0| as optional cursor placement marker
  previewLatex: string;
  description: string;
  category: 'Structure' | 'Calculus' | 'Quantum' | 'Greek' | 'Operators' | 'Symbols';
}

export const LATEX_SNIPPETS: LatexSnippet[] = [
  // Structure
  {
    command: '\\frac',
    insert: '\\frac{|$0|}{}',
    previewLatex: '\\frac{a}{b}',
    description: 'Fraction',
    category: 'Structure',
  },
  {
    command: '\\dfrac',
    insert: '\\dfrac{|$0|}{}',
    previewLatex: '\\dfrac{a}{b}',
    description: 'Display-style fraction',
    category: 'Structure',
  },
  {
    command: '\\tfrac',
    insert: '\\tfrac{|$0|}{}',
    previewLatex: '\\tfrac{a}{b}',
    description: 'Text-style fraction',
    category: 'Structure',
  },
  {
    command: '\\sqrt',
    insert: '\\sqrt{|$0|}',
    previewLatex: '\\sqrt{x}',
    description: 'Square root',
    category: 'Structure',
  },
  {
    command: '\\left(',
    insert: '\\left( |$0| \\right)',
    previewLatex: '\\left( x \\right)',
    description: 'Auto-sized parentheses',
    category: 'Structure',
  },
  {
    command: '\\left[',
    insert: '\\left[ |$0| \\right]',
    previewLatex: '\\left[ x \\right]',
    description: 'Auto-sized brackets',
    category: 'Structure',
  },
  {
    command: '\\left\\{',
    insert: '\\left\\{ |$0| \\right\\}',
    previewLatex: '\\left\\{ x \\right\\}',
    description: 'Auto-sized braces',
    category: 'Structure',
  },
  {
    command: '\\begin{pmatrix}',
    insert: '\\begin{pmatrix}\n  |$0| & \\\\\n  &\n\\end{pmatrix}',
    previewLatex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
    description: 'Parenthesized matrix',
    category: 'Structure',
  },
  {
    command: '\\begin{cases}',
    insert: '\\begin{cases}\n  |$0| & \\text{if } \\\\\n  & \\text{otherwise}\n\\end{cases}',
    previewLatex: '\\begin{cases} a & x>0 \\\\ b & x\\le 0 \\end{cases}',
    description: 'Piecewise cases',
    category: 'Structure',
  },
  {
    command: '\\begin{aligned}',
    insert: '\\begin{aligned}\n  |$0|\n\\end{aligned}',
    previewLatex: '\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}',
    description: 'Aligned multi-line equations',
    category: 'Structure',
  },
  {
    command: '\\text',
    insert: '\\text{|$0|}',
    previewLatex: '\\text{const.}',
    description: 'Upright text in math mode',
    category: 'Structure',
  },
  {
    command: '\\mathrm',
    insert: '\\mathrm{|$0|}',
    previewLatex: '\\mathrm{d}x',
    description: 'Roman upright font',
    category: 'Structure',
  },
  {
    command: '\\mathbf',
    insert: '\\mathbf{|$0|}',
    previewLatex: '\\mathbf{p}',
    description: 'Bold vector font',
    category: 'Structure',
  },
  {
    command: '\\mathcal',
    insert: '\\mathcal{|$0|}',
    previewLatex: '\\mathcal{H}',
    description: 'Calligraphic symbol',
    category: 'Structure',
  },
  {
    command: '\\mathbb',
    insert: '\\mathbb{|$0|}',
    previewLatex: '\\mathbb{R}',
    description: 'Blackboard bold set',
    category: 'Structure',
  },
  {
    command: '\\hat',
    insert: '\\hat{|$0|}',
    previewLatex: '\\hat{H}',
    description: 'Hat accent / operator',
    category: 'Structure',
  },
  {
    command: '\\bar',
    insert: '\\bar{|$0|}',
    previewLatex: '\\bar{d}',
    description: 'Overbar / mean',
    category: 'Structure',
  },
  {
    command: '\\tilde',
    insert: '\\tilde{|$0|}',
    previewLatex: '\\tilde{G}',
    description: 'Tilde accent',
    category: 'Structure',
  },
  {
    command: '\\vec',
    insert: '\\vec{|$0|}',
    previewLatex: '\\vec{q}',
    description: 'Vector arrow',
    category: 'Structure',
  },
  {
    command: '\\dot',
    insert: '\\dot{|$0|}',
    previewLatex: '\\dot{q}',
    description: 'Time derivative dot',
    category: 'Structure',
  },
  {
    command: '\\ddot',
    insert: '\\ddot{|$0|}',
    previewLatex: '\\ddot{q}',
    description: 'Second time derivative',
    category: 'Structure',
  },

  // Calculus & Sums
  {
    command: '\\sum',
    insert: '\\sum_{|$0|}^{\\infty}',
    previewLatex: '\\sum_{n=1}^{\\infty}',
    description: 'Summation',
    category: 'Calculus',
  },
  {
    command: '\\prod',
    insert: '\\prod_{|$0|}^{n}',
    previewLatex: '\\prod_{k=1}^{n}',
    description: 'Product',
    category: 'Calculus',
  },
  {
    command: '\\int',
    insert: '\\int_{|$0|}^{} ',
    previewLatex: '\\int_{a}^{b} f(x)\\,dx',
    description: 'Definite integral',
    category: 'Calculus',
  },
  {
    command: '\\oint',
    insert: '\\oint_{|$0|} ',
    previewLatex: '\\oint_{\\gamma} p\\,dq',
    description: 'Contour / periodic-orbit integral',
    category: 'Calculus',
  },
  {
    command: '\\iint',
    insert: '\\iint_{|$0|} ',
    previewLatex: '\\iint_{\\Omega}',
    description: 'Double integral',
    category: 'Calculus',
  },
  {
    command: '\\lim',
    insert: '\\lim_{|$0| \\to \\infty}',
    previewLatex: '\\lim_{x \\to \\infty}',
    description: 'Limit',
    category: 'Calculus',
  },
  {
    command: '\\partial',
    insert: '\\partial |$0|',
    previewLatex: '\\frac{\\partial f}{\\partial x}',
    description: 'Partial derivative symbol',
    category: 'Calculus',
  },
  {
    command: '\\nabla',
    insert: '\\nabla |$0|',
    previewLatex: '\\nabla \\psi',
    description: 'Nabla / gradient operator',
    category: 'Calculus',
  },

  // Quantum & Physics
  {
    command: '\\hbar',
    insert: '\\hbar',
    previewLatex: '\\hbar',
    description: 'Reduced Planck constant',
    category: 'Quantum',
  },
  {
    command: '\\langle',
    insert: '\\langle |$0| \\rangle',
    previewLatex: '\\langle \\psi | \\phi \\rangle',
    description: 'Angle bracket expectation / inner product',
    category: 'Quantum',
  },
  {
    command: '\\bra',
    insert: '\\langle |$0| |',
    previewLatex: '\\langle \\psi |',
    description: 'Dirac bra vector',
    category: 'Quantum',
  },
  {
    command: '\\ket',
    insert: '| |$0| \\rangle',
    previewLatex: '| \\psi \\rangle',
    description: 'Dirac ket vector',
    category: 'Quantum',
  },
  {
    command: '\\operatorname',
    insert: '\\operatorname{|$0|}',
    previewLatex: '\\operatorname{Tr}',
    description: 'Custom math operator (Tr, Re, Im)',
    category: 'Quantum',
  },
  {
    command: '\\det',
    insert: '\\det(|$0|)',
    previewLatex: '\\det(M_p^r - I)',
    description: 'Determinant',
    category: 'Quantum',
  },
  {
    command: '\\exp',
    insert: '\\exp\\left( |$0| \\right)',
    previewLatex: '\\exp(iS/\\hbar)',
    description: 'Exponential function',
    category: 'Quantum',
  },
  {
    command: '\\cos',
    insert: '\\cos(|$0|)',
    previewLatex: '\\cos(\\theta)',
    description: 'Cosine',
    category: 'Quantum',
  },
  {
    command: '\\sin',
    insert: '\\sin(|$0|)',
    previewLatex: '\\sin(\\theta)',
    description: 'Sine',
    category: 'Quantum',
  },
  {
    command: '\\ln',
    insert: '\\ln(|$0|)',
    previewLatex: '\\ln(x)',
    description: 'Natural logarithm',
    category: 'Quantum',
  },

  // Greek letters
  {command: '\\alpha', insert: '\\alpha', previewLatex: '\\alpha', description: 'Greek alpha', category: 'Greek'},
  {command: '\\beta', insert: '\\beta', previewLatex: '\\beta', description: 'Greek beta', category: 'Greek'},
  {command: '\\gamma', insert: '\\gamma', previewLatex: '\\gamma', description: 'Greek gamma', category: 'Greek'},
  {command: '\\delta', insert: '\\delta', previewLatex: '\\delta', description: 'Greek delta / Dirac delta', category: 'Greek'},
  {command: '\\epsilon', insert: '\\epsilon', previewLatex: '\\epsilon', description: 'Greek epsilon', category: 'Greek'},
  {command: '\\varepsilon', insert: '\\varepsilon', previewLatex: '\\varepsilon', description: 'Variant epsilon', category: 'Greek'},
  {command: '\\zeta', insert: '\\zeta', previewLatex: '\\zeta', description: 'Greek zeta', category: 'Greek'},
  {command: '\\eta', insert: '\\eta', previewLatex: '\\eta', description: 'Greek eta', category: 'Greek'},
  {command: '\\theta', insert: '\\theta', previewLatex: '\\theta', description: 'Greek theta', category: 'Greek'},
  {command: '\\kappa', insert: '\\kappa', previewLatex: '\\kappa', description: 'Greek kappa', category: 'Greek'},
  {command: '\\lambda', insert: '\\lambda', previewLatex: '\\lambda', description: 'Greek lambda', category: 'Greek'},
  {command: '\\mu', insert: '\\mu', previewLatex: '\\mu', description: 'Greek mu (Maslov index)', category: 'Greek'},
  {command: '\\nu', insert: '\\nu', previewLatex: '\\nu', description: 'Greek nu', category: 'Greek'},
  {command: '\\xi', insert: '\\xi', previewLatex: '\\xi', description: 'Greek xi', category: 'Greek'},
  {command: '\\pi', insert: '\\pi', previewLatex: '\\pi', description: 'Greek pi', category: 'Greek'},
  {command: '\\rho', insert: '\\rho', previewLatex: '\\rho', description: 'Greek rho (density)', category: 'Greek'},
  {command: '\\sigma', insert: '\\sigma', previewLatex: '\\sigma', description: 'Greek sigma', category: 'Greek'},
  {command: '\\tau', insert: '\\tau', previewLatex: '\\tau', description: 'Greek tau', category: 'Greek'},
  {command: '\\phi', insert: '\\phi', previewLatex: '\\phi', description: 'Greek phi', category: 'Greek'},
  {command: '\\varphi', insert: '\\varphi', previewLatex: '\\varphi', description: 'Variant phi', category: 'Greek'},
  {command: '\\chi', insert: '\\chi', previewLatex: '\\chi', description: 'Greek chi', category: 'Greek'},
  {command: '\\psi', insert: '\\psi', previewLatex: '\\psi', description: 'Greek psi (wavefunction)', category: 'Greek'},
  {command: '\\omega', insert: '\\omega', previewLatex: '\\omega', description: 'Greek omega', category: 'Greek'},
  {command: '\\Gamma', insert: '\\Gamma', previewLatex: '\\Gamma', description: 'Uppercase Gamma', category: 'Greek'},
  {command: '\\Delta', insert: '\\Delta', previewLatex: '\\Delta', description: 'Uppercase Delta', category: 'Greek'},
  {command: '\\Theta', insert: '\\Theta', previewLatex: '\\Theta', description: 'Uppercase Theta', category: 'Greek'},
  {command: '\\Lambda', insert: '\\Lambda', previewLatex: '\\Lambda', description: 'Uppercase Lambda', category: 'Greek'},
  {command: '\\Sigma', insert: '\\Sigma', previewLatex: '\\Sigma', description: 'Uppercase Sigma', category: 'Greek'},
  {command: '\\Phi', insert: '\\Phi', previewLatex: '\\Phi', description: 'Uppercase Phi', category: 'Greek'},
  {command: '\\Psi', insert: '\\Psi', previewLatex: '\\Psi', description: 'Uppercase Psi', category: 'Greek'},
  {command: '\\Omega', insert: '\\Omega', previewLatex: '\\Omega', description: 'Uppercase Omega', category: 'Greek'},

  // Operators & Relations
  {command: '\\infty', insert: '\\infty', previewLatex: '\\infty', description: 'Infinity', category: 'Symbols'},
  {command: '\\approx', insert: '\\approx', previewLatex: '\\approx', description: 'Approximately equal', category: 'Operators'},
  {command: '\\equiv', insert: '\\equiv', previewLatex: '\\equiv', description: 'Identical / congruent', category: 'Operators'},
  {command: '\\propto', insert: '\\propto', previewLatex: '\\propto', description: 'Proportional to', category: 'Operators'},
  {command: '\\sim', insert: '\\sim', previewLatex: '\\sim', description: 'Asymptotically ~', category: 'Operators'},
  {command: '\\le', insert: '\\le', previewLatex: '\\le', description: 'Less than or equal', category: 'Operators'},
  {command: '\\ge', insert: '\\ge', previewLatex: '\\ge', description: 'Greater than or equal', category: 'Operators'},
  {command: '\\ll', insert: '\\ll', previewLatex: '\\ll', description: 'Much less than', category: 'Operators'},
  {command: '\\gg', insert: '\\gg', previewLatex: '\\gg', description: 'Much greater than', category: 'Operators'},
  {command: '\\neq', insert: '\\neq', previewLatex: '\\neq', description: 'Not equal', category: 'Operators'},
  {command: '\\to', insert: '\\to', previewLatex: '\\to', description: 'Right arrow / maps to', category: 'Operators'},
  {command: '\\mapsto', insert: '\\mapsto', previewLatex: '\\mapsto', description: 'Maps element to', category: 'Operators'},
  {command: '\\Rightarrow', insert: '\\Rightarrow', previewLatex: '\\Rightarrow', description: 'Implies arrow', category: 'Operators'},
  {command: '\\Leftrightarrow', insert: '\\Leftrightarrow', previewLatex: '\\Leftrightarrow', description: 'If and only if', category: 'Operators'},
  {command: '\\cdot', insert: '\\cdot', previewLatex: 'a \\cdot b', description: 'Dot multiplication', category: 'Operators'},
  {command: '\\times', insert: '\\times', previewLatex: 'a \\times b', description: 'Cross / Cartesian product', category: 'Operators'},
  {command: '\\otimes', insert: '\\otimes', previewLatex: 'A \\otimes B', description: 'Tensor product', category: 'Operators'},
  {command: '\\oplus', insert: '\\oplus', previewLatex: 'A \\oplus B', description: 'Direct sum', category: 'Operators'},
  {command: '\\pm', insert: '\\pm', previewLatex: '\\pm', description: 'Plus-minus', category: 'Operators'},
  {command: '\\in', insert: '\\in', previewLatex: 'x \\in X', description: 'Element of', category: 'Operators'},
  {command: '\\subset', insert: '\\subset', previewLatex: 'A \\subset B', description: 'Subset of', category: 'Operators'},
  {command: '\\forall', insert: '\\forall', previewLatex: '\\forall x', description: 'Universal quantifier', category: 'Operators'},
  {command: '\\exists', insert: '\\exists', previewLatex: '\\exists x', description: 'Existential quantifier', category: 'Operators'},
];

export interface LatexTriggerMatch {
  query: string;
  startIndex: number;
}

/**
 * Extracts an active LaTeX backslash command token directly preceding cursorPos.
 * Example: "d(E) = \fr" at end -> { query: "\\fr", startIndex: 7 }
 */
export function extractLatexTrigger(text: string, cursorPos: number): LatexTriggerMatch | null {
  if (cursorPos <= 0 || cursorPos > text.length) return null;
  const before = text.slice(0, cursorPos);
  // Match a single backslash followed by zero or more letters, not preceded by another backslash
  const match = before.match(/(^|[^\\])(\\[a-zA-Z]*)$/);
  if (!match) return null;
  const token = match[2];
  const startIndex = cursorPos - token.length;
  return {query: token, startIndex};
}

/**
 * Ranks and filters LaTeX snippets by command prefix first, then substring/description match.
 */
export function filterLatexSnippets(query: string, limit = 10): LatexSnippet[] {
  const clean = query.trim().toLowerCase();
  if (!clean.startsWith('\\')) return [];

  if (clean === '\\') {
    return LATEX_SNIPPETS.slice(0, limit);
  }

  const exactPrefix: LatexSnippet[] = [];
  const cmdContains: LatexSnippet[] = [];
  const descContains: LatexSnippet[] = [];

  for (const snippet of LATEX_SNIPPETS) {
    const cmdLower = snippet.command.toLowerCase();
    const descLower = snippet.description.toLowerCase();
    if (cmdLower.startsWith(clean)) {
      exactPrefix.push(snippet);
    } else if (cmdLower.includes(clean.slice(1))) {
      cmdContains.push(snippet);
    } else if (descLower.includes(clean.slice(1))) {
      descContains.push(snippet);
    }
  }

  return [...exactPrefix, ...cmdContains, ...descContains].slice(0, limit);
}

/**
 * Replaces the active \command trigger with the selected snippet and computes the exact next cursor index.
 */
export function applyLatexSnippet(
  text: string,
  startIndex: number,
  cursorPos: number,
  snippet: LatexSnippet
): {nextValue: string; nextCursorPos: number} {
  const marker = '|$0|';
  const markerIdx = snippet.insert.indexOf(marker);
  const cleanInsert =
    markerIdx >= 0 ? snippet.insert.replace(marker, '') : snippet.insert;

  const before = text.slice(0, startIndex);
  const after = text.slice(cursorPos);
  const nextValue = before + cleanInsert + after;
  const nextCursorPos =
    markerIdx >= 0 ? startIndex + markerIdx : startIndex + cleanInsert.length;

  return {nextValue, nextCursorPos};
}

const PAIR_CLOSERS: Record<string, string> = {
  '{': '}',
  '(': ')',
  '[': ']',
};

/**
 * Handles auto-closing braces/brackets in LaTeX fields without getting in the way of normal typing.
 */
export function tryAutoPairLatexDelimiter(
  key: string,
  text: string,
  selStart: number,
  selEnd: number
): {nextValue: string; nextCursorPos: number} | null {
  if (selStart !== selEnd) {
    // Wrap selected text if user presses {, (, or [
    const closer = PAIR_CLOSERS[key];
    if (!closer) return null;
    const selected = text.slice(selStart, selEnd);
    const nextValue = text.slice(0, selStart) + key + selected + closer + text.slice(selEnd);
    return {nextValue, nextCursorPos: selStart + 1};
  }

  if (PAIR_CLOSERS[key]) {
    const closer = PAIR_CLOSERS[key];
    const nextValue = text.slice(0, selStart) + key + closer + text.slice(selEnd);
    return {nextValue, nextCursorPos: selStart + 1};
  }

  // Skip over matching closer if cursor is already directly before it
  if ((key === '}' || key === ')' || key === ']') && text[selStart] === key) {
    return {nextValue: text, nextCursorPos: selStart + 1};
  }

  return null;
}
