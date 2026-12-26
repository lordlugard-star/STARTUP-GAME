// A small Python: for, if, elif, else, comparisons, sums, texts, f-texts and calls. It reads the program into a tree and
// walks through it, so nothing that the player types ever runs as JavaScript. No DOM and nothing from the game in here.
// Lists and objects of the program are plain data that the caller gives, see run().

const WORDS = new Set('for in if elif else and or not True False None pass break continue'.split(' ')),
  LATER = 'def class import from while return try with lambda global yield async await del raise'.split(' '),
  LONGEST = 2000, // letters in one text
  MOST_STEPS = 20000,
  DEEPEST = 30;

// type: the name that Python gives it. text: what Python says. help: the same in plain words. line: from 1.
export class PyError extends Error {
  constructor(type, text, help, line) {
    super(text);
    Object.assign(this, { type, text, help, line });
  }
}
const wrong = (line, text, help, type = 'SyntaxError') => {
  throw new PyError(type, text, help, line);
};

/* ---- reading ---- */
// A phone writes “ ” and ’ by itself. For Python they are all straight.
const straight = t =>
  t
    .replace(/[“”„]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\u00a0/g, ' ')
    .replace(/\t/g, '    ');
const PIECE =
  /\s*(?:(\d+(?:\.\d+)?)|(f?)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|([A-Za-z_]\w*)|(==|!=|<=|>=|\+=|-=|[-+*/%()<>=.,:]))/y;
function pieces(text, line) {
  const out = [];
  let at = 0;
  while (at < text.length) {
    PIECE.lastIndex = at;
    const m = PIECE.exec(text);
    if (!m) {
      const left = text.slice(at).trim();
      if (!left || left[0] === '#') break;
      if (/^f?["']/.test(left))
        wrong(line, 'unterminated string literal', 'A text starts here, but the quote at its end is missing.');
      wrong(line, 'invalid syntax', `Python does not know "${left[0]}" at this place.`);
    }
    at = PIECE.lastIndex;
    const [, number, f, string, name, sign] = m;
    if (number !== undefined) out.push({ kind: 'number', v: +number });
    else if (string !== undefined)
      out.push({ kind: 'text', f: !!f, v: string.slice(1, -1).replace(/\\(.)/g, (_, c) => (c === 'n' ? '\n' : c)) });
    else if (name !== undefined) out.push({ kind: WORDS.has(name) ? 'word' : 'name', v: name });
    else out.push({ kind: 'sign', v: sign });
  }
  return out;
}

// Reads one line, piece by piece.
class Reader {
  constructor(list, line) {
    Object.assign(this, { list, line, at: 0, deep: 0 });
  }
  get next() {
    return this.list[this.at];
  }
  is(v) {
    const p = this.next;
    return !!p && p.v === v && (p.kind === 'sign' || p.kind === 'word');
  }
  take(v) {
    return this.is(v) && !!++this.at;
  }
  need(v, help) {
    if (!this.take(v)) wrong(this.line, `expected '${v}'`, help);
  }
  name(help) {
    if (this.next?.kind !== 'name') wrong(this.line, 'invalid syntax', help);
    return this.list[this.at++].v;
  }
  end() {
    if (this.is('='))
      wrong(this.line, "invalid syntax. Maybe you meant '=='?", 'To compare two things, write == with two signs.');
    if (this.next)
      wrong(
        this.line,
        'invalid syntax',
        `Python does not understand "${this.next.v}" at this place. Is something missing before it?`,
      );
  }
  expr() {
    if (++this.deep > DEEPEST) wrong(this.line, 'too many nested parentheses', 'Too many brackets inside each other.');
    const x = this.either();
    this.deep--;
    return x;
  }
  either() {
    let a = this.both();
    while (this.take('or')) a = { is: 'or', a, b: this.both() };
    return a;
  }
  both() {
    let a = this.not();
    while (this.take('and')) a = { is: 'and', a, b: this.not() };
    return a;
  }
  not() {
    let n = 0;
    while (this.take('not')) n++;
    const a = this.compare();
    return n % 2 ? { is: 'not', a } : n ? { is: 'not', a: { is: 'not', a } } : a;
  }
  compare() {
    const a = this.sum();
    for (const op of ['==', '!=', '<=', '>=', '<', '>', 'in'])
      if (this.take(op)) return { is: 'compare', op, a, b: this.sum() };
    if (this.is('not') && this.list[this.at + 1]?.v === 'in') {
      this.at += 2;
      return { is: 'compare', op: 'not in', a, b: this.sum() };
    }
    return a;
  }
  sum() {
    let a = this.times();
    for (let op; (op = ['+', '-'].find(x => this.take(x)));) a = { is: 'sum', op, a, b: this.times() };
    return a;
  }
  times() {
    let a = this.single();
    for (let op; (op = ['*', '/', '%'].find(x => this.take(x)));) a = { is: 'sum', op, a, b: this.single() };
    return a;
  }
  single() {
    const p = this.next,
      { line } = this;
    if (!p) wrong(line, 'invalid syntax', 'Something is missing at the end of this line.');
    this.at++;
    let x;
    if (p.kind === 'number') x = { is: 'value', v: p.v };
    else if (p.kind === 'text') x = p.f ? { is: 'mix', parts: mixed(p.v, line) } : { is: 'value', v: p.v };
    else if (p.kind === 'name') x = { is: 'name', v: p.v };
    else if (p.v === '-') return { is: 'sum', op: '-', a: { is: 'value', v: 0 }, b: this.guarded() };
    else if (p.v === '(') {
      x = this.expr();
      this.need(')', 'A bracket ( is open, and its ) is missing.');
    } else if (['True', 'False', 'None'].includes(p.v))
      x = { is: 'value', v: { True: true, False: false, None: null }[p.v] };
    else wrong(line, 'invalid syntax', `Python does not expect "${p.v}" at this place.`);
    for (;;)
      if (this.take('.')) x = { is: 'part', a: x, v: this.name('After the dot comes a name, such as user.name') };
      else if (this.take('(')) {
        const args = [];
        while (!this.is(')')) {
          args.push(this.expr());
          if (!this.take(',')) break;
        }
        this.need(')', 'A bracket ( is open, and its ) is missing. Or a comma is missing between two things.');
        x = { is: 'call', f: x, args };
      } else return x;
  }
  guarded() {
    if (++this.deep > DEEPEST) wrong(this.line, 'invalid syntax', 'Too many minus signs.');
    const x = this.single();
    this.deep--;
    return x;
  }
}
// The parts of an f-text: a text, or { x, comma } for what stands in { }.
function mixed(text, line) {
  return text
    .split(/(\{[^{}]*\})/)
    .filter(Boolean)
    .map(t => {
      if (!/^\{.*\}$/s.test(t)) {
        if (/[{}]/.test(t))
          wrong(line, "f-string: expecting '}'", 'A { in your text has no } after it, or the other way round.');
        return t;
      }
      const comma = /:,\}$/.test(t),
        r = new Reader(pieces(t.slice(1, comma ? -2 : -1).replace(/:$/, ''), line), line);
      if (!r.next) wrong(line, 'f-string: empty expression not allowed', 'There is nothing between { and }.');
      const x = r.expr();
      r.end();
      return { x, comma };
    });
}

const COLON = 'This line needs a : at its end.';
function statement(r, line) {
  const p = r.next;
  if (r.take('for')) {
    const name = r.name('After "for" comes a name, such as user.');
    r.need('in', `It is written: for ${name} in my_users:`);
    const x = { is: 'for', name, list: r.expr() };
    r.need(':', COLON);
    return x;
  }
  for (const w of ['if', 'elif'])
    if (r.take(w)) {
      const test = r.expr();
      if (r.is('=')) r.end();
      r.need(':', COLON);
      return { is: w, test };
    }
  if (r.take('else')) {
    r.need(':', COLON);
    return { is: 'else' };
  }
  for (const w of ['pass', 'break', 'continue']) if (r.take(w)) return { is: w };
  if (p.kind === 'name' && LATER.includes(p.v))
    wrong(line, `'${p.v}' is not here yet`, `Real Python has "${p.v}". This laptop does not know it yet.`);
  const a = r.expr();
  for (const op of ['=', '+=', '-='])
    if (r.take(op)) {
      if (a.is !== 'name') wrong(line, 'cannot assign to this', 'On the left of = there can only be a name.');
      const b = r.expr();
      return { is: 'set', name: a.v, x: op === '=' ? b : { is: 'sum', op: op[0], a, b } };
    }
  return { is: 'do', x: a };
}

// The program as a tree. Throws a PyError.
export function parse(source) {
  const lines = straight(source)
      .split('\n')
      .map((text, i) => ({ line: i + 1, deep: text.length - text.trimStart().length, text }))
      .filter(x => x.text.trim() && x.text.trim()[0] !== '#'),
    top = { body: [], deep: 0 },
    open = [top];
  let before = null;
  for (const { line, deep, text } of lines) {
    const opened = before?.body && !before.body.length;
    if (opened && deep <= open.at(-1).deep)
      wrong(
        line,
        'expected an indented block',
        'Move this line to the right, with 4 spaces. It belongs to the line above.',
        'IndentationError',
      );
    if (opened) open.push({ body: before.body, deep });
    else if (deep > open.at(-1).deep)
      wrong(line, 'unexpected indent', 'This line stands too far to the right.', 'IndentationError');
    while (deep < open.at(-1).deep) open.pop();
    if (deep !== open.at(-1).deep)
      wrong(
        line,
        'unindent does not match any outer indentation level',
        'This line must start exactly below one of the lines above.',
        'IndentationError',
      );
    const r = new Reader(pieces(text, line), line),
      x = { ...statement(r, line), line, deep: open.length - 1 };
    r.end();
    if (['for', 'if', 'elif', 'else'].includes(x.is)) x.body = [];
    const { body } = open.at(-1);
    if (x.is === 'elif' || x.is === 'else') {
      let last = body.at(-1);
      while (last?.other) last = last.other;
      if (!last || !['if', 'elif'].includes(last.is))
        wrong(line, 'invalid syntax', `"${x.is}" needs an "if" above it, at the same place from the left.`);
      last.other = x;
    } else body.push(x);
    before = x;
  }
  if (before?.body && !before.body.length)
    wrong(
      before.line,
      'expected an indented block',
      'After this line, say what to do. Start the next line with 4 spaces.',
      'IndentationError',
    );
  return top.body;
}

/* ---- running ---- */
const typeOf = v =>
  v === null
    ? 'NoneType'
    : Array.isArray(v)
      ? 'list'
      : { string: 'str', number: 'int', boolean: 'bool', function: 'function' }[typeof v] || 'object';
const yes = v => (Array.isArray(v) ? v.length > 0 : !!v);
// How Python writes a value.
export const show = v =>
  v === null || v === undefined
    ? 'None'
    : v === true
      ? 'True'
      : v === false
        ? 'False'
        : typeof v === 'number'
          ? String(Math.round(v * 100) / 100)
          : typeof v === 'string'
            ? v
            : Array.isArray(v)
              ? `[${v.length} things]`
              : typeof v === 'function'
                ? '<function>'
                : `<${v.name || 'object'}>`;
// The known word that is nearly the same.
function near(word, known) {
  const w = word.toLowerCase(),
    far = (a, b) => {
      let row = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) {
        const next = [i];
        for (let j = 1; j <= b.length; j++)
          next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        row = next;
      }
      return row[b.length];
    };
  return known
    .map(k => [k, far(w, k.toLowerCase())])
    .sort((a, b) => a[1] - b[1])
    .find(x => x[1] <= 2)?.[0];
}
const meant = (word, known) => {
  const k = near(word, known);
  return k ? `Did you mean ${k}?` : `You can use: ${known.join(', ')}.`;
};

// names: what the program can use: numbers, texts, lists, objects and functions. A function gets { args, line }.
// Only what stands in names can be reached, and of an object only its own parts.
export function run(tree, names) {
  const own = new Map(Object.entries(names));
  let steps = 0,
    line = 0;
  const fail = (type, text, help) => wrong(line, text, help, type),
    text = t => (t.length > LONGEST ? fail('MemoryError', 'text too long', 'This text gets longer and longer.') : t);
  function value(x) {
    if (x.is === 'value') return x.v;
    if (x.is === 'mix')
      return text(
        x.parts
          .map(p => {
            if (typeof p === 'string') return p;
            const v = value(p.x);
            return p.comma && typeof v === 'number' ? v.toLocaleString('en') : show(v);
          })
          .join(''),
      );
    if (x.is === 'name') {
      if (own.has(x.v)) return own.get(x.v);
      return fail(
        'NameError',
        `name '${x.v}' is not defined`,
        `Python does not know ${x.v}. ${meant(x.v, [...own.keys()])}`,
      );
    }
    if (x.is === 'part') {
      const a = value(x.a);
      if (!a || typeof a !== 'object' || Array.isArray(a) || !Object.hasOwn(a, x.v)) {
        const parts = a && typeof a === 'object' && !Array.isArray(a) ? Object.keys(a) : [];
        fail(
          'AttributeError',
          `'${typeOf(a)}' object has no attribute '${x.v}'`,
          parts.length ? `It has no ${x.v}. ${meant(x.v, parts)}` : `There is nothing called ${x.v} in it.`,
        );
      }
      return a[x.v];
    }
    if (x.is === 'call') {
      const f = value(x.f);
      if (typeof f !== 'function')
        fail(
          'TypeError',
          `'${typeOf(f)}' object is not callable`,
          'Only something that does work can have ( ) after it.',
        );
      return f({ args: x.args.map(value), line }) ?? null;
    }
    if (x.is === 'and' || x.is === 'or') {
      const a = value(x.a);
      return yes(a) === (x.is === 'or') ? a : value(x.b);
    }
    if (x.is === 'not') return !yes(value(x.a));
    const a = value(x.a),
      b = value(x.b);
    return x.is === 'compare' ? compare(x.op, a, b) : sum(x.op, a, b);
  }
  function compare(op, a, b) {
    if (op === '==') return a === b;
    if (op === '!=') return a !== b;
    if (op === 'in' || op === 'not in') {
      if (typeof b === 'string' && typeof a !== 'string')
        fail(
          'TypeError',
          "'in <string>' requires string",
          'What you look for in a text must be a text too. Put it in quotes.',
        );
      if (typeof b !== 'string' && !Array.isArray(b))
        fail(
          'TypeError',
          `argument of type '${typeOf(b)}' is not iterable`,
          'You can only look inside a text or a list.',
        );
      return b.includes(a) === (op === 'in');
    }
    const n = v => typeof v === 'number' || typeof v === 'boolean';
    if (!(n(a) && n(b)) && !(typeof a === 'string' && typeof b === 'string'))
      fail(
        'TypeError',
        `'${op}' not supported between instances of '${typeOf(a)}' and '${typeOf(b)}'`,
        'You compare a number with something that is not a number. Numbers have no quotes.',
      );
    return op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
  }
  function sum(op, a, b) {
    const n = v => typeof v === 'number' || typeof v === 'boolean';
    if (op === '+' && typeof a === 'string' && typeof b === 'string') return text(a + b);
    if (!n(a) || !n(b))
      fail(
        'TypeError',
        `unsupported operand type(s) for ${op}: '${typeOf(a)}' and '${typeOf(b)}'`,
        'A text and a number do not go together like this. Write f"..." and put the number in { }.',
      );
    if ((op === '/' || op === '%') && !+b) fail('ZeroDivisionError', 'division by zero', 'Nobody can divide by zero.');
    return op === '+'
      ? a + b
      : op === '-'
        ? a - b
        : op === '*'
          ? a * b
          : op === '/'
            ? a / b
            : a - b * Math.floor(a / b);
  }
  // Returns 'break' or 'continue' when the loop has to know.
  function block(body) {
    for (const first of body) {
      if (++steps > MOST_STEPS)
        fail('RuntimeError', 'too many steps', 'This program does not stop. Is there a loop in a loop?');
      let x = first;
      line = x.line;
      if (x.is === 'do') value(x.x);
      else if (x.is === 'set') own.set(x.name, value(x.x));
      else if (x.is === 'break' || x.is === 'continue') return x.is;
      else if (x.is === 'for') {
        const list = value(x.list);
        if (!Array.isArray(list))
          fail('TypeError', `'${typeOf(list)}' object is not iterable`, '"for" needs a list, such as my_users.');
        for (const v of list) {
          if (++steps > MOST_STEPS)
            fail('RuntimeError', 'too many steps', 'This program does not stop. Is there a loop in a loop?');
          own.set(x.name, v);
          if (block(x.body) === 'break') break;
        }
      } else if (x.is === 'if') {
        while (x) {
          line = x.line;
          if (x.is === 'else' || yes(value(x.test))) {
            const how = block(x.body);
            if (how) return how;
            break;
          }
          x = x.other;
        }
      }
    }
    return '';
  }
  const how = block(tree);
  if (how) fail('SyntaxError', `'${how}' outside loop`, `"${how}" only works inside a "for".`);
}

/* ---- in plain words ---- */
// Every line of the program: { line, deep, says }. words: how things are called, see SAY_IT in programs.js.
export function explain(tree, words) {
  const out = [],
    say = x => {
      if (x.is === 'value') return typeof x.v === 'string' ? `"${x.v}"` : show(x.v);
      if (x.is === 'mix') return `"${x.parts.map(p => (typeof p === 'string' ? p : `[${say(p.x)}]`)).join('')}"`;
      if (x.is === 'name') return words.names[x.v] || x.v;
      if (x.is === 'part') return words.parts[x.v] || x.v.replaceAll('_', ' ');
      if (x.is === 'call') return `${say(x.f)} ${x.args.map(say).join(', ')}`;
      if (x.is === 'not') return `not (${say(x.a)})`;
      if (x.is === 'and' || x.is === 'or') return `${say(x.a)} ${x.is} ${say(x.b)}`;
      if (x.is === 'compare') return test(x);
      return `${say(x.a)} ${{ '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '%': 'modulo' }[x.op]} ${say(x.b)}`;
    },
    HOW = { '>': 'more than', '<': 'less than', '>=': 'at least', '<=': 'at most', '==': 'exactly', '!=': 'not' },
    test = x => {
      const own = x.a.is === 'part' && words.tests[x.a.v];
      if (x.op === 'in') return `${say(x.b)} has the word ${say(x.a)} in it`;
      if (x.op === 'not in') return `${say(x.b)} does not have the word ${say(x.a)} in it`;
      return own ? own(HOW[x.op], say(x.b)) : `${say(x.a)} is ${HOW[x.op]} ${say(x.b)}`;
    },
    walk = body => {
      for (const first of body)
        for (let x = first; x; x = x.other) {
          const f = x.is === 'do' && x.x.is === 'call' && x.x.f.v,
            says =
              x.is === 'for'
                ? `Go through ${say(x.list)}, one after the other.`
                : x.is === 'if'
                  ? `If ${say(x.test)}:`
                  : x.is === 'elif'
                    ? `If not, but ${say(x.test)}:`
                    : x.is === 'else'
                      ? 'For all the others:'
                      : x.is === 'set'
                        ? `Keep ${say(x.x)} under the name ${x.name}.`
                        : x.is === 'do'
                          ? words.does[f] || `Do ${say(x.x)}.`
                          : {
                              pass: 'Do nothing.',
                              break: 'Stop here, and leave the loop.',
                              continue: 'Go on with the next one.',
                            }[x.is];
          out.push({ line: x.line, deep: x.deep, says });
          if (x.body) walk(x.body);
        }
    };
  walk(tree);
  return out;
}
