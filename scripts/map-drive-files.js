const fs = require('fs');

const html = fs.readFileSync('scripts/drive_page.html', 'utf8');

// Search for patterns where filename appears near an ID
// In Google Drive folder responses, data is structured as arrays: [id, null, name, mimeType, ...] or similar
const filenameRegex = /"VD 12\.03\.25_[^"]+\.jpg"/g;
let match;
const items = [];

// Split into blocks or search context around each filename
let pos = 0;
while ((match = filenameRegex.exec(html)) !== null) {
  const name = match[0].replace(/"/g, '');
  const index = match.index;
  // Look backwards and forwards 300 characters
  const snippet = html.substring(Math.max(0, index - 250), Math.min(html.length, index + 250));
  
  // Find a 33-char drive ID in the snippet
  const idMatches = snippet.match(/"([a-zA-Z0-9_-]{33})"/g);
  let id = null;
  if (idMatches) {
    for (const m of idMatches) {
      const cleanId = m.replace(/"/g, '');
      // Exclude the folder ID itself
      if (cleanId !== '1XfpSHoO9PHACMJ1cG3kq7n1bOcRCi0dH') {
        id = cleanId;
        break;
      }
    }
  }
  
  items.push({ name, id });
}

console.log(`Found ${items.length} items.`);
items.slice(0, 10).forEach(i => console.log(`${i.name} -> ${i.id}`));

fs.writeFileSync('scripts/drive_files.json', JSON.stringify(items, null, 2));
console.log('Saved to scripts/drive_files.json');
