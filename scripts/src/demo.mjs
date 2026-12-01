import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const port = 5173;
const file = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../demo/index.html",
);
const html = readFileSync(file);

const server = createServer((req, res) => {
  const pathName = req.url?.split("?")[0];
  if (pathName === "/") {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(html);
    return;
  }
  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Introuvable");
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Formulaire de démonstration: http://localhost:${port}`);
});
