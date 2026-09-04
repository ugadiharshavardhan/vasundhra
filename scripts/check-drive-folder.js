const https = require('https');
const fs = require('fs');

const folderId = '1XfpSHoO9PHACMJ1cG3kq7n1bOcRCi0dH';
const url = `https://drive.google.com/drive/folders/${folderId}?usp=sharing`;

https.get(url, {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('HTTP Status:', res.statusCode);
    fs.writeFileSync('scripts/drive_page.html', data);
    console.log('Saved drive_page.html (size:', data.length, 'bytes)');
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
});
