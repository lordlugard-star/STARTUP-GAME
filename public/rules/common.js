// Small helpers that every subject uses.
export const DAY = 1440;
export const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']; // day 1 is a Monday
export const money = n => (Math.round(n) < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('en') + ' FCFA';
export const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
// What somebody typed, in small letters and without accents.
export const plain = t =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
// Fills {words} in a text.
export const put = (text, words) => text.replace(/\{(\w+)\}/g, (_, k) => words[k]);

// A capital letter at the start of every sentence.
export const cap = t => t.replace(/(^|[.!?] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());

// Gives a class the rules of every subject. Two subjects may not use the same name.
export function join(Class, subjects) {
  for (const { rules } of subjects)
    for (const [name, rule] of Object.entries(Object.getOwnPropertyDescriptors(rules))) {
      if (name in Class.prototype) throw new Error(`Two rules are called "${name}"`);
      Object.defineProperty(Class.prototype, name, { ...rule, enumerable: false });
    }
}
