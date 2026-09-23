const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');

// Find all background, background-color, color, border rules that use hex or rgb instead of var()
const lines = css.split('\n');
const hardcodedProps = [];
lines.forEach((line, i) => {
  // Ignore comments and :root definitions
  if (i < 85) return;
  if (/^\s*(?:background|background-color|color|border-color|fill|stroke)\s*:\s*([^;]+);/i.test(line)) {
    const val = line.trim();
    if (/(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|white|black)\b/i.test(val) && !val.includes('url(')) {
      hardcodedProps.push({ lineNum: i + 1, text: val });
    }
  }
});

console.log('Total hardcoded color properties in style.css:', hardcodedProps.length);
// Group by property type
const summary = {};
hardcodedProps.forEach(p => {
  const prop = p.text.split(':')[0].trim();
  summary[prop] = (summary[prop] || 0) + 1;
});
console.log('Summary by property:', summary);
console.log('\nSample hardcoded rules:');
hardcodedProps.slice(0, 30).forEach(p => console.log(`L${p.lineNum}: ${p.text}`));
