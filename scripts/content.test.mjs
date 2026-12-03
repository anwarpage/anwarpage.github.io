import assert from 'node:assert/strict';
import test from 'node:test';
import {
  coerceFrontmatter,
  parseFrontmatter,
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
});

test('splitRespectingQuotes handles quoted commas and semicolons', () => {
  assert.deepEqual(splitRespectingQuotes('Python, "Next.js, React", SQL'), [
    'Python',
    'Next.js, React',
    'SQL'
  ]);
  assert.deepEqual(splitRespectingQuotes('A, B; C'), ['A, B', 'C']);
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
