// Hearth Ledger — a tiny static server for local testing only.
// Serves app/ at http://localhost:8080 (`node serve.ts --port 8081` for
// another port). Standard library only; refuses paths outside app/.
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("./app", import.meta.url)));
const args = process.argv.slice(2);
const portIndex = args.indexOf("--port");
const requested = portIndex === -1 ? 8080 : Number(args[portIndex + 1]);
const port = Number.isInteger(requested) && requested > 0 && requested < 65536 ? requested : 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

createServer((req, res) => {
  const path = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
  const rel = normalize(path === "/" ? "index.html" : path.replace(/^\//, ""));
  const file = resolve(join(root, rel));
  if (!file.startsWith(root + sep) && file !== root) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  let info;
  try { info = statSync(file); } catch {
    res.writeHead(404); res.end("Not found"); return;
  }
  if (!info.isFile()) {
    res.writeHead(404); res.end("Not found"); return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(port, () => {
  console.log("Hearth Ledger at http://localhost:" + port);
});
