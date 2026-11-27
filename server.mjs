// Zero-dependency local preview server. The production site is static.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
const root = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const portIndex = args.indexOf("--port");
const hostIndex = args.indexOf("--host");
const port = Number(portIndex >= 0 ? args[portIndex + 1] : process.env.PORT || 3000);
const host = hostIndex >= 0 ? args[hostIndex + 1] : "0.0.0.0";
const types = {".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".png":"image/png",".svg":"image/svg+xml"};
http.createServer(async (req,res) => {
  try {
    if (!["GET","HEAD"].includes(req.method)) {res.writeHead(405,{"Allow":"GET, HEAD"});res.end();return;}
    const pathname = decodeURIComponent(new URL(req.url,"http://localhost").pathname);
    const target = path.resolve(root,"."+(pathname==="/" ? "/index.html" : pathname));
    const relative = path.relative(root,target);
    if (!relative || relative.startsWith("..") || path.isAbsolute(relative) || relative.split(path.sep).some(p=>p.startsWith(".")) || !types[path.extname(target)]) throw new Error("Not found");
    const bytes = await readFile(target);
    res.writeHead(200,{"Content-Type":types[path.extname(target)],"Content-Length":bytes.length,"X-Content-Type-Options":"nosniff"});
    res.end(req.method==="HEAD" ? undefined : bytes);
  } catch {res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});res.end("Page not found.");}
}).listen(port,host,()=>console.log("FORME preview is running on port "+port));

