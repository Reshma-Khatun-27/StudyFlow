const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');

const lines = css.split('\n');
const textRules = [];
lines.forEach((line, i) => {
  if (i < 85) return;
  const m = line.match(/^\s*color\s*:\s*([^;]+);/i);
  if (m) {
    const val = m[1].trim();
    if (!val.startsWith('var(')) {
      // Find selector
      let selector = '';
      for (let j = i; j >= 0; j--) {
        if (lines[j].includes('{')) {
          selector = lines[j].trim();
          break;
        }
      }
      textRules.push({ line: i + 1, selector, color: val });
    }
  }
});

console.log('Total non-var color rules:', textRules.length);
textRules.forEach(r => console.log(`L${r.line} [${r.selector}]: ${r.color}`));
