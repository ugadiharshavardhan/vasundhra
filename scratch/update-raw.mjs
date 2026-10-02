import fs from 'node:fs';

let content = fs.readFileSync('src/data/jewelleryCatalogue.js', 'utf8');

// Update categories in RAW
content = content.replaceAll('category: "daily"', 'category: "pret"');
content = content.replaceAll('category: "baby"', 'category: "pret"');
content = content.replaceAll('category: "cocktail"', 'category: "pret"');
content = content.replaceAll('category: "bride"', 'category: "bridal"');
content = content.replaceAll('category: "groom"', 'category: "bridal"');
content = content.replaceAll('category: "engagement"', 'category: "bridal"');

fs.writeFileSync('src/data/jewelleryCatalogue.js', content, 'utf8');
console.log('Successfully updated RAW categories in jewelleryCatalogue.js');
