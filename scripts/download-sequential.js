const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const listPath = path.join(__dirname, 'unique_drive_files.json');
const files = JSON.parse(fs.readFileSync(listPath, 'utf8'));
const destDir = path.join(__dirname, '..', 'public', 'photos');

fs.mkdirSync(destDir, { recursive: true });

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function cleanFilename(originalName) {
  return originalName
    .replace(/\s+copy/gi, '')
    .replace(/\s+/g, '_');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function downloadOne(id, targetPath) {
  return new Promise((resolve, reject) => {
    // If complete file already exists (> 15MB), skip
    if (fs.existsSync(targetPath)) {
      const existingSize = fs.statSync(targetPath).size;
      if (existingSize > 15 * 1024 * 1024) {
        return resolve({ skipped: true, size: existingSize });
      } else {
        fs.unlinkSync(targetPath); // Remove incomplete partial file
      }
    }

    const tempPath = targetPath + '.part';
    if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);

    const url = `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;

    function request(u, redirects = 0) {
      if (redirects > 8) return reject(new Error('Too many redirects'));
      const client = u.startsWith('http:') ? http : https;

      const req = client.get(u, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 45000
      }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return request(res.headers.location, redirects + 1);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode}`));
        }

        const out = fs.createWriteStream(tempPath);
        res.pipe(out);

        out.on('finish', () => {
          out.close(() => {
            fs.renameSync(tempPath, targetPath);
            const finalSize = fs.statSync(targetPath).size;
            resolve({ skipped: false, size: finalSize });
          });
        });

        out.on('error', (err) => {
          if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
          reject(err);
        });
      });

      req.on('timeout', () => {
        req.destroy(new Error('Request timed out after 45s'));
      });

      req.on('error', (err) => {
        if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        reject(err);
      });
    }

    request(url);
  });
}

async function run() {
  console.log(`\n==================================================`);
  console.log(`📸 Vasundhara Diamond Roof - Sequential Photo Downloader`);
  console.log(`📁 Target: ${destDir}`);
  console.log(`Total files to process: ${files.length}`);
  console.log(`==================================================\n`);

  let downloadedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < files.length; i++) {
    const item = files[i];
    const filename = cleanFilename(item.name);
    const targetPath = path.join(destDir, filename);

    let success = false;
    let attempts = 0;

    while (!success && attempts < 3) {
      attempts++;
      try {
        process.stdout.write(`[${i + 1}/${files.length}] Processing ${filename}... `);
        const result = await downloadOne(item.id, targetPath);
        if (result.skipped) {
          skippedCount++;
          console.log(`✔ already downloaded (${formatBytes(result.size)})`);
        } else {
          downloadedCount++;
          console.log(`✔ completed (${formatBytes(result.size)})`);
          await sleep(1200); // Polite 1.2s delay to prevent rate limits
        }
        success = true;
      } catch (err) {
        console.log(`⚠️ attempt ${attempts} failed: ${err.message}`);
        if (attempts < 3) {
          console.log(`   Retrying in 4 seconds...`);
          await sleep(4000);
        } else {
          console.error(`❌ Failed after 3 attempts.`);
        }
      }
    }
  }

  console.log(`\n🎉 Process finished!`);
  console.log(`  • Downloaded: ${downloadedCount}`);
  console.log(`  • Already present: ${skippedCount}`);
  console.log(`  • Destination: public/photos/\n`);
}

run();
