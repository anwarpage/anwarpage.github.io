/**
 * Escapes JSON for safe inlining inside a <script> element.
 * Covers the sequences that can terminate or corrupt a script context:
 * `&`, `<`, `>`, U+2028 (line separator), and U+2029 (paragraph separator).
 */
export function escapeScriptJson(value: string): string {
  return value
    .replaceAll('&', '\\u0026')
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}
