const fs = require('fs');

const raw = JSON.parse(fs.readFileSync('scripts/drive_files.json', 'utf8'));
const unique = new Map();

for (const item of raw) {
  if (item.id && !unique.has(item.name)) {
    unique.set(item.name, item.id);
  }
}

console.log(`Extracted ${unique.size} unique files with IDs:`);
const list = [];
unique.forEach((id, name) => {
  console.log(`- ${name} -> ${id}`);
  list.push({ name, id });
});

fs.writeFileSync('scripts/unique_drive_files.json', JSON.stringify(list, null, 2));
console.log(`Saved ${list.length} files to scripts/unique_drive_files.json`);
