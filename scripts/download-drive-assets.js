#!/usr/bin/env node

/**
 * ==============================================================================
 * Vasundhara Diamond Roof - Google Drive Asset Downloader
 * ==============================================================================
 * Usage:
 *   node scripts/download-drive-assets.js "<DRIVE_URL>" [output_folder] [custom_filename]
 *
 * Examples:
 *   node scripts/download-drive-assets.js "https://drive.google.com/file/d/1a2b3c4d5e/view" public/Intro vasundharaintro.mp4
 *   node scripts/download-drive-assets.js "https://drive.google.com/file/d/1xyz..." public/branches hyderabad.jpg
 *   node scripts/download-drive-assets.js (Interactive mode - will prompt for URL)
 * ==============================================================================
 */

const fs = require("fs");
const path = require("path");
const https = require("https");
const http = require("http");
const readline = require("readline");

// Extract Google Drive file ID from multiple common URL formats
function extractDriveId(input) {
  if (!input) return null;
  const trimmed = input.trim();

  // Direct file ID (alphanumeric, dash, underscore, 20+ characters)
  if (/^[a-zA-Z0-9_-]{25,}$/.test(trimmed)) {
    return { type: "file", id: trimmed };
  }

  // File URL: /file/d/<id>/
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch) return { type: "file", id: fileMatch[1] };

  // Query parameter: id=<id>
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (queryMatch) return { type: "file", id: queryMatch[1] };

  // Folder URL: /folders/<id>
  const folderMatch = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (folderMatch) return { type: "folder", id: folderMatch[1] };

  return null;
}

// Format bytes into human-readable strings
function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// Download file following redirects and resolving Google Drive virus scan tokens
function downloadFile(fileId, destPath) {
  return new Promise((resolve, reject) => {
    // Direct Google Drive download endpoint
    const initialUrl = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=t`;

    function requestUrl(targetUrl, redirectCount = 0, cookies = "") {
      if (redirectCount > 10) {
        return reject(new Error("Too many redirects."));
      }

      const client = targetUrl.startsWith("http:") ? http : https;

      const options = {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "*/*",
        },
      };

      if (cookies) {
        options.headers["Cookie"] = cookies;
      }

      client.get(targetUrl, options, (res) => {
        // Collect any set-cookies
        let currentCookies = cookies;
        if (res.headers["set-cookie"]) {
          const newCookies = res.headers["set-cookie"]
            .map((c) => c.split(";")[0])
            .join("; ");
          currentCookies = currentCookies
            ? `${currentCookies}; ${newCookies}`
            : newCookies;
        }

        // Handle Redirects (301, 302, 303, 307)
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          let nextUrl = res.headers.location;
          if (nextUrl.startsWith("/")) {
            const urlObj = new URL(targetUrl);
            nextUrl = `${urlObj.origin}${nextUrl}`;
          }
          return requestUrl(nextUrl, redirectCount + 1, currentCookies);
        }

        // Handle Error codes
        if (res.statusCode !== 200) {
          return reject(
            new Error(
              `Failed to download file (HTTP status: ${res.statusCode} ${res.statusMessage})`
            )
          );
        }

        // Check if Google Drive returned a virus scan confirmation page (HTML) instead of binary data
        const contentType = res.headers["content-type"] || "";
        if (contentType.includes("text/html")) {
          let html = "";
          res.setEncoding("utf8");
          res.on("data", (chunk) => (html += chunk));
          res.on("end", () => {
            // Check for download confirmation link / token in HTML form
            const confirmMatch =
              html.match(/confirm=([a-zA-Z0-9_-]+)/) ||
              html.match(/name="confirm"\s+value="([a-zA-Z0-9_-]+)"/);
            const uuidMatch =
              html.match(/uuid=([a-zA-Z0-9_-]+)/) ||
              html.match(/name="uuid"\s+value="([a-zA-Z0-9_-]+)"/);

            if (confirmMatch) {
              const confirmToken = confirmMatch[1];
              const uuid = uuidMatch ? uuidMatch[1] : "";
              const confirmedUrl = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=${confirmToken}&uuid=${uuid}`;
              console.log(
                "⚡ Large file detected (>100MB). Bypassing Google virus-scan notice..."
              );
              return requestUrl(
                confirmedUrl,
                redirectCount + 1,
                currentCookies
              );
            } else {
              // Try fallback endpoint
              const fallbackUrl = `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t`;
              if (targetUrl !== fallbackUrl) {
                console.log("⚡ Trying alternate download endpoint...");
                return requestUrl(
                  fallbackUrl,
                  redirectCount + 1,
                  currentCookies
                );
              }
              return reject(
                new Error(
                  "Could not retrieve direct download stream. Please check that the Google Drive link has sharing set to 'Anyone with the link can view'."
                )
              );
            }
          });
          return;
        }

        // Try to infer filename if not already specified
        const disposition = res.headers["content-disposition"] || "";
        let finalPath = destPath;

        if (fs.existsSync(destPath) && fs.lstatSync(destPath).isDirectory()) {
          let filename = `drive_asset_${fileId}`;
          const filenameMatch = disposition.match(
            /filename\*?=(?:UTF-8'')?["']?([^"';\n]+)["']?/i
          );
          if (filenameMatch) {
            filename = decodeURIComponent(filenameMatch[1]);
          } else {
            // Check content-type
            if (contentType.includes("video/mp4")) filename += ".mp4";
            else if (contentType.includes("image/jpeg")) filename += ".jpg";
            else if (contentType.includes("image/png")) filename += ".png";
            else if (contentType.includes("image/webp")) filename += ".webp";
          }
          finalPath = path.join(destPath, filename);
        }

        // Ensure parent directory exists
        const dir = path.dirname(finalPath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }

        const totalBytes = parseInt(res.headers["content-length"] || "0", 10);
        let downloadedBytes = 0;
        let lastReport = 0;

        const fileStream = fs.createWriteStream(finalPath);

        res.on("data", (chunk) => {
          downloadedBytes += chunk.length;
          const now = Date.now();
          if (now - lastReport > 400 || downloadedBytes === totalBytes) {
            lastReport = now;
            if (totalBytes > 0) {
              const pct = ((downloadedBytes / totalBytes) * 100).toFixed(1);
              process.stdout.write(
                `\rDownloading: ${formatBytes(downloadedBytes)} / ${formatBytes(
                  totalBytes
                )} (${pct}%)`
              );
            } else {
              process.stdout.write(
                `\rDownloading: ${formatBytes(downloadedBytes)}`
              );
            }
          }
        });

        res.pipe(fileStream);

        fileStream.on("finish", () => {
          fileStream.close();
          console.log(`\n✔ Successfully saved to: ${finalPath}`);
          resolve(finalPath);
        });

        fileStream.on("error", (err) => {
          fs.unlink(finalPath, () => {});
          reject(err);
        });
      });
    }

    requestUrl(initialUrl);
  });
}

// Interactive prompt for CLI usage
async function askQuestion(promptText) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(promptText, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log("\n==================================================");
  console.log("💎 Vasundhara Diamond Roof - Drive Asset Downloader");
  console.log("==================================================\n");

  let inputUrl = process.argv[2];
  let destFolder = process.argv[3] || "public";
  let customFilename = process.argv[4] || null;

  if (!inputUrl) {
    inputUrl = await askQuestion("Paste your Google Drive link or File ID: ");
  }

  if (!inputUrl) {
    console.error("❌ No link provided. Exiting.");
    process.exit(1);
  }

  const parsed = extractDriveId(inputUrl);

  if (!parsed) {
    console.error(
      "❌ Could not recognize a valid Google Drive file or folder ID."
    );
    console.log("Supported formats:");
    console.log("  • https://drive.google.com/file/d/<FILE_ID>/view");
    console.log("  • https://drive.google.com/open?id=<FILE_ID>");
    console.log("  • https://drive.google.com/drive/folders/<FOLDER_ID>");
    console.log("  • Direct file ID string");
    process.exit(1);
  }

  if (parsed.type === "folder") {
    console.log(`📁 Google Drive Folder detected (ID: ${parsed.id})`);
    console.log(
      "\nNote: For complete Google Drive folders, Google requires either:"
    );
    console.log(
      "  1. Downloading the folder as a ZIP from the Drive UI and placing it in public/"
    );
    console.log(
      "  2. Or downloading individual file links using this script.\n"
    );
    console.log(
      `Open in browser to download zip: https://drive.google.com/drive/folders/${parsed.id}`
    );
    return;
  }

  console.log(`🔍 Extracted File ID: ${parsed.id}`);

  let destination = path.resolve(process.cwd(), destFolder);
  if (customFilename) {
    destination = path.join(destination, customFilename);
  }

  console.log(`💾 Target output: ${destination}`);
  console.log("⏳ Connecting to Google Drive...");

  try {
    await downloadFile(parsed.id, destination);
    console.log("🎉 Asset downloaded and ready for use in the project!\n");
  } catch (err) {
    console.error(`\n❌ Download failed: ${err.message}`);
    console.log("\nTroubleshooting tips:");
    console.log(
      "  1. Make sure the file's General Access is set to 'Anyone with the link can view'."
    );
    console.log(
      "  2. If the file is strictly private to your organization, download it in your browser and drop it into public/."
    );
    process.exit(1);
  }
}

main();
