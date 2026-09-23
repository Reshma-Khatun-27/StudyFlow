const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');

const lines = css.split('\n');
lines.forEach((line, i) => {
  if (line.includes('.subject-badge') && line.includes('{')) {
    console.log(`L${i+1}: ${line.trim()}`);
  }
});
