export interface SectionMeta {
  id: string;
  num: string;
  short: string;
  folioL: string;
  folioR: string;
}

export interface SkillGroupItem {
  name: string;
  count: number;
  items: string[];
}

export interface ExperienceRole {
  id: string;
  company: string;
  shortName: string;
  role: string;
  location: string;
  period: string;
  months: number;
  share: number;
  color: string;
  text: string;
  highlights: string[];
  headlineMetric: string;
}

export interface FeaturedProject {
  id: string;
  name: string;
  kind: string;
  status: string;
  period: string;
  stack: string;
  summary: string;
  bullets: string[];
  metrics: { label: string; value: string }[];
  url?: string;
  linkLabel?: string;
}

export interface ImpactComparison {
  id: string;
  label: string;
  context: string;
  beforePct: number;
  afterPct: number;
  beforeRaw: string;
  afterRaw: string;
  deltaRaw: string;
}

export interface ImpactFilterGroup {
  label: string;
  kicker: string;
  leadNum: string;
  leadCap: string;
  bars: { label: string; value: number; detail: string }[];
}

export interface CareerMilestone {
  id: string;
  pos: number;
  date: string;
  short: string;
  title: string;
  summary: string;
  note: string;
  url?: string;
  linkLabel?: string;
}

export interface CareerYearMonths {
  year: string;
  nativebyte: number;
  hybrowlabs: number;
  neolotex: number;
  partial?: boolean;
}

export interface SkillMatrixRow {
  skill: string;
  /** 0 = not cited for this product/role, 1 = listed in stack, 2 = shipped directly in role/project */
  levels: number[];
  notes: string[];
}

export interface PortfolioCatalogItem {
  name: string;
  org: string;
  category: 'Company Work' | 'Personal Project (Ongoing)';
  status: string;
  period: string;
  stack: string;
  impact: string;
  numericMetric: number;
  metricUnit: string;
  url?: string;
  linkLabel?: string;
}

export const RESUME_URL = './assets/aistudio/Mohit_Goyal_Resume_NoCap_Labs_de308a6f.pdf';

export const PROFILE = {
  name: 'Mohit Goyal',
  shortBrand: 'mohit goyal',
  title: 'Senior Full Stack Engineer',
  subtitle: 'Express.js (Node.js), React, Next.js, TypeScript · Backend Services & LLM Apps',
  location: 'Pune, India',
  phone: '+91 7972069760',
  email: 'mohit.g.mg1996@gmail.com',
  availability: 'Available immediately',
  githubUrl: 'https://github.com/MohitSG96/',
  githubLabel: 'github.com/MohitSG96',
  anchorlaneUrl: 'https://github.com/orgs/anchor-lane/repositories',
  anchorlaneLabel: 'github.com/orgs/anchor-lane',
  nirixUrl: 'https://play.google.com/store/apps/details?id=com.gym.nirix',
  nirixLabel: 'Google Play · com.gym.nirix',
  summary:
    'Full stack engineer with 6+ years taking client products from rough requirements to production across payments, healthcare, retail and education. Top strengths in React, Express.js (Node.js), Next.js, TypeScript, micro-frontends and backend services, alongside Python (FastAPI, Django) and applied LLM workflows with OpenAI and Gemini.',
  languages: ['English', 'Hindi', 'Marathi'],
} as const;

export const SECTIONS: SectionMeta[] = [
  { id: 's01', num: '01', short: 'Overview', folioL: '002', folioR: '003' },
  { id: 's02', num: '02', short: 'Experience', folioL: '004', folioR: '005' },
  { id: 's03', num: '03', short: 'Impact', folioL: '006', folioR: '007' },
  { id: 's04', num: '04', short: 'Benchmarks', folioL: '008', folioR: '009' },
  { id: 's05', num: '05', short: 'Timeline', folioL: '010', folioR: '011' },
  { id: 's06', num: '06', short: 'Delivery', folioL: '012', folioR: '013' },
  { id: 's07', num: '07', short: 'Stack', folioL: '014', folioR: '015' },
  { id: 's08', num: '08', short: 'Projects', folioL: '016', folioR: '017' },
  { id: 's09', num: '09', short: 'Catalog', folioL: '018', folioR: '019' },
  { id: 's10', num: '10', short: 'Contact', folioL: '020', folioR: '021' },
];

export const PALETTE = [
  'var(--violet)',
  'var(--vermilion)',
  'var(--magenta)',
  'var(--ink)',
  'var(--violet-300)',
  'var(--ink-3)',
];

/**
 * 43 active listed skills & engineering capabilities.
 * Excluded per user request: AWS EKS, Docker, Kubernetes, Terraform, Argo CD, SQLAlchemy.
 * Top skills (Frontend + Express.js/Node.js & Backend Services) ordered first.
 */
export const SKILLS_MATRIX_DATA: {
  total: number;
  domain: SkillGroupItem[];
  category: SkillGroupItem[];
  focus: SkillGroupItem[];
} = {
  total: 43,
  domain: [
    {
      name: 'Frontend',
      count: 10,
      items: ['React', 'Next.js', 'TypeScript', 'Redux', 'TanStack Query', 'Module Federation', 'Vite', 'Tailwind CSS', 'Material UI', 'Angular (basic)'],
    },
    {
      name: 'Backend & Services',
      count: 10,
      items: ['Express.js', 'Node.js', 'NestJS', 'REST', 'GraphQL', 'WebSockets', 'Microservices', 'Python', 'FastAPI', 'Django'],
    },
    {
      name: 'Cloud & Delivery',
      count: 9,
      items: ['EC2', 'Lambda', 'SQS', 'SNS', 'RDS', 'GitHub Actions', 'Jenkins', 'Keycloak', 'Nginx'],
    },
    {
      name: 'AI & LLMs',
      count: 6,
      items: ['OpenAI API', 'Gemini API', 'Structured outputs', 'Prompt engineering', 'Prompt-injection guardrails', 'Claude Code'],
    },
    {
      name: 'Data',
      count: 4,
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'],
    },
    {
      name: 'Testing',
      count: 4,
      items: ['pytest', 'Jest', 'Vitest', 'Cypress'],
    },
  ],
  category: [
    {
      name: 'Frontend & UI',
      count: 10,
      items: ['React', 'Next.js', 'TypeScript', 'Redux', 'TanStack Query', 'Module Federation', 'Vite', 'Tailwind CSS', 'Material UI', 'Angular (basic)'],
    },
    {
      name: 'Backend & Data',
      count: 14,
      items: ['Express.js', 'Node.js', 'NestJS', 'REST', 'GraphQL', 'WebSockets', 'Microservices', 'Python', 'FastAPI', 'Django', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis'],
    },
    {
      name: 'Cloud & Delivery',
      count: 9,
      items: ['EC2', 'Lambda', 'SQS', 'SNS', 'RDS', 'GitHub Actions', 'Jenkins', 'Keycloak', 'Nginx'],
    },
    {
      name: 'AI & Testing',
      count: 10,
      items: ['OpenAI API', 'Gemini API', 'Structured outputs', 'Prompt engineering', 'Prompt-injection guardrails', 'Claude Code', 'pytest', 'Jest', 'Vitest', 'Cypress'],
    },
  ],
  focus: [
    {
      name: 'Web & Services',
      count: 20,
      items: ['React', 'Next.js', 'TypeScript', 'Redux', 'TanStack Query', 'Module Federation', 'Vite', 'Tailwind CSS', 'Material UI', 'Angular (basic)', 'Express.js', 'Node.js', 'NestJS', 'REST', 'GraphQL', 'WebSockets', 'Microservices', 'Python', 'FastAPI', 'Django'],
    },
    {
      name: 'Cloud & Delivery',
      count: 9,
      items: ['EC2', 'Lambda', 'SQS', 'SNS', 'RDS', 'GitHub Actions', 'Jenkins', 'Keycloak', 'Nginx'],
    },
    {
      name: 'Data & Quality',
      count: 8,
      items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'pytest', 'Jest', 'Vitest', 'Cypress'],
    },
    {
      name: 'Applied AI',
      count: 6,
      items: ['OpenAI API', 'Gemini API', 'Structured outputs', 'Prompt engineering', 'Prompt-injection guardrails', 'Claude Code'],
    },
  ],
};

export const EXPERIENCE: ExperienceRole[] = [
  {
    id: 'neolotex',
    company: 'NeoloteX Business Solutions',
    shortName: 'NeoloteX',
    role: 'Senior Software Developer',
    location: 'Bengaluru',
    period: 'Jan 2024 – Aug 2026',
    months: 32,
    share: 38,
    color: 'var(--violet)',
    text: 'var(--on-violet)',
    headlineMetric: '40+ app services · 20+ web apps · −60% load time',
    highlights: [
      'Led full stack architecture of the TerraPay Tops 2.0 System & Fee Configuration Dashboard (dashboard/config UI only — not the live money transaction side), covering currencies, delivery modes, fee structures, system settings, bank holidays and 40+ app services / 20+ web apps.',
      'Built 6 microservices (partners, system, proposals, notifications, auth, documents) and added Redis caching, cutting API response times by 40%.',
      'Cut load time by 60% on 1,000-row editable fee tables with virtual scrolling (react-window).',
      'Split a monolithic frontend into micro-frontends (Module Federation) and ran a private GitLab npm registry (Storybook, Material UI, Vite) shared by 4 teams.',
      'Started CI/CD adoption here: set up KrakenD, Keycloak (OAuth 2.0, SSO), Nginx and Jenkins for zero-downtime releases; mentored 2 engineers.',
    ],
  },
  {
    id: 'hybrowlabs',
    company: 'Hybrowlabs Technologies',
    shortName: 'Hybrowlabs',
    role: 'Senior Software Developer',
    location: 'Pune',
    period: 'Dec 2022 – Jan 2024',
    months: 13,
    share: 16,
    color: 'var(--vermilion)',
    text: 'var(--on-vermilion)',
    headlineMetric: '−50% turnaround · 5,000+ users · 80%+ coverage',
    highlights: [
      'Integrated OpenAI APIs for content suggestions and document workflows, cutting manual turnaround by 50%.',
      'Built client platforms in React, Next.js, TypeScript and GraphQL for 5,000+ active users: Prolance (interiors), Swiftly (online grocery) and Canopi (loans).',
      'Set up Jest, Vitest and Cypress automated test suites at 80%+ coverage, and UI libraries reused across 3 client projects.',
    ],
  },
  {
    id: 'nativebyte',
    company: 'Nativebyte Softwares LLP',
    shortName: 'Nativebyte',
    role: 'Software Developer · Hybrid Mobile Developer',
    location: 'Pune',
    period: 'Sep 2019 – Dec 2022',
    months: 39,
    share: 46,
    color: 'var(--magenta)',
    text: 'var(--on-magenta)',
    headlineMetric: '10 client products · 10,000+ WebSockets · 100+ hospitals',
    highlights: [
      'IQO-DigiToK (SonyLIV Games, Feb 2022): Real-time trivia (Next.js, Node.js, Lightstreamer WebSockets, AWS EC2/Lambda/SQS/SNS/RDS, MySQL) sustaining 10,000+ concurrent sessions.',
      'QuizziToK – DigiToK (Dec 2019): Ported the native Android trivia app to cross-platform Flutter (iOS & Android, 1.3 yrs) with Node.js, AWS Serverless & Aurora MySQL.',
      'CureBay: Built Patient, CHE and Doctor portals in React.js for a 100+ hospital network (appointments, lab tests, medicines).',
      'IBC (Indian Business Council): Built awards submission, juror rating and winner selection platform across 3 reusable editions (React.js, Node.js, MongoDB, Flutter).',
      'Accio Logistic: Rider assignment & operations dashboard using React.js (Material UI), Firebase Cloud Functions (Node.js), Firestore, Auth & Hosting.',
      'iRA Backend & PCB Arcade (Python/Django): IoT device token & license assignment (PostgreSQL) plus live dual-API PCB quote comparison (PCBWays & JBLPCBs, MongoDB).',
      'Edulite, AccessFlow & MaxHealthcare: Online learning backend (Node.js/MongoDB, 6 mo), native Android (Java) visitor management app (3 mo), and Windows Server 2016 Active Directory setup.',
      'Payment webhooks: Integrated Stripe, Razorpay and Cashfree with webhook processing and transaction logging.',
    ],
  },
];

/**
 * Personal projects ONLY — displayed cleanly after company details.
 * All four projects are ongoing builds not yet completely shipped.
 */
export const PERSONAL_PROJECTS: FeaturedProject[] = [
  {
    id: 'nirix',
    name: 'Nirix',
    kind: 'Personal project · Fitness & nutrition app',
    status: 'Ongoing · Not yet completely shipped (live preview on Google Play)',
    period: 'Ongoing',
    stack: 'Flutter · Firebase · Gemini Vision · GitHub Actions',
    summary: 'Consumer fitness and nutrition app featuring an AI meal scanner powered by Gemini vision with schema-enforced JSON outputs. Live on Google Play while active development continues.',
    bullets: [
      'Built an AI meal scanner with Gemini vision: schema-enforced JSON output, prompt-injection guardrails and fallback across models.',
      'Wrote 85 automated tests, with GitHub Actions builds for web, Android and iOS.',
    ],
    metrics: [
      { label: 'Automated tests', value: '85' },
      { label: 'Status', value: 'Ongoing build' },
    ],
    url: 'https://play.google.com/store/apps/details?id=com.gym.nirix',
    linkLabel: 'Open on Google Play ↗',
  },
  {
    id: 'nirix-dashboard',
    name: 'Nirix Gym Dashboard (Upcoming)',
    kind: 'Personal project · Companion gym operations dashboard',
    status: 'Upcoming · Ongoing build (not yet completely shipped)',
    period: 'Upcoming',
    stack: 'React · TypeScript · Companion to Nirix',
    summary: 'Upcoming web dashboard extending the Nirix fitness ecosystem for gym management and member workflows. Currently in active ongoing development.',
    bullets: [
      'Designed as the companion web management interface alongside the Nirix mobile app.',
      'Scoped as an ongoing upcoming release prior to full public launch.',
    ],
    metrics: [
      { label: 'Stage', value: 'Upcoming' },
      { label: 'Status', value: 'Ongoing build' },
    ],
  },
  {
    id: 'school-management-system',
    name: 'School Management System',
    kind: 'Personal project · School operations platform',
    status: 'Ongoing · Not yet completely shipped (piloted by 2 schools)',
    period: 'Ongoing',
    stack: 'React 19 · Express.js 5 · Node.js · PostgreSQL · Micro-frontends',
    summary: 'Multi-service school management system built as 4 micro-frontends and 4 Node.js/Express services with server-verified permissions. Currently ongoing with 2 pilot schools.',
    bullets: [
      'Built 4 micro-frontends and 4 Express.js/Node.js services, with a role permission matrix checked on the server.',
      'Built a 5-step school onboarding wizard with Excel/CSV import, validation and all-or-nothing saving.',
    ],
    metrics: [
      { label: 'Architecture', value: '4 MFEs · 4 services' },
      { label: 'Pilot use', value: '2 schools' },
    ],
  },
  {
    id: 'anchorlane',
    name: 'AnchorLane',
    kind: 'Personal project · Self-hosted developer portal',
    status: 'Ongoing · Not yet completely shipped',
    period: 'Ongoing',
    stack: 'FastAPI · PostgreSQL · JWT RBAC · GitHub Actions · pytest',
    summary: 'Ongoing personal developer-portal build designed to scaffold service repositories, CI checks, and deployment configuration from one form. Not yet completely shipped.',
    bullets: [
      'Wrote its FastAPI service template with REST endpoints, database migrations, PostgreSQL, JWT role checks and automated pytest runs in GitHub Actions.',
      'Built to streamline new service onboarding from manual checklists into a repeatable self-service workflow (personal R&D, ongoing).',
    ],
    metrics: [
      { label: 'Stage', value: 'Ongoing build' },
      { label: 'Status', value: 'Not shipped yet' },
    ],
    url: 'https://github.com/orgs/anchor-lane/repositories',
    linkLabel: 'View repositories on GitHub ↗',
  },
];

/**
 * Strictly COMPANY PRODUCTION outcomes only (no personal/ongoing projects mixed in).
 */
export const IMPACT_COMPARISONS: ImpactComparison[] = [
  {
    id: 'terrapay-table',
    label: '1,000-row fee table load',
    context: 'NeoloteX · TerraPay Tops 2.0 virtual scrolling',
    beforePct: 100,
    afterPct: 40,
    beforeRaw: 'Baseline (100%)',
    afterRaw: '40% of baseline',
    deltaRaw: '−60%',
  },
  {
    id: 'hybrowlabs-docs',
    label: 'Document workflow turnaround',
    context: 'Hybrowlabs · OpenAI integration',
    beforePct: 100,
    afterPct: 50,
    beforeRaw: 'Baseline (100%)',
    afterRaw: '50% of baseline',
    deltaRaw: '−50%',
  },
  {
    id: 'terrapay-api',
    label: 'Microservices API response',
    context: 'NeoloteX · TerraPay Tops 2.0 Redis caching',
    beforePct: 100,
    afterPct: 60,
    beforeRaw: 'Baseline (100%)',
    afterRaw: '60% of baseline',
    deltaRaw: '−40%',
  },
];

/**
 * Strictly COMPANY PRODUCTION benchmarks only — AnchorLane is intentionally excluded.
 */
export const IMPACT_FILTERS: Record<string, ImpactFilterGroup> = {
  All: {
    label: 'All',
    kicker: 'Company production outcomes · NeoloteX & Hybrowlabs',
    leadNum: '60 %',
    leadCap: 'faster load times on 1,000-row editable fee tables at NeoloteX (TerraPay Tops 2.0), alongside 50% faster document workflows and 80%+ automated test coverage at Hybrowlabs.',
    bars: [
      { label: 'Table load cut (NeoloteX)', value: 60, detail: '60% faster load on 1,000-row editable fee tables with virtual scrolling' },
      { label: 'Turnaround cut (Hybrowlabs)', value: 50, detail: '50% lower manual document turnaround using OpenAI APIs' },
      { label: 'API latency cut (NeoloteX)', value: 40, detail: '40% lower API response times via Redis caching across 6 microservices' },
    ],
  },
  NeoloteX: {
    label: 'NeoloteX',
    kicker: 'TerraPay Tops 2.0 · Jan 2024 – Aug 2026',
    leadNum: '60 %',
    leadCap: 'faster load time on 1,000-row editable fee tables with virtual scrolling, paired with 40% lower API response times via Redis caching across 6 microservices and CI/CD via Jenkins.',
    bars: [
      { label: 'Table load cut (virtual scroll)', value: 60, detail: '1,000-row editable fee tables on TerraPay Tops 2.0' },
      { label: 'API latency cut (Redis cache)', value: 40, detail: 'Across 6 microservices: partners, system, proposals, notifications, auth, documents' },
      { label: 'Zero-downtime CI/CD', value: 100, detail: 'KrakenD, Keycloak (OAuth 2.0, SSO), Nginx and Jenkins CI/CD releases (first role with CI/CD)' },
    ],
  },
  Hybrowlabs: {
    label: 'Hybrowlabs',
    kicker: 'Client platforms & AI · Dec 2022 – Jan 2024',
    leadNum: '80 %',
    leadCap: 'automated test coverage target across Jest, Vitest and Cypress suites, alongside OpenAI document workflows that cut manual turnaround by 50%.',
    bars: [
      { label: 'Test coverage (Jest/Cypress)', value: 80, detail: '80%+ automated unit and E2E test coverage across client platforms' },
      { label: 'Manual turnaround cut (OpenAI)', value: 50, detail: 'Content suggestions and document workflows powered by OpenAI APIs' },
      { label: 'UI library reuse (3 projects)', value: 60, detail: 'Shared UI libraries reused across Prolance, Swiftly and Canopi' },
    ],
  },
};

export const CAREER_LINE = [
  { year: 2019, value: 0.3 },
  { year: 2020, value: 1.3 },
  { year: 2021, value: 2.3 },
  { year: 2022, value: 3.3 },
  { year: 2023, value: 4.3 },
  { year: 2024, value: 5.3 },
  { year: 2025, value: 6.3 },
  { year: 2026, value: 7.0 },
];

export const CAREER_MILESTONES: CareerMilestone[] = [
  {
    id: 'diploma-2016',
    pos: 2016,
    date: '2013 – 2016',
    short: 'Diploma in IT',
    title: 'Diploma in Information Technology — 65%',
    summary: 'Pimpri Chinchwad Polytechnic. Built early foundations in software development, databases and web engineering.',
    note: 'First academic credential before completing B.E. Information Technology.',
  },
  {
    id: 'be-2019',
    pos: 2019.4,
    date: '2017 – 2019',
    short: 'B.E. IT',
    title: 'B.E. Information Technology — CGPA 6.85',
    summary: 'Anantrao Pawar College (Pune University). Graduated into full-time software engineering immediately in Pune.',
    note: 'Languages spoken: English, Hindi and Marathi.',
  },
  {
    id: 'nativebyte-2019',
    pos: 2019.75,
    date: 'Sep 2019',
    short: 'Nativebyte',
    title: 'Software Developer, Nativebyte Softwares LLP (Pune)',
    summary: 'Delivered 10 client products across web, Flutter, Android (Java), Node.js, Django, AWS & Firebase: IQO-DigiToK (10,000+ WebSocket sessions), QuizziToK Flutter port, CureBay (Patient/CHE/Doctor portals, 100+ hospitals), IBC (3 awards editions), Accio Logistic, iRA Backend, PCB Arcade, Edulite, AccessFlow & MaxHealthcare.',
    note: 'Sep 2019 – Dec 2022 · 39 calendar months · Stripe/Razorpay/Cashfree webhooks.',
  },
  {
    id: 'hybrowlabs-2022',
    pos: 2022.9,
    date: 'Dec 2022',
    short: 'Hybrowlabs',
    title: 'Senior Software Developer, Hybrowlabs Technologies (Pune)',
    summary: 'Integrated OpenAI APIs for document workflows (−50% manual turnaround). Shipped Prolance, Swiftly and Canopi in React, Next.js, TypeScript and GraphQL for 5,000+ active users with 80%+ automated test coverage.',
    note: 'Dec 2022 – Jan 2024 · reusable UI libraries across 3 client projects.',
  },
  {
    id: 'neolotex-2024',
    pos: 2024.05,
    date: 'Jan 2024',
    short: 'NeoloteX',
    title: 'Senior Software Developer, NeoloteX Business Solutions (Bengaluru)',
    summary: 'Joined NeoloteX to lead frontend and services engineering on the TerraPay Tops 2.0 System & Fee Configuration Dashboard (dashboard only, not live money transactions), setting up 80+ automated tests alongside Jenkins CI/CD, KrakenD, Keycloak SSO and Nginx.',
    note: 'Jan 2024 – Aug 2026 · mentored 2 engineers.',
  },
  {
    id: 'outskill-2026',
    pos: 2026.2,
    date: '2026',
    short: 'Gen AI Cert',
    title: 'Generative AI Mastermind — Outskill',
    summary: 'Formalized production LLM workflows alongside ongoing personal builds (Nirix, Nirix Gym Dashboard upcoming, School Management System, AnchorLane).',
    note: 'Certification earned in 2026.',
  },
  {
    id: 'terrapay-2026',
    pos: 2026.85,
    date: '2024 – 2026',
    short: 'TerraPay 2.0',
    title: 'TerraPay Tops 2.0 — System & Fee Config Dashboard',
    summary: 'Led full-stack architecture of the configuration dashboard (dashboard/config UI only, not live money transactions) supporting 40+ app services and 20+ web apps at NeoloteX. Built 6 microservices with Redis caching (−40% API latency), virtualized 1,000-row editable fee tables (−60% load time), micro-frontends for 4 teams, and CI/CD via Jenkins.',
    note: 'NeoloteX Business Solutions · Configuration dashboard only.',
  },
];

export const CAREER_YEAR_MONTHS: {
  series: { key: 'nativebyte' | 'hybrowlabs' | 'neolotex'; label: string; color: string }[];
  years: CareerYearMonths[];
} = {
  series: [
    { key: 'nativebyte', label: 'Nativebyte Softwares LLP', color: 'var(--magenta)' },
    { key: 'hybrowlabs', label: 'Hybrowlabs Technologies', color: 'var(--vermilion)' },
    { key: 'neolotex', label: 'NeoloteX Business Solutions', color: 'var(--violet)' },
  ],
  years: [
    { year: '2019', nativebyte: 4, hybrowlabs: 0, neolotex: 0, partial: true },
    { year: '2020', nativebyte: 12, hybrowlabs: 0, neolotex: 0 },
    { year: '2021', nativebyte: 12, hybrowlabs: 0, neolotex: 0 },
    { year: '2022', nativebyte: 11, hybrowlabs: 1, neolotex: 0 },
    { year: '2023', nativebyte: 0, hybrowlabs: 12, neolotex: 0 },
    { year: '2024', nativebyte: 0, hybrowlabs: 0, neolotex: 12 },
    { year: '2025', nativebyte: 0, hybrowlabs: 0, neolotex: 12 },
    { year: '2026', nativebyte: 0, hybrowlabs: 0, neolotex: 8, partial: true },
  ],
};

/**
 * Columns 0..2 = Employers (Company Work)
 * Columns 3..5 = Personal Projects (All Ongoing)
 * Removed: Docker, Kubernetes, Terraform, Argo CD, EKS, SQLAlchemy.
 * CI/CD explicitly begins at NeoloteX (NOT Hybrowlabs or Nativebyte).
 */
export const STACK_MATRIX = {
  cols: ['NeoloteX', 'Hybrowlabs', 'Nativebyte', 'Nirix', 'School Management System', 'AnchorLane'],
  employerColCount: 3,
  rows: [
    {
      skill: 'React / Next.js / TypeScript',
      levels: [2, 2, 2, 0, 2, 0],
      notes: [
        'TerraPay Tops 2.0 micro-frontends & 1,000-row virtualized fee tables',
        'Prolance, Swiftly and Canopi in React, Next.js & TypeScript',
        'IQO-DigiToK (Next.js) and CureBay patient portal (React)',
        'Built with Flutter, Firebase & Gemini',
        '4 micro-frontends in React 19 (ongoing personal)',
        'FastAPI developer portal backend (ongoing personal)',
      ],
    },
    {
      skill: 'Express.js / Node.js Services',
      levels: [2, 0, 2, 0, 2, 0],
      notes: [
        '6 backend microservices architecture with Redis caching',
        'React/Next.js & GraphQL client delivery focus',
        'IQO-DigiToK real-time Node.js + WebSockets server',
        'Firebase & Flutter client',
        '4 Express.js 5 / Node.js services with server RBAC',
        'Python FastAPI service template',
      ],
    },
    {
      skill: 'Micro-frontends / Vite / UI',
      levels: [2, 2, 0, 0, 2, 0],
      notes: [
        'Split monolithic frontend into micro-frontends + private npm registry for 4 teams',
        'Reusable UI libraries shared across 3 client projects',
        'Standard React / Next.js delivery',
        'Flutter cross-platform UI (web, Android, iOS)',
        '4 micro-frontends and 5-step onboarding wizard',
        'Portal template focused on backend services',
      ],
    },
    {
      skill: 'REST / GraphQL / WebSockets',
      levels: [2, 2, 2, 1, 2, 2],
      notes: [
        'KrakenD gateway & REST microservices APIs (−40% latency)',
        'GraphQL client platforms for 5,000+ active users',
        'WebSockets (10,000+ concurrent trivia sessions) & supplier APIs',
        'Structured JSON Gemini Vision API calls',
        'Server-verified permission matrix over Express 5 APIs',
        'FastAPI REST API service template (ongoing personal)',
      ],
    },
    {
      skill: 'Python (FastAPI / Django)',
      levels: [0, 0, 2, 0, 0, 2],
      notes: [
        'Core delivery in React, Node.js & microservices',
        'OpenAI integrations & TypeScript/GraphQL platforms',
        'Django backends for IoT security & PCB supplier quote tool',
        'Firebase & Gemini Vision backend',
        'Express.js 5 Node.js services',
        'FastAPI template: REST API, migrations, JWT & pytest (ongoing)',
      ],
    },
    {
      skill: 'OpenAI / Gemini / LLMs',
      levels: [0, 2, 0, 2, 0, 0],
      notes: [
        'Enterprise payments architecture focus',
        'OpenAI APIs for content suggestions & document workflows (−50% turnaround)',
        'Payments, IoT, trivia & healthcare products',
        'Gemini Vision meal scanner, schema-enforced JSON & guardrails',
        'School operations & onboarding focus',
        'Claude Code workflow tooling available in stack',
      ],
    },
    {
      skill: 'PostgreSQL / Redis / SQL',
      levels: [2, 0, 2, 0, 2, 2],
      notes: [
        'Redis caching cut API response times by 40%',
        'Listed in core data stack (PostgreSQL, MySQL, MongoDB, Redis)',
        'PostgreSQL for IoT security device tokens & licences',
        'Firebase persistence',
        'PostgreSQL with all-or-nothing onboarding transactions',
        'PostgreSQL migrations & storage (ongoing personal)',
      ],
    },
    {
      skill: 'Testing (Jest / Vitest / Cypress / pytest)',
      levels: [2, 2, 0, 2, 0, 2],
      notes: [
        '80+ automated tests integrated with Jenkins CI/CD releases',
        'Jest, Vitest and Cypress automated test suites at 80%+ coverage',
        'Webhook logging & production QA',
        '85 automated tests across builds',
        'Validation and all-or-nothing import checks',
        'pytest suite running in GitHub Actions (ongoing)',
      ],
    },
    {
      skill: 'AWS Cloud (EC2 / Lambda / RDS / SQS)',
      levels: [1, 0, 2, 0, 0, 0],
      notes: [
        'Cloud & Nginx deployment stack',
        '—',
        'AWS infrastructure supporting 10,000+ concurrent sessions',
        'Firebase + multi-platform mobile builds',
        'Multi-service Node.js deployment',
        'Ongoing personal developer portal build',
      ],
    },
    {
      skill: 'CI/CD (Jenkins / GH Actions)',
      levels: [2, 0, 0, 2, 0, 2],
      notes: [
        'Jenkins CI/CD with KrakenD, Keycloak SSO & Nginx zero-downtime releases',
        '—',
        '—',
        'GitHub Actions builds for web, Android and iOS',
        'Ongoing personal build',
        'GitHub Actions automated checks (ongoing personal)',
      ],
    },
  ] as SkillMatrixRow[],
};

export interface DeliveryStreamItem {
  name: string;
  group: 'Company Work' | 'Personal (Ongoing)';
  startYear: number;
  endYear: number;
  label: string;
  note: string;
  color: string;
  ongoing?: boolean;
}

export const DELIVERY_STREAM: DeliveryStreamItem[] = [
  { name: 'AccessFlow & Edulite', group: 'Company Work', startYear: 2019.8, endYear: 2020.4, label: '2019–20', note: 'Visitor mgmt (Android/Node) & e-learning API (Nativebyte)', color: 'var(--magenta)' },
  { name: 'QuizziToK – DigiToK', group: 'Company Work', startYear: 2019.95, endYear: 2021.6, label: '2019–21', note: 'Native Android ported to Flutter + AWS Serverless (Nativebyte)', color: 'var(--magenta)' },
  { name: 'iRA & PCB Arcade', group: 'Company Work', startYear: 2020.1, endYear: 2021.5, label: '2020–21', note: 'Django/PostgreSQL IoT tokens & dual-API PCB quoting (Nativebyte)', color: 'var(--magenta)' },
  { name: 'Accio & MaxHealthcare', group: 'Company Work', startYear: 2020.7, endYear: 2022.1, label: '2020–22', note: 'Firebase logistics dashboard & Windows AD setup (Nativebyte)', color: 'var(--magenta)' },
  { name: 'CureBay & IBC Awards', group: 'Company Work', startYear: 2021.2, endYear: 2022.9, label: '2021–22', note: 'Patient/CHE/Doctor portals (100+ hospitals) & 3 IBC editions (Nativebyte)', color: 'var(--magenta)' },
  { name: 'IQO-DigiToK', group: 'Company Work', startYear: 2022.1, endYear: 2022.95, label: '2022', note: 'SonyLIV Games trivia · 10,000+ WebSocket sessions (Nativebyte)', color: 'var(--magenta)' },
  { name: 'Prolance / Swiftly / Canopi', group: 'Company Work', startYear: 2022.9, endYear: 2024.1, label: '2022–24', note: '5,000+ users, OpenAI −50%, 80%+ tests (Hybrowlabs)', color: 'var(--vermilion)' },
  { name: 'TerraPay Tops 2.0 Dashboard', group: 'Company Work', startYear: 2024.0, endYear: 2026.7, label: '2024–26', note: 'System & fee config dashboard only (not money txn) · 40+ services, 20+ apps', color: 'var(--violet)' },
  { name: 'Nirix (Ongoing)', group: 'Personal (Ongoing)', startYear: 2025.0, endYear: 2026.95, label: 'Ongoing', note: 'Google Play preview, 85 tests, Gemini Vision', color: 'var(--violet-300)', ongoing: true },
  { name: 'Nirix Gym Dashboard (Upcoming)', group: 'Personal (Ongoing)', startYear: 2026.3, endYear: 2026.95, label: 'Upcoming', note: 'Companion web dashboard in active build', color: 'var(--violet-300)', ongoing: true },
  { name: 'School Management System', group: 'Personal (Ongoing)', startYear: 2025.4, endYear: 2026.95, label: 'Ongoing', note: 'School operations platform · 2 pilot schools', color: 'var(--violet-300)', ongoing: true },
  { name: 'AnchorLane (Ongoing)', group: 'Personal (Ongoing)', startYear: 2025.8, endYear: 2026.95, label: 'Ongoing', note: 'Self-hosted developer portal build', color: 'var(--violet-300)', ongoing: true },
];

export const COVERAGE_WAFFLE = {
  neolotex: {
    id: 'neolotex',
    label: 'NeoloteX CI/CD',
    primary: 80,
    secondary: 20,
    headline: '80+',
    unit: 'tests & CI/CD',
    desc: '80+ automated tests paired with Jenkins CI/CD zero-downtime releases, KrakenD gateway, Keycloak SSO and Nginx on the TerraPay Tops 2.0 configuration dashboard.',
    primaryLabel: 'Tests & CI/CD (80+)',
    secondaryLabel: 'To 100 (20)',
  },
  hybrowlabs: {
    id: 'hybrowlabs',
    label: 'Hybrowlabs tests',
    primary: 80,
    secondary: 20,
    headline: '80+',
    unit: '% coverage',
    desc: 'Jest, Vitest and Cypress automated test suites targeting 80%+ coverage across client platforms.',
    primaryLabel: 'Covered (80%+)',
    secondaryLabel: 'Remaining (≤20%)',
  },
  nirix: {
    id: 'nirix',
    label: 'Nirix suite',
    primary: 85,
    secondary: 15,
    headline: '85',
    unit: 'tests',
    desc: '85 automated tests in Nirix (ongoing personal app) with GitHub Actions builds for web, Android and iOS.',
    primaryLabel: 'Automated tests (85)',
    secondaryLabel: 'To 100 (15)',
  },
} as const;

export const PORTFOLIO_CATALOG: PortfolioCatalogItem[] = [
  {
    name: 'TerraPay Tops 2.0 (Dashboard)',
    org: 'NeoloteX',
    category: 'Company Work',
    status: 'Production',
    period: '2024–2026',
    stack: 'React, Express.js / Microservices, Redis, KrakenD, Keycloak, Jenkins',
    impact: 'Config dashboard only (not live money transactions); 40+ app services, 20+ web apps; 6 services; −60% load, −40% latency; CI/CD via Jenkins',
    numericMetric: 40,
    metricUnit: '+ app services',
  },
  {
    name: 'Prolance',
    org: 'Hybrowlabs',
    category: 'Company Work',
    status: 'Production',
    period: '2022–2024',
    stack: 'React, Next.js, TypeScript, GraphQL',
    impact: 'Interiors platform; shared UI library & 80%+ automated test coverage',
    numericMetric: 80,
    metricUnit: '% tests',
  },
  {
    name: 'Swiftly',
    org: 'Hybrowlabs',
    category: 'Company Work',
    status: 'Production',
    period: '2022–2024',
    stack: 'React, Next.js, TypeScript, GraphQL',
    impact: 'Online grocery client platform built with shared component library',
    numericMetric: 80,
    metricUnit: '% tests',
  },
  {
    name: 'Canopi',
    org: 'Hybrowlabs',
    category: 'Company Work',
    status: 'Production',
    period: '2022–2024',
    stack: 'React, Next.js, TypeScript, GraphQL',
    impact: 'Loans platform; part of 5,000+ active users across Hybrowlabs clients',
    numericMetric: 5000,
    metricUnit: '+ users',
  },
  {
    name: 'IQO-DigiToK',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2022',
    stack: 'Next.js, Node.js, Lightstreamer WebSockets, AWS (EC2/Lambda/SQS/SNS/RDS), MySQL',
    impact: 'SonyLIV Games real-time trivia sustaining 10,000+ concurrent sessions',
    numericMetric: 10000,
    metricUnit: '+ sessions',
  },
  {
    name: 'CureBay (Patient / CHE / Doctor)',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2021–2022',
    stack: 'React.js, Stripe, Razorpay, Cashfree webhooks',
    impact: 'Patient, CHE and Doctor portals across a 100+ hospital network',
    numericMetric: 100,
    metricUnit: '+ hospitals',
  },
  {
    name: 'IBC (Indian Business Council)',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2022',
    stack: 'React.js, Node.js, MongoDB, Flutter',
    impact: 'Awards nomination & juror rating portal across 3 reusable editions (Name, Digital Dragon, Stream)',
    numericMetric: 3,
    metricUnit: 'editions',
  },
  {
    name: 'QuizziToK – DigiToK',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2019–2021',
    stack: 'Flutter (iOS & Android), Node.js, AWS Serverless, Aurora MySQL',
    impact: 'Ported native Android real-time trivia app to cross-platform Flutter (1.3 yrs)',
    numericMetric: 2,
    metricUnit: 'platforms',
  },
  {
    name: 'Accio Logistic',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2020–2022',
    stack: 'React.js, Material UI, Node.js, Firebase Cloud Functions, Firestore',
    impact: 'Rider delivery assignment dashboard with Firebase Auth & Hosting',
    numericMetric: 1,
    metricUnit: 'platform',
  },
  {
    name: 'iRA Backend (IoT Security)',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2020–2021',
    stack: 'Python, Django, PostgreSQL',
    impact: 'Device token generation & licence assignment for video/audio analytics sensors',
    numericMetric: 1,
    metricUnit: 'backend',
  },
  {
    name: 'PCB Arcade',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2020–2021',
    stack: 'Python, Django, HTML/CSS/JS, jQuery, MongoDB, PCBWays & JBLPCBs APIs',
    impact: 'Automated live dual-API PCB price comparison & ordering workflow',
    numericMetric: 2,
    metricUnit: 'supplier APIs',
  },
  {
    name: 'MaxHealthcare',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2020',
    stack: 'HTML/CSS/JS, Node.js, MongoDB, Windows Server 2016, Active Directory',
    impact: 'Web portal build & Active Directory domain access restrictions',
    numericMetric: 1,
    metricUnit: 'deployment',
  },
  {
    name: 'Edulite',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2019–2020',
    stack: 'Node.js, MongoDB',
    impact: 'Online learning backend for student sign-up & course purchases (6 mo)',
    numericMetric: 6,
    metricUnit: 'months',
  },
  {
    name: 'AccessFlow',
    org: 'Nativebyte Softwares LLP',
    category: 'Company Work',
    status: 'Production',
    period: '2019–2020',
    stack: 'Android (Java), Node.js, MongoDB',
    impact: 'Digital visitor management app & backend delivered in 3 months',
    numericMetric: 3,
    metricUnit: 'months',
  },
  {
    name: 'Nirix',
    org: 'Personal',
    category: 'Personal Project (Ongoing)',
    status: 'Ongoing · Live preview',
    period: 'Ongoing',
    stack: 'Flutter, Firebase, Gemini Vision, GitHub Actions',
    impact: 'Ongoing personal app (not yet completely shipped); Google Play preview & 85 tests',
    numericMetric: 85,
    metricUnit: 'tests',
    url: 'https://play.google.com/store/apps/details?id=com.gym.nirix',
    linkLabel: 'Google Play ↗',
  },
  {
    name: 'Nirix Gym Dashboard (Upcoming)',
    org: 'Personal',
    category: 'Personal Project (Ongoing)',
    status: 'Upcoming · Ongoing',
    period: 'Upcoming',
    stack: 'React, TypeScript, Companion to Nirix',
    impact: 'Upcoming companion web dashboard for Nirix (ongoing, not yet shipped)',
    numericMetric: 1,
    metricUnit: 'upcoming',
  },
  {
    name: 'School Management System',
    org: 'Personal',
    category: 'Personal Project (Ongoing)',
    status: 'Ongoing · Pilot',
    period: 'Ongoing',
    stack: 'React 19, Express.js 5, Node.js, PostgreSQL, Micro-frontends',
    impact: 'Ongoing school management system (not yet completely shipped); 2 pilot schools, 4 MFEs, 4 services',
    numericMetric: 2,
    metricUnit: 'schools',
  },
  {
    name: 'AnchorLane',
    org: 'Personal',
    category: 'Personal Project (Ongoing)',
    status: 'Ongoing · Not shipped',
    period: 'Ongoing',
    stack: 'FastAPI, PostgreSQL, JWT RBAC, GitHub Actions, pytest',
    impact: 'Ongoing self-hosted developer portal build (not yet completely shipped)',
    numericMetric: 1,
    metricUnit: 'portal',
    url: 'https://github.com/orgs/anchor-lane/repositories',
    linkLabel: 'GitHub Org ↗',
  },
];

export const EDUCATION = [
  {
    degree: 'B.E. Information Technology',
    institution: 'Anantrao Pawar College (Pune University)',
    score: 'CGPA 6.85',
    period: '2017 – 2019',
  },
  {
    degree: 'Diploma in Information Technology',
    institution: 'Pimpri Chinchwad Polytechnic',
    score: '65%',
    period: '2013 – 2016',
  },
  {
    degree: 'Generative AI Mastermind',
    institution: 'Outskill',
    score: 'Certification',
    period: '2026',
  },
];
