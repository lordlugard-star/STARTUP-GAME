// Two parts of the game once used the same class name, and one broke the look of the other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('style.css describes each name in one place only', () => {
  const css = fs.readFileSync(new URL('../public/style.css', import.meta.url), 'utf8'),
    // a name that stands alone before its {, not one in a list that ends in commas
    names = [...css.matchAll(/(?<!,\n)^([.#][\w-]+(?: [\w.#-]+)*) \{$/gm)].map(m => m[1]),
    twice = names.filter((n, i) => names.indexOf(n) !== i);
  assert.deepEqual(twice, []);
});
