const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');

const lines = css.split('\n');
lines.forEach((line, i) => {
  if (i < 85) return;
  if (/^\s*(?:background|background-color|color|border-color)\s*:\s*(#fff\b|#ffffff\b|white\b)/i.test(line)) {
    // Find enclosing selector
    let selector = '';
    for (let j = i; j >= 0; j--) {
      if (lines[j].includes('{')) {
        selector = lines[j].trim();
        break;
      }
    }
    console.log(`L${i+1} [${selector}]: ${line.trim()}`);
  }
});
