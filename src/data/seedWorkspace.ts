import type {
  ProjectRecord,
  RootWorkspaceStore,
  WorkspaceData,
  WorkspaceLayout,
} from '../types/workspace';

export const SEED_WORKSPACE_DATA: WorkspaceData = {
  concepts: [
    {
      id: 'concept-quantum-chaos',
      title: 'Quantum Chaos',
      type: 'Phenomenon',
      domain: 'Semiclassical Physics',
      labels: ['semiclassical', 'spectral-statistics', 'core-topic'],
      description:
        'Study of quantized dynamical systems whose classical counterparts exhibit deterministic chaos, exponential sensitivity to initial conditions, and mixing phase-space trajectories.',
      equationIds: ['eq-gutzwiller-trace', 'eq-weyl-law'],
      notebookIds: ['nb-math-notes'],
      inlineNotes:
        'Since unitary quantum evolution preserves inner products, quantum chaos manifests not as exponential trajectory divergence, but in spectral statistics, eigenfunction scarring, and semiclassical periodic-orbit interference.',
      relationships: [
        {
          id: 'rel-1',
          targetConceptId: 'concept-gutzwiller-formula',
          kind: 'depends on',
          note: 'Periodic orbit quantization bridge',
        },
        {
          id: 'rel-2',
          targetConceptId: 'concept-bgs',
          kind: 'exemplifies',
          note: 'Level repulsion follows GOE/GUE',
        },
      ],
      attachments: [
        {
          id: 'att-1',
          name: 'stadium_billiard_scars.png',
          kind: 'figure',
          sizeLabel: '412 KB',
          urlOrNote: 'Bunimovich stadium eigenstate amplitude distribution at k = 42.18',
        },
        {
          id: 'att-2',
          name: 'level_spacing_spectrum.csv',
          kind: 'dataset',
          sizeLabel: '86 KB',
          urlOrNote: 'Unfolded eigenvalues E_n for Sinai billiard',
        },
      ],
      referenceIds: ['ref-gutzwiller-1971', 'ref-bgs-1984'],
      reviewQuestions: [
        {
          id: 'rq-qc-1',
          question:
            'Why can a bounded, time-independent quantum system not exhibit exponential sensitivity to initial states in Hilbert space?',
          answer:
            'Because Schrödinger evolution is unitary (||ψ₁(t) - ψ₂(t)|| is preserved in time) and a bounded system has a discrete energy spectrum, leading to quasi-periodic time evolution.',
          easeFactor: 2.5,
          intervalDays: 1,
          repetitions: 0,
          dueAt: '2026-11-26T00:00:00.000Z',
        },
        {
          id: 'rq-qc-2',
          question: 'At what timescale does the semiclassical correspondence break down in chaotic systems?',
          answer:
            'At the Ehrenfest (log) time t_E ~ (1/λ) ln(S/ħ), where wavepacket spreading reaches macroscopic phase-space scales and interference dominates.',
          easeFactor: 2.5,
          intervalDays: 3,
          repetitions: 1,
          dueAt: '2026-11-26T00:00:00.000Z',
        },
      ],
      updatedAt: '2026-11-26T10:15:00.000Z',
    },
    {
      id: 'concept-gutzwiller-formula',
      title: 'Gutzwiller Trace Formula',
      type: 'Theorem',
      domain: 'Semiclassical Analysis',
      labels: ['periodic-orbits', 'trace-formula'],
      description:
        'Asymptotic semiclassical identity relating the oscillatory part of the quantum density of states to a coherent sum over all unstable isolated periodic orbits of the corresponding classical Hamiltonian.',
      equationIds: ['eq-gutzwiller-trace', 'eq-van-vleck'],
      notebookIds: ['nb-math-notes'],
      inlineNotes:
        'Derived via stationary phase evaluation of the trace of the Van Vleck–Pauli semiclassical Green function. Diverges near bifurcations without uniform approximations.',
      relationships: [
        {
          id: 'rel-3',
          targetConceptId: 'concept-semiclassical-prop',
          kind: 'derives',
          note: 'Stationary phase on ∫ dq G(q,q;E)',
        },
        {
          id: 'rel-4',
          targetConceptId: 'concept-maslov-index',
          kind: 'depends on',
          note: 'Tracks caustic phase shifts',
        },
      ],
      attachments: [
        {
          id: 'att-3',
          name: 'periodic_orbit_stability.py',
          kind: 'code',
          sizeLabel: '14 KB',
          urlOrNote: 'Monodromy matrix eigenvalues for hyperbola billiards',
        },
      ],
      referenceIds: ['ref-gutzwiller-1971', 'ref-haake-2010'],
      reviewQuestions: [
        {
          id: 'rq-gtf-1',
          question:
            'In the Gutzwiller trace formula, what determines the amplitude weighting of a primitive periodic orbit p repeated r times?',
          answer:
            'The classical period T_p in the numerator and √|det(M_p^r - I)| in the denominator, where M_p is the transverse monodromy (stability) matrix.',
          easeFactor: 2.5,
          intervalDays: 1,
          repetitions: 0,
          dueAt: '2026-11-26T00:00:00.000Z',
        },
      ],
      updatedAt: '2026-11-26T09:50:00.000Z',
    },
    {
      id: 'concept-semiclassical-prop',
      title: 'Semiclassical Propagator',
      type: 'Operator',
      domain: 'Path Integrals',
      labels: ['van-vleck', 'path-integral'],
      description:
        'Van Vleck–Pauli–Morette asymptotic approximation of the Feynman path integral kernel K(q_b, q_a; t) in the limit ħ → 0 as a sum over classical trajectories connecting q_a to q_b.',
      equationIds: ['eq-van-vleck'],
      notebookIds: ['nb-math-notes'],
      inlineNotes:
        'The prefactor √|det(-∂²S/∂q_a∂q_b)| preserves probability conservation along classical ray tubes, while the Maslov phase compensates sign flips past focal points.',
      relationships: [
        {
          id: 'rel-5',
          targetConceptId: 'concept-maslov-index',
          kind: 'depends on',
          note: 'Focal point phase correction',
        },
      ],
      attachments: [],
      referenceIds: ['ref-gutzwiller-1971'],
      reviewQuestions: [
        {
          id: 'rq-sp-1',
          question: 'Which matrix determinant appears inside the Van Vleck prefactor?',
          answer:
            'The Van Vleck determinant det(-∂²S(q_b, q_a; t) / ∂q_a ∂q_b), measuring the classical trajectory density.',
          easeFactor: 2.5,
          intervalDays: 2,
          repetitions: 1,
          dueAt: '2026-11-26T00:00:00.000Z',
        },
      ],
      updatedAt: '2026-11-25T16:40:00.000Z',
    },
    {
      id: 'concept-bgs',
      title: 'Bohigas–Giannoni–Schmit Conjecture',
      type: 'Conjecture',
      domain: 'Random Matrix Theory',
      labels: ['GOE', 'level-repulsion'],
      description:
        'States that the universal short-range spectral fluctuations of time-reversal invariant quantum systems with chaotic classical limits follow the Gaussian Orthogonal Ensemble (GOE) of random matrices.',
      equationIds: ['eq-wigner-surmise'],
      notebookIds: ['nb-math-notes'],
      inlineNotes:
        'Broken time-reversal symmetry shifts statistics from GOE (β=1) to GUE (β=2). Contrasts sharply with Berry–Tabor Poissonian statistics for integrable systems.',
      relationships: [
        {
          id: 'rel-6',
          targetConceptId: 'concept-berry-tabor',
          kind: 'contrasts with',
          note: 'GOE level repulsion vs. Poisson clustering',
        },
      ],
      attachments: [],
      referenceIds: ['ref-bgs-1984', 'ref-haake-2010'],
      reviewQuestions: [
        {
          id: 'rq-bgs-1',
          question: 'How does the nearest-neighbor level spacing P(s) behave as s → 0 under GOE vs. GUE?',
          answer:
            'P(s) ∝ s^β as s → 0, giving linear repulsion (β = 1) for GOE and quadratic repulsion (β = 2) for GUE.',
          easeFactor: 2.5,
          intervalDays: 1,
          repetitions: 0,
          dueAt: '2026-11-26T00:00:00.000Z',
        },
      ],
      updatedAt: '2026-11-25T14:20:00.000Z',
    },
    {
      id: 'concept-berry-tabor',
      title: 'Berry–Tabor Conjecture',
      type: 'Conjecture',
      domain: 'Integrable Systems',
      labels: ['poisson', 'integrable'],
      description:
        'Generic classically integrable quantum systems exhibit uncorrelated, Poisson-distributed energy level spacings P(s) = e^{-s} after spectral unfolding.',
      equationIds: ['eq-weyl-law'],
      notebookIds: [],
      inlineNotes: 'Exceptions include harmonic oscillators and resonant rational tori.',
      relationships: [],
      attachments: [],
      referenceIds: ['ref-berry-tabor-1977'],
      reviewQuestions: [],
      updatedAt: '2026-11-24T11:00:00.000Z',
    },
    {
      id: 'concept-maslov-index',
      title: 'Maslov Index',
      type: 'Definition',
      domain: 'Symplectic Geometry',
      labels: ['caustics', 'topology'],
      description:
        'Integer topological invariant counting the number of conjugate points (caustics) encountered along a classical periodic orbit or Lagrangian manifold, shifting semiclassical phase by -πμ/2.',
      equationIds: ['eq-gutzwiller-trace'],
      notebookIds: ['nb-math-notes'],
      inlineNotes:
        'Ensures single-valuedness of EBK torus quantization and fixes the phase of periodic orbit contributions in Gutzwiller sums.',
      relationships: [],
      attachments: [],
      referenceIds: ['ref-gutzwiller-1971'],
      reviewQuestions: [],
      updatedAt: '2026-11-24T09:30:00.000Z',
    },
  ],
  equations: [
    {
      id: 'eq-gutzwiller-trace',
      title: 'Gutzwiller Trace Formula',
      label: 'Eq. (1)',
      latex:
        'd_{\\mathrm{osc}}(E) = \\frac{1}{\\pi\\hbar} \\sum_{p} \\sum_{r=1}^{\\infty} \\frac{T_p}{\\sqrt{|\\det(M_p^r - I)|}} \\cos\\!\\left[ r\\left(\\frac{S_p(E)}{\\hbar} - \\frac{\\pi \\mu_p}{2}\\right) \\right]',
      assumptions: [
        'All periodic orbits p are isolated and unstable (hyperbolic); no continuous families.',
        'Semiclassical regime ħ → 0 with action S_p(E) ≫ ħ.',
        'Energy E lies away from bifurcations where det(M_p^r - I) → 0.',
      ],
      symbols: [
        {symbol: 'd_{\\mathrm{osc}}(E)', meaning: 'Oscillatory density of states', unitsOrDomain: 'E⁻¹'},
        {symbol: 'T_p', meaning: 'Period of primitive orbit p', unitsOrDomain: 's'},
        {symbol: 'S_p(E)', meaning: 'Reduced classical action ∮ p · dq', unitsOrDomain: 'J·s'},
        {symbol: 'M_p', meaning: 'Transverse monodromy stability matrix', unitsOrDomain: 'ℝ^{2(f-1)×2(f-1)}'},
        {symbol: '\\mu_p', meaning: 'Maslov index along orbit p', unitsOrDomain: 'ℤ'},
      ],
      derivationIds: ['deriv-gutzwiller'],
      referenceIds: ['ref-gutzwiller-1971', 'ref-haake-2010'],
      conceptIds: ['concept-quantum-chaos', 'concept-gutzwiller-formula', 'concept-maslov-index'],
      updatedAt: '2026-11-26T10:10:00.000Z',
    },
    {
      id: 'eq-van-vleck',
      title: 'Van Vleck–Pauli Semiclassical Propagator',
      label: 'Eq. (2)',
      latex:
        'K_{\\mathrm{sc}}(\\mathbf{q}_b, \\mathbf{q}_a; t) = \\left(\\frac{1}{2\\pi i \\hbar}\\right)^{f/2} \\sum_{\\mathrm{cl}} \\left| \\det \\left( -\\frac{\\partial^2 S_{\\mathrm{cl}}}{\\partial \\mathbf{q}_b \\partial \\mathbf{q}_a} \\right) \\right|^{1/2} \\exp\\!\\left( \\frac{i}{\\hbar} S_{\\mathrm{cl}}(\\mathbf{q}_b, \\mathbf{q}_a; t) - \\frac{i\\pi}{2} \\nu_{\\mathrm{cl}} \\right)',
      assumptions: [
        'f spatial degrees of freedom with non-degenerate classical trajectories.',
        'Hamiltonian H(q,p) is smooth and time-independent.',
      ],
      symbols: [
        {symbol: 'K_{\\mathrm{sc}}', meaning: 'Semiclassical propagator kernel', unitsOrDomain: 'L^{-f}'},
        {symbol: 'S_{\\mathrm{cl}}', meaning: 'Hamilton principal function ∫ L dt', unitsOrDomain: 'J·s'},
        {symbol: '\\nu_{\\mathrm{cl}}', meaning: 'Morse / focal point index', unitsOrDomain: 'ℤ_{\\ge 0}'},
      ],
      derivationIds: ['deriv-gutzwiller'],
      referenceIds: ['ref-gutzwiller-1971'],
      conceptIds: ['concept-semiclassical-prop', 'concept-gutzwiller-formula'],
      updatedAt: '2026-11-25T17:00:00.000Z',
    },
    {
      id: 'eq-weyl-law',
      title: 'Weyl Mean Density of States',
      label: 'Eq. (3)',
      latex:
        '\\bar{d}(E) = \\frac{1}{(2\\pi\\hbar)^f} \\int d^f q\\, d^f p \\; \\delta\\big(E - H(\\mathbf{q}, \\mathbf{p})\\big) + \\mathcal{O}(\\hbar^{1-f})',
      assumptions: [
        'Smooth energy shell Σ_E = {H(q,p) = E} of finite Liouville volume.',
        'Represents zero-length (t → 0) contribution to the Green function trace.',
      ],
      symbols: [
        {symbol: '\\bar{d}(E)', meaning: 'Smooth Thomas–Fermi / Weyl level density', unitsOrDomain: 'E⁻¹'},
        {symbol: 'f', meaning: 'Configuration space dimension', unitsOrDomain: 'ℕ'},
      ],
      derivationIds: ['deriv-gutzwiller'],
      referenceIds: ['ref-berry-tabor-1977', 'ref-haake-2010'],
      conceptIds: ['concept-quantum-chaos', 'concept-berry-tabor'],
      updatedAt: '2026-11-25T13:15:00.000Z',
    },
    {
      id: 'eq-wigner-surmise',
      title: 'Wigner Surmise (GOE Nearest-Neighbor Spacing)',
      label: 'Eq. (4)',
      latex:
        'P_{\\mathrm{GOE}}(s) = \\frac{\\pi}{2} s \\exp\\!\\left(-\\frac{\\pi}{4} s^2\\right), \\qquad P_{\\mathrm{Poisson}}(s) = e^{-s}',
      assumptions: [
        'Spectrum is unfolded to unit mean spacing ⟨s⟩ = 1.',
        'System possesses anti-unitary time-reversal symmetry T² = +1.',
      ],
      symbols: [
        {symbol: 's', meaning: 'Normalized nearest-neighbor level spacing', unitsOrDomain: 'dimensionless'},
        {symbol: 'P_{\\mathrm{GOE}}(s)', meaning: '2×2 GOE surmise distribution', unitsOrDomain: 'dimensionless'},
      ],
      derivationIds: [],
      referenceIds: ['ref-bgs-1984'],
      conceptIds: ['concept-bgs'],
      updatedAt: '2026-11-24T19:00:00.000Z',
    },
  ],
  derivations: [
    {
      id: 'deriv-gutzwiller',
      title: 'Gutzwiller Derivation',
      summary:
        'Complete semiclassical derivation of the periodic-orbit trace formula starting from the Feynman propagator, passing through the energy Green function via Laplace transform, and evaluating the spatial trace by stationary phase.',
      domain: 'Semiclassical Quantum Mechanics',
      conceptIds: ['concept-gutzwiller-formula', 'concept-semiclassical-prop', 'concept-maslov-index'],
      referenceIds: ['ref-gutzwiller-1971', 'ref-haake-2010'],
      steps: [
        {
          id: 'step-1',
          title: '1. Density of States from Retarded Green Function',
          latex:
            'd(E) = \\sum_{n} \\delta(E - E_n) = -\\frac{1}{\\pi} \\operatorname{Im} \\operatorname{Tr} G^+(E) = -\\frac{1}{\\pi} \\operatorname{Im} \\int d^f q\\, G^+(\\mathbf{q}, \\mathbf{q}; E)',
          justification:
            'Apply Sokhotski–Plemelj identity 1/(x + i0⁺) = P(1/x) - iπδ(x) to the spectral decomposition of the resolvent (E + i0⁺ - Ĥ)⁻¹.',
          assumptionNote: 'Spectrum of Ĥ is purely discrete on bounded phase space.',
          linkedEquationId: 'eq-weyl-law',
        },
        {
          id: 'step-2',
          title: '2. Laplace Transform of the Van Vleck Propagator',
          latex:
            'G^+_{\\mathrm{sc}}(\\mathbf{q}_b, \\mathbf{q}_a; E) = \\frac{1}{i\\hbar} \\int_0^\\infty dt\\, e^{\\frac{i}{\\hbar}(E + i0^+)t} K_{\\mathrm{sc}}(\\mathbf{q}_b, \\mathbf{q}_a; t)',
          justification:
            'Substitute the Van Vleck–Pauli propagator K_sc into the Fourier–Laplace transform from time t to energy E.',
          assumptionNote: 'Requires ħ → 0 so time integral is dominated by stationary points.',
          linkedEquationId: 'eq-van-vleck',
        },
        {
          id: 'step-3',
          title: '3. Stationary Phase in Time (Hamiltonian Energy Selection)',
          latex:
            '\\frac{\\partial}{\\partial t}\\Big( E t + S_{\\mathrm{cl}}(\\mathbf{q}_b, \\mathbf{q}_a; t) \\Big) = 0 \\implies E = -\\frac{\\partial S_{\\mathrm{cl}}}{\\partial t} = H(\\mathbf{q}, \\mathbf{p})',
          justification:
            'Stationary phase selects only classical trajectories running from q_a to q_b at fixed energy E, converting principal function S_cl into reduced action S(q_b, q_a; E) = ∫ p · dq.',
          assumptionNote: 'Short-time t → 0 singularity produces the smooth Weyl term d̄(E).',
        },
        {
          id: 'step-4',
          title: '4. Spatial Trace Stationary Phase (Periodicity Condition)',
          latex:
            '\\left. \\nabla_{\\mathbf{q}} S(\\mathbf{q}_b, \\mathbf{q}_a; E) \\right|_{\\mathbf{q}_a=\\mathbf{q}_b=\\mathbf{q}} = \\mathbf{p}_b - \\mathbf{p}_a = 0',
          justification:
            'Evaluating Tr G⁺ requires setting q_a = q_b = q and integrating over q. Stationary phase forces initial and final momenta to match: the trajectory closes smoothly in phase space as a periodic orbit.',
          assumptionNote: 'Orbits must be isolated; transverse coordinates q_⊥ are integrated Gaussian-wise.',
        },
        {
          id: 'step-5',
          title: '5. Transverse Gaussian Integration & Monodromy Determinant',
          latex:
            'd_{\\mathrm{osc}}(E) = \\frac{1}{\\pi\\hbar} \\sum_{p} \\sum_{r=1}^{\\infty} \\frac{T_p}{\\sqrt{|\\det(M_p^r - I)|}} \\cos\\!\\left[ r\\left(\\frac{S_p(E)}{\\hbar} - \\frac{\\pi \\mu_p}{2}\\right) \\right]',
          justification:
            'Integrating along the orbit coordinate q_∥ gives the primitive period T_p, while the (f-1) transverse Gaussian integrals assemble the monodromy matrix determinant |det(M_p^r - I)|^{-1/2} and accumulate Maslov phase μ_p.',
          assumptionNote: 'Valid for hyperbolic (det(M_p^r - I) ≠ 0) isolated orbits.',
          linkedEquationId: 'eq-gutzwiller-trace',
        },
      ],
      updatedAt: '2026-11-26T10:30:00.000Z',
    },
    {
      id: 'deriv-stationary-phase',
      title: 'Multidimensional Stationary Phase Lemma',
      summary:
        'Asymptotic expansion of oscillatory integrals ∫ g(x) exp(i λ φ(x)) dx as λ → ∞ around non-degenerate critical points.',
      domain: 'Asymptotic Analysis',
      conceptIds: ['concept-semiclassical-prop'],
      referenceIds: ['ref-haake-2010'],
      steps: [
        {
          id: 'sp-step-1',
          title: '1. Quadratic Taylor Expansion Around Critical Point x₀',
          latex:
            '\\phi(\\mathbf{x}) = \\phi(\\mathbf{x}_0) + \\frac{1}{2}(\\mathbf{x} - \\mathbf{x}_0)^T H_\\phi(\\mathbf{x}_0) (\\mathbf{x} - \\mathbf{x}_0) + \\mathcal{O}(|\\mathbf{x}-\\mathbf{x}_0|^3)',
          justification: 'Since ∇φ(x₀) = 0, the leading oscillatory phase variation is governed by the Hessian H_φ(x₀).',
        },
        {
          id: 'sp-step-2',
          title: '2. Fresnel–Gaussian Integration & Signature Phase',
          latex:
            'I(\\lambda) \\sim \\left(\\frac{2\\pi}{\\lambda}\\right)^{n/2} \\frac{g(\\mathbf{x}_0)}{\\sqrt{|\\det H_\\phi(\\mathbf{x}_0)|}} \\exp\\!\\left( i\\lambda\\phi(\\mathbf{x}_0) + i\\frac{\\pi}{4}\\operatorname{sgn} H_\\phi(\\mathbf{x}_0) \\right)',
          justification:
            'Diagonalize symmetric Hessian into n_+ positive and n_- negative eigenvalues; each mode yields √(2π/λ|μ_k|) e^{±iπ/4}.',
        },
      ],
      updatedAt: '2026-11-24T15:10:00.000Z',
    },
  ],
  conceptMaps: [
    {
      id: 'map-quantum-chaos',
      title: 'Quantum Chaos Map',
      description:
        'Conceptual architecture linking classical hyperbolicity, semiclassical path integrals, periodic orbit quantization, and random matrix spectral universality.',
      nodes: [
        {
          id: 'node-1',
          conceptId: 'concept-quantum-chaos',
          label: 'Quantum Chaos',
          subtitle: 'Phenomenon · Semiclassical',
          x: 350,
          y: 50,
          category: 'Phenomenon',
        },
        {
          id: 'node-2',
          conceptId: 'concept-semiclassical-prop',
          label: 'Semiclassical Propagator',
          subtitle: 'Operator · Van Vleck–Pauli',
          x: 24,
          y: 230,
          category: 'Operator',
          linkedEquationId: 'eq-van-vleck',
        },
        {
          id: 'node-3',
          conceptId: 'concept-gutzwiller-formula',
          label: 'Gutzwiller Trace Formula',
          subtitle: 'Theorem · Periodic Orbits',
          x: 350,
          y: 240,
          category: 'Theorem',
          linkedEquationId: 'eq-gutzwiller-trace',
        },
        {
          id: 'node-4',
          conceptId: 'concept-bgs',
          label: 'BGS Conjecture',
          subtitle: 'Conjecture · GOE / GUE',
          x: 668,
          y: 230,
          category: 'Conjecture',
          linkedEquationId: 'eq-wigner-surmise',
        },
        {
          id: 'node-5',
          conceptId: 'concept-maslov-index',
          label: 'Maslov Index',
          subtitle: 'Definition · Caustic Phase',
          x: 185,
          y: 420,
          category: 'Definition',
        },
        {
          id: 'node-6',
          conceptId: 'concept-berry-tabor',
          label: 'Berry–Tabor Conjecture',
          subtitle: 'Conjecture · Poissonian',
          x: 525,
          y: 420,
          category: 'Conjecture',
          linkedEquationId: 'eq-weyl-law',
        },
      ],
      edges: [
        {id: 'edge-1', fromNodeId: 'node-2', toNodeId: 'node-3', label: 'stationary phase trace'},
        {id: 'edge-2', fromNodeId: 'node-3', toNodeId: 'node-1', label: 'quantizes chaotic spectrum'},
        {id: 'edge-3', fromNodeId: 'node-1', toNodeId: 'node-4', label: 'universal level statistics'},
        {id: 'edge-4', fromNodeId: 'node-5', toNodeId: 'node-3', label: 'phase shift -πμ/2'},
        {id: 'edge-5', fromNodeId: 'node-4', toNodeId: 'node-6', label: 'contrasts with integrable'},
      ],
      updatedAt: '2026-11-26T10:00:00.000Z',
    },
  ],
  researchMaps: [
    {
      id: 'rmap-quantum-chaos',
      title: 'Quantum Chaos Research Roadmap',
      objective:
        'Connect periodic orbit cycle expansions to spectral rigidity Δ₃(L) and verify scar localization thresholds in chaotic billiards.',
      nodes: [
        {
          id: 'rnode-1',
          title: 'RQ1: Diagonal Approximation Breakdown',
          stage: 'Question',
          status: 'Verified',
          notes: 'Why does Berry diagonal sum diverge beyond Heisenberg time τ > 1?',
          x: 28,
          y: 36,
          linkedConceptId: 'concept-quantum-chaos',
        },
        {
          id: 'rnode-2',
          title: 'Lit: Gutzwiller (1971) & BGS (1984)',
          stage: 'Literature',
          status: 'Verified',
          notes: 'Established trace formula amplitude weights and GOE spectral universality.',
          x: 310,
          y: 36,
          linkedPdfId: 'pdf-research-paper',
        },
        {
          id: 'rnode-3',
          title: 'Formalism: Sieber–Richter Loop Pairs',
          stage: 'Formalism',
          status: 'In Progress',
          notes: 'Include figure-eight self-encounters for off-diagonal τ² correction.',
          x: 170,
          y: 200,
          linkedDerivationId: 'deriv-gutzwiller',
        },
        {
          id: 'rnode-4',
          title: 'Gap: Bifurcation Uniformization',
          stage: 'Gap',
          status: 'Open',
          notes: 'Standard Van Vleck prefactor blows up when det(M_p - I) → 0.',
          x: 28,
          y: 364,
          linkedConceptId: 'concept-gutzwiller-formula',
        },
        {
          id: 'rnode-5',
          title: 'Milestone: Sinai Billiard Unfolding Benchmark',
          stage: 'Milestone',
          status: 'In Progress',
          notes: 'Compare unfolded 740-level spacing P(s) against Wigner surmise Eq. (4).',
          x: 310,
          y: 364,
          linkedPdfId: 'pdf-bgs-1984',
        },
      ],
      edges: [
        {id: 'redge-1', fromNodeId: 'rnode-1', toNodeId: 'rnode-2', label: 'grounded by'},
        {id: 'redge-2', fromNodeId: 'rnode-2', toNodeId: 'rnode-3', label: 'requires'},
        {id: 'redge-3', fromNodeId: 'rnode-3', toNodeId: 'rnode-4', label: 'blocked by'},
        {id: 'redge-4', fromNodeId: 'rnode-3', toNodeId: 'rnode-5', label: 'validates'},
      ],
      updatedAt: '2026-11-27T09:00:00.000Z',
    },
  ],
  typedNotebooks: [
    {
      id: 'nb-math-notes',
      title: 'Mathematical Notes',
      folder: 'Semiclassical Analysis',
      tags: ['spectral-form-factor', 'study-notes'],
      linkedConceptIds: ['concept-quantum-chaos', 'concept-gutzwiller-formula', 'concept-bgs'],
      linkedEquationIds: ['eq-gutzwiller-trace', 'eq-wigner-surmise'],
      content: `# Spectral Fluctuations & Periodic Orbit Action Sums

## 1. Spectral Form Factor & Diagonal Approximation
To connect the **Gutzwiller Trace Formula** to Random Matrix Theory, consider the two-point spectral correlation function $R_2(\\epsilon)$ and its Fourier transform, the spectral form factor:

$$K(\\tau) = \\frac{1}{\\bar{d}} \\left\\langle \\sum_{p, q} A_p A_q^* \\exp\\!\\left(\\frac{i}{\\hbar}(S_p - S_q)\\right) \\delta(T - T_p) \\right\\rangle$$

In the **diagonal approximation** (Berry, 1985), only pairs with identical action $S_p = S_q$ survive energy averaging for short Heisenberg times $\\tau = T / T_H \\ll 1$.

## 2. Hannay–Ozorio de Almeida Sum Rule
Using classical ergodicity on the energy shell, the sum over periodic orbit weights satisfies:

$$\\sum_{p} |A_p|^2 \\delta(T - T_p) \\sim \\frac{T}{2\\pi \\hbar^2}$$

This yields the linear ramp $K(\\tau) \\approx 2\\tau$ (with time-reversal symmetry), matching the small-$\\tau$ expansion of the **GOE** form factor!

## 3. Random Matrix Universality Summary

| Ensemble | Time-Reversal | Small-$\\tau$ Form Factor | Level Spacing $P(s)$ |
| :--- | :---: | :--- | :--- |
| **GOE** ($\\beta=1$) | Preserved | $K(\\tau) \\approx 2\\tau$ | $\\frac{\\pi}{2} s e^{-\\pi s^2/4}$ |
| **GUE** ($\\beta=2$) | Broken | $K(\\tau) \\approx \\tau$ | $\\frac{32}{\\pi^2} s^2 e^{-4s^2/\\pi}$ |
| **Poisson** | Integrable | $K(\\tau) = 1$ | $e^{-s}$ |

> Note: Berry's diagonal approximation breaks down near the Heisenberg time $\\tau = 1$ where off-diagonal action correlations restore unitarity.

## 4. Study Checklist
- [x] Verify Maslov index sign convention along conjugate points in 2D billiards.
- [ ] Cross-check unfolded spacing $s_n = \\bar{N}(E_{n+1}) - \\bar{N}(E_n)$ against Eq. (4).
- [ ] Compare Berry–Tabor Poisson curve $P(s) = e^{-s}$ vs. Sinai billiard histogram.`,
      updatedAt: '2026-11-26T10:45:00.000Z',
    },
    {
      id: 'nb-ergodic-foundations',
      title: 'Ergodic Theory & Lyapunov Exponents',
      folder: 'Classical Foundations',
      tags: ['lyapunov', 'hyperbolicity'],
      linkedConceptIds: ['concept-quantum-chaos'],
      linkedEquationIds: ['eq-weyl-law'],
      content: `# Classical Chaos Preliminaries

A Hamiltonian flow $\\Phi^t$ on a compact energy manifold $\\Sigma_E$ is **hyperbolic** if the tangent bundle splits into exponentially expanding ($E^u$), contracting ($E^s$), and flow ($E^0$) subspaces:

$$T_x \\Sigma_E = E^u(x) \\oplus E^s(x) \\oplus E^0(x)$$

The maximal Lyapunov exponent $\\lambda_{\\max} > 0$ sets the Kolmogorov–Sinai entropy $h_{\\mathrm{KS}}$ via Pesin's identity and governs the **Ehrenfest time**:

$$t_E \\approx \\frac{1}{\\lambda_{\\max}} \\ln\\left(\\frac{S_0}{\\hbar}\\right)$$`,
      updatedAt: '2026-11-23T18:20:00.000Z',
    },
  ],
  handwrittenNotebooks: [
    {
      id: 'hnb-phase-space',
      title: 'Phase Space & Caustic Sketchbook',
      paperPattern: 'dot',
      paperSize: 'a4-portrait',
      linkedConceptIds: ['concept-maslov-index', 'concept-semiclassical-prop'],
      pages: [
        {
          id: 'hpage-1',
          pageNumber: 1,
          strokes: [
            {
              id: 's-1',
              tool: 'pen',
              color: '#2563eb',
              width: 2.5,
              points: [
                {x: 110, y: 220},
                {x: 165, y: 155},
                {x: 260, y: 125},
                {x: 375, y: 140},
                {x: 470, y: 195},
                {x: 520, y: 270},
              ],
            },
            {
              id: 's-2',
              tool: 'pen',
              color: '#0f172a',
              width: 2,
              points: [
                {x: 100, y: 310},
                {x: 560, y: 310},
              ],
            },
            {
              id: 's-3',
              tool: 'pen',
              color: '#0f172a',
              width: 2,
              points: [
                {x: 120, y: 330},
                {x: 120, y: 95},
              ],
            },
            {
              id: 's-4',
              tool: 'highlighter',
              color: '#f59e0b',
              width: 14,
              points: [
                {x: 245, y: 125},
                {x: 300, y: 125},
                {x: 350, y: 132},
              ],
            },
          ],
        },
        {
          id: 'hpage-2',
          pageNumber: 2,
          strokes: [],
        },
      ],
      updatedAt: '2026-11-25T11:30:00.000Z',
    },
  ],
  pdfs: [
    {
      id: 'pdf-research-paper',
      title: 'Research Paper.pdf',
      authors: 'M. C. Gutzwiller',
      year: 1971,
      venue: 'Journal of Mathematical Physics, Vol. 12, No. 3',
      arxivId: 'classic-jmp-1971-343',
      doi: '10.1063/1.1665596',
      pageCount: 4,
      fileSizeLabel: '1.8 MB',
      abstract:
        'Periodic orbits and classical quantization conditions: establishes the asymptotic trace formula connecting the quantum energy spectrum of non-integrable Hamiltonian systems to isolated periodic classical trajectories.',
      linkedConceptIds: ['concept-quantum-chaos', 'concept-gutzwiller-formula', 'concept-maslov-index'],
      bookmarks: [
        {id: 'bm-1', pageNumber: 1, label: 'Abstract & Green Function Formulation'},
        {id: 'bm-2', pageNumber: 3, label: 'Stationary Phase & Monodromy Matrix'},
      ],
      annotations: [
        {
          id: 'ann-1',
          pageNumber: 1,
          quote: 'The density of states can be separated into a smooth Thomas–Fermi part and an oscillatory sum over periodic orbits.',
          comment: 'Key separation: d(E) = d̄(E) + d_osc(E). Compare directly with Weyl law Eq. (3).',
          color: 'amber',
          createdAt: '2026-11-25T15:00:00.000Z',
        },
        {
          id: 'ann-2',
          pageNumber: 3,
          quote: 'Conjugate points along the periodic trajectory shift the semiclassical phase by integer multiples of π/2.',
          comment: 'Defines the Maslov index μ_p in Eq. (1).',
          color: 'blue',
          createdAt: '2026-11-26T08:40:00.000Z',
        },
      ],
      pages: [
        {
          pageNumber: 1,
          heading: 'I. Introduction & Semiclassical Resolvent',
          paragraphs: [
            'The quantization rules of Bohr, Sommerfeld, and Einstein–Brillouin–Keller (EBK) apply strictly to integrable classical systems possessing f independent constants of motion in involution. When a Hamiltonian system loses integrability and becomes ergodic or chaotic, invariant tori break apart and EBK quantization fails.',
            'To bridge classical mechanics and quantum spectra in the chaotic regime, we examine the trace of the retarded Green function G⁺(q, q; E) in the semiclassical limit ħ → 0. The density of states can be separated into a smooth Thomas–Fermi part and an oscillatory sum over periodic orbits.',
          ],
          equations: [
            'd(E) = -\\frac{1}{\\pi}\\operatorname{Im}\\int d^f q\\, G^+(\\mathbf{q}, \\mathbf{q}; E)',
          ],
          figureCaption: 'Fig. 1. Schematic classical trajectory returning to q with momentum mismatch Δp ≠ 0 vs. closed periodic orbit (Δp = 0).',
        },
        {
          pageNumber: 2,
          heading: 'II. Energy Green Function from Feynman Propagator',
          paragraphs: [
            'Starting from the Van Vleck–Pauli approximation to the time-dependent propagator K(q_b, q_a; t), a Fourier–Laplace transform yields the energy-domain Green function. Applying the method of stationary phase in the time variable selects classical trajectories connecting q_a to q_b at fixed energy E.',
            'Care must be taken in evaluating the short-time limit t → 0, where the classical action vanishes and yields the smooth Weyl density of states d̄(E) proportional to the Liouville volume of the energy surface.',
          ],
          equations: [
            'G^+_{\\mathrm{sc}}(\\mathbf{q}_b,\\mathbf{q}_a;E) \\sim \\sum_{\\mathrm{cl}} D_{\\mathrm{cl}} \\exp\\!\\left(\\frac{i}{\\hbar}S(\\mathbf{q}_b,\\mathbf{q}_a;E) - i\\frac{\\pi}{2}\\nu_{\\mathrm{cl}}\\right)',
          ],
        },
        {
          pageNumber: 3,
          heading: 'III. Trace Evaluation & Transverse Stability',
          paragraphs: [
            'When evaluating the trace q_b = q_a = q, the stationary phase condition requires ∇_q S(q, q; E) = p_b - p_a = 0, which selects closed periodic orbits in phase space. Along the orbit, integrating over the longitudinal coordinate yields the primitive period T_p.',
            'Conjugate points along the periodic trajectory shift the semiclassical phase by integer multiples of π/2. Integrating over the (f - 1) transverse coordinates reduces to a Gaussian integral governed by the monodromy matrix M_p of the linearized Poincaré map.',
          ],
          equations: [
            'd_{\\mathrm{osc}}(E) = \\frac{1}{\\pi\\hbar} \\sum_{p, r\\ge 1} \\frac{T_p}{\\sqrt{|\\det(M_p^r - I)|}} \\cos\\!\\left[r\\left(\\frac{S_p}{\\hbar} - \\frac{\\pi\\mu_p}{2}\\right)\\right]',
          ],
        },
        {
          pageNumber: 4,
          heading: 'IV. Convergence & Hyperbolic Regimes',
          paragraphs: [
            'In strongly chaotic systems, the number of periodic orbits proliferates exponentially with period as exp(h_top T)/T, while individual amplitudes decay as exp(-λT/2). Consequently, the raw Gutzwiller sum is conditionally convergent and requires cycle-expansion resummation or pseudo-orbit zeta functions.',
          ],
        },
      ],
      updatedAt: '2026-11-26T09:15:00.000Z',
    },
    {
      id: 'pdf-bgs-1984',
      title: 'Chaotic Spectra & Random Matrices (BGS 1984).pdf',
      authors: 'O. Bohigas, M. J. Giannoni, C. Schmit',
      year: 1984,
      venue: 'Physical Review Letters, 52(1), 1–4',
      arxivId: 'prl-52-1-1984',
      doi: '10.1103/PhysRevLett.52.1',
      pageCount: 2,
      fileSizeLabel: '940 KB',
      abstract:
        'Characterization of chaotic quantum spectra and connection to Gaussian Orthogonal Ensemble fluctuations via numerical diagonalization of the Sinai billiard.',
      linkedConceptIds: ['concept-bgs', 'concept-quantum-chaos'],
      bookmarks: [{id: 'bm-bgs-1', pageNumber: 1, label: 'Sinai Billiard Level Statistics'}],
      annotations: [],
      pages: [
        {
          pageNumber: 1,
          heading: '1. Spectral Universality Hypothesis',
          paragraphs: [
            'We examine the first 740 unfolded eigenvalues of the desymmetrized Sinai billiard—a classically K-system exhibiting exponential instability and mixing. Nearest-neighbor level spacings P(s) and Dyson–Mehta Δ₃ spectral rigidity agree closely with GOE predictions.',
          ],
          equations: ['P_{\\mathrm{GOE}}(s) \\approx \\frac{\\pi}{2}s\\exp(-\\pi s^2/4)'],
        },
        {
          pageNumber: 2,
          heading: '2. Contrast with Integrable Billiards',
          paragraphs: [
            'In contrast to the rectangular or circular billiard whose unfolded spectra display Poissonian clustering P(s) = e^{-s}, strong classical chaos enforces linear level repulsion P(s) → 0 as s → 0.',
          ],
        },
      ],
      updatedAt: '2026-11-22T12:00:00.000Z',
    },
  ],
  references: [
    {
      id: 'ref-gutzwiller-1971',
      citeKey: 'Gutzwiller1971',
      title: 'Periodic Orbits and Classical Quantization Conditions',
      authors: 'Martin C. Gutzwiller',
      year: 1971,
      venue: 'Journal of Mathematical Physics 12, 343',
      doi: '10.1063/1.1665596',
      abstract:
        'Foundational derivation of the semiclassical periodic-orbit trace formula for non-integrable quantum Hamiltonians.',
      pdfId: 'pdf-research-paper',
      linkedConceptIds: ['concept-quantum-chaos', 'concept-gutzwiller-formula', 'concept-semiclassical-prop'],
      tags: ['semiclassical', 'periodic-orbits', 'trace-formula'],
      readStatus: 'Annotated',
    },
    {
      id: 'ref-bgs-1984',
      citeKey: 'Bohigas1984',
      title: 'Characterization of Chaotic Quantum Spectra and Universality of Level Fluctuation Laws',
      authors: 'Oriol Bohigas, Marie-Joya Giannoni, Charles Schmit',
      year: 1984,
      venue: 'Physical Review Letters 52, 1',
      doi: '10.1103/PhysRevLett.52.1',
      abstract:
        'Formulates the BGS conjecture linking classically chaotic Hamiltonians to Gaussian Orthogonal Ensemble random matrix statistics.',
      pdfId: 'pdf-bgs-1984',
      linkedConceptIds: ['concept-bgs', 'concept-quantum-chaos'],
      tags: ['random-matrix-theory', 'sinai-billiard', 'goe'],
      readStatus: 'Synthesized',
    },
    {
      id: 'ref-berry-tabor-1977',
      citeKey: 'Berry1977',
      title: 'Level Clustering in the Regular Spectrum',
      authors: 'Michael V. Berry, Michael Tabor',
      year: 1977,
      venue: 'Proceedings of the Royal Society A 356, 375',
      doi: '10.1098/rspa.1977.0140',
      abstract:
        'Demonstrates that generic integrable quantum systems display Poissonian nearest-neighbor level spacing statistics.',
      linkedConceptIds: ['concept-berry-tabor'],
      tags: ['integrable', 'poisson', 'ebk-quantization'],
      readStatus: 'Reading',
    },
    {
      id: 'ref-haake-2010',
      citeKey: 'Haake2010',
      title: 'Quantum Signatures of Chaos (3rd Edition)',
      authors: 'Fritz Haake',
      year: 2010,
      venue: 'Springer Series in Synergetics',
      arxivId: 'arXiv:quant-ph/0102031',
      doi: '10.1007/978-3-642-05428-0',
      abstract:
        'Comprehensive monograph covering level repulsion, kicked tops, semiclassical trace formulas, and periodic orbit resummation.',
      linkedConceptIds: ['concept-gutzwiller-formula', 'concept-bgs'],
      tags: ['monograph', 'semiclassical', 'kicked-top'],
      readStatus: 'Synthesized',
    },
  ],
  settings: {
    theme: 'light',
    themeVariant: 'day-clinical',
    appFont: 'modern-sans',
    editorFontSize: 14,
    showLineNumbers: true,
    defaultPaperPattern: 'dot',
    defaultPaperSize: 'a4-portrait',
    autoSaveEnabled: true,
    katexStrictMode: false,
    latexEngine: 'markdown-mathjax',
    localLatexCompiler: 'auto',
    localLatexPreamble: '\\usepackage{amsmath,amssymb,amsfonts,physics}',
  },
};

export const SEED_LAYOUT: WorkspaceLayout = {
  tabs: [
    {
      id: 'tab-map-quantum-chaos',
      kind: 'concept-map',
      entityId: 'map-quantum-chaos',
      title: 'Quantum Chaos Map',
    },
    {
      id: 'tab-deriv-gutzwiller',
      kind: 'derivation',
      entityId: 'deriv-gutzwiller',
      title: 'Gutzwiller Derivation',
    },
    {
      id: 'tab-pdf-research-paper',
      kind: 'pdf',
      entityId: 'pdf-research-paper',
      title: 'Research Paper.pdf',
    },
    {
      id: 'tab-nb-math-notes',
      kind: 'typed-notebook',
      entityId: 'nb-math-notes',
      title: 'Mathematical Notes',
    },
  ],
  activeTabId: 'tab-map-quantum-chaos',
  secondaryTabId: 'tab-deriv-gutzwiller',
  splitMode: 'none',
  activePane: 'primary',
  activeNav: 'concept-maps',
  inspectorTarget: {kind: 'concept', id: 'concept-quantum-chaos'},
};

const {settings: _omittedSettings, ...QUANTUM_PROJECT_DATA} = SEED_WORKSPACE_DATA;

export const SEED_PROJECT_QUANTUM_CHAOS: ProjectRecord = {
  id: 'proj-quantum-chaos',
  name: 'Quantum Chaos & Semiclassics',
  domain: 'Semiclassical Physics',
  description: 'Periodic-orbit trace formulas, Maslov phases, and random matrix spectral universality.',
  data: QUANTUM_PROJECT_DATA,
  layout: SEED_LAYOUT,
  updatedAt: '2026-11-27T09:00:00.000Z',
};

export const SEED_PROJECT_TOPOLOGICAL: ProjectRecord = {
  id: 'proj-topological-matter',
  name: 'Topological Phases & Berry Curvature',
  domain: 'Condensed Matter',
  description: 'Adiabatic geometric phases, Chern insulators, and bulk–boundary correspondence.',
  updatedAt: '2026-11-27T08:30:00.000Z',
  data: {
    concepts: [
      {
        id: 'concept-berry-phase',
        title: 'Berry Phase',
        type: 'Phenomenon',
        domain: 'Geometric Quantum Mechanics',
        labels: ['adiabatic', 'holonomy'],
        description:
          'Gauge-invariant geometric phase acquired by an eigenstate transported adiabatically around a closed loop in parameter space.',
        equationIds: ['eq-berry-curvature'],
        notebookIds: ['nb-chern-notes'],
        inlineNotes: 'Distinct from the dynamical phase; depends solely on the path geometry in projective Hilbert space.',
        relationships: [
          {
            id: 'rel-topo-1',
            targetConceptId: 'concept-chern-number',
            kind: 'derives',
            note: 'Integrating Berry curvature over BZ gives integer Chern invariant',
          },
        ],
        attachments: [],
        referenceIds: ['ref-tknn-1982'],
        reviewQuestions: [
          {
            id: 'rq-topo-1',
            question: 'Why does the Berry phase remain invariant under local U(1) gauge transformations |n(R)⟩ → e^{iα(R)}|n(R)⟩?',
            answer: 'Because the line integral ∮ A(R)·dR picks up ∮ ∇α·dR = 2πm, leaving exp(iγ) unchanged.',
            easeFactor: 2.5,
            intervalDays: 1,
            repetitions: 0,
            dueAt: '2026-11-27T00:00:00.000Z',
          },
        ],
        updatedAt: '2026-11-27T08:00:00.000Z',
      },
      {
        id: 'concept-chern-number',
        title: 'Chern Number',
        type: 'Definition',
        domain: 'Band Topology',
        labels: ['topological-invariant', 'hall-conductance'],
        description:
          'First Chern class integer topological invariant obtained by integrating the Berry curvature over a closed 2D Brillouin zone torus.',
        equationIds: ['eq-berry-curvature'],
        notebookIds: ['nb-chern-notes'],
        inlineNotes: 'Quantizes the Hall conductance σ_xy = (e²/h) C in Chern insulators.',
        relationships: [],
        attachments: [],
        referenceIds: ['ref-tknn-1982'],
        reviewQuestions: [],
        updatedAt: '2026-11-27T08:10:00.000Z',
      },
    ],
    equations: [
      {
        id: 'eq-berry-curvature',
        title: 'TKNN Chern Invariant',
        label: 'Eq. (1)',
        latex: 'C_n = \\frac{1}{2\\pi} \\int_{\\mathrm{BZ}} d^2 k\\; \\Omega_n(\\mathbf{k}), \\qquad \\Omega_n(\\mathbf{k}) = i\\left(\\langle \\partial_{k_x} u_n | \\partial_{k_y} u_n \\rangle - \\langle \\partial_{k_y} u_n | \\partial_{k_x} u_n \\rangle\\right)',
        assumptions: ['Isolated energy band n separated by a bulk gap across the entire Brillouin zone.'],
        symbols: [
          {symbol: 'C_n', meaning: 'First Chern number of band n', unitsOrDomain: 'ℤ'},
          {symbol: '\\Omega_n(\\mathbf{k})', meaning: 'Berry curvature in momentum space', unitsOrDomain: 'L²'},
        ],
        derivationIds: ['deriv-chern'],
        referenceIds: ['ref-tknn-1982'],
        conceptIds: ['concept-berry-phase', 'concept-chern-number'],
        updatedAt: '2026-11-27T08:05:00.000Z',
      },
    ],
    derivations: [
      {
        id: 'deriv-chern',
        title: 'Kubo Hall Conductance to Chern Number',
        summary: 'Derives quantized Hall conductivity from linear response over filled Bloch bands.',
        domain: 'Topological Band Theory',
        conceptIds: ['concept-chern-number'],
        referenceIds: ['ref-tknn-1982'],
        steps: [
          {
            id: 'tknn-s1',
            title: '1. Kubo Formula for Transverse Conductivity',
            latex: '\\sigma_{xy} = \\frac{e^2}{\\hbar} \\int_{\\mathrm{BZ}} \\frac{d^2 k}{(2\\pi)^2} \\sum_{n \\in \\mathrm{occ}} \\Omega_n(\\mathbf{k})',
            justification: 'Evaluate current–current correlator between filled and empty Bloch states.',
            linkedEquationId: 'eq-berry-curvature',
          },
        ],
        updatedAt: '2026-11-27T08:15:00.000Z',
      },
    ],
    conceptMaps: [
      {
        id: 'map-topological-phases',
        title: 'Topological Band Theory Map',
        description: 'Links Bloch bundle geometry to quantized Hall transport.',
        nodes: [
          {
            id: 'tnode-1',
            conceptId: 'concept-berry-phase',
            label: 'Berry Phase',
            subtitle: 'Phenomenon · Holonomy',
            x: 120,
            y: 120,
            category: 'Phenomenon',
          },
          {
            id: 'tnode-2',
            conceptId: 'concept-chern-number',
            label: 'Chern Number',
            subtitle: 'Definition · ℤ Invariant',
            x: 420,
            y: 120,
            category: 'Definition',
            linkedEquationId: 'eq-berry-curvature',
          },
        ],
        edges: [{id: 'tedge-1', fromNodeId: 'tnode-1', toNodeId: 'tnode-2', label: 'integrates over T²'}],
        updatedAt: '2026-11-27T08:20:00.000Z',
      },
    ],
    researchMaps: [
      {
        id: 'rmap-topological',
        title: 'Chern Insulator Research Map',
        objective: 'Investigate disorder robustness of chiral edge modes against bulk mobility gaps.',
        nodes: [
          {
            id: 'tr-1',
            title: 'RQ1: Edge Mode Backscattering Threshold',
            stage: 'Question',
            status: 'Open',
            notes: 'How strong must short-range disorder be to close the mobility gap?',
            x: 60,
            y: 80,
            linkedConceptId: 'concept-chern-number',
          },
          {
            id: 'tr-2',
            title: 'Lit: TKNN (1982) Quantized Hall Paper',
            stage: 'Literature',
            status: 'Verified',
            notes: 'Core formulation of Chern integer invariance.',
            x: 340,
            y: 80,
            linkedPdfId: 'pdf-tknn-1982',
          },
        ],
        edges: [{id: 'tre-1', fromNodeId: 'tr-1', toNodeId: 'tr-2', label: 'builds on'}],
        updatedAt: '2026-11-27T08:25:00.000Z',
      },
    ],
    typedNotebooks: [
      {
        id: 'nb-chern-notes',
        title: 'Bloch Bundle Notes',
        folder: 'Band Topology',
        tags: ['berry-curvature', 'bloch-bands'],
        linkedConceptIds: ['concept-berry-phase', 'concept-chern-number'],
        linkedEquationIds: ['eq-berry-curvature'],
        content: `# Bloch Bundle & Berry Curvature\n\nOver a 2D Brillouin zone torus $T^2$, the **Berry Phase** curvature integrates to an integer **Chern Number**:\n\n$$C_n = \\frac{1}{2\\pi}\\int_{\\mathrm{BZ}} d^2 k\\; \\Omega_n(\\mathbf{k})$$`,
        updatedAt: '2026-11-27T08:25:00.000Z',
      },
    ],
    handwrittenNotebooks: [
      {
        id: 'hnb-haldane',
        title: 'Haldane Honeycomb Lattice Sketch',
        paperPattern: 'cornell',
        paperSize: 'a4-portrait',
        linkedConceptIds: ['concept-chern-number'],
        pages: [{id: 'thp-1', pageNumber: 1, strokes: []}],
        updatedAt: '2026-11-27T08:20:00.000Z',
      },
    ],
    pdfs: [
      {
        id: 'pdf-tknn-1982',
        title: 'Quantized Hall Conductance (TKNN 1982).pdf',
        authors: 'D. J. Thouless, M. Kohmoto, M. P. Nightingale, M. den Nijs',
        year: 1982,
        venue: 'Physical Review Letters 49, 405',
        doi: '10.1103/PhysRevLett.49.405',
        pageCount: 1,
        fileSizeLabel: '620 KB',
        abstract: 'Shows that the Kubo Hall conductivity of a 2D periodic electron gas is quantized in integer multiples of e²/h.',
        linkedConceptIds: ['concept-chern-number'],
        bookmarks: [{id: 'tbm-1', pageNumber: 1, label: 'TKNN Integer Formula'}],
        annotations: [],
        pages: [
          {
            pageNumber: 1,
            heading: 'Quantized Hall Conductance in a Periodic Potential',
            paragraphs: [
              'For any non-degenerate magnetic Bloch band separated by finite energy gaps, integrating the Berry curvature around the magnetic Brillouin zone yields an exact integer topological invariant.',
            ],
            equations: ['\\sigma_{xy} = \\frac{e^2}{h} C'],
          },
        ],
        updatedAt: '2026-11-27T08:00:00.000Z',
      },
    ],
    references: [
      {
        id: 'ref-tknn-1982',
        citeKey: 'Thouless1982',
        title: 'Quantized Hall Conductance in a Two-Dimensional Periodic Potential',
        authors: 'D. J. Thouless, M. Kohmoto, M. P. Nightingale, M. den Nijs',
        year: 1982,
        venue: 'Physical Review Letters 49, 405',
        doi: '10.1103/PhysRevLett.49.405',
        abstract: 'Establishes the topological Chern-number quantization of the integer quantum Hall effect.',
        pdfId: 'pdf-tknn-1982',
        linkedConceptIds: ['concept-berry-phase', 'concept-chern-number'],
        tags: ['topological', 'chern-number', 'hall-effect'],
        readStatus: 'Synthesized',
      },
    ],
  },
  layout: {
    tabs: [
      {
        id: 'tab-rmap-topological',
        kind: 'research-map',
        entityId: 'rmap-topological',
        title: 'Chern Insulator Research Map',
      },
      {
        id: 'tab-nb-chern',
        kind: 'typed-notebook',
        entityId: 'nb-chern-notes',
        title: 'Bloch Bundle Notes',
      },
    ],
    activeTabId: 'tab-rmap-topological',
    secondaryTabId: 'tab-nb-chern',
    splitMode: 'none',
    activePane: 'primary',
    activeNav: 'research-map',
    inspectorTarget: {kind: 'concept', id: 'concept-berry-phase'},
  },
};

export const SEED_ROOT_STORE: RootWorkspaceStore = {
  version: 2,
  activeProjectId: SEED_PROJECT_QUANTUM_CHAOS.id,
  projects: [SEED_PROJECT_QUANTUM_CHAOS, SEED_PROJECT_TOPOLOGICAL],
  settings: SEED_WORKSPACE_DATA.settings,
  githubSync: {
    repo: '',
    branch: 'main',
    filePath: 'learningcompass-workspace.json',
    token: '',
  },
  zotero: {
    libraryType: 'users',
    libraryId: '',
    apiKey: '',
  },
};

