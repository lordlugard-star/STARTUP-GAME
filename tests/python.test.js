// The small Python of the laptop, see python.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PyError, explain, parse, run } from '../public/python.js';
import { SAY_IT } from '../public/programs.js';

function out(code, names = {}) {
  const said = [];
  run(parse(code), {
    my_users: [
      { name: 'Ada', days_quiet: 5, owes: 0 },
      { name: 'Ben', days_quiet: 0, owes: 1500 },
    ],
    print: ({ args }) => void said.push(args.join(' ')),
    ...names,
  });
  return said.join('|');
}
const error = code => {
  try {
    out(code);
  } catch (e) {
    assert.ok(e instanceof PyError, e.stack);
    assert.ok(e.help && e.line, code);
    return `${e.type} ${e.line}`;
  }
  return '';
};

test('it runs what real Python runs, with the same result', () => {
  assert.equal(out('for user in my_users:\n    if user.days_quiet > 3:\n        print(user.name)'), 'Ada');
  assert.equal(
    out(
      'for u in my_users:\n  if u.owes > 9 and not u.days_quiet:\n    print(f"{u.name} {u.owes:,}")\n  elif u.owes == 0:\n    print("zero")\n  else:\n    print("no")',
    ),
    'zero|Ben 1,500',
  );
  assert.equal(out('a = 2 + 3 * 4 - 1\na += 1\nprint(a, (2 + 3) * 4, 7 % 3, -7 % 3, 1 / 2)'), '14 20 1 2 0.5');
  assert.equal(out('if "a" in "cat" and "x" not in "cat":\n    print("yes")'), 'yes');
  assert.equal(out('# a note\nprint("# not a note") # note\n\n\nprint("a" + "b")'), '# not a note|ab');
  assert.equal(out('for u in my_users:\n    if u.owes:\n        break\n    print(u.name)\nprint("end")'), 'Ada|end');
  assert.equal(out('if False:\n    print(1)\nelif 0:\n    print(2)\nelse:\n    print(3)'), '3');
  assert.equal(out('print(“a phone writes this”)'), 'a phone writes this');
});

test('every mistake has the name that Python gives it, the right line and plain words', () => {
  const wrong = {
    'for user in my_users\n    print(1)': 'SyntaxError 1',
    'for user in my_users:\nprint(1)': 'IndentationError 2',
    'print(1)\n    print(2)': 'IndentationError 2',
    'if True:\n        print(1)\n    print(2)': 'IndentationError 3',
    'if True:': 'IndentationError 1',
    'print("hello)': 'SyntaxError 1',
    'print("hello"': 'SyntaxError 1',
    'if 1 = 1:\n    print(1)': 'SyntaxError 1',
    'else:\n    print(1)': 'SyntaxError 1',
    'print(usr)': 'NameError 1',
    'for user in my_users:\n    print(user.nam)': 'AttributeError 2',
    'print("a" > 3)': 'TypeError 1',
    'print("a" + 3)': 'TypeError 1',
    'for x in 5:\n    print(x)': 'TypeError 1',
    'print(1 / 0)': 'ZeroDivisionError 1',
    'import os': 'SyntaxError 1',
    'print(f"{")': 'SyntaxError 1',
    'print(1) print(2)': 'SyntaxError 1',
    break: 'SyntaxError 1',
    'a = "xx"\nfor i in my_users:\n  for j in my_users:\n    for k in my_users:\n      for l in my_users:\n        a = a + a':
      'MemoryError 6',
    '@': 'SyntaxError 1',
    [`print(${'('.repeat(700)}1`]: 'SyntaxError 1',
    [`print(${'-'.repeat(700)}1)`]: 'SyntaxError 1',
  };
  for (const [code, e] of Object.entries(wrong)) assert.equal(error(code), e, code);
});

test('nothing of the page or of JavaScript can be reached', () => {
  for (const code of [
    'print(window)',
    'print(my_users.constructor)',
    'for u in my_users:\n    print(u.constructor)',
    'for u in my_users:\n    print(u.__proto__)',
    'print("a".constructor)',
    'print(print.constructor)',
    'print(constructor)',
    'print(my_users.length)',
  ])
    assert.match(error(code), /^(NameError|AttributeError) /, code);
});

test('half a program never breaks it, whatever stands there', () => {
  const full =
    'for user in my_users:\n    if user.owes > 0 and user.days_quiet < 3:\n        print(f"{user.name}, {user.owes:,}")\n    elif not user.name == "x":\n        a = (1 + 2) * 3\n    else:\n        pass';
  for (let i = 0; i <= full.length; i++) {
    error(full.slice(0, i));
    error(full.slice(i));
    error(full.slice(0, i) + full.slice(i + 1));
  }
});

test('every line is said in plain words', () => {
  const code =
      'for user in my_users:\n    if user.days_quiet > 3 and user.messages < 1:\n        send(user, "Hi")\n    else:\n        pass',
    says = explain(parse(code), SAY_IT);
  assert.deepEqual(
    says.map(x => x.line),
    [1, 2, 3, 4, 5],
  );
  assert.equal(says[1].says, 'If they were quiet for more than 3 days and you did not write to them this week:');
});
