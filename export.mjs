import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const chromeBin = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const indexUrl = `${pathToFileURL(path.join(__dirname, "index.html")).href}?dump=1`;
const outDir = path.join(__dirname, "output");
const outPath = path.join(outDir, "code-of-victory-2026-poster.png");

fs.mkdirSync(outDir, { recursive: true });

console.log("Rendering 2400x3200 poster via headless Chrome...");
const dom = execFileSync(
  chromeBin,
  [
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--user-data-dir=/tmp/chrome-victory-export",
    "--virtual-time-budget=4000",
    "--dump-dom",
    indexUrl
  ],
  {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024
  }
);

const match = dom.match(/<pre id="png-data"[^>]*>(data:image\/png;base64,[^<]+)<\/pre>/);
if (!match) {
  throw new Error("Could not extract PNG data URL from <pre id=\"png-data\">.");
}

const base64 = match[1].replace(/^data:image\/png;base64,/, "").trim();
const buffer = Buffer.from(base64, "base64");

// Verify PNG magic signature and IHDR width/height
const pngSig = buffer.subarray(0, 8).toString("hex");
if (pngSig !== "89504e470d0a1a0a") {
  throw new Error(`Invalid PNG signature: ${pngSig}`);
}
const width = buffer.readUInt32BE(16);
const height = buffer.readUInt32BE(20);

fs.writeFileSync(outPath, buffer);
console.log(`Saved ${outPath}`);
console.log(`Verified PNG dimensions: ${width}x${height} (${(buffer.length / 1024).toFixed(1)} KB)`);

if (width !== 2400 || height !== 3200) {
  throw new Error(`Expected 2400x3200, got ${width}x${height}`);
}
