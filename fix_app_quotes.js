const fs = require('fs');

const path = 'app.js';
const text = fs.readFileSync(path, 'utf8');
const lines = text.split(/\r?\n/);

function fixOddQuoteLine(line) {
  const count = (line.match(/'/g) || []).length;
  if (count % 2 === 0) return line;

  const trimmed = line.replace(/\s+$/, '');
  const suffixes = ['});', ');', ',', ';', ']', '}'];

  for (const suffix of suffixes) {
    if (trimmed.endsWith(suffix)) {
      const head = trimmed.slice(0, -suffix.length);
      return head + "'" + suffix + line.slice(trimmed.length);
    }
  }

  return line + "'";
}

const fixed = lines.map(fixOddQuoteLine);
fs.writeFileSync(path, fixed.join('\n'), 'utf8');
console.log('quote repair complete');
