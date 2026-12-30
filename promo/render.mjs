// node render.mjs            -> darkbot.mp4 (1920x1080, 60 fps, 4-sample motion blur, with sound)
// node render.mjs --stills 1,2.5,8   -> stills/*.png
// node render.mjs --range 0,667 --out part.mp4   -> only those frames, silent (for patching)
// node render.mjs --serve    -> live preview at http://localhost:4173/?play
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
import { spawn } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require("playwright"); const QR = require("qrcode");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1] ?? true; };
const FPS = 60, SUB = +arg("sub", 4), SHUTTER = 0.5, OUT = arg("out", path.join(here, "darkbot.mp4")), TMP = arg("tmp", path.join(os.tmpdir(), "darkbot-film"));
const code = QR.create("https://github.com/darkdeathoriginal/Darkbot", { errorCorrectionLevel: "M" }).modules;
const types = { ".html": "text/html", ".mjs": "text/javascript", ".js": "text/javascript", ".woff2": "font/woff2" };
const server = http.createServer((q, s) => {
  const p = decodeURIComponent(q.url.split("?")[0]);
  if (p === "/qr.json") return s.end(JSON.stringify({ size: code.size, data: [...code.data] }));
  const f = path.join(here, p === "/" ? "index.html" : p);
  if (!f.startsWith(here) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.setHeader("content-type", types[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(s);
});
await new Promise((r) => server.listen(arg("serve") ? 4173 : 0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;
if (arg("serve")) { console.log(url + "?play"); await new Promise(() => {}); }
const open = async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => console.error("PAGE", e.message)); page.on("console", (m) => m.type() !== "log" && console.error("CONSOLE", m.text()));
  await page.goto(url); await page.waitForFunction(() => window.READY, null, { timeout: 30000 });
  const cdp = await page.context().newCDPSession(page);
  return { b, page, shot: async (t) => { await page.evaluate((t) => window.seek(t), t); return Buffer.from((await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 97, optimizeForSpeed: true })).data, "base64"); } };
};
if (arg("stills")) {
  const dir = arg("dir", path.join(here, "stills")); fs.mkdirSync(dir, { recursive: true }); const w = await open();
  for (const t of String(arg("stills")).split(",")) fs.writeFileSync(path.join(dir, (+t).toFixed(2).padStart(5, "0") + ".jpg"), await w.shot(+t));
  await w.b.close(); server.close(); process.exit(0);
}
fs.mkdirSync(TMP, { recursive: true });
const w0 = await open(), D = await w0.page.evaluate(() => window.DURATION); await w0.b.close();
const [F0, F1] = String(arg("range", `0,${Math.round(D * FPS)}`)).split(",").map(Number), N = F1 - F0, W = +arg("workers", os.cpus().length); let done = 0; const t0 = Date.now();
const run = (args, stdin) => { const p = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: [stdin ? "pipe" : "ignore", "inherit", "inherit"] }); return { p, end: new Promise((r, j) => p.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r()))) }; };
const parts = await Promise.all(Array.from({ length: W }, async (_, i) => {
  const a = F0 + Math.floor((N * i) / W), z = F0 + Math.floor((N * (i + 1)) / W), f = path.join(TMP, `part${i}.mp4`), w = await open();
  const blur = SUB > 1 ? `tmix=frames=${SUB},select='eq(mod(n\\,${SUB})\\,${SUB - 1})',` : "";
  const ff = run(["-f", "image2pipe", "-c:v", "mjpeg", "-framerate", FPS * SUB, "-i", "-", "-vf", `${blur}setpts=N/(${FPS}*TB),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, "-r", FPS, "-c:v", "libx264", "-preset", "fast", "-qp", "8", f], true);
  for (let n = a; n < z; n++) for (let k = 0; k < SUB; k++) {
    const b = await w.shot((n + (SHUTTER * k) / SUB) / FPS);
    if (!ff.p.stdin.write(b)) await new Promise((r) => ff.p.stdin.once("drain", r));
    if (k === SUB - 1 && ++done % 200 === 0) console.log(`${done}/${N} frames, ${((Date.now() - t0) / 1000) | 0}s`);
  }
  ff.p.stdin.end(); await ff.end; await w.b.close(); return f;
}));
fs.writeFileSync(path.join(TMP, "list.txt"), parts.map((p) => `file '${p}'`).join("\n"));
const wav = arg("audio", path.join(here, "score.wav")), snd = fs.existsSync(wav);
if (arg("range")) { await run(["-f", "concat", "-safe", "0", "-i", path.join(TMP, "list.txt"), "-c", "copy", OUT]).end; console.log("wrote", OUT); process.exit(0); }
await run(["-f", "concat", "-safe", "0", "-i", path.join(TMP, "list.txt"), ...(snd ? ["-i", wav] : []), "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", ...(snd ? ["-af", "highshelf=f=5000:g=2,loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-shortest"] : []), "-movflags", "+faststart", OUT]).end;
console.log("wrote", OUT); server.close(); process.exit(0);
