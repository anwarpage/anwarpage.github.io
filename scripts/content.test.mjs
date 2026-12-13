import assert from 'node:assert/strict';
import test from 'node:test';
import {
  coerceFrontmatter,
  parseFrontmatter,
  parseSemicolonList,
  parseTeamList,
  sanitizeSafeUrl,
  splitRespectingQuotes,
  stripQuotes
} from '../src/lib/frontmatter.ts';
import { formatDateRange } from '../src/content/contributions.ts';
import { sortProjectCategories } from '../src/content/site.ts';
import { escapeScriptJson } from '../src/lib/jsonld.ts';
import { renderMarkdownToHtml } from '../src/lib/markdown.ts';
import {
  clampBound,
  computeSafeRestZones,
  FOOTER_EDGE_MARGIN,
  getNearestSafeRestX,
  isInZones,
  PET_WIDTH,
  pickRandomSafeRestX,
  VIEWPORT_EDGE_MARGIN
} from '../src/lib/desk-pet-zones.ts';

test('parseFrontmatter strips matching quotes only and preserves body', () => {
  const raw = [
    '---',
    'title: "Hello: World"',
    "note: 'Single quoted'",
    'mismatched: "keep\'',
    'draft: false',
    '---',
    '',
    'Body text.'
  ].join('\n');

  const { attributes, content } = parseFrontmatter(raw);
  assert.equal(attributes.title, 'Hello: World');
  assert.equal(attributes.note, 'Single quoted');
  assert.equal(attributes.mismatched, '"keep\'');
  assert.equal(stripQuotes('"abc"'), 'abc');
  assert.equal(stripQuotes('"abc\''), '"abc\'');
  assert.equal(content.trim(), 'Body text.');

  const coerced = coerceFrontmatter(attributes, { title: 'string', draft: 'boolean' });
  assert.equal(coerced.draft, false);

  const multiCategory = coerceFrontmatter(
    { category: 'Machine Learning, Mobile, mobile' },
    { category: 'list' }
  );
  assert.deepEqual(multiCategory.category, ['Machine Learning', 'Mobile']);
});

test('splitRespectingQuotes handles quoted commas, parentheses, and semicolons', () => {
  assert.deepEqual(splitRespectingQuotes('Python, "Next.js, React", SQL'), [
    'Python',
    'Next.js, React',
    'SQL'
  ]);
  assert.deepEqual(splitRespectingQuotes('A, B; C'), ['A, B', 'C']);
  assert.deepEqual(
    splitRespectingQuotes(
      "Flutter, Supabase (Postgres, Auth, RLS), Qur'an API (quran.gading.dev, alquran.cloud), Vercel"
    ),
    [
      'Flutter',
      'Supabase (Postgres, Auth, RLS)',
      "Qur'an API (quran.gading.dev, alquran.cloud)",
      'Vercel'
    ]
  );
});

test('parseTeamList merges academic titles while preserving optional profile URLs', () => {
  const hafalqTeam = parseTeamList(
    'Wifda Muna Fatihia, M.Tr.Kom., M. Kaspul Anwar | https://github.com/anwarpage, Muhammad Lutfan | https://github.com/MLutfan'
  );
  assert.deepEqual(hafalqTeam, [
    'Wifda Muna Fatihia, M.Tr.Kom.',
    'M. Kaspul Anwar | https://github.com/anwarpage',
    'Muhammad Lutfan | https://github.com/MLutfan'
  ]);

  const sikoplingTeam = parseTeamList(
    'Adhi Maulana, SP, MT., M. Kaspul Anwar | https://github.com/anwarpage'
  );
  assert.deepEqual(sikoplingTeam, [
    'Adhi Maulana, SP, MT.',
    'M. Kaspul Anwar | https://github.com/anwarpage'
  ]);
});

test('parseSemicolonList keeps commas inside a single institution and splits on semicolons', () => {
  assert.deepEqual(
    parseSemicolonList(
      'Fakultas Dakwah dan Ilmu Komunikasi, Antasari State Islamic University Banjarmasin'
    ),
    ['Fakultas Dakwah dan Ilmu Komunikasi, Antasari State Islamic University Banjarmasin']
  );
  assert.deepEqual(parseSemicolonList('UIN Antasari; Universitas Lambung Mangkurat; -'), [
    'UIN Antasari',
    'Universitas Lambung Mangkurat'
  ]);
});

test('sanitizeSafeUrl allows http(s) and relative paths, blocks javascript and protocol-relative', () => {
  assert.equal(sanitizeSafeUrl('/projects/demo/cover.avif'), '/projects/demo/cover.avif');
  assert.equal(sanitizeSafeUrl('https://example.com/a'), 'https://example.com/a');
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeSafeUrl('//evil.com/x.png'), null);
  assert.equal(sanitizeSafeUrl('/\\evil.com'), null);
  assert.equal(sanitizeSafeUrl('/path\\evil'), null);
  assert.equal(sanitizeSafeUrl('/ok\nnewline'), null);
});

test('escapeScriptJson neutralizes script breakout and line separator characters', () => {
  const payload = JSON.stringify({
    name: '</script><script>alert(1)</script>&\u2028\u2029'
  });
  const escaped = escapeScriptJson(payload);
  assert.doesNotMatch(escaped, /<\/script>/i);
  assert.doesNotMatch(escaped, /[<>]/);
  assert.doesNotMatch(escaped, /&/);
  assert.doesNotMatch(escaped, /[\u2028\u2029]/);
  assert.deepEqual(JSON.parse(escaped), JSON.parse(payload));
});

test('renderMarkdownToHtml blocks XSS, dangerous schemes, and untrusted iframes', () => {
  const md = [
    '[bad](javascript:alert(1))',
    '[proto](//evil.example/phish)',
    '<img src="data:image/svg+xml;base64,PHN2Zz4=" onerror="alert(1)">',
    '<iframe src="https://evil.example/embed" allow="camera; microphone"></iframe>',
    '<iframe src="https://www.youtube-nocookie.com/embed/9MAKYy4xKGU" allow="camera; geolocation"></iframe>',
    '<button type="submit" onclick="alert(1)">Send</button>',
    '<span style="background:url(javascript:alert(1))">styled</span>'
  ].join('\n\n');

  const html = renderMarkdownToHtml(md);
  assert.doesNotMatch(html, /javascript:/i);
  assert.doesNotMatch(html, /evil\.example/i);
  assert.doesNotMatch(html, /data:image/i);
  assert.doesNotMatch(html, /onerror=|onclick=/i);
  assert.doesNotMatch(html, /camera|microphone|geolocation/i);
  assert.doesNotMatch(html, /type="submit"/i);
  assert.match(html, /<iframe[^>]+src="https:\/\/www\.youtube-nocookie\.com\/embed\/9MAKYy4xKGU"/);
});

test('renderMarkdownToHtml embeds standalone YouTube URLs but leaves code blocks untouched', () => {
  const md = [
    'https://youtu.be/9MAKYy4xKGU',
    '',
    '```txt',
    'https://youtu.be/9MAKYy4xKGU',
    '```',
    '',
    '<script>alert(1)</script><img src="x" onerror="alert(1)">'
  ].join('\n');

  const html = renderMarkdownToHtml(md);
  assert.match(html, /<iframe[^>]+src="https:\/\/www\.youtube-nocookie\.com\/embed\/9MAKYy4xKGU"/);
  assert.match(html, /<code class="language-txt">[\s\S]*9MAKYy4xKGU[\s\S]*<\/code>/);
  assert.doesNotMatch(html, /<script/i);
  assert.doesNotMatch(html, /onerror=/i);
});

test('formatDateRange formats ISO YYYY-MM ranges and LinkedIn-style inclusive durations', () => {
  const fixedNow = new Date(2026, 11, 7); // Dec 2026
  assert.deepEqual(formatDateRange('2021-08', '2023-06'), {
    period: 'Aug 2021 - Jun 2023',
    duration: '1 yr 11 mos'
  });
  assert.deepEqual(formatDateRange('2025-04', '2026-01'), {
    period: 'Apr 2025 - Jan 2026',
    duration: '10 mos'
  });
  assert.deepEqual(formatDateRange('2024-08', '2024-08'), {
    period: 'Aug 2024',
    duration: '1 mo'
  });
  assert.deepEqual(formatDateRange('2022-01', '2022-12'), {
    period: 'Jan 2022 - Dec 2022',
    duration: '1 yr'
  });
  assert.deepEqual(formatDateRange('2022-01', '2023-12'), {
    period: 'Jan 2022 - Dec 2023',
    duration: '2 yrs'
  });
  assert.deepEqual(formatDateRange('2023-09', undefined, fixedNow), {
    period: 'Sep 2023 - Present',
    duration: '3 yrs 4 mos'
  });
  assert.deepEqual(formatDateRange('2023-06', '2021-08'), {
    period: 'Jun 2023 - Aug 2021'
  });
});

test('desk-pet zone math keeps resting positions outside desktop content and handles narrow/wide fallbacks', () => {
  // Desktop editorial column (1280px viewport, 624px centered main content)
  const zones = computeSafeRestZones(1280, VIEWPORT_EDGE_MARGIN, false, { left: 320, right: 944 });
  assert.deepEqual(zones, [
    { min: 16, max: 250 },
    { min: 958, max: 1208 }
  ]);
  assert.equal(isInZones(600, zones), false);
  assert.equal(isInZones(120, zones), true);
  assert.equal(isInZones(1050, zones), true);

  const fromLeftContent = getNearestSafeRestX(400, 1280, VIEWPORT_EDGE_MARGIN, zones, () => 0.5);
  assert.equal(isInZones(fromLeftContent, zones), true);
  assert.ok(fromLeftContent <= 250);

  const fromRightContent = getNearestSafeRestX(880, 1280, VIEWPORT_EDGE_MARGIN, zones, () => 0.5);
  assert.equal(isInZones(fromRightContent, zones), true);
  assert.ok(fromRightContent >= 958);

  const randomSpot = pickRandomSafeRestX(1280, 100, VIEWPORT_EDGE_MARGIN, zones, true, () => 0.5);
  assert.equal(isInZones(randomSpot, zones), true);

  // Wide gallery / narrow desktop fallback: hugs outer edges instead of center
  const wideZones = computeSafeRestZones(800, VIEWPORT_EDGE_MARGIN, false, { left: 32, right: 768 });
  assert.deepEqual(wideZones, [
    { min: 16, max: 36 },
    { min: 708, max: 728 }
  ]);
  assert.equal(isInZones(380, wideZones), false);

  // Mobile footer & ultra-small viewport clamp safety
  const footerZones = computeSafeRestZones(360, FOOTER_EDGE_MARGIN, true, null);
  assert.deepEqual(footerZones, [{ min: 4, max: 300 }]);
  assert.equal(clampBound(-20, PET_WIDTH, 40, FOOTER_EDGE_MARGIN), 4);
});

test('sortProjectCategories orders preferred categories first, deduplicates, and sorts extras alphabetically', () => {
  assert.deepEqual(
    sortProjectCategories(['Systems', 'Robotics', 'Web', 'Data', 'Machine Learning', 'Web']),
    ['Machine Learning', 'Web', 'Systems', 'Data', 'Robotics']
  );
  assert.deepEqual(sortProjectCategories([]), []);
});
