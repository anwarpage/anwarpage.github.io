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
import { renderMarkdownToHtml } from '../src/lib/markdown.ts';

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
