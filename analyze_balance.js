const fs = require('fs');

const text = fs.readFileSync('app.js', 'utf8');

let state = 'code';
let quote = null;
let escaped = false;
const stack = [];

function push(ch, line, col) {
  stack.push({ ch, line, col });
}

function pop(expected, line, col) {
  const top = stack.pop();
  if (!top || top.ch !== expected) {
    console.log('mismatch at', line + ':' + col, 'got', ch, 'top', top);
    process.exit(0);
  }
}

let line = 1;
let col = 0;

for (let i = 0; i < text.length; i++) {
  const ch = text[i];
  if (ch === '\n') {
    line++;
    col = 0;
    if (state === 'line-comment') state = 'code';
    continue;
  }
  col++;

  if (state === 'line-comment') continue;

  if (state === 'block-comment') {
    if (ch === '*' && text[i + 1] === '/') {
      state = 'code';
      i++;
      col++;
    }
    continue;
  }

  if (quote) {
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === quote) {
      quote = null;
    }
    continue;
  }

  if (ch === '/' && text[i + 1] === '/') {
    state = 'line-comment';
    i++;
    col++;
    continue;
  }
  if (ch === '/' && text[i + 1] === '*') {
    state = 'block-comment';
    i++;
    col++;
    continue;
  }

  if (ch === '\'' || ch === '"' || ch === '`') {
    quote = ch;
    continue;
  }

  if (ch === '(' || ch === '{' || ch === '[') push(ch, line, col);
  if (ch === ')' || ch === '}' || ch === ']') {
    const expected = ch === ')' ? '(' : ch === '}' ? '{' : '[';
    const top = stack.pop();
    if (!top || top.ch !== expected) {
      console.log('mismatch at', line + ':' + col, 'got', ch, 'top', top);
      process.exit(0);
    }
  }
}

console.log('stack depth', stack.length);
if (stack.length) {
  console.log('top', stack[stack.length - 1]);
}
