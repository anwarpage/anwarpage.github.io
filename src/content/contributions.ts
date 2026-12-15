export const contributionsQuote = {
  lines: [
    'Do not go gentle into that good night.',
    'Rage, rage against the dying of the light.'
  ],
  author: 'Dylan Thomas',
  source: 'Do Not Go Gentle into That Good Night'
} as const;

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

export interface HonorEntry {
  year: string;
  title: string;
  issuer: string;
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
  },
  {
    start: '2019-08',
    end: '2021-06',
    role: 'Web & Content Administrator',
    org: 'Caripengetahuan.id',
    employmentType: 'Part-time',
    location: 'Banjarmasin, Indonesia',
    workMode: 'Remote',
    points: [
      'Co-built and managed an Indonesian education blog with a classmate during high school on Blogger using a customized paid template, growing organic reach to 1.2M+ total readers (peaking at 1,080+ concurrent online visitors) and earning Google AdSense approval to generate ad revenue.',
      'Monitored search performance and live visitor behavior with Google Search Console, Google Analytics, and real-time traffic tracking to guide article planning, on-page SEO, and reading experience updates.'
    ]
  }
];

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
  },
  {
    start: '2024-01',
    end: '2024-06',
    role: 'Student Assistant (Web & Accreditation Data)',
    org: 'Information Technology Study Program, UIN Antasari',
    location: 'Banjarbaru, Indonesia',
    points: [
      'Reviewed, organized, and validated 50+ institutional accreditation documents against BAN-PT standards alongside faculty and administrative staff, supporting the study program in achieving its "Baik" accreditation rating.',
      'Maintained and restructured pages on the official Information Technology study program website to improve content completeness and accessibility for students and visitors.'
    ]
  },
  {
    start: '2023-11',
    end: '2024-06',
    role: 'Vice Coordinator',
    org: 'KIP Kuliah Scholarship Management, 2023 Cohort',
    location: 'Banjarbaru, Indonesia',
    points: [
      'Reviewed and validated 450+ scholarship usage reports from 2023 cohort awardees using Microsoft Excel and structured document-checking workflows to ensure reporting accuracy and compliance.',
      'Coordinated report verification, revision follow-ups, and approval documentation alongside university scholarship administrators.'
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
