const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

// Test downloading the first file
const testId = '1YiW8bI1-ZRRE-XrvxaVPJdpqFi2H8jXC';
const testName = 'test_sample.jpg';
const dest = path.join(__dirname, '..', 'public', 'photos', testName);

fs.mkdirSync(path.dirname(dest), { recursive: true });

function downloadOne(id, destPath) {
  return new Promise((resolve, reject) => {
    const url = `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;

    function get(u, redirects = 0) {
      if (redirects > 8) return reject(new Error('Too many redirects'));
      const client = u.startsWith('http:') ? http : https;
      client.get(u, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return get(res.headers.location, redirects + 1);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode}`));
        }
        const fileStream = fs.createWriteStream(destPath);
        res.pipe(fileStream);
        fileStream.on('finish', () => {
          fileStream.close();
          const stats = fs.statSync(destPath);
          console.log(`Saved ${destPath} (${stats.size} bytes)`);
          resolve(stats.size);
        });
      }).on('error', reject);
    }

    get(url);
  });
}

downloadOne(testId, dest)
  .then(() => console.log('Success!'))
  .catch(err => console.error('Failed:', err.message));
