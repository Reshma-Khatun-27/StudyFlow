const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const lines = js.split('\n');
lines.forEach((line, i) => {
  if (line.includes('nav-item') || line.includes('navSettings') || line.includes('switchView') || line.includes('showView') || line.includes('hashchange')) {
    console.log(`L${i+1}: ${line.trim()}`);
  }
});
