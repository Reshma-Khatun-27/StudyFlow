const fs = require('fs');

const js = fs.readFileSync('js/app.js', 'utf8');

console.log('=== ROUTING / NAVIGATION ===');
const routeMatches = js.match(/(?:navSettings|showView|activeView|navigate|switchTab|Chart)/gi);
console.log('Matches count:', routeMatches ? routeMatches.length : 0);

// Search for Chart or SVG charts
console.log('\n=== CHART SEARCH ===');
const lines = js.split('\n');
lines.forEach((line, idx) => {
  if (/chart|svg|progress-bar|canvas|analytics/i.test(line) && line.length < 120) {
    if (idx < 500 && Math.random() < 0.1 || /render|init/i.test(line)) {
      console.log(`L${idx+1}: ${line.trim()}`);
    }
  }
});

console.log('\n=== SETTINGS SEARCH ===');
lines.forEach((line, idx) => {
  if (/settings/i.test(line) && line.length < 120) {
    console.log(`L${idx+1}: ${line.trim()}`);
  }
});
