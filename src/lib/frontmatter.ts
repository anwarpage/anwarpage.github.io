export type ParsedFrontmatter = {
  attributes: Record<string, string>;
  content: string;
};

export function stripQuotes(value: string) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function splitRespectingQuotes(input: string): string[] {
  const trimmed = input.trim().replace(/^\[(.*)]$/, '$1');

  let inQuotes = false;
  let quoteChar = '';
  let hasSemicolonOutsideQuotes = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if ((ch === '"' || ch === "'") && (i === 0 || trimmed[i - 1] !== '\\')) {
      if (!inQuotes) {
        inQuotes = true;
        quoteChar = ch;
      } else if (quoteChar === ch) {
        inQuotes = false;
      }
    } else if (ch === ';' && !inQuotes) {
      hasSemicolonOutsideQuotes = true;
      break;
    }
  }

  const delimiter = hasSemicolonOutsideQuotes ? ';' : ',';
  const tokens: string[] = [];
  let current = '';
  inQuotes = false;
  quoteChar = '';

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if ((ch === '"' || ch === "'") && (i === 0 || trimmed[i - 1] !== '\\')) {
      if (!inQuotes) {
        inQuotes = true;
        quoteChar = ch;
      } else if (quoteChar === ch) {
        inQuotes = false;
      }
      current += ch;
    } else if (ch === delimiter && !inQuotes) {
      const item = stripQuotes(current.trim());
      if (item) tokens.push(item);
      current = '';
    } else {
      current += ch;
    }
  }

  const lastItem = stripQuotes(current.trim());
  if (lastItem) tokens.push(lastItem);

  return tokens;
}

export function parseCommaSeparatedList(value: string) {
  const items = splitRespectingQuotes(value);
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function parseFrontmatter(rawMarkdown: string): ParsedFrontmatter {
  const markdown = rawMarkdown.replace(/^\uFEFF/, '');
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);

  if (!match) return { attributes: {}, content: markdown };

  const attributes: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const delimiterIndex = trimmed.indexOf(':');
    if (delimiterIndex < 0) continue;

    const key = trimmed.slice(0, delimiterIndex).trim();
    const value = stripQuotes(trimmed.slice(delimiterIndex + 1).trim());
    if (key && value) attributes[key] = value;
  }

  return { attributes, content: markdown.slice(match[0].length) };
}

export type FrontmatterFieldType = 'string' | 'list' | 'boolean';
export type CoercedFrontmatter = Record<string, string | string[] | boolean | undefined>;

export function asString(value: CoercedFrontmatter[keyof CoercedFrontmatter]): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function asList(value: CoercedFrontmatter[keyof CoercedFrontmatter]): string[] {
  return Array.isArray(value) ? value.filter((item) => item && item !== '-') : [];
}

export function coerceFrontmatter(
  attributes: Record<string, string>,
  schema: Record<string, FrontmatterFieldType>
): CoercedFrontmatter {
  const result: CoercedFrontmatter = {};

  for (const [key, type] of Object.entries(schema)) {
    const value = attributes[key];
    if (value === undefined) continue;

    if (type === 'list') {
      result[key] = parseCommaSeparatedList(value);
    } else if (type === 'boolean') {
      result[key] = !['false', '0', 'no'].includes(value.toLowerCase());
    } else {
      result[key] = value;
    }
  }

  return result;
}

export function sanitizeSafeUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return null;
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
