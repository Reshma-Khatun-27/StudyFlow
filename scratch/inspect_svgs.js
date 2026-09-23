const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Find all <svg> in index.html
const svgTags = html.match(/<svg[^>]*>[\s\S]*?<\/svg>/g) || [];
console.log('Total SVGs in index.html:', svgTags.length);

// Look for timer circular progress
const timerMatch = html.match(/<div class="[^"]*timer[^"]*"[\s\S]*?<\/div>/gi);
console.log('Timer matches:', timerMatch ? timerMatch.length : 0);

// Look for stroke, fill with hardcoded colors in index.html
const hardcodedColors = html.match(/(?:stroke|fill|background|color)=["'](#[0-9a-fA-F]{3,8}|rgb[^"']+)["']/g);
console.log('Hardcoded stroke/fill/bg in index.html (sample):', hardcodedColors ? [...new Set(hardcodedColors)].slice(0, 20) : 'none');
