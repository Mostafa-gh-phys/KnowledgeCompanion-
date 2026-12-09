export type LatexSnippetCategory =
  | 'Document'
  | 'Environments'
  | 'Formatting'
  | 'Structure'
  | 'Calculus'
  | 'Quantum'
  | 'Greek'
  | 'Operators'
  | 'Symbols';

export interface LatexSnippet {
  command: string;
  insert: string; // Uses |$0| as optional cursor placement marker
  previewLatex: string;
  description: string;
  category: LatexSnippetCategory;
}

export const LATEX_SNIPPETS: LatexSnippet[] = [
  // Document & Preamble (TeXcellent document authoring)
  {
    command: '\\documentclass',
    insert:
      '\\documentclass{article}\n\\title{|$0|}\n\\author{}\n\\begin{document}\n\\maketitle\n\n\\section{Introduction}\n\n\\end{document}',
    previewLatex: '\\text{article}',
    description: 'Full LaTeX article template',
    category: 'Document',
  },
  {
    command: '\\usepackage',
    insert: '\\usepackage{|$0|}',
    previewLatex: '\\text{pkg}',
    description: 'Import LaTeX package',
    category: 'Document',
  },
  {
    command: '\\title',
    insert: '\\title{|$0|}',
    previewLatex: '\\text{Title}',
    description: 'Document title',
    category: 'Document',
  },
  {
    command: '\\author',
    insert: '\\author{|$0|}',
    previewLatex: '\\text{Author}',
    description: 'Document author',
    category: 'Document',
  },
  {
    command: '\\maketitle',
    insert: '\\maketitle',
    previewLatex: '\\text{Header}',
    description: 'Render title block',
    category: 'Document',
  },
  {
    command: '\\section',
    insert: '\\section{|$0|}',
    previewLatex: '\\S\\,1',
    description: 'Numbered top-level section',
    category: 'Document',
  },
  {
    command: '\\subsection',
    insert: '\\subsection{|$0|}',
    previewLatex: '\\S\\,1.1',
    description: 'Numbered subsection',
    category: 'Document',
  },
  {
    command: '\\subsubsection',
    insert: '\\subsubsection{|$0|}',
    previewLatex: '\\S\\,1.1.1',
    description: 'Numbered subsubsection',
    category: 'Document',
  },
  {
    command: '\\newcommand',
    insert: '\\newcommand{\\|$0|}{}',
    previewLatex: '\\operatorname{cmd}',
    description: 'Define custom LaTeX macro',
    category: 'Document',
  },
  {
    command: '\\label',
    insert: '\\label{eq:|$0|}',
    previewLatex: '(1)',
    description: 'Attach cross-reference label',
    category: 'Document',
  },
  {
    command: '\\ref',
    insert: '\\ref{|$0|}',
    previewLatex: '1',
    description: 'Reference labeled element',
    category: 'Document',
  },
  {
    command: '\\eqref',
    insert: '\\eqref{eq:|$0|}',
    previewLatex: '(1)',
    description: 'Parenthesized equation reference',
    category: 'Document',
  },
  {
    command: '\\cite',
    insert: '\\cite{|$0|}',
    previewLatex: '[1]',
    description: 'Bibliographic citation',
    category: 'Document',
  },

  // Environments
  {
    command: '\\begin{equation}',
    insert: '\\begin{equation}\n  |$0|\n\\end{equation}',
    previewLatex: 'E = mc^2',
    description: 'Numbered display equation',
    category: 'Environments',
  },
  {
    command: '\\begin{align}',
    insert: '\\begin{align}\n  |$0| &= \\\\\n  &= \n\\end{align}',
    previewLatex: '\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}',
    description: 'Multi-line aligned equations',
    category: 'Environments',
  },
  {
    command: '\\begin{aligned}',
    insert: '\\begin{aligned}\n  |$0|\n\\end{aligned}',
    previewLatex: '\\begin{aligned} a &= b \\\\ c &= d \\end{aligned}',
    description: 'Aligned block inside math mode',
    category: 'Environments',
  },
  {
    command: '\\begin{gather}',
    insert: '\\begin{gather}\n  |$0|\n\\end{gather}',
    previewLatex: '\\begin{gathered} a = b \\\\ c = d \\end{gathered}',
    description: 'Centered multi-line equations',
    category: 'Environments',
  },
  {
    command: '\\begin{cases}',
    insert: '\\begin{cases}\n  |$0| & \\text{if } \\\\\n  & \\text{otherwise}\n\\end{cases}',
    previewLatex: '\\begin{cases} a & x>0 \\\\ b & x\\le 0 \\end{cases}',
    description: 'Piecewise function cases',
    category: 'Environments',
  },
  {
    command: '\\begin{pmatrix}',
    insert: '\\begin{pmatrix}\n  |$0| & \\\\\n  &\n\\end{pmatrix}',
    previewLatex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
    description: 'Parenthesized matrix',
    category: 'Environments',
  },
  {
    command: '\\begin{bmatrix}',
    insert: '\\begin{bmatrix}\n  |$0| & \\\\\n  &\n\\end{bmatrix}',
    previewLatex: '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}',
    description: 'Square-bracket matrix',
    category: 'Environments',
  },
  {
    command: '\\begin{vmatrix}',
    insert: '\\begin{vmatrix}\n  |$0| & \\\\\n  &\n\\end{vmatrix}',
    previewLatex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}',
    description: 'Determinant matrix',
    category: 'Environments',
  },
  {
    command: '\\begin{tabular}',
    insert:
      '\\begin{tabular}{lcc}\n\\hline\nHeader 1 & Header 2 & Header 3 \\\\\n\\hline\n|$0| & & \\\\\n\\hline\n\\end{tabular}',
    previewLatex: '\\begin{array}{cc} a & b \\\\ c & d \\end{array}',
    description: 'LaTeX data table',
    category: 'Environments',
  },
  {
    command: '\\begin{itemize}',
    insert: '\\begin{itemize}\n  \\item |$0|\n  \\item \n\\end{itemize}',
    previewLatex: '\\bullet\\;\\text{item}',
    description: 'Bulleted list',
    category: 'Environments',
  },
  {
    command: '\\begin{enumerate}',
    insert: '\\begin{enumerate}\n  \\item |$0|\n  \\item \n\\end{enumerate}',
    previewLatex: '1.\\;\\text{item}',
    description: 'Numbered list',
    category: 'Environments',
  },
  {
    command: '\\begin{theorem}',
    insert: '\\begin{theorem}[|$0|]\n\n\\end{theorem}',
    previewLatex: '\\textbf{Thm.}',
    description: 'Theorem callout block',
    category: 'Environments',
  },
  {
    command: '\\begin{definition}',
    insert: '\\begin{definition}[|$0|]\n\n\\end{definition}',
    previewLatex: '\\textbf{Def.}',
    description: 'Definition callout block',
    category: 'Environments',
  },
  {
    command: '\\begin{proof}',
    insert: '\\begin{proof}\n  |$0|\n\\end{proof}',
    previewLatex: '\\square',
    description: 'Proof block',
    category: 'Environments',
  },

  // Formatting
  {
    command: '\\textbf',
    insert: '\\textbf{|$0|}',
    previewLatex: '\\textbf{B}',
    description: 'Bold prose text',
    category: 'Formatting',
  },
  {
    command: '\\textit',
    insert: '\\textit{|$0|}',
    previewLatex: '\\textit{I}',
    description: 'Italic prose text',
    category: 'Formatting',
  },
  {
    command: '\\emph',
    insert: '\\emph{|$0|}',
    previewLatex: '\\textit{em}',
    description: 'Emphasized text',
    category: 'Formatting',
  },
  {
    command: '\\texttt',
    insert: '\\texttt{|$0|}',
    previewLatex: '\\texttt{tt}',
    description: 'Monospace inline code',
    category: 'Formatting',
  },
  {
    command: '\\underline',
    insert: '\\underline{|$0|}',
    previewLatex: '\\underline{u}',
    description: 'Underlined text',
    category: 'Formatting',
  },
  {
    command: '\\href',
    insert: '\\href{https://|$0|}{label}',
    previewLatex: '\\text{link}',
    description: 'Hyperlink',
    category: 'Formatting',
  },
  {
    command: '\\item',
    insert: '\\item |$0|',
    previewLatex: '\\bullet',
    description: 'List item entry',
    category: 'Formatting',
  },

  // Structure & Math Fonts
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
    command: '\\binom',
    insert: '\\binom{|$0|}{}',
    previewLatex: '\\binom{n}{k}',
    description: 'Binomial coefficient',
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
    command: '\\boldsymbol',
    insert: '\\boldsymbol{|$0|}',
    previewLatex: '\\boldsymbol{\\sigma}',
    description: 'Bold Greek / math symbol',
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
  {
    command: '\\cancel',
    insert: '\\cancel{|$0|}',
    previewLatex: '\\cancel{x}',
    description: 'Diagonal strikeout cancellation',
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
    command: '\\dv',
    insert: '\\dv{|$0|}{t}',
    previewLatex: '\\dv{f}{t}',
    description: 'Ordinary derivative (physics pkg)',
    category: 'Calculus',
  },
  {
    command: '\\pdv',
    insert: '\\pdv{|$0|}{x}',
    previewLatex: '\\pdv{\\psi}{x}',
    description: 'Partial derivative (physics pkg)',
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
    insert: '\\bra{|$0|}',
    previewLatex: '\\bra{\\psi}',
    description: 'Dirac bra vector',
    category: 'Quantum',
  },
  {
    command: '\\ket',
    insert: '\\ket{|$0|}',
    previewLatex: '\\ket{\\psi}',
    description: 'Dirac ket vector',
    category: 'Quantum',
  },
  {
    command: '\\braket',
    insert: '\\braket{|$0|}{\\phi}',
    previewLatex: '\\braket{\\psi}{\\phi}',
    description: 'Dirac bra-ket inner product',
    category: 'Quantum',
  },
  {
    command: '\\expval',
    insert: '\\expval{|$0|}{\\psi}',
    previewLatex: '\\expval{\\hat{H}}{\\psi}',
    description: 'Quantum expectation value',
    category: 'Quantum',
  },
  {
    command: '\\abs',
    insert: '\\abs{|$0|}',
    previewLatex: '\\abs{x}',
    description: 'Auto-sized absolute value',
    category: 'Quantum',
  },
  {
    command: '\\norm',
    insert: '\\norm{|$0|}',
    previewLatex: '\\norm{\\psi}',
    description: 'Auto-sized norm',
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
 * Extracts an active LaTeX backslash command token (including `\begin{env`) directly preceding cursorPos.
 * Example: "d(E) = \fr" -> { query: "\\fr", startIndex: 7 }
 * Example: "\begin{eq" -> { query: "\\begin{eq", startIndex: 0 }
 */
export function extractLatexTrigger(text: string, cursorPos: number): LatexTriggerMatch | null {
  if (cursorPos <= 0 || cursorPos > text.length) return null;
  const before = text.slice(0, cursorPos);
  const envMatch = before.match(/(^|[^\\])(\\begin\{[a-zA-Z*]*)$/);
  if (envMatch) {
    const token = envMatch[2];
    return {query: token, startIndex: cursorPos - token.length};
  }
  const match = before.match(/(^|[^\\])(\\[a-zA-Z]*)$/);
  if (!match) return null;
  const token = match[2];
  const startIndex = cursorPos - token.length;
  return {query: token, startIndex};
}

/**
 * Scans document source for user-defined \newcommand{\foo}... macros so autocomplete includes them live.
 */
export function extractCustomMacrosAsSnippets(text: string): LatexSnippet[] {
  const seen = new Set<string>();
  const out: LatexSnippet[] = [];
  const re = /\\(?:re)?newcommand\*?\{\s*(\\[a-zA-Z]+)\s*\}(?:\[(\d+)\])?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const cmd = match[1];
    if (seen.has(cmd)) continue;
    seen.add(cmd);
    const argCount = Number(match[2] ?? '0');
    const insert =
      argCount > 0
        ? `${cmd}{|$0|}${'{}'.repeat(argCount - 1)}`
        : cmd;
    out.push({
      command: cmd,
      insert,
      previewLatex: `\\text{${cmd.slice(1)}}`,
      description: `Document macro (${argCount} arg${argCount === 1 ? '' : 's'})`,
      category: 'Document',
    });
  }
  return out;
}

/**
 * Ranks and filters LaTeX snippets by command prefix first, then substring/description match.
 */
export function filterLatexSnippets(
  query: string,
  limit = 10,
  extraSnippets: LatexSnippet[] = []
): LatexSnippet[] {
  const clean = query.trim().toLowerCase();
  if (!clean.startsWith('\\')) return [];

  const catalog = extraSnippets.length > 0 ? [...extraSnippets, ...LATEX_SNIPPETS] : LATEX_SNIPPETS;

  if (clean === '\\') {
    return catalog.slice(0, limit);
  }

  const exactPrefix: LatexSnippet[] = [];
  const cmdContains: LatexSnippet[] = [];
  const descContains: LatexSnippet[] = [];

  for (const snippet of catalog) {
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

  if ((key === '}' || key === ')' || key === ']') && text[selStart] === key) {
    return {nextValue: text, nextCursorPos: selStart + 1};
  }

  return null;
}

export interface TexOutlineItem {
  line: number;
  level: number;
  title: string;
  charOffset: number;
}

export interface TexDocumentStats {
  lines: number;
  words: number;
  chars: number;
  macros: number;
  equations: number;
  headings: TexOutlineItem[];
}

export function computeTexDocumentStats(source: string): TexDocumentStats {
  const linesArr = source.split('\n');
  const words = source.trim() ? source.trim().split(/\s+/).length : 0;
  const macros = (source.match(/\\(?:re)?newcommand\*?\{/g) ?? []).length;
  const displayBlocks = (source.match(/\$\$[\s\S]*?\$\$/g) ?? []).length;
  const envBlocks = (source.match(/\\begin\{(?:equation|align|gather|multline)\*?\}/g) ?? []).length;

  const headings: TexOutlineItem[] = [];
  let offset = 0;
  linesArr.forEach((line, idx) => {
    const secMatch = line.match(/\\(sub)*section\*?\{([^}]+)\}/);
    if (secMatch) {
      const subCount = (secMatch[0].match(/sub/g) ?? []).length;
      headings.push({
        line: idx + 1,
        level: Math.min(3, subCount + 1),
        title: secMatch[2].trim(),
        charOffset: offset,
      });
    } else {
      const mdMatch = line.match(/^(#{1,3})\s+(.+)$/);
      if (mdMatch) {
        headings.push({
          line: idx + 1,
          level: mdMatch[1].length,
          title: mdMatch[2].trim(),
          charOffset: offset,
        });
      }
    }
    offset += line.length + 1;
  });

  return {
    lines: linesArr.length,
    words,
    chars: source.length,
    macros,
    equations: displayBlocks + envBlocks,
    headings,
  };
}

export interface LatexHighlightToken {
  type:
    | 'plain'
    | 'command'
    | 'comment'
    | 'math'
    | 'brace'
    | 'heading'
    | 'env'
    | 'md-bold'
    | 'md-code'
    | 'md-link'
    | 'md-syntax';
  text: string;
}

/**
 * Lightweight deterministic tokenizer for syntax-highlighting LaTeX + Markdown source lines.
 */
export function tokenizeLatexLine(line: string): LatexHighlightToken[] {
  const tokens: LatexHighlightToken[] = [];
  const trimmedStart = line.trimStart();
  if (/^#{1,6}\s/.test(trimmedStart)) {
    return [{type: 'heading', text: line}];
  }
  if (/^```/.test(trimmedStart)) {
    return [{type: 'md-code', text: line}];
  }

  const regex =
    /(%.*$|\\(?:begin|end)\{[a-zA-Z*]+\}|\\[a-zA-Z@]+|\\[\\$%&#_{}]|\$\$?|\*\*[^*]+\*\*|`[^`]+`|\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\)|^>\s?|^-\s\[[xX ]\]\s?|\||[{}[\]])/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({type: 'plain', text: line.slice(lastIndex, match.index)});
    }
    const val = match[0];
    if (val.startsWith('%')) {
      tokens.push({type: 'comment', text: val});
    } else if (val.startsWith('\\begin{') || val.startsWith('\\end{')) {
      tokens.push({type: 'env', text: val});
    } else if (val.startsWith('\\')) {
      tokens.push({type: 'command', text: val});
    } else if (val === '$' || val === '$$') {
      tokens.push({type: 'math', text: val});
    } else if (val.startsWith('**')) {
      tokens.push({type: 'md-bold', text: val});
    } else if (val.startsWith('`')) {
      tokens.push({type: 'md-code', text: val});
    } else if (val.startsWith('[[' ) || (val.startsWith('[') && val.includes(']('))) {
      tokens.push({type: 'md-link', text: val});
    } else if (val === '|' || val.startsWith('>') || val.startsWith('- [')) {
      tokens.push({type: 'md-syntax', text: val});
    } else {
      tokens.push({type: 'brace', text: val});
    }
    lastIndex = match.index + val.length;
  }
  if (lastIndex < line.length) {
    tokens.push({type: 'plain', text: line.slice(lastIndex)});
  }
  if (tokens.length === 0) {
    tokens.push({type: 'plain', text: line});
  }
  return tokens;
}
