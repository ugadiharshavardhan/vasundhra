import fs from "node:fs";

const text = fs.readFileSync(
  "C:/Users/U HARSHA VARDHAN/.gemini/antigravity-ide/brain/14c52053-acfb-4167-ace0-ae54142638c4/.system_generated/logs/transcript_full.jsonl",
  "utf8"
);

const lines = text.trim().split("\n");
for (let i = lines.length - 1; i >= 0; i--) {
  if (lines[i].includes("data:image")) {
    console.log("Found at line", i);
    const match = lines[i].match(/data:image\/([a-zA-Z]+);base64,([A-Za-z0-9+/=]+)/);
    if (match) {
      const ext = match[1];
      const b64 = match[2];
      fs.writeFileSync(`user_crop.${ext}`, Buffer.from(b64, "base64"));
      console.log(`Saved user_crop.${ext}, size: ${b64.length}`);
      break;
    }
  }
}
