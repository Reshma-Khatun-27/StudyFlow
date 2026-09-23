const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');

// Find all selectors with background: white or #fff
const re = /([^{}]+)\s*\{([^}]+)\}/g;
let m;
const whiteCards = [];
const darkIssues = [];

while ((m = re.exec(css)) !== null) {
  const selector = m[1].trim();
  const body = m[2];
  
  if (/(?:background|background-color)\s*:\s*(?:#fff\b|#ffffff\b|white\b)/i.test(body)) {
    whiteCards.push(selector);
  }
  if (/(?:border|border-color)\s*:\s*(?:#e2e8f0|#cbd5e1|#f1f5f9)/i.test(body)) {
    darkIssues.push({ selector, type: 'hardcoded border' });
  }
  if (/\bcolor\s*:\s*(?:#0f172a|#334155|#1e293b|#64748b)/i.test(body)) {
    darkIssues.push({ selector, type: 'hardcoded dark text' });
  }
}

console.log('Selectors with hardcoded white background:', whiteCards.length);
whiteCards.forEach(s => console.log(' -', s.replace(/\s+/g, ' ')));

console.log('\nHardcoded borders and text:', darkIssues.length);
darkIssues.forEach(d => console.log(` - [${d.type}] ${d.selector.replace(/\s+/g, ' ')}`));
