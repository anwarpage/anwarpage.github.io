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
    'Work experience, organizations, volunteering, and honors. Small ways I refuse to sit still and try to leave things a little brighter.'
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
    'Alongside academic research in computer vision and NLP for low-resource regional languages, I work as a Data & Software Engineering Intern at Badan Pusat Statistik (BPS) Kabupaten Banjar and previously served as a Google Cloud Arcade Facilitator guiding 30+ learners through Vertex AI, BigQuery ML, and MLOps.',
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

export type EmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Internship'
  | 'Contract'
  | 'Freelance'
  | 'Self-employed'
  | 'Apprenticeship';

export type WorkMode = 'On-site' | 'Hybrid' | 'Remote';

export type Month =
  | '01'
  | '02'
  | '03'
  | '04'
  | '05'
  | '06'
  | '07'
  | '08'
  | '09'
  | '10'
  | '11'
  | '12';

export type YearMonth = `${number}-${Month}`;

export interface ContributionPhoto {
  src: string;
  alt: string;
}

export interface ContributionEntry {
  start: YearMonth;
  end?: YearMonth;
  role: string;
  org: string;
  employmentType?: EmploymentType;
  location?: string;
  workMode?: WorkMode;
  points: readonly string[];
  photos?: readonly ContributionPhoto[];
}

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
] as const;

function parseYearMonth(ym: YearMonth): { year: number; month: number } {
  const [y, m] = ym.split('-').map(Number);
  return { year: y, month: m - 1 };
}

function labelYearMonth(ym: YearMonth): string {
  const { year, month } = parseYearMonth(ym);
  return `${MONTH_LABELS[month]} ${year}`;
}

// shortcut: omitted `end` ("Present") resolves at static build time; rebuild when a new month starts.
export function formatDateRange(
  start: YearMonth,
  end?: YearMonth,
  now = new Date()
): { period: string; duration?: string } {
  const s = parseYearMonth(start);
  const e = end ? parseYearMonth(end) : { year: now.getFullYear(), month: now.getMonth() };
  const period = !end
    ? `${labelYearMonth(start)} - Present`
    : start === end
      ? labelYearMonth(start)
      : `${labelYearMonth(start)} - ${labelYearMonth(end)}`;

  // LinkedIn counts start and end months inclusively (e.g. May to Jun = 2 mos).
  const totalMonths = (e.year - s.year) * 12 + (e.month - s.month) + 1;
  if (totalMonths < 1) return { period };

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`);
  return { period, duration: parts.join(' ') };
}

export const experiences: readonly ContributionEntry[] = [
  {
    start: '2026-08',
    role: 'Data & Software Engineering Intern',
    org: 'Badan Pusat Statistik (BPS) Kabupaten Banjar',
    employmentType: 'Internship',
    location: 'Martapura, Indonesia',
    workMode: 'On-site',
    points: [
      'Built a local Python lookup tool (FastAPI, indexed SQLite, Tkinter) over 160,000+ business records to replace slow portal checks and Excel VLOOKUP bottlenecks during KBLI cleaning, and configured batch scripts and UI.Vision RPA workflows to handle bulk NIK updates and locked-record rollbacks.',
      'Cleaned and reconciled 5,000+ missing identity records across 20 sub-districts alongside a fellow intern for the 2026 Economic Census (SE2026), resolved 230+ survey anomalies, standardized 605 KBLI business entries and 104 addresses, and completed 200 entity-matching and false-match checks for the Statistical Business Register (SBR).',
      'Designed and built the MVP of PRISMA, an internal internship management system (Laravel, PostgreSQL) with multi-role RBAC, protected PDF archives, two-way blind reviews, and automated feature tests, after pivoting from an initial Auto-EDA concept to address an operational need at the office.'
    ],
    photos: [
      {
        src: '/contributions/bps-1.avif',
        alt: 'Working with a laptop alongside a fellow intern and staff at the BPS Kabupaten Banjar office'
      }
    ]
  },
  {
    start: '2021-08',
    end: '2023-06',
    role: 'Trolley Machine Operator (prev. Production Worker & Field Tally)',
    org: 'PT Basirih Industrial Corporation',
    employmentType: 'Full-time',
    location: 'Banjarmasin, Indonesia',
    workMode: 'On-site',
    points: [
      'Started as a production worker supporting operators in the Sander section, then moved into a Field Tally role recording daily production output and worker attendance across the factory floor.',
      'Later operated the Trolley machine, coordinating directly with teams across sections to keep material supply moving without interruptions.'
    ],
    photos: [
      {
        src: '/contributions/bic-1.avif',
        alt: 'Standing in safety helmet and uniform beside a production machine on the PT Basirih factory floor'
      }
    ]
  }
];

export interface HonorEntry {
  year: string;
  title: string;
  issuer: string;
  points: readonly string[];
  photos?: readonly ContributionPhoto[];
}

export const organizations: readonly ContributionEntry[] = [
  {
    start: '2025-04',
    end: '2026-01',
    role: 'Vice President',
    org: 'Information Technology Student Association (HMIT UIN Antasari)',
    location: 'Banjarbaru, Indonesia',
    workMode: 'Hybrid',
    points: [
      'Co-led a 47-member student association on the 5-person executive board (BPH), coordinating 5 departments and 8 teams across research & technology, digital creative, external relations, entrepreneurship, and student affairs.',
      'Initiated an inter-university benchmarking visit with the Information Technology study program at Universitas Lambung Mangkurat (ULM) to exchange organizational practices across campuses.'
    ],
    photos: [
      {
        src: '/contributions/hmit-1.avif',
        alt: 'Group portrait of HMIT UIN Antasari student association members in organization jackets'
      }
    ]
  }
];

export const honors: readonly HonorEntry[] = [
  {
    year: 'Sep 2024',
    title: '1st Best Novelty in Science and Technology — The 8th Borneo Undergraduate Academic Forum (BUAF)',
    issuer: 'Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda',
    points: [
      'Awarded 1st Best Novelty in the Science and Technology panel at the 8th Borneo Undergraduate Academic Forum (BUAF) for my research paper, "Premises Cloud Costscape pada Efisiensi Infrastruktur IT Perguruan Tinggi di Banjarmasin."',
      'The paper examined the cost efficiency of on-premises, cloud, and hybrid infrastructure models for higher education institutions in Banjarmasin, presented under the forum theme "Shaping the Future of Borneo: The Role of Islamic Higher Education."'
    ]
  },
  {
    year: 'Sep 2024',
    title: '3rd Best Presentation in Science and Technology — The 8th Borneo Undergraduate Academic Forum (BUAF)',
    issuer: 'Universitas Islam Negeri Sultan Aji Muhammad Idris Samarinda',
    points: [
      'Awarded 3rd Best Presentation in the Science and Technology panel at the 8th Borneo Undergraduate Academic Forum (BUAF) for presenting my research paper, "Premises Cloud Costscape pada Efisiensi Infrastruktur IT Perguruan Tinggi di Banjarmasin."',
      'The presentation communicated a comparative analysis of on-premises, cloud, and hybrid infrastructure models and their potential to improve IT cost efficiency within higher education institutions in Banjarmasin.'
    ]
  },
  {
    year: 'Apr 2020',
    title: '2nd Place in Physics — National Science Competition (KSN), Senior High School/MA Division, Banjarmasin City Level',
    issuer: 'MKKS SMA Kota Banjarmasin, Dinas Pendidikan dan Kebudayaan, Pemerintahan Provinsi Kalimantan Selatan',
    points: [
      'Awarded 2nd Place in Physics at the 2020 Kompetisi Sains Nasional (KSN) for Senior High School students at the Banjarmasin City level—the official name of Indonesia\'s National Science Olympiad (OSN) during 2020–2021.',
      'The competition assessed conceptual understanding, analytical reasoning, and problem-solving abilities across advanced physics topics.'
    ]
  }
];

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
