const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const files = JSON.parse(fs.readFileSync(path.join(__dirname, 'unique_drive_files.json'), 'utf8'));
const destDir = path.join(__dirname, '..', 'public', 'photos');

fs.mkdirSync(destDir, { recursive: true });

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function cleanFilename(originalName) {
  // e.g. "VD 12.03.25_96666 copy.jpg" -> "VD_12.03.25_96666.jpg"
  return originalName
    .replace(/\s+copy/gi, '')
    .replace(/\s+/g, '_');
}

function downloadFile(id, targetPath) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).size > 100000) {
      // Already downloaded
      return resolve({ skipped: true, size: fs.statSync(targetPath).size });
    }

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

        const fileStream = fs.createWriteStream(targetPath);
        res.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close();
          const stats = fs.statSync(targetPath);
          resolve({ skipped: false, size: stats.size });
        });

        fileStream.on('error', (err) => {
          fs.unlink(targetPath, () => {});
          reject(err);
        });
      }).on('error', reject);
    }

    get(url);
  });
}

async function run() {
  console.log(`\n==================================================`);
  console.log(`📸 Vasundhara Diamond Roof - Downloading ${files.length} Photos`);
  console.log(`📁 Target Directory: ${destDir}`);
  console.log(`==================================================\n`);

  let completed = 0;
  let totalBytes = 0;

  // Concurrency pool of 3 simultaneous downloads
  const concurrency = 3;
  let index = 0;

  async function worker() {
    while (index < files.length) {
      const current = files[index++];
      const filename = cleanFilename(current.name);
      const targetPath = path.join(destDir, filename);

      try {
        process.stdout.write(`[${index}/${files.length}] Starting ${filename}...\n`);
        const result = await downloadFile(current.id, targetPath);
        completed++;
        totalBytes += result.size;
        const statusStr = result.skipped ? 'already exists' : 'downloaded';
        console.log(`✔ [${completed}/${files.length}] ${filename} (${formatBytes(result.size)}) - ${statusStr}`);
      } catch (err) {
        console.error(`❌ [${completed}/${files.length}] Failed ${filename}: ${err.message}`);
      }
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);

  console.log(`\n🎉 All downloads complete! Total size: ${formatBytes(totalBytes)}`);
  console.log(`Photos are saved in public/photos/\n`);
}

run();
