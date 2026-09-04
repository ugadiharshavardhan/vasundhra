const fs = require('fs');

const html = fs.readFileSync('scripts/drive_page.html', 'utf8');

// Search for file metadata JSON blocks in the Drive HTML page
// Google Drive embeds initial data in window['_DRIVE_ivd'] or similar JS arrays
const regex = /\["([a-zA-Z0-9_-]{25,})",\["([a-zA-Z0-9_-]{25,})"\],"([^"]+)",/g;
let match;
const files = [];

// Also regex for image/video file extensions
const fileMatches = html.match(/\["([a-zA-Z0-9_-]{25,})",\["([a-zA-Z0-9_-]{25,})"\],"([^"]+\.(?:jpg|jpeg|png|webp|mp4|mov|gif|svg))"/gi);

console.log('File matches count:', fileMatches ? fileMatches.length : 0);
if (fileMatches) {
  fileMatches.forEach(m => console.log('File:', m));
}

// Let's do a more general extraction of any filenames with .jpg, .jpeg, .png, .mp4 etc.
const nameRegex = /"([^"\\]+\.(?:jpg|jpeg|png|webp|mp4|mov|gif))"/gi;
const allNames = new Set();
let nMatch;
while ((nMatch = nameRegex.exec(html)) !== null) {
  allNames.add(nMatch[1]);
}
console.log('\nExtracted File Names (' + allNames.size + '):');
allNames.forEach(n => console.log(' - ' + n));

// Extract all 33-character Drive IDs
const idRegex = /"([a-zA-Z0-9_-]{33})"/g;
const allIds = new Set();
let idMatch;
while ((idMatch = idRegex.exec(html)) !== null) {
  allIds.add(idMatch[1]);
}
console.log('\nPotential Drive IDs count:', allIds.size);
