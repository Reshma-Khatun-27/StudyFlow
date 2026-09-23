const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');

const classes = ['chart-grid-line', 'chart-axis-label', 'chart-target-line', 'chart-bar-value', 'analytics', 'card'];
classes.forEach(cls => {
  const re = new RegExp(`\\.${cls}[^{]*\\{[^}]*\\}`, 'g');
  const matches = css.match(re);
  console.log(`\n=== .${cls} (found ${matches ? matches.length : 0}) ===`);
  if (matches) {
    matches.slice(0, 3).forEach(m => console.log(m.replace(/\s+/g, ' ')));
  }
});
