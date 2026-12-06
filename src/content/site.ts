export const profile = {
  name: 'M. Kaspul Anwar',
  role: 'Machine Learning & Software Engineer',
  handle: 'anwarpage',
  location: 'Indonesia',
  timezone: 'UTC+8',
  email: 'mkaspulanwar2002@gmail.com',
  siteUrl: 'https://anwarpage.github.io',
  siteDescription:
    'M. Kaspul Anwar, engineer and writer working across machine learning, data, and software.',
  footerTagline: 'Keep it simple, deliver faster.'
} as const;

export const contentNavLinks = [
  { slug: 'about', label: 'Who I am' },
  { slug: 'projects', label: "What I've built" },
  { slug: 'contributions', label: "Where I've contributed" },
  { slug: 'beliefs', label: 'What I believe' },
  { slug: 'blog', label: "What I've written" }
] as const;

const portraits = [
  { src: '/profile/profile.avif', alt: 'M. Kaspul Anwar portrait' },
  { src: '/profile/profile-2.avif', alt: 'M. Kaspul Anwar working' },
  { src: '/profile/profile-3.avif', alt: 'M. Kaspul Anwar candid portrait' }
] as const;

export const homePage = {
  avatar: { src: '/profile/avatar.avif', alt: portraits[2].alt },
  introParagraphs: [
    "I'm a final-year Information Technology student at Antasari State Islamic University Banjarmasin. I help teams and organizations build practical AI solutions, automate repetitive work, and ship reliable software.",
    'Most of my work sits between computer vision, data systems, and web engineering. I care about keeping systems small and dependable, and I write about the trade-offs behind them.'
  ],
  featuredProjectSlugs: [
    'sumify',
    'sikopling',
    'neurascan',
    'phishtrace'
  ],
  maxWritingPosts: 4
} as const;

export const pageIntro = {
  projects: 'Applications, computer vision models, civic portals, and experiments I have built.',
  blog: 'Essays published on Medium covering machine learning, computer vision, and engineering trade-offs.',
  contributions:
    'Work experience, organizations, and honors. Small ways I refuse to sit still and try to leave things a little brighter.'
} as const;

export const contributionsQuote = {
  lines: [
    'Do not go gentle into that good night.',
    'Rage, rage against the dying of the light.'
  ],
  author: 'Dylan Thomas',
  source: 'Do Not Go Gentle into That Good Night'
} as const;

export const bioCopy = {
  longParagraphs: [
    'I am M. Kaspul Anwar, a final-year Information Technology student (GPA 3.90 / 4.00) focused on turning machine learning experiments into reliable software people can actually use.',
    'Alongside academic research in computer vision and NLP for low-resource regional languages, I intern as a Data Analyst & Scientist at Badan Pusat Statistik (BPS) Martapura and previously served as a Google Cloud Arcade Facilitator guiding 30+ learners through Vertex AI, BigQuery ML, and MLOps.',
    'Outside code, I care deeply about writing things down clearly, keeping systems smaller than they need to be, and building with patience.'
  ],
  portraits
} as const;

export const mediumProfileUrl = 'https://medium.com/@mkaspulanwar';

export const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/anwarpage' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/mkaspulanwar' },
  { label: 'Medium', href: mediumProfileUrl },
  { label: 'YouTube', href: 'https://www.youtube.com/@mkaspulanwar' },
  { label: 'Instagram', href: 'https://instagram.com/mkaspulanwar' }
] as const;

export const experiences = [
  {
    period: 'Aug 2026 to Jan 2027',
    role: 'Data Analyst / Scientist Intern',
    org: 'Badan Pusat Statistik (BPS)',
    location: 'Martapura, Indonesia',
    points: [
      'Working with regional statistical datasets, exploratory analysis, and automated reporting workflows.'
    ]
  },
  {
    period: 'Jun 2025 to Dec 2025',
    role: 'Google Cloud Arcade Facilitator',
    org: 'Google Cloud Skills Boost',
    location: 'Remote',
    points: [
      'Completed the Machine Learning Engineer path covering Vertex AI, BigQuery ML, and MLOps across 12 hands-on labs.',
      'Facilitated weekly study groups for 30+ participants with practical walkthroughs and troubleshooting guides.'
    ]
  }
] as const;

export interface OrganizationEntry {
  period: string;
  role: string;
  org: string;
  location?: string;
  points: readonly string[];
}

export interface HonorEntry {
  year: string;
  title: string;
  issuer: string;
  note?: string;
}

export const organizations: readonly OrganizationEntry[] = [];

export const honors: readonly HonorEntry[] = [];

export const education = [
  {
    period: 'Sep 2023 to Present',
    degree: 'B.Sc. in Information Technology (S.Kom)',
    school: 'Antasari State Islamic University Banjarmasin',
    meta: 'GPA 3.90 / 4.00',
    notes:
      'Focus on machine learning, natural language processing for low-resource regional languages, database systems, and software engineering.'
  },
  {
    period: 'Jun 2018 to Jun 2021',
    degree: 'Science & Mathematics (MIPA)',
    school: 'SMA Islam Al Mazaya Banjarmasin',
    meta: 'GPA 3.80 / 4.00',
    notes: ''
  }
] as const;

export const expertiseAreas = [
  {
    title: 'Machine Learning & Computer Vision',
    detail: 'Training, evaluating, and shipping PyTorch, TensorFlow, YOLO, and MediaPipe models.'
  },
  {
    title: 'LLM & AI Workflows',
    detail: 'Building transcription, summarization, RAG pipelines, and tool-using agent flows.'
  },
  {
    title: 'Backend & Data Systems',
    detail: 'Designing FastAPI services, PostgreSQL pipelines, Supabase RLS, and reproducible ETL.'
  },
  {
    title: 'Web & Mobile Interfaces',
    detail: 'Shipping focused TypeScript/Next.js, SvelteKit, Kotlin Jetpack Compose, and Flutter apps.'
  }
] as const;

export const toolkitGroups = [
  {
    label: 'Languages',
    items: ['Python', 'TypeScript', 'C++', 'Kotlin', 'Dart', 'SQL']
  },
  {
    label: 'ML & Data',
    items: ['PyTorch', 'TensorFlow', 'Ultralytics YOLO', 'OpenCV', 'MediaPipe', 'JupyterLab', 'Power BI']
  },
  {
    label: 'Web & Systems',
    items: ['Next.js', 'SvelteKit', 'FastAPI', 'PostgreSQL', 'Supabase', 'Tailwind CSS', 'Vercel']
  }
] as const;
