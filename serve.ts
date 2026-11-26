// A tiny static server for the HomeLedger site: serves app/ at its
// root on localhost port 8080 (or --port <n>). No build step, no
// network calls of its own; it only reads files under app/.

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";

const APP_DIR = new URL("./app/", import.meta.url).pathname;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function portFromArgs(): number {
  const at = process.argv.indexOf("--port");
  if (at >= 0 && process.argv[at + 1]) {
    const n = Number(process.argv[at + 1]);
    if (Number.isInteger(n) && n > 0) return n;
  }
  return 8080;
}

const server = createServer((req, res) => {
  const raw = decodeURIComponent((req.url || "/").split("?")[0]);
  const rel = normalize(raw === "/" ? "index.html" : raw.replace(/^\/+/, ""));
  const file = join(APP_DIR, rel);
  if (!file.startsWith(APP_DIR) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});

const port = portFromArgs();
server.listen(port, () => {
  console.log(`HomeLedger serving app/ at localhost:${port}/`);
});
