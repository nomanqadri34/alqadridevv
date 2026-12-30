import { projects } from './projects';
import { research } from './research';
import { services, skillGroups } from './content';

export type GallerySection =
  | 'all'
  | 'projects'
  | 'skills'
  | 'certificates'
  | 'achievements'
  | 'services';

export type GalleryTile = {
  id: string;
  section: Exclude<GallerySection, 'all'>;
  alsoIn?: Exclude<GallerySection, 'all'>[];
  badge: string;
  metaRight?: string;
  title: string;
  subtitle: string;
  description: string;
  chips: string[];
  iconIds?: string[];
  href: string;
  /** Compact 640×400 WebP texture used on the 3D curved card. */
  texture?: string;
  /** High-res image/certificate shown inside the SaaS detail modal. */
  detailImage?: string;
  video?: string;
  /** Short silent screen recording that loops on the gallery card. */
  cardVideo?: string;
  /** Sharper copy of the recording for the big 3D monitor, where one exists. */
  monitorVideo?: string;
  liveUrl?: string;
  github?: string;
  /** Structured SaaS detail panel content */
  details: {
    eyebrow?: string;
    overview: string;
    highlights?: { label: string; value: string }[];
    bullets?: string[];
    bulletsTitle?: string;
    deliverables?: string[];
    primaryCta?: { label: string; href: string; external?: boolean };
    secondaryCta?: { label: string; href: string; external?: boolean };
    moreCtas?: { label: string; href: string; external?: boolean }[];
  };
  accent: string;
};

/** Projects with a 1280px recording at /media/projects/<slug>-full.mp4. */
const hdRecordings = new Set([
  'hamaal-porter-app',
  'pj-bite',
  'love-and-parampara',
  'tej-civils-edtech',
  'alanxa-ai',
  'aadhaar-analytics-platform',
  'github-bug-detection',
  'ssd-international',
  'mumtaz-studio',
]);

const techToIconId: Record<string, string> = {
  React: 'react',
  'React.js': 'react',
  'Next.js': 'nextjs',
  TypeScript: 'typescript',
  'Node.js': 'node',
  Node: 'node',
  MongoDB: 'mongodb',
  Python: 'python',
  Docker: 'docker',
  Flutter: 'flutter',
  Redis: 'redis',
  'Three.js': 'threejs',
  'React Three Fiber': 'threejs',
  TensorFlow: 'tensorflow',
  'Scikit-learn': 'tensorflow',
  'Tailwind CSS': 'tailwind',
  TailwindCSS: 'tailwind',
  AWS: 'aws',
  GCP: 'gcp',
};

function inferIconIds(tech: string[]): string[] {
  const out: string[] = [];
  for (const t of tech) {
    const id = techToIconId[t];
    if (id && !out.includes(id)) out.push(id);
  }
  return out.slice(0, 5);
}

/* ---------------- 1. PROJECTS ---------------- */
const projectTiles: GalleryTile[] = projects.map((p) => ({
  id: p.slug,
  section: 'projects',
  badge:
    p.category === 'mobile'
      ? 'MOBILE APP'
      : p.category === 'ai'
      ? 'AI / ML'
      : 'PROJECT',
  metaRight: p.client || (p.platforms ? p.platforms.join(' · ') : undefined),
  title: p.title.split('—')[0].trim(),
  subtitle: p.tech.slice(0, 3).join(' · '),
  description: p.description,
  chips: p.tech,
  iconIds: inferIconIds(p.tech),
  href: `/projects/${p.slug}`,
  // Textures are cached for a year, so a new picture needs a new file name.
  texture: `/textures/gallery/${p.slug === 'hamaal-porter-app' ? 'hamaal-apps' : p.slug}.webp`,
  detailImage: p.image,
  video: p.video,
  cardVideo: `/media/projects/${p.slug}.mp4`,
  monitorVideo: hdRecordings.has(p.slug) ? `/media/projects/${p.slug}-full.mp4` : undefined,
  liveUrl: p.liveUrl,
  github: p.github,
  details: {
    eyebrow: p.client ? `Client · ${p.client}` : `Category · ${p.category.toUpperCase()}`,
    overview: p.caseStudy?.overview || p.description,
    highlights: [
      ...(p.client ? [{ label: 'Client', value: p.client }] : []),
      ...(p.platforms ? [{ label: 'Platforms', value: p.platforms.join(' / ') }] : []),
      { label: 'Core Stack', value: p.tech.slice(0, 2).join(' + ') },
      { label: 'Status', value: p.liveUrl || p.links ? 'Live in Production' : 'Completed Build' },
    ].slice(0, 4),
    bulletsTitle: p.caseStudy ? 'Architecture & Key Solutions' : 'Engineering Highlights',
    bullets: p.caseStudy?.solution || [
      `Engineered end-to-end with ${p.tech.join(', ')}.`,
      'Responsive UI, clean modular architecture, and performance-tuned production build.',
      p.caseStudy?.challenge || 'Designed for reliability, fast load times, and seamless user experience.',
    ],
    deliverables: p.caseStudy?.deliverables || p.tech.slice(0, 5),
    primaryCta: p.liveUrl
      ? { label: 'Visit Live Website', href: p.liveUrl, external: true }
      : { label: 'Open Full Page', href: `/projects/${p.slug}`, external: false },
    secondaryCta: p.github
      ? { label: 'Source / GitHub', href: p.github, external: true }
      : p.liveUrl
      ? { label: 'Open Full Page', href: `/projects/${p.slug}`, external: false }
      : { label: 'Discuss Similar Build', href: '/contact', external: false },
    ...(p.links && {
      primaryCta: { ...p.links[0], external: true },
      secondaryCta: { ...p.links[1], external: true },
      moreCtas: [
        ...p.links.slice(2).map((l) => ({ ...l, external: true })),
        { label: 'Case study', href: `/projects/${p.slug}`, external: false },
      ],
    }),
  },
  accent: '#d8b48a',
}));

/* ---------------- 2. SKILLS (with real vector brand icons) ---------------- */
const skillIconMapping: Record<string, string[]> = {
  'Frontend & 3D': ['react', 'nextjs', 'typescript', 'threejs', 'tailwind'],
  Backend: ['node', 'mongodb', 'redis', 'typescript'],
  Mobile: ['flutter', 'node', 'typescript', 'redis'],
  'AI / ML & Agents': ['python', 'tensorflow', 'react', 'mongodb'],
  'DevOps & Cloud': ['docker', 'aws', 'gcp', 'node'],
  Growth: ['nextjs', 'react', 'gcp', 'tailwind'],
};

const skillDetailBullets: Record<string, string[]> = {
  'Frontend & 3D': [
    'Server-rendered Next.js App Router architectures with strong Core Web Vitals & SEO.',
    'Interactive Three.js / React Three Fiber 3D scenes with custom BufferGeometries & WebP textures.',
    'Design systems in Tailwind CSS & TypeScript with accessible keyboard and responsive UX.',
  ],
  Backend: [
    'Type-safe REST & GraphQL APIs in Node.js, Express, and TypeScript.',
    'MongoDB schema design, aggregation pipelines, and Redis caching / real-time trip queues.',
    'JWT / OTP authentication, Nodemailer pipelines, rate limiting, and webhook integrations.',
  ],
  Mobile: [
    'Cross-platform Android & iOS apps built in Flutter & Dart (Customer, Driver & Ops apps).',
    'Real-time dispatch state synchronization, live maps, fare calculation, and push workflows.',
    'Clean architecture backed by containerised Node.js + TypeScript + Redis APIs.',
  ],
  'AI / ML & Agents': [
    'Published IJSAT researcher combining TF-IDF + Random Forest with Qdrant RAG pipelines.',
    'Autonomous LLM agents, semantic vector retrieval, and 14 static vulnerability analyzers.',
    'End-to-end Python ML microservices (Scikit-learn, TensorFlow, Flask/FastAPI) integrated into web apps.',
  ],
  'DevOps & Cloud': [
    'Multi-stage Docker containerisation for repeatable staging and production deployments.',
    'Automated GitHub Actions CI/CD pipelines and zero-downtime cloud releases.',
    'Production hosting & CDN caching across AWS, Google Cloud Platform, and Vercel.',
  ],
  Growth: [
    'Technical & Local SEO: canonical metadata, Open Graph, dynamic sitemaps, and JSON-LD @graph schemas.',
    'Core Web Vitals optimization (LCP < 2.5s, CLS < 0.1) via Next/Image, AVIF/WebP, and lazy hydration.',
    'Conversion-focused architecture for e-commerce (PJ Bite) and regional luxury brands (Love & Parampara).',
  ],
};

const skillTiles: GalleryTile[] = skillGroups.map((g, i) => ({
  id: `skill-${i}`,
  section: 'skills',
  badge: 'SKILL STACK',
  metaRight: `${g.items.length} Technologies`,
  title: g.title,
  subtitle: g.items.slice(0, 3).join(' · '),
  description: `Production expertise across ${g.items.join(', ')}.`,
  chips: g.items,
  iconIds: skillIconMapping[g.title] || ['react', 'node', 'python'],
  href: '/#skills',
  details: {
    eyebrow: 'Core Engineering Competency',
    overview: `Production-proven stack spanning ${g.items.join(', ')} — applied across client launches, real-time mobile backends, and research systems.`,
    highlights: [
      { label: 'Focus Area', value: g.title },
      { label: 'Tools Mastered', value: `${g.items.length}+` },
      { label: 'Production Ready', value: 'Yes' },
    ],
    bulletsTitle: 'What I Build With This Stack',
    bullets: skillDetailBullets[g.title] || [`End-to-end delivery using ${g.items.join(', ')}.`],
    deliverables: g.items,
    primaryCta: { label: 'Start a Project', href: '/contact', external: false },
    secondaryCta: { label: 'View Experience', href: '/#experience', external: false },
  },
  accent: '#93c5fd',
}));

/* ---------------- 3. CERTIFICATES (all 10 real certificate scans) ---------------- */
const certificateTiles: GalleryTile[] = [
  {
    id: 'cert-ijsat',
    section: 'certificates',
    alsoIn: ['achievements'],
    badge: 'RESEARCH CERTIFICATE',
    metaRight: 'IF 9.88 · 2026',
    title: 'IJSAT Publication Certificate',
    subtitle: `${research.paperId} · Vol ${research.volume} Issue ${research.issue}`,
    description:
      'Peer-reviewed publication: Hybrid ML & RAG Framework for GitHub Issue Classification (DOI 10.71097).',
    chips: ['IJSAT11585', 'F1 0.787', '50K Issues', 'Qdrant RAG', 'DOI Verified'],
    href: '/#research',
    texture: '/textures/certs/ijsat-11585.webp',
    detailImage: '/assets/research/ijsat-11585-certificate.webp',
    details: {
      eyebrow: `International Journal on Science & Technology · E-ISSN ${research.issn}`,
      overview: research.abstract,
      highlights: research.highlights.map((h) => ({ label: h.label, value: h.value })),
      bulletsTitle: 'Research Contributions',
      bullets: [
        'Trained leakage-mitigated TF-IDF + Random Forest classifier on a balanced subset from 50,000 GitHub issues (cross-validated F1 = 0.787).',
        'Built an interactive Qdrant RAG codebase querying engine with 14 static vulnerability and code-smell parsing rules.',
        `Published in Volume ${research.volume}, Issue ${research.issue} (${research.period}) with DOI ${research.doi}.`,
      ],
      primaryCta: { label: 'View on IJSAT Journal', href: research.url, external: true },
      secondaryCta: { label: 'Read Full Paper & BibTeX', href: '/#research', external: false },
    },
    accent: '#f59e0b',
  },
  {
    id: 'cert-mern',
    section: 'certificates',
    alsoIn: ['achievements'],
    badge: 'CERTIFICATE',
    metaRight: 'PW Skills · 2024',
    title: 'Full Stack Web Development (MERN)',
    subtitle: 'PW Skills · MongoDB · Express · React · Node',
    description:
      'Comprehensive MERN stack web engineering certification with end-to-end production projects.',
    chips: ['MongoDB', 'Express', 'React', 'Node.js', 'REST APIs'],
    iconIds: ['react', 'node', 'mongodb'],
    href: '/#certificates',
    texture: '/textures/certs/mern-pwskills.webp',
    detailImage: '/assets/cert9.jpg',
    details: {
      eyebrow: 'Issued by PW Skills · 2024',
      overview:
        'Intensive full-stack engineering credential covering modern React UI architecture, Express REST APIs, MongoDB data modeling, JWT auth, and cloud deployment.',
      highlights: [
        { label: 'Issuer', value: 'PW Skills' },
        { label: 'Year', value: '2024' },
        { label: 'Track', value: 'MERN Stack' },
      ],
      bulletsTitle: 'Verified Competencies',
      bullets: [
        'Built full-stack CRUD, authentication, and role-based admin panels.',
        'Designed MongoDB schemas, indexing strategies, and cloud media pipelines.',
        'Applied directly across production launches including Alanxa.ai, PJ Bite & VCX Mart.',
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#34d399',
  },
  {
    id: 'cert-node',
    section: 'certificates',
    alsoIn: ['achievements'],
    badge: 'CERTIFICATE',
    metaRight: 'PW Skills · 2024',
    title: 'Backend Application Using Node.js',
    subtitle: 'PW Skills · REST APIs · Express · Auth',
    description:
      'Advanced Node.js & Express backend architecture, security, authentication, and database design.',
    chips: ['Node.js', 'Express', 'JWT', 'MongoDB', 'Security'],
    iconIds: ['node', 'mongodb'],
    href: '/#certificates',
    texture: '/textures/certs/nodejs-pwskills.webp',
    detailImage: '/assets/cert8.jpeg',
    details: {
      eyebrow: 'Issued by PW Skills · 2024',
      overview:
        'Specialized backend engineering certification focused on scalable Node.js services, middleware pipelines, security hardening, and high-throughput API architecture.',
      highlights: [
        { label: 'Issuer', value: 'PW Skills' },
        { label: 'Year', value: '2024' },
        { label: 'Focus', value: 'Node.js Backend' },
      ],
      bulletsTitle: 'Verified Competencies',
      bullets: [
        'Event-loop performance tuning, asynchronous error handling, and modular routing.',
        'Authentication with OTP, JWT, OAuth, and role-based access control.',
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#34d399',
  },
  {
    id: 'cert-python',
    section: 'certificates',
    badge: 'CERTIFICATE',
    metaRight: '2023',
    title: 'Python Foundations',
    subtitle: 'Core to Advanced Python Programming',
    description:
      'Data structures, object-oriented Python, scripting, and machine learning foundations.',
    chips: ['Python', 'OOP', 'Data Structures', 'ML Prep'],
    iconIds: ['python'],
    href: '/#certificates',
    texture: '/textures/certs/python-foundations.webp',
    detailImage: '/assets/cert3.webp',
    details: {
      eyebrow: 'Certified Credential · 2023',
      overview:
        'Foundation-to-advanced Python programming credential underpinning my AI/ML, data analytics, and RAG engineering work.',
      highlights: [
        { label: 'Language', value: 'Python' },
        { label: 'Year', value: '2023' },
      ],
      bulletsTitle: 'Verified Competencies',
      bullets: [
        'Object-oriented architecture, iterators, file/data processing, and scientific scripting.',
        'Applied in Aadhaar Analytics Platform, GitHub Bug Detection, and IJSAT ML+RAG research.',
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#93c5fd',
  },
  {
    id: 'cert-java',
    section: 'certificates',
    badge: 'CERTIFICATE',
    metaRight: '2023',
    title: 'Java Programming',
    subtitle: 'Core Java & Object-Oriented Design',
    description:
      'Strong object-oriented programming fundamentals and algorithmic problem solving in Java.',
    chips: ['Java', 'OOP', 'Algorithms', 'Collections'],
    href: '/#certificates',
    texture: '/textures/certs/java-programming.webp',
    detailImage: '/assets/cert1.webp',
    details: {
      eyebrow: 'Certified Credential · 2023',
      overview:
        'Core Java engineering certification covering OOP principles, exception handling, collections, and strong software design patterns.',
      highlights: [
        { label: 'Language', value: 'Java' },
        { label: 'Year', value: '2023' },
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#c4b5fd',
  },
  {
    id: 'cert-selenium',
    section: 'certificates',
    alsoIn: ['achievements'],
    badge: 'CERTIFICATE',
    metaRight: 'iNeuron · 2023',
    title: 'Web Automation Using Selenium',
    subtitle: 'iNeuron · Automated QA & Browser Testing',
    description:
      'Automated browser testing and end-to-end QA workflows using Selenium WebDriver.',
    chips: ['Selenium', 'WebDriver', 'E2E Testing', 'QA'],
    href: '/#certificates',
    texture: '/textures/certs/selenium-automation.webp',
    detailImage: '/assets/cert11.png',
    details: {
      eyebrow: 'Issued by iNeuron · 2023',
      overview:
        'Hands-on test automation certification covering Selenium WebDriver, DOM locator strategies, and automated regression suites.',
      highlights: [
        { label: 'Issuer', value: 'iNeuron' },
        { label: 'Year', value: '2023' },
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#fbbf24',
  },
  {
    id: 'cert-testing',
    section: 'certificates',
    badge: 'CERTIFICATE',
    metaRight: 'iNeuron · 2023',
    title: 'Manual Testing Foundations',
    subtitle: 'iNeuron · Software Verification & QA',
    description:
      'Test planning, bug lifecycle management, and software verification best practices.',
    chips: ['Software QA', 'Test Cases', 'SDLC'],
    href: '/#certificates',
    texture: '/textures/certs/manual-testing.webp',
    detailImage: '/assets/cert12.png',
    details: {
      eyebrow: 'Issued by iNeuron · 2023',
      overview:
        'Structured software quality assurance training covering test case design, defect tracking, regression testing, and release sign-off.',
      highlights: [
        { label: 'Issuer', value: 'iNeuron' },
        { label: 'Year', value: '2023' },
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#fbbf24',
  },
  {
    id: 'cert-salesforce',
    section: 'certificates',
    badge: 'CERTIFICATE',
    metaRight: 'Integral Univ · 2023',
    title: 'Salesforce Development',
    subtitle: 'Integral University · Enterprise CRM',
    description:
      'Salesforce CRM platform customization, data modeling, and workflow automation.',
    chips: ['Salesforce', 'CRM', 'Cloud Workflows'],
    href: '/#certificates',
    texture: '/textures/certs/salesforce-dev.webp',
    detailImage: '/assets/cert4.webp',
    details: {
      eyebrow: 'Integral University · 2023',
      overview:
        'Enterprise cloud CRM certification covering Salesforce objects, automation flows, and custom application setup.',
      highlights: [
        { label: 'Institution', value: 'Integral University' },
        { label: 'Year', value: '2023' },
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#38bdf8',
  },
  {
    id: 'cert-cisco',
    section: 'certificates',
    badge: 'CERTIFICATE',
    metaRight: 'Integral Univ · 2023',
    title: 'Cisco Packet Tracer Networking',
    subtitle: 'Integral University · Computer Networks',
    description:
      'Network topology simulation, routing configuration, and protocol troubleshooting.',
    chips: ['Cisco', 'TCP/IP', 'Routing', 'Networking'],
    href: '/#certificates',
    texture: '/textures/certs/cisco-networking.webp',
    detailImage: '/assets/cert5.webp',
    details: {
      eyebrow: 'Integral University · 2023',
      overview:
        'Practical networking certification simulating enterprise routers, switches, VLANs, subnetting, and diagnostic troubleshooting.',
      highlights: [
        { label: 'Institution', value: 'Integral University' },
        { label: 'Year', value: '2023' },
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#f472b6',
  },
  {
    id: 'cert-spreadsheet',
    section: 'certificates',
    badge: 'CERTIFICATE',
    metaRight: '2022',
    title: 'Advanced Spreadsheet Analytics',
    subtitle: 'Data Analysis & Business Reporting',
    description:
      'Advanced Excel formulas, pivot reporting, and business data modeling.',
    chips: ['Excel', 'Pivot Tables', 'Data Analysis'],
    href: '/#certificates',
    texture: '/textures/certs/spreadsheet-advanced.webp',
    detailImage: '/assets/cert2.webp',
    details: {
      eyebrow: 'Certified Credential · 2022',
      overview:
        'Spreadsheet modeling and analytical reporting certification covering lookup pipelines, pivot dashboards, and data cleaning.',
      highlights: [
        { label: 'Domain', value: 'Data Analytics' },
        { label: 'Year', value: '2022' },
      ],
      primaryCta: { label: 'View All Credentials', href: '/#certificates', external: false },
    },
    accent: '#a7f3d0',
  },
];

/* ---------------- 4. ACHIEVEMENTS (Work Experiences + Degrees) ---------------- */
const achievementTiles: GalleryTile[] = [
  {
    id: 'exp-alanxa',
    section: 'achievements',
    badge: 'WORK EXPERIENCE',
    metaRight: 'Jan 2026 – Present',
    title: 'Full Stack Developer · Alanxa AI',
    subtitle: 'Remote · Next.js · MERN · AI Workflows',
    description:
      'Building scalable full-stack platforms, internal annotation dashboards, and production REST architectures with leadership.',
    chips: ['React', 'Next.js', 'Node.js', 'MongoDB', 'AI Data Workflows'],
    iconIds: ['react', 'nextjs', 'node', 'mongodb'],
    href: '/#experience',
    details: {
      eyebrow: 'Current Role · Remote',
      overview:
        'Leading full-stack feature delivery for Alanxa AI — developing scalable customer-facing web experiences, internal data annotation tools, and reliable backend APIs.',
      highlights: [
        { label: 'Company', value: 'Alanxa AI' },
        { label: 'Duration', value: 'Jan 2026 – Present' },
        { label: 'Mode', value: 'Remote' },
      ],
      bulletsTitle: 'Key Responsibilities & Impact',
      bullets: [
        'Launched the main Alanxa.ai product website with fast, responsive, scalable architecture.',
        'Built internal dashboards and multilingual data-annotation workflow tools.',
        'Partnered directly with the CEO & leadership to shape product roadmap and technical architecture.',
      ],
      primaryCta: { label: 'Visit Alanxa.ai', href: 'https://www.alanxa.ai', external: true },
      secondaryCta: { label: 'Full Work History', href: '/#experience', external: false },
    },
    accent: '#d8b48a',
  },
  {
    id: 'exp-codespaze',
    section: 'achievements',
    badge: 'WORK EXPERIENCE',
    metaRight: 'Oct – Dec 2024',
    title: 'Web Developer Intern · CodeSpaze',
    subtitle: 'Remote · React.js & Performance',
    description:
      'Engineered responsive React.js web apps, performed frontend optimization, and shipped 3 major internship deliverables.',
    chips: ['React.js', 'JavaScript', 'Tailwind CSS', 'Optimization'],
    iconIds: ['react', 'tailwind'],
    href: '/#experience',
    details: {
      eyebrow: 'Internship · Remote',
      overview:
        'Contributed production frontend features in React.js, improved rendering speed, and participated in engineering code reviews.',
      highlights: [
        { label: 'Company', value: 'CodeSpaze' },
        { label: 'Duration', value: 'Oct – Dec 2024' },
        { label: 'Delivered', value: '3 Major Projects' },
      ],
      bulletsTitle: 'Key Highlights',
      bullets: [
        'Developed responsive React.js user interfaces following modular component best practices.',
        'Improved frontend bundle efficiency and received top mentor review feedback.',
      ],
      primaryCta: { label: 'Full Work History', href: '/#experience', external: false },
    },
    accent: '#93c5fd',
  },
  {
    id: 'exp-handigital',
    section: 'achievements',
    badge: 'WORK EXPERIENCE',
    metaRight: 'Jul – Sep 2024',
    title: 'Data Annotator · Han Digital Solution',
    subtitle: '10,000+ ML Data Points · 98% Accuracy',
    description:
      'Curated and verified high-accuracy ML/AI training datasets across 2 production machine learning pipelines.',
    chips: ['AI/ML Datasets', '98% Accuracy', '10K+ Records'],
    iconIds: ['python', 'tensorflow'],
    href: '/#experience',
    details: {
      eyebrow: 'Contract · AI Data Engineering',
      overview:
        'Annotated, audited, and delivered structured machine-learning datasets powering production AI pipelines.',
      highlights: [
        { label: 'Company', value: 'Han Digital Solution' },
        { label: 'Volume', value: '10,000+ Records' },
        { label: 'Accuracy', value: '98%' },
      ],
      bulletsTitle: 'Key Highlights',
      bullets: [
        'Maintained 98% annotation quality across 10,000+ ML training data points.',
        'Collaborated directly with ML engineers on labeling schemas for 2 AI projects.',
      ],
      primaryCta: { label: 'Full Work History', href: '/#experience', external: false },
    },
    accent: '#c4b5fd',
  },
  {
    id: 'deg-mca',
    section: 'achievements',
    badge: 'DEGREE · POSTGRADUATE',
    metaRight: '2025 – 2027',
    title: 'MCA — Master of Computer Applications',
    subtitle: 'Jamia Hamdard University, New Delhi',
    description:
      'Postgraduate specialization in advanced software engineering, distributed systems, AI/ML, and cloud computing.',
    chips: ['Jamia Hamdard', 'New Delhi', 'Postgraduate', 'AI/ML & Systems'],
    href: '/#education',
    details: {
      eyebrow: 'Postgraduate Degree · New Delhi',
      overview:
        'Pursuing Master of Computer Applications (MCA) at Jamia Hamdard University, combining rigorous computer science theory with published AI/RAG research and production software engineering.',
      highlights: [
        { label: 'University', value: 'Jamia Hamdard' },
        { label: 'Timeline', value: '2025 – 2027' },
        { label: 'Location', value: 'New Delhi' },
      ],
      bulletsTitle: 'Core Focus Areas',
      bullets: [
        'Distributed systems, cloud computing, database internals, and full-stack architecture.',
        'Machine Learning & Retrieval-Augmented Generation — culminating in published IJSAT research (IF 9.88).',
      ],
      primaryCta: { label: 'Read Published Research', href: '/#research', external: false },
    },
    accent: '#f59e0b',
  },
  {
    id: 'deg-bsc',
    section: 'achievements',
    badge: 'DEGREE · GRADUATE',
    metaRight: '2021 – 2024 · CGPA 8.0',
    title: 'B.Sc Mathematics & Computer Science',
    subtitle: 'Integral University, Lucknow',
    description:
      'Graduated with 8.0 CGPA covering algorithms, operating systems, DBMS, computer networks, and web development.',
    chips: ['CGPA 8.0/10', 'Integral University', 'Lucknow', 'Maths & CS'],
    href: '/#education',
    details: {
      eyebrow: 'Undergraduate Degree · Lucknow',
      overview:
        'Bachelor of Science in Mathematics and Computer Science from Integral University, graduating with an 8.0 / 10 CGPA and strong practical grounding in systems and web technologies.',
      highlights: [
        { label: 'University', value: 'Integral University' },
        { label: 'Timeline', value: '2021 – 2024' },
        { label: 'Score', value: 'CGPA 8.0 / 10' },
      ],
      bulletsTitle: 'Core Coursework',
      bullets: [
        'Data Structures & Algorithms, Operating Systems, Relational & NoSQL Databases.',
        'Computer Networks (Cisco Packet Tracer), Software Engineering, and Salesforce Development.',
      ],
      primaryCta: { label: 'Full Education & Certs', href: '/#education', external: false },
    },
    accent: '#a7f3d0',
  },
  {
    id: 'deg-12th',
    section: 'achievements',
    badge: 'EDUCATION · SENIOR SECONDARY',
    metaRight: '2021 · First Division',
    title: '12th Grade (PCM)',
    subtitle: 'N.S Children Academy, Gorakhpur',
    description:
      'Completed Higher Secondary education in Physics, Chemistry, and Mathematics with First Division honors.',
    chips: ['Physics', 'Chemistry', 'Mathematics', 'First Division'],
    href: '/#education',
    details: {
      eyebrow: 'Higher Secondary · Gorakhpur',
      overview:
        'Completed 12th Grade in Physics, Chemistry & Mathematics (PCM) with First Division standing.',
      highlights: [
        { label: 'School', value: 'N.S Children Academy' },
        { label: 'Year', value: '2021' },
        { label: 'Result', value: 'First Division' },
      ],
      primaryCta: { label: 'Full Education History', href: '/#education', external: false },
    },
    accent: '#e2e8f0',
  },
  {
    id: 'deg-10th',
    section: 'achievements',
    badge: 'EDUCATION · HIGH SCHOOL',
    metaRight: '2019 · Distinction',
    title: 'High School',
    subtitle: 'Stepping Stone Inter College, Gorakhpur',
    description:
      'Completed Secondary School certification with Distinction across Mathematics and Science.',
    chips: ['Distinction', 'Mathematics', 'Science', '2019'],
    href: '/#education',
    details: {
      eyebrow: 'Secondary School · Gorakhpur',
      overview:
        'Completed High School education at Stepping Stone Inter College with Distinction honors.',
      highlights: [
        { label: 'School', value: 'Stepping Stone Inter College' },
        { label: 'Year', value: '2019' },
        { label: 'Result', value: 'Distinction' },
      ],
      primaryCta: { label: 'Full Education History', href: '/#education', external: false },
    },
    accent: '#e2e8f0',
  },
];

/* ---------------- 5. SERVICES ---------------- */
const serviceIconMapping: Record<string, string[]> = {
  web: ['nextjs', 'react', 'mongodb'],
  app: ['flutter', 'node', 'redis'],
  '3d': ['threejs', 'react', 'typescript'],
  seo: ['nextjs', 'gcp'],
  ai: ['python', 'tensorflow'],
  devops: ['docker', 'aws', 'gcp'],
};

const serviceTiles: GalleryTile[] = services.map((s) => ({
  id: `service-${s.id}`,
  section: 'services',
  badge: 'SERVICE',
  metaRight: s.short,
  title: s.title,
  subtitle: s.short,
  description: s.detail,
  chips: [...s.points],
  iconIds: serviceIconMapping[s.id],
  href: '/#services',
  details: {
    eyebrow: 'Available for Select Engagements',
    overview: s.detail,
    highlights: [
      { label: 'Focus', value: s.short },
      { label: 'Delivery', value: 'End-to-End' },
      { label: 'Availability', value: 'Open Now' },
    ],
    bulletsTitle: 'Included Deliverables',
    bullets: [...s.points],
    deliverables: [...s.points],
    primaryCta: {
      label: 'Discuss on WhatsApp',
      href: `https://wa.me/+916392525639?text=${encodeURIComponent(`Hello Mohd Noman! I'm interested in your ${s.title} service.`)}`,
      external: true,
    },
    secondaryCta: { label: 'Send Project Inquiry', href: '/contact', external: false },
  },
  accent: '#d8b48a',
}));

export const galleryFilterTabs: { id: GallerySection; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'services', label: 'Services' },
];

export const galleryTiles: GalleryTile[] = [
  ...projectTiles,
  ...certificateTiles,
  ...achievementTiles,
  ...skillTiles,
  ...serviceTiles,
];

export function getFilteredGalleryTiles(section: GallerySection): GalleryTile[] {
  if (section === 'all') {
    return [
      projectTiles[0],
      projectTiles[1],
      projectTiles[2],
      certificateTiles[0],
      achievementTiles[0],
      skillTiles[0],
      serviceTiles[0],
      achievementTiles[3],
      projectTiles[3],
      certificateTiles[1],
      skillTiles[2],
      achievementTiles[1],
      projectTiles[6],
      serviceTiles[1],
      achievementTiles[4],
      skillTiles[3],
      certificateTiles[2],
      projectTiles[4],
      serviceTiles[2],
      skillTiles[4],
      projectTiles[7],
      certificateTiles[5],
      serviceTiles[4],
      skillTiles[1],
    ].filter(Boolean);
  }
  return galleryTiles.filter(
    (t) => t.section === section || t.alsoIn?.includes(section),
  );
}
