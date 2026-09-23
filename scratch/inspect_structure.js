const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

console.log('=== VIEWS in index.html ===');
const viewRegex = /<div\s+id="([^"]+)"\s+class="app-view[^"]*"/g;
let match;
while ((match = viewRegex.exec(html)) !== null) {
  console.log('View:', match[1]);
}

console.log('\n=== MODALS in index.html ===');
const modalRegex = /id="([^"]*modal[^"]*)"/gi;
while ((match = modalRegex.exec(html)) !== null) {
  console.log('Modal:', match[1]);
}

console.log('\n=== CANVAS / CHARTS in index.html ===');
const canvasRegex = /<canvas\s+[^>]*id="([^"]+)"[^>]*>/gi;
while ((match = canvasRegex.exec(html)) !== null) {
  console.log('Canvas:', match[1]);
}
