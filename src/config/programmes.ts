/**
 * Programme configuration: names, prices, descriptions, six-month pathways and
 * registration options for each programme.
 *
 * Prices are fixed by Accelerate Learning. Do not change them here without
 * approval. Pathway content is the planned learning progression, to be mapped
 * to each student's examination specification once exam boards are confirmed.
 */

export type MonthPlan = {
  month: string;
  stage: string;
  focus: string;
  content: string[];
  skills: string[];
  questions: string[];
  assessment: string;
};

export type Stage = "GCSE" | "A-level";

export type Programme = {
  id: "gcse-maths" | "alevel-maths" | "alevel-chemistry";
  stage: Stage;
  /** Accent colour for this programme's cards and icons. */
  accent: string;
  /** Darker shade of the accent for text on white (meets contrast guidelines). */
  accentInk: string;
  subject: string;
  level: string;
  title: string;
  shortTitle: string;
  /** GBP per week, whole pounds. null = not yet published: no price is shown and fees are discussed at the consultation. */
  pricePerWeek: number | null;
  /** Share of places already filled, 0–100, as given by Sundeep. null hides the bar. Keep this accurate. */
  placesFilledPercent: number | null;
  duration: string;
  delivery: string;
  frequency: string;
  maxGroupSize: number;
  summary: string;
  outcome: string;
  positioning: string[];
  subjectAreas: string[];
  pathwayNote: string;
  pathway: MonthPlan[];
  registration: {
    yearGroups: string[];
    workingGrades: string[];
    examBoards: string[];
    supportAreas: string[];
  };
  /** Reserved for the future weekly subscription. Not used during registration. */
  stripePriceId: string | null;
};

const notSure = "Not sure";

export const programmes: Programme[] = [
  {
    id: "gcse-maths",
    stage: "GCSE",
    accent: "#3FAE9F",
    accentInk: "#1F7A6F",
    subject: "GCSE Mathematics",
    level: "Grade 7–9 Programme",
    title: "GCSE Mathematics Grade 7–9 Programme",
    shortTitle: "GCSE Mathematics",
    pricePerWeek: 18,
    placesFilledPercent: 40,
    duration: "January–June 2027",
    delivery: "Live online teaching",
    frequency: "One scheduled session per week",
    maxGroupSize: 8,
    summary:
      "A specialist GCSE Mathematics programme for students aspiring to achieve Grades 7–9.",
    outcome:
      "Working towards Grades 7–9, with the confidence to tackle challenging higher-tier questions.",
    positioning: [
      "The programme focuses on developing strong mathematical foundations, extending understanding and building the ability to tackle challenging higher-tier examination questions.",
      "It is designed for ambitious students working towards Grades 7–9, not only for students who are already achieving them.",
    ],
    subjectAreas: [
      "Number and calculations",
      "Fractions, percentages and ratio",
      "Algebra and equations",
      "Sequences and functions",
      "Graphs",
      "Geometry and measures",
      "Statistics and probability",
      "Mathematical reasoning",
      "Higher-tier problem-solving",
      "Examination technique",
    ],
    pathwayNote:
      "Moves from secure foundations in number and algebra towards multi-step, higher-tier problem-solving.",
    pathway: [
      {
        month: "January",
        stage: "Assess and establish foundations",
        focus:
          "Find each student's starting point and secure the number and algebra skills that higher-tier work depends on.",
        content: [
          "Baseline assessment across the main GCSE content areas",
          "Indices, standard form and an introduction to surds",
          "Fractions, decimals and percentages, including non-calculator methods",
          "Expanding brackets, factorising and solving linear equations",
        ],
        skills: [
          "Accurate calculation without a calculator",
          "Fluent algebraic manipulation",
          "Setting out working clearly",
        ],
        questions: [
          "Diagnostic questions that reveal misconceptions",
          "Short fluency questions on number and algebra",
          "Non-calculator examination-style questions",
        ],
        assessment:
          "A baseline assessment and review of written work identify each student's priority areas for the programme.",
      },
      {
        month: "February",
        stage: "Develop knowledge and fluency",
        focus:
          "Build fluency in proportional reasoning and the algebra that underpins Grade 7–9 questions.",
        content: [
          "Ratio, direct and inverse proportion",
          "Percentage change, reverse percentages and compound growth",
          "Quadratic equations: factorising, completing the square and the formula",
          "Simultaneous equations, including one linear and one quadratic",
          "Linear and quadratic sequences",
        ],
        skills: [
          "Choosing an efficient method",
          "Working through multi-step calculations",
          "Rearranging and manipulating formulae",
        ],
        questions: [
          "Structured multi-part questions",
          "Calculator and non-calculator practice",
          "Proportion problems set in context",
        ],
        assessment: "Short topic check-ins show how securely new methods are being retained.",
      },
      {
        month: "March",
        stage: "Apply and strengthen understanding",
        focus:
          "Connect algebra, graphs and geometry, and apply methods to less familiar problems.",
        content: [
          "Straight-line graphs, gradients and equations of lines",
          "Quadratic, cubic and reciprocal graphs",
          "Functions, including composite and inverse functions",
          "Similarity, congruence, Pythagoras' theorem and trigonometry",
        ],
        skills: [
          "Linking algebraic and graphical representations",
          "Interpreting diagrams and information",
          "Explaining mathematical reasoning",
        ],
        questions: [
          "Problems set in real-world contexts",
          "'Show that' reasoning questions",
          "Graph sketching and interpretation",
        ],
        assessment: "A mixed-topic quiz tests whether students can select and apply the right method.",
      },
      {
        month: "April",
        stage: "Extend and challenge",
        focus: "Work on the higher-tier content and question styles that separate Grades 7, 8 and 9.",
        content: [
          "Circle theorems and geometric proof",
          "Vectors",
          "Sine rule, cosine rule and area of a triangle",
          "Conditional probability, tree and Venn diagrams",
          "Histograms and cumulative frequency",
          "Algebraic proof and iteration",
        ],
        skills: [
          "Tackling unfamiliar problems with confidence",
          "Constructing logical arguments and proofs",
          "Combining several topics in one solution",
        ],
        questions: [
          "Higher-tier examination-style questions",
          "Multi-topic problem-solving questions",
          "Proof questions",
        ],
        assessment: "Timed practice on higher-tier questions shows how students perform under pressure.",
      },
      {
        month: "May",
        stage: "Refine examination performance",
        focus: "Turn knowledge into marks through examination technique and focused practice.",
        content: [
          "Full and part examination papers under timed conditions",
          "Understanding how marks are awarded",
          "Common errors and how to avoid them",
          "Targeted work on each student's remaining weaker areas",
        ],
        skills: [
          "Time management",
          "Checking and accuracy",
          "Presenting working that earns method marks",
        ],
        questions: [
          "Timed examination-style papers",
          "Error-analysis tasks",
          "Targeted question sets for individual priorities",
        ],
        assessment: "A timed practice paper with feedback on technique and accuracy.",
      },
      {
        month: "June",
        stage: "Review, consolidate and prepare",
        focus: "Consolidate learning, close remaining gaps and agree next steps.",
        content: [
          "Consolidation of the key topics covered across the programme",
          "Revisiting areas identified in earlier assessments",
          "End-of-programme assessment",
        ],
        skills: [
          "Independent revision and self-assessment",
          "Confidence across the full range of content",
        ],
        questions: ["Mixed review questions", "End-of-programme assessment questions"],
        assessment:
          "An end-of-programme assessment informs the final review, which gives parents a summary of progress and recommended next steps.",
      },
    ],
    registration: {
      yearGroups: ["Year 9", "Year 10", "Year 11", "Other"],
      workingGrades: [
        "Grade 3 or below",
        "Grade 4",
        "Grade 5",
        "Grade 6",
        "Grade 7",
        "Grade 8",
        "Grade 9",
        notSure,
      ],
      examBoards: ["AQA", "Pearson Edexcel", "OCR", "WJEC Eduqas", "Other", notSure],
      supportAreas: [
        "Algebra and equations",
        "Geometry and measures",
        "Graphs and functions",
        "Number and ratio",
        "Problem-solving",
        "Higher-tier examination questions",
        "Examination technique",
        "General improvement",
      ],
    },
    stripePriceId: null,
  },
  {
    id: "alevel-maths",
    stage: "A-level",
    accent: "#3E7CB1",
    accentInk: "#2F6A9C",
    subject: "A-level Mathematics",
    level: "A/A* Programme",
    title: "A-level Mathematics A/A* Programme",
    shortTitle: "A-level Mathematics",
    pricePerWeek: 22,
    placesFilledPercent: 50,
    duration: "January–June 2027",
    delivery: "Live online teaching",
    frequency: "One scheduled session per week",
    maxGroupSize: 8,
    summary:
      "A specialist A-level Mathematics programme for ambitious students aspiring to achieve A/A* grades.",
    outcome:
      "Working towards A/A*, with the fluency and insight to apply methods to unfamiliar problems.",
    positioning: [
      "The programme develops mathematical fluency, deeper conceptual understanding and the ability to apply mathematical methods to unfamiliar problems.",
      "Content is pitched to each group's stage of the course, so Year 12 and Year 13 students work at the right level.",
    ],
    subjectAreas: [
      "Algebra and functions",
      "Coordinate geometry",
      "Sequences and series",
      "Differentiation",
      "Integration",
      "Exponentials and logarithms",
      "Trigonometry",
      "Statistical distributions",
      "Hypothesis testing",
      "Mechanics and modelling",
      "Multi-topic problem-solving",
      "Examination technique",
    ],
    pathwayNote:
      "Moves through the core methods of pure mathematics, statistics and mechanics towards multi-topic problems and rigorous solutions.",
    pathway: [
      {
        month: "January",
        stage: "Assess and establish foundations",
        focus:
          "Establish each student's starting point and secure the algebra that every A-level topic relies on.",
        content: [
          "Baseline assessment across pure mathematics, statistics and mechanics",
          "Indices, surds, quadratics and inequalities",
          "Polynomials and the factor theorem",
          "Graphs of functions and transformations",
          "Introduction to mathematical proof",
        ],
        skills: [
          "Algebraic fluency and accuracy",
          "Sketching and interpreting graphs",
          "Writing clear, logical mathematics",
        ],
        questions: [
          "Diagnostic questions across the course",
          "Short algebraic fluency questions",
          "Proof by deduction and by exhaustion",
        ],
        assessment:
          "A baseline assessment and review of written work identify each student's priority areas.",
      },
      {
        month: "February",
        stage: "Develop knowledge and fluency",
        focus: "Build fluency in the core pure topics that feed into calculus and later problem-solving.",
        content: [
          "Coordinate geometry of straight lines and circles",
          "Binomial expansion",
          "Arithmetic and geometric sequences and series",
          "Exponentials and logarithms, including modelling with them",
          "Trigonometric graphs, identities and equations",
        ],
        skills: [
          "Selecting appropriate methods",
          "Working confidently with exact values",
          "Translating between graphs and equations",
        ],
        questions: [
          "Structured multi-part questions",
          "Exponential modelling problems",
          "Trigonometric equations in given intervals",
        ],
        assessment: "Topic check-ins track how securely new methods are being retained.",
      },
      {
        month: "March",
        stage: "Apply and strengthen understanding",
        focus: "Develop calculus and apply it, alongside the foundations of statistics.",
        content: [
          "Differentiation from first principles, chain, product and quotient rules",
          "Stationary points, tangents, normals and optimisation",
          "Integration, definite integrals and areas under curves",
          "Sampling, data presentation and probability",
          "The binomial distribution",
        ],
        skills: [
          "Applying calculus to geometric and real-world problems",
          "Interpreting statistical information",
          "Explaining and justifying results",
        ],
        questions: [
          "Optimisation and rates-of-change problems",
          "Area problems combining several methods",
          "Statistical interpretation questions",
        ],
        assessment: "A mixed-topic assessment checks whether students can apply methods across topics.",
      },
      {
        month: "April",
        stage: "Extend and challenge",
        focus: "Extend into advanced methods, statistical inference and mechanical modelling.",
        content: [
          "Integration by substitution, by parts and using partial fractions",
          "Differential equations, parametric equations and numerical methods",
          "The normal distribution",
          "Hypothesis testing",
          "Kinematics, forces, Newton's laws and moments",
        ],
        skills: [
          "Choosing between advanced techniques",
          "Building and critiquing mathematical models",
          "Drawing conclusions from statistical tests",
        ],
        questions: [
          "Unstructured problems with little scaffolding",
          "Hypothesis tests with conclusions in context",
          "Mechanics modelling problems",
        ],
        assessment: "Timed problem sets show how students handle challenging, less structured questions.",
      },
      {
        month: "May",
        stage: "Refine examination performance",
        focus: "Combine topics and sharpen examination technique.",
        content: [
          "Multi-topic problem-solving",
          "Full and part examination papers under timed conditions",
          "Understanding how marks are awarded",
          "Targeted work on each student's remaining weaker areas",
        ],
        skills: [
          "Rigorous, well-presented solutions",
          "Time management",
          "Spotting which methods a question needs",
        ],
        questions: [
          "Timed examination-style papers",
          "Questions that combine pure, statistics and mechanics",
          "Error-analysis tasks",
        ],
        assessment: "A timed practice paper with feedback on technique, accuracy and presentation.",
      },
      {
        month: "June",
        stage: "Review, consolidate and prepare",
        focus: "Consolidate learning, close remaining gaps and agree next steps.",
        content: [
          "Consolidation of key methods across the programme",
          "Revisiting areas identified in earlier assessments",
          "End-of-programme assessment",
        ],
        skills: ["Independent revision", "Confidence across pure, statistics and mechanics"],
        questions: ["Mixed review questions", "End-of-programme assessment questions"],
        assessment:
          "An end-of-programme assessment informs the final review, which gives parents a summary of progress and recommended next steps.",
      },
    ],
    registration: {
      yearGroups: ["Year 12", "Year 13", "Other"],
      workingGrades: ["A*", "A", "B", "C", "D or below", notSure],
      examBoards: ["AQA", "Pearson Edexcel", "OCR A", "OCR B (MEI)", "Other", notSure],
      supportAreas: [
        "Pure Mathematics",
        "Statistics",
        "Mechanics",
        "Mathematical problem-solving",
        "Examination technique",
        "General subject confidence",
      ],
    },
    stripePriceId: null,
  },
  {
    id: "alevel-chemistry",
    stage: "A-level",
    accent: "#C46A1E",
    accentInk: "#A45615",
    subject: "A-level Chemistry",
    level: "A/A* Programme",
    title: "A-level Chemistry A/A* Programme",
    shortTitle: "A-level Chemistry",
    // Price not yet decided (Sundeep, 22 Dec 2026). Do not show a price.
    pricePerWeek: null,
    placesFilledPercent: 40,
    duration: "January–June 2027",
    delivery: "Live online teaching",
    frequency: "One 60-minute live online lesson per week",
    maxGroupSize: 8,
    summary:
      "A specialist A-level Chemistry programme for ambitious students aspiring to achieve A/A* grades.",
    outcome:
      "Working towards A/A*, with strong chemical reasoning and high-quality examination responses.",
    positioning: [
      "The programme develops subject understanding, chemical reasoning, quantitative skills and the ability to construct high-quality examination responses.",
      "Content is pitched to each group's stage of the course, so Year 12 and Year 13 students work at the right level.",
      "Supports AQA and OCR A A-level Chemistry. Students work to their own specification's content and question styles.",
    ],
    subjectAreas: [
      "Atomic structure",
      "Bonding and structure",
      "Amount of substance",
      "Energetics",
      "Kinetics",
      "Equilibria",
      "Acids and bases",
      "Redox and electrochemistry",
      "Organic chemistry",
      "Reaction mechanisms",
      "Analytical techniques",
      "Practical skills",
      "Extended examination responses",
      "Examination technique",
    ],
    pathwayNote:
      "Moves from the quantitative foundations of chemistry through physical, inorganic and organic concepts to extended examination responses.",
    pathway: [
      {
        month: "January",
        stage: "Assess and establish foundations",
        focus:
          "Establish each student's starting point and secure atomic structure and the mole calculations that run through the whole course.",
        content: [
          "Baseline assessment across physical, inorganic and organic chemistry",
          "Atomic structure, electron configuration and ionisation energies",
          "Mass spectrometry and relative atomic mass",
          "Amount of substance: moles, concentrations, gas volumes and the ideal gas equation",
          "Empirical formulae, percentage yield and atom economy",
        ],
        skills: [
          "Confident use of the mole",
          "Rearranging equations and handling units",
          "Precise use of chemical terminology",
        ],
        questions: [
          "Diagnostic questions across the course",
          "Structured calculation questions",
          "Short explanation questions on trends",
        ],
        assessment:
          "A baseline assessment and review of written work identify each student's priority areas.",
      },
      {
        month: "February",
        stage: "Develop knowledge and fluency",
        focus: "Build the models of bonding and energy that explain chemical behaviour.",
        content: [
          "Ionic, covalent and metallic bonding",
          "Shapes of molecules and electronegativity",
          "Intermolecular forces and physical properties",
          "Enthalpy changes, calorimetry, Hess's law and bond enthalpies",
          "Periodicity and trends in the periodic table",
        ],
        skills: [
          "Linking structure to properties",
          "Drawing and interpreting energy-level diagrams",
          "Explaining trends with precise reasoning",
        ],
        questions: [
          "Enthalpy calculations",
          "'Explain why' questions on structure and bonding",
          "Data interpretation questions",
        ],
        assessment: "Topic check-ins track understanding and accuracy in calculations.",
      },
      {
        month: "March",
        stage: "Apply and strengthen understanding",
        focus: "Apply core ideas to rates, equilibria and redox, and lay the foundations of organic chemistry.",
        content: [
          "Kinetics: collision theory, Maxwell–Boltzmann distributions and catalysts",
          "Equilibria, Le Chatelier's principle and equilibrium constants",
          "Oxidation states, redox reactions and half-equations",
          "Organic nomenclature, alkanes, alkenes, halogenoalkanes and alcohols",
          "Introduction to reaction mechanisms",
        ],
        skills: [
          "Predicting and explaining the effect of changing conditions",
          "Using curly arrows accurately",
          "Combining calculation with explanation",
        ],
        questions: [
          "Equilibrium constant calculations",
          "Mechanism drawing questions",
          "Questions on changing conditions",
        ],
        assessment: "A mixed-topic assessment checks how well students apply ideas across topics.",
      },
      {
        month: "April",
        stage: "Extend and challenge",
        focus: "Extend into more demanding physical and organic chemistry and the analytical techniques used to identify substances.",
        content: [
          "Rate equations and orders of reaction",
          "Acids and bases: pH, Ka and buffers",
          "Electrode potentials and electrochemical cells",
          "Carbonyl compounds, aromatic chemistry, amines and polymers",
          "Multi-step organic synthesis",
          "Analytical techniques: infrared spectroscopy, mass spectrometry, NMR and chromatography",
        ],
        skills: [
          "Solving multi-step quantitative problems",
          "Planning synthetic routes",
          "Deducing structures from analytical data",
        ],
        questions: [
          "pH and buffer calculations",
          "Synthesis and mechanism problems",
          "Structure determination from spectra",
        ],
        assessment: "Timed problem sets show how students handle challenging, multi-step questions.",
      },
      {
        month: "May",
        stage: "Refine examination performance",
        focus: "Develop high-quality written responses, practical skills and examination technique.",
        content: [
          "Extended-response questions and how they are marked",
          "Practical skills and questions based on practical work",
          "Full and part examination papers under timed conditions",
          "Targeted work on each student's remaining weaker areas",
        ],
        skills: [
          "Structuring extended, well-reasoned answers",
          "Analysing experimental data and evaluating methods",
          "Time management",
        ],
        questions: [
          "Extended-response questions",
          "Practical and data-analysis questions",
          "Timed examination-style papers",
        ],
        assessment: "A timed practice paper with feedback on technique, accuracy and written responses.",
      },
      {
        month: "June",
        stage: "Review, consolidate and prepare",
        focus: "Consolidate learning, close remaining gaps and agree next steps.",
        content: [
          "Consolidation across physical, inorganic and organic chemistry",
          "Revisiting areas identified in earlier assessments",
          "End-of-programme assessment",
        ],
        skills: ["Independent revision", "Connecting ideas across the course"],
        questions: ["Mixed review questions", "End-of-programme assessment questions"],
        assessment:
          "An end-of-programme assessment informs the final review, which gives parents a summary of progress and recommended next steps.",
      },
    ],
    registration: {
      yearGroups: ["Year 12", "Year 13", "Other"],
      workingGrades: ["A*", "A", "B", "C", "D or below", notSure],
      examBoards: ["AQA", "OCR A", notSure], // Supported boards confirmed by Sundeep (22 Dec 2026)
      supportAreas: [
        "Physical Chemistry",
        "Organic Chemistry",
        "Inorganic Chemistry",
        "Chemical calculations",
        "Practical skills",
        "Extended examination responses",
        "Examination technique",
      ],
    },
    stripePriceId: null,
  },
];

/** "£22 per week", or the agreed wording when no price is published. */
export const priceText = (p: Programme) =>
  p.pricePerWeek == null ? "Fees discussed at your free consultation" : `£${p.pricePerWeek} per week`;

export const programmeIds = programmes.map((p) => p.id) as [Programme["id"], ...Programme["id"][]];

export function getProgramme(id: string): Programme | undefined {
  return programmes.find((p) => p.id === id);
}

export const pathwayDisclaimer =
  "This is the planned learning progression. The order and pace of topics will be adapted to each group, and content will be mapped to your child's examination specification once exam boards are confirmed.";

export const stages: { id: Stage; title: string; years: string; blurb: string }[] = [
  { id: "GCSE", title: "GCSE", years: "Years 9–11", blurb: "For students working towards their GCSE examinations." },
  { id: "A-level", title: "A-level", years: "Years 12–13", blurb: "For sixth-form students working towards their A-level examinations." },
];
