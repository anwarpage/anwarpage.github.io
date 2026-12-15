export const profile = {
  name: 'M. Kaspul Anwar',
  role: 'Machine Learning & Software Engineer',
  handle: 'anwarpage',
  location: 'Indonesia',
  timezone: 'UTC+8',
  email: 'mkaspulanwar2002@gmail.com',
  siteUrl: 'https://anwar.page',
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

export const PREFERRED_CATEGORY_ORDER = ['Machine Learning', 'Web', 'Mobile', 'Systems'] as const;

const PREFERRED_CATEGORY_SET: ReadonlySet<string> = new Set(PREFERRED_CATEGORY_ORDER);

export function sortProjectCategories(categories: Iterable<string>): string[] {
  const unique = new Set(categories);
  return [
    ...PREFERRED_CATEGORY_ORDER.filter((cat) => unique.has(cat)),
    ...Array.from(unique)
      .filter((cat) => !PREFERRED_CATEGORY_SET.has(cat))
      .sort((a, b) => a.localeCompare(b))
  ];
}

export const homePage = {
  avatar: { src: '/profile/avatar.avif', alt: portraits[2].alt },
  introParagraphs: [
    "I'm a final-year Information Technology student at Antasari State Islamic University Banjarmasin. I help teams and organizations build practical AI solutions, automate repetitive work, and ship reliable software.",
    'Most of my work sits between computer vision, data systems, and web engineering. I care about keeping systems small and dependable, and I write about the trade-offs behind them.'
  ],
  aboutCtaLabel: 'Read my background',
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
    'Work experience, organizations, volunteering, and honors. Small ways I refuse to sit still and try to leave things a little brighter.'
} as const;

export const bioCopy = {
  longParagraphs: [
    'I am M. Kaspul Anwar, a final-year Information Technology student (GPA 3.90 / 4.00) focused on turning machine learning experiments into reliable software people can actually use.',
    'Alongside academic research in computer vision and NLP for low-resource regional languages, I work as a Data & Software Engineering Intern at Badan Pusat Statistik (BPS) Kabupaten Banjar and completed the Machine Learning path of Google Cloud Arcade Facilitator 2025 across 106+ hands-on labs covering Vertex AI, BigQuery, and cloud infrastructure.',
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
  { label: 'Instagram', href: 'https://instagram.com/letanwar' }
] as const;

export const education = [
  {
    period: 'Sep 2023 - Present',
    degree: 'B.Sc. in Information Technology (S.Kom)',
    school: 'Antasari State Islamic University Banjarmasin',
    meta: 'GPA 3.90 / 4.00',
    notes:
      'Focus on machine learning, natural language processing for low-resource regional languages, database systems, and software engineering.'
  },
  {
    period: 'Jun 2018 - Jun 2021',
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
