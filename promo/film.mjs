// Darkbot film. Everything is a pure function of time: window.seek(seconds).
// 120 BPM: one beat = 0.5 s, one bar = 2 s. Scene changes sit on bars.
const { gsap } = window;
const { CustomEase } = window;
gsap.registerPlugin(CustomEase);
const $ = (s) => document.querySelector(s);
const INK = "#0d0f14", SUN = "#ffce1f", SKY = "#1a8fe3", FOG = "#eceff2", COAL = "#1c2029", WHITE = "#ffffff";
export const DURATION = 44.5;
CustomEase.create("snap", "M0,0 C0.16,1 0.24,1 1,1");
CustomEase.create("swing", "M0,0 C0.7,0 0.12,1 1,1");

await Promise.all([
  document.fonts.load("900 40px Archivo"), document.fonts.load("600 40px Mono"),
  document.fonts.load("600 40px Caps", "ᴛᴇ"), document.fonts.load("600 40px Caps", "s"),
  document.fonts.load("40px MathAlpha", "𝔩"), document.fonts.load("40px Dela", "ドゴ"),
]);
const qr = await (await fetch("/qr.json")).json();

const tl = gsap.timeline({ paused: true });
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const chars = (s) => [...s].map((c) => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`).join("");
const HOLE = '<i class="hole"></i>';

/* ---------- the dot ---------- */
// a dot is either free (anchor 0: x,y,w,h) or sitting on an element (anchor n)
const anchors = [null];
const anchor = (el) => { anchors.push(el); return anchors.length - 1; };
const mkDot = (o) => ({ x: 960, y: 540, w: 0, h: 0, rot: 0, sx: 1, sy: 1, r: 9999, op: 1, fill: SUN, a: 0, b: 0, k: 1, ...o });
const P = mkDot(), Q = mkDot();
const spot = (d, i) => {
  if (!i) return [d.x, d.y, d.w, d.h];
  const r = anchors[i].getBoundingClientRect();
  return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height];
};
const place = (d) => { const a = spot(d, d.a), b = spot(d, d.b); return a.map((v, i) => mix(v, b[i], d.k)); };
const hop = (d, t, dur, to, ease = "snap", free) => {
  tl.set(d, { a: d._at || 0, b: to, k: 0, ...(free || {}) }, t);
  tl.to(d, { k: 1, duration: dur, ease }, t);
  d._at = to;
};
const squash = (d, t, amt = 0.35, axis = "y") => {
  const s = axis === "y" ? { sx: 1 + amt, sy: 1 - amt } : { sx: 1 - amt, sy: 1 + amt };
  tl.set(d, s, t).to(d, { sx: 1, sy: 1, duration: 0.4, ease: "elastic.out(1.1,0.45)" }, t + 0.03);
};
const show = (id, t0, t1) => { tl.set(id, { visibility: "visible" }, t0); if (t1) tl.set(id, { visibility: "hidden" }, t1); };
const type = (sel, t, step) => {
  const els = gsap.utils.toArray(sel);
  gsap.set(els, { opacity: 0 });
  els.forEach((e, i) => tl.set(e, { opacity: 1 }, t + i * step));
};
const pop = (el, t, o = {}) => {
  gsap.set(el, { scale: 0.6, autoAlpha: 0, ...o.from });
  tl.set(el, { autoAlpha: 1 }, t);
  tl.to(el, { scale: 1, x: 0, y: 0, rotation: 0, duration: 0.45, ease: "back.out(1.7)" }, t);
};
const ring = { x: 960, y: 540, r: 0, w: 0 };
const pulse = (t, x, y, r = 130, col = SUN) => {
  tl.set(ring, { x, y, r: 10, w: 16 }, t).set("#ring", { attr: { stroke: col } }, t);
  tl.to(ring, { r, w: 0, duration: 0.5, ease: "expo.out" }, t + 0.001);
};

/* ---------- A: it starts with a dot ---------- */
$("#line").innerHTML = `Everything starts with a dot<i class="hole" style="width:.25em;height:.25em;margin-left:.1em"></i>`;
const lineHole = $("#line .hole"), aLine = anchor(lineHole);
const lineW = $("#line").getBoundingClientRect().width;
const rev = { p: 0, on: 1 };
gsap.set("#line", { x: 960 });
const ground = lineHole.getBoundingClientRect().y + lineHole.getBoundingClientRect().height / 2;
show("#A", 0, 3.8);
tl.set(P, { x: 960, y: -90, w: 96, h: 96 }, 0);
tl.to(P, { y: ground, duration: 0.4, ease: "power2.in" }, 0.1);
squash(P, 0.5, 0.42); pulse(0.5, 960, ground, 420);
tl.to(P, { y: ground - 150, duration: 0.25, ease: "power2.out" }, 0.53).to(P, { y: ground, duration: 0.22, ease: "power2.in" }, 0.78);
squash(P, 1.0, 0.3);
tl.to(rev, { p: 1, duration: 0.8, ease: "swing" }, 1.05).to(P, { w: 31, h: 31, duration: 0.8, ease: "swing" }, 1.05);
tl.to("#line", { x: 960 - lineW / 2, duration: 0.8, ease: "swing" }, 1.05);
tl.set(rev, { on: 0 }, 1.9).set(P, { a: aLine, b: aLine, k: 1 }, 1.9); P._at = aLine;
tl.to(P, { sx: 1.9, sy: 1.9, duration: 0.1, ease: "power2.out" }, 2.0).to(P, { sx: 1, sy: 1, duration: 0.45, ease: "elastic.out(1.2,.4)" }, 2.1);

/* ---------- B: .ping ---------- */
$("#b1t").innerHTML = HOLE + chars("ping");
const b1 = $("#b1"), aB1 = anchor($("#b1 .hole"));
const br = b1.getBoundingClientRect();
gsap.set(b1, { x: 960 - (br.x + br.width / 2), y: 540 - (br.y + br.height / 2), scale: 3.4 });
gsap.set("#b1bg", { scale: 0.6, opacity: 0 });
gsap.set("#ms,.end,#b2,#b2b", { autoAlpha: 0 });
show("#B", 3.2, 8);
hop(P, 3.25, 0.55, aB1, "swing");
squash(P, 3.75, 0.3, "x");
type("#b1t .ch", 4.0, 0.125);
tl.to(b1, { scale: 3.15, duration: 0.2, ease: "power2.out" }, 4.75);
tl.to(b1, { x: 0, y: 0, scale: 1, duration: 0.5, ease: "snap" }, 5.0);
tl.to("#b1bg", { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(1.4)" }, 5.0);
tl.set("#b1 .hole", { background: SUN }, 5.2);
const YOU = 1748, TG = 172, TY = 906, trail = { x: 0, on: 0 };
hop(P, 5.2, 0.3, 0, "power2.in", { x: YOU, y: TY, w: 60, h: 60 });
tl.to(".end", { autoAlpha: 1, duration: 0.2 }, 5.2);
squash(P, 5.5, 0.3);
pop("#b2", 5.5, { from: { transformOrigin: "100% 0%" } });
gsap.set("#ms", { y: 60 }); tl.to("#ms", { autoAlpha: 1, y: 0, duration: 0.3, ease: "snap" }, 5.5);
const lat = { v: 0 };
tl.to(lat, { v: 42, duration: 1.0, ease: "none" }, 5.5);
tl.set(trail, { x: YOU, on: 1 }, 5.5).to(P, { x: TG, duration: 0.45, ease: "power1.in" }, 5.55).to(trail, { x: TG, duration: 0.42, ease: "power2.in" }, 5.66);
squash(P, 6.0, 0.4, "x"); pulse(6.0, TG, TY, 150);
tl.to(P, { x: YOU, duration: 0.45, ease: "power1.in" }, 6.05).to(trail, { x: YOU, duration: 0.42, ease: "power2.in" }, 6.16);
squash(P, 6.5, 0.4, "x"); pulse(6.5, YOU, TY, 150);
const bw = $("#b2a").offsetWidth + 108, bw2 = $("#b2b").offsetWidth + 108;
gsap.set("#b2", { width: bw }); tl.to("#b2", { width: bw2, duration: 0.3, ease: "back.out(1.6)" }, 6.5);
tl.set("#b2a", { autoAlpha: 0 }, 6.5).set("#b2b", { autoAlpha: 1 }, 6.5);
tl.fromTo("#b2", { scale: 1.12 }, { scale: 1, duration: 0.5, ease: "elastic.out(1,.5)", immediateRender: false }, 6.5);
tl.fromTo("#ms", { scale: 1.06, transformOrigin: "0% 100%" }, { scale: 1, duration: 0.5, ease: "elastic.out(1,.5)", immediateRender: false }, 6.5);
tl.to(P, { w: 44, h: 44, duration: 0.25, ease: "power2.out" }, 7.25).to(P, { w: 4200, h: 4200, duration: 0.5, ease: "power3.in" }, 7.5);

/* ---------- C: the name ---------- */
const buildWord = (el, w, left, top) => {
  el.innerHTML = "DARKB".split("").map((c) => `<span class="m"><span>${c}</span></span>`).join("") + '<i class="o"></i><span class="m"><span>T</span></span>';
  el.style.setProperty("--st", "125%"); el.querySelectorAll(".m>span").forEach((s) => (s.style.fontStretch = "var(--st)"));
  el.style.fontSize = "100px"; el.style.left = left + "px"; el.style.top = top + "px";
  el.style.fontSize = (100 * w) / el.getBoundingClientRect().width + "px";
  return anchor(el.querySelector(".o"));
};
const aW1 = buildWord($("#w1"), 1660, 126, 300), aW2 = buildWord($("#w2"), 1660, 126, 140);
show("#C", 8.0, 16.05);
const w1 = gsap.utils.toArray("#w1 .m>span");
gsap.set(w1, { yPercent: 115, "--st": "62%" });
tl.to(w1, { yPercent: 0, duration: 0.5, ease: "snap", stagger: 0.05 }, 8.0);
tl.to(w1, { "--st": "125%", duration: 0.6, ease: "back.out(1.6)", stagger: 0.03 }, 8.45);
tl.set(P, { fill: INK, a: aW1, b: aW1, k: 1, sx: 0, sy: 0 }, 8.0); P._at = aW1;
tl.to(P, { sx: 1, sy: 1, duration: 0.6, ease: "elastic.out(1,.55)" }, 8.45);
$("#sub").innerHTML = ["A Telegram userbot and bot,", "in one TypeScript app."].map((l) => `<div style="overflow:hidden"><div class="l">${l}</div></div>`).join("");
gsap.set("#sub", { left: 140, top: 690 }); gsap.set("#sub .l", { yPercent: 110 });
tl.to("#sub .l", { yPercent: 0, duration: 0.6, ease: "snap", stagger: 0.12 }, 9.25);
tl.to(P, { sx: 0.86, sy: 0.86, duration: 0.08 }, 10.0).to(P, { sx: 1, sy: 1, duration: 0.4, ease: "elastic.out(1.1,.45)" }, 10.08);
tl.to("#sub .l", { yPercent: 110, duration: 0.3, ease: "power2.in", stagger: 0.05 }, 11.2);

/* ---------- D: two accounts ---------- */
show("#D", 11.4, 16.05);
gsap.set("#dl", { x: -960 }); gsap.set(".side h2,.side p", { autoAlpha: 0, y: 70 });
tl.to("#dl", { x: 0, duration: 0.6, ease: "swing" }, 11.4);
tl.to(w1, { "--st": "62%", duration: 0.6, ease: "swing" }, 11.4).to("#w1", { x: 905, scale: 0.72, transformOrigin: "0% 50%", duration: 0.6, ease: "swing" }, 11.4);
tl.to(w1, { yPercent: 115, duration: 0.3, ease: "power2.in", stagger: 0.03 }, 12.1);
hop(P, 12.05, 0.45, 0, "power1.inOut", { x: 480, y: 420, w: 300, h: 300 });
tl.set(P, { fill: SUN }, 12.27);
squash(P, 12.5, 0.28);
tl.to("#dl h2", { autoAlpha: 1, y: 0, duration: 0.45, ease: "snap" }, 12.5).to("#dl p", { autoAlpha: 1, y: 0, duration: 0.45, ease: "snap" }, 12.75);
// a second dot splits off and stretches into a slash
tl.set(Q, { x: 480, y: 420, w: 230, h: 230, fill: INK, rot: 0 }, 13.4);
tl.set(Q, { op: 0 }, 0).set(Q, { op: 1 }, 13.42);
tl.to(Q, { x: 1440, duration: 0.55, ease: "swing" }, 13.42);
tl.to(P, { sx: 0.8, sy: 1.12, duration: 0.12 }, 13.4).to(P, { sx: 1, sy: 1, duration: 0.5, ease: "elastic.out(1,.4)" }, 13.55);
tl.to(Q, { w: 100, h: 410, rot: 22, y: 405, duration: 0.6, ease: "elastic.out(1,.6)" }, 14.0);
tl.to("#dr h2", { autoAlpha: 1, y: 0, duration: 0.45, ease: "snap" }, 14.0).to("#dr p", { autoAlpha: 1, y: 0, duration: 0.45, ease: "snap" }, 14.25);
tl.to(Q, { h: 3200, y: 540, duration: 0.25, ease: "power3.in" }, 15.4).to(Q, { w: 4200, duration: 0.42, ease: "power3.in" }, 15.6);

/* ---------- E: .ytdl ---------- */
const cmd = (id, pre, text) => { $(id).innerHTML = (pre || HOLE) + chars(text); return pre ? 0 : anchor($(id + " .hole")); };
const aE = cmd("#e1", "", "ytdl https://youtu.be/…");
show("#E", 16.05, 20.3); tl.set(Q, { op: 0 }, 16.05);
hop(P, 15.75, 0.35, aE, "snap");
type("#e1 .ch", 16.1, 0.022);
const rows = [["360p", "18.4mb"], ["480p", "31.7mb"], ["720p", "64.2mb"], ["1080p", "118.9mb"]];
$("#list").innerHTML = `<b style="display:block;margin-bottom:14px">Available Quality</b>` + rows.map(([q, s], i) => `<div class="row">${i === 3 ? "<i></i>" : ""}<b>${i + 1}, ${q}</b><span>${s}</span></div>`).join("");
pop("#list", 16.5, { from: { transformOrigin: "0% 0%" } });
gsap.set("#list .row", { opacity: 0, x: -30 }); gsap.set("#list .row i", { scaleX: 0 });
tl.to("#list .row", { opacity: 1, x: 0, duration: 0.3, ease: "snap", stagger: 0.0625 }, 16.6);
pop("#four", 17.25, { from: { transformOrigin: "100% 100%", y: 60 } });
tl.to("#list .row i", { scaleX: 1, duration: 0.3, ease: "snap" }, 17.3).to("#list .row:last-child", { color: INK, duration: 0.1 }, 17.32);
tl.to("#list", { x: -1300, duration: 0.35, ease: "power3.in" }, 17.75).to("#four", { x: 800, duration: 0.35, ease: "power3.in" }, 17.75).to("#e1", { y: -220, duration: 0.35, ease: "power3.in" }, 17.75);
hop(P, 17.75, 0.35, 0, "power2.inOut", { x: 215, y: 425, w: 150, h: 150 });
tl.set(Q, { op: 1, fill: WHITE, x: 215, y: 625, w: 0, h: 0, rot: 0 }, 17.95).to(Q, { w: 150, h: 150, duration: 0.2, ease: "back.out(2)" }, 17.95);
const bar = (d, t, dur, ease) => tl.to(d, { w: 1640, x: 960, duration: dur, ease }, t);
bar(P, 18.12, 0.75, "power2.inOut"); bar(Q, 18.12, 0.6, "power1.inOut");
const top = document.createElement("div"); top.style.cssText = "position:absolute;inset:0;color:" + INK; $("#stage").append(top); top.append($("#bl1"), $("#bl2"));
gsap.set(".blab", { left: 210, clipPath: "inset(-10% 100% -10% 0%)" });
tl.to(".blab", { clipPath: "inset(-10% 0% -10% 0%)", duration: 0.45, ease: "none" }, 18.22);
tl.to([P, Q], { y: 525, duration: 0.18, ease: "power3.in" }, 19.0).to(".blab", { opacity: 0, duration: 0.08 }, 19.0);
tl.set(Q, { op: 0 }, 19.18).set(P, { r: 75 }, 19.17).to(P, { w: 1200, h: 704, y: 540, r: 48, duration: 0.3, ease: "back.out(1.5)" }, 19.18);
// the player: hills at night, and the dot is the play button, then the moon
$("#film").innerHTML = `<svg viewBox="0 0 1200 704"><rect width="1200" height="704" fill="#10294a"/>
${(() => { const r = mulberry(7); let s = ""; for (let i = 0; i < 46; i++) s += `<circle cx="${r() * 1200}" cy="${r() * 380}" r="${1.5 + r() * 3}" fill="#fff" opacity="${0.35 + r() * 0.6}"/>`; return s; })()}
<path id="hi1" d="M-100 520 Q80 330 280 470 T660 420 T1040 470 T1500 400 V800 H-100Z" fill="#1b5c9e"/>
<path id="hi2" d="M-200 600 Q60 430 330 570 T820 540 T1300 560 T1800 520 V800 H-200Z" fill="#1a8fe3"/>
<path id="hi3" d="M-100 690 Q200 560 520 650 T1100 610 T1600 650 V800 H-100Z" fill="#0a1c36"/>
<rect x="60" y="634" width="1080" height="12" rx="6" fill="#fff" opacity=".3"/><rect id="seekb" x="60" y="634" width="0" height="12" rx="6" fill="#ffce1f"/></svg>`;
gsap.set("#film", { visibility: "hidden", clipPath: "circle(95px at 50% 50%)" });
tl.set("#film", { visibility: "visible" }, 19.5).set(P, { w: 190, h: 190, r: 9999 }, 19.5);
tl.set("#film", { background: SUN }, 0);
gsap.set("#film svg", { clipPath: "circle(0px at 50% 50%)" }); gsap.set("#film", { clipPath: "none" });
tl.to("#film svg", { clipPath: "circle(720px at 50% 50%)", duration: 0.35, ease: "power2.out" }, 19.5);
const tri = { s: 0 };
tl.to(tri, { s: 1.35, duration: 0.3, ease: "back.out(2)" }, 19.52).to(tri, { s: 0, duration: 0.15, ease: "power2.in" }, 20.0);
squash(P, 20.0, 0.2);
tl.to(P, { y: 350, x: 1180, w: 150, h: 150, duration: 0.9, ease: "power2.inOut" }, 20.05);
tl.to("#hi1", { x: -60, duration: 1.4, ease: "none" }, 20).to("#hi2", { x: -150, duration: 1.4, ease: "none" }, 20).to("#hi3", { x: -300, duration: 1.4, ease: "none" }, 20).to("#seekb", { attr: { width: 520 }, duration: 1.2, ease: "none" }, 20);

/* ---------- F: .manga ---------- */
const ht = { p: 0, on: 0 };
tl.set("#E", { visibility: "visible" }, 20.3).set("#E,#film", { visibility: "hidden" }, 21.0);
tl.set(ht, { on: 1 }, 20.5).to(ht, { p: 1, duration: 0.5, ease: "power1.in" }, 20.5).set(ht, { on: 0 }, 21.01);
gsap.set("#F", { background: FOG }); show("#F", 21.0, 25.0);
const aF = cmd("#f1", "", "manga midnight");
hop(P, 20.95, 0.35, aF, "snap"); tl.to(P, { fill: SUN, duration: 0.1 }, 21);
tl.to("#f1 .hole", { duration: 0.01 }, 21);
type("#f1 .ch", 21.1, 0.03);
const S = `stroke="${INK}" stroke-width="7"`;
const dots = (id, r) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="7" cy="7" r="${r}" fill="${INK}"/></pattern>`;
const burst = (cx, cy, r0, n, seed) => { const r = mulberry(seed); let s = ""; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + r() * 0.05, q = r0 * (0.85 + r() * 0.5), w = 0.012 + r() * 0.022; s += `M${cx + Math.cos(a) * q} ${cy + Math.sin(a) * q}L${cx + Math.cos(a - w) * 800} ${cy + Math.sin(a - w) * 800}L${cx + Math.cos(a + w) * 800} ${cy + Math.sin(a + w) * 800}Z`; } return `<path d="${s}" fill="${INK}"/>`; };
const sfx = (t, x, y, s, rot, f = INK, st = "#fff") => `<text x="${x}" y="${y}" font-family="Dela" font-size="${s}" fill="${f}" stroke="${st}" stroke-width="10" paint-order="stroke" transform="rotate(${rot} ${x} ${y})">${t}</text>`;
const skyline = (y, seed, f = INK) => { const r = mulberry(seed); let s = "", x = -10; while (x < 480) { const w = 26 + r() * 46, h = 40 + r() * 150; s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h + 300}" fill="${f}"/>`; for (let k = 0; k < 5; k++) if (r() > 0.45) s += `<rect x="${x + 8 + (k % 2) * 14}" y="${y - h + 14 + k * 20}" width="8" height="10" fill="#fff"/>`; x += w; } return s; };
const panel = (i, x, y, w, h, inner, bg = "#fff") => `<clipPath id="c${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${i})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${inner}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" ${S}/>`;
const eye = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-90 6 Q-20 -62 86 -22 L96 -34 Q-24 -92 -104 2Z" fill="${INK}"/><circle cx="4" cy="6" r="36" fill="${INK}"/><circle cx="16" cy="-8" r="11" fill="#fff"/><path d="M-60 42 Q0 62 70 34" stroke="${INK}" stroke-width="6" fill="none"/><path d="M-100 -58 Q0 -118 104 -72" stroke="${INK}" stroke-width="12" fill="none"/></g>`;
const cat = (x, y, s, f = INK) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><path d="M-46 0 Q-56 -70 -26 -92 L-34 -132 L-10 -112 L14 -112 L36 -134 L32 -92 Q62 -60 50 0Z"/><path d="M48 -6 Q104 -16 92 -72" fill="none" stroke="${f}" stroke-width="15" stroke-linecap="round"/><circle cx="-8" cy="-84" r="6" fill="${SUN}"/><circle cx="18" cy="-84" r="6" fill="${SUN}"/></g>`;
const bubble = (x, y, w, h) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#fff" ${S}/>` + [-1, 0, 1].map((k) => `<circle cx="${x + k * 26}" cy="${y}" r="8" fill="${INK}"/>`).join("");
let pid = 0; const pn = (...a) => panel(++pid, ...a);
const pages = [
  pn(24, 24, 422, 612, `<rect width="470" height="660" fill="${INK}"/><circle cx="310" cy="210" r="118" fill="${SUN}"/>${skyline(520, 3, "#2b3140")}${cat(140, 640, 1.7, "#fff")}`),
  pn(24, 24, 422, 250, `<rect width="470" height="300" fill="url(#ht1)"/>${skyline(250, 11)}`) + pn(24, 292, 200, 344, eye(130, 470, 0.95)) + pn(242, 292, 204, 344, burst(344, 460, 60, 60, 5) + cat(344, 500, 0.7)),
  pn(24, 24, 422, 392, burst(240, 220, 110, 90, 9) + sfx("ドン", 96, 290, 150, -10)) + pn(24, 434, 422, 202, `<rect y="430" width="470" height="220" fill="url(#ht2)"/>${bubble(160, 535, 100, 58)}${cat(360, 636, 1.0)}`),
  pn(24, 24, 202, 300, bubble(125, 110, 78, 50) + cat(110, 324, 1.0)) + pn(244, 24, 202, 300, `<rect width="470" height="400" fill="${INK}"/>${eye(345, 180, 0.8).replaceAll(INK, "#fff").replace('r="11" fill="#fff"', `r="11" fill="${INK}"`)}`) + pn(24, 342, 422, 294, `<circle cx="235" cy="500" r="190" fill="url(#ht2)"/>${skyline(610, 21)}`),
  pn(24, 24, 422, 180, eye(240, 128, 1.05)) + pn(24, 222, 422, 414, `<rect y="200" width="470" height="460" fill="${INK}"/>${sfx("ゴゴ", 60, 380, 130, 6, SUN, INK)}${sfx("ゴ", 280, 560, 150, -8, "#fff", INK)}`),
  pn(24, 24, 422, 612, `<circle cx="235" cy="300" r="240" fill="url(#ht1)"/><circle cx="235" cy="300" r="150" fill="${SUN}"/><path d="M-20 520 Q235 420 500 520 V700 H-20Z" fill="${INK}"/>${cat(230, 480, 1.25)}`),
];
$("#pages").innerHTML = pages.map((p) => `<div class="page"><svg viewBox="0 0 470 660"><defs>${dots("ht1", 2.6)}${dots("ht2", 4.4)}</defs>${p}</svg></div>`).join("");
const pg = gsap.utils.toArray(".page"), rr = [-4, 2.5, -2, 3, -3, 2];
gsap.set(pg, { x: 2100, y: 340, rotation: 28 });
pg.forEach((p, i) => tl.to(p, { x: 140 + i * 234, y: 300 + (i % 2) * 24, rotation: rr[i], duration: 0.42, ease: "snap" }, 21.5 + i * 0.125));
pg.forEach((p, i) => tl.to(p, { x: 300 + (5 - i) * 11, y: 272 + (5 - i) * 9, rotation: 0, duration: 0.45, ease: "swing" }, 22.75 + (5 - i) * 0.02));
tl.to(pg, { scale: 0.95, duration: 0.07, ease: "power2.out" }, 23.25).to(pg, { scale: 1, duration: 0.4, ease: "elastic.out(1,.5)" }, 23.33);
gsap.set("#pdf .n,#pdf .s", { autoAlpha: 0, x: -60 });
hop(P, 22.9, 0.35, 0, "power3.in", { x: 770, y: 890, w: 230, h: 230 });
tl.set("#f1 .hole", { background: SUN }, 22.92);
squash(P, 23.25, 0.25);
const badge = { s: 0 }; tl.to(badge, { s: 1, duration: 0.3, ease: "back.out(2)" }, 23.25).to(badge, { s: 0, duration: 0.15, ease: "power2.in" }, 24.35);
tl.to("#pdf .n,#pdf .s", { autoAlpha: 1, x: 0, duration: 0.4, ease: "snap", stagger: 0.15 }, 23.3);
tl.to(P, { w: 180, h: 180, duration: 0.15, ease: "power2.out" }, 24.35).to(P, { w: 3400, h: 3400, duration: 0.45, ease: "power3.in" }, 24.5).set(P, { fill: SKY }, 24.5);

/* ---------- G: .scrambled ---------- */
show("#G", 24.95, 28.55);
const aG = cmd("#g1", "", "scrambled");
tl.set(P, { fill: SUN, a: aG, b: aG, k: 1, sx: 0, sy: 0 }, 24.95).to(P, { sx: 1, sy: 1, duration: 0.3, ease: "back.out(3)" }, 24.96); P._at = aG;
type("#g1 .ch", 25.0, 0.03);
gsap.set("#guess", { autoAlpha: 0, y: 40 }); tl.to("#guess", { autoAlpha: 1, y: 0, duration: 0.35, ease: "snap" }, 25.25);
const L = "lemon", sx = (i) => 225 + i * 300, orders = ["nolem", "loнem", "lenom", "lemon"].map((s) => s.replace("н", "n"));
$("#tiles").innerHTML = [...L].map((c) => `<div class="tile" data-c="${c}">${c === "o" ? '<i style="width:150px;height:150px;border-radius:50%"></i>' : `<span>${c}</span>`}</div>`).join("");
const tile = Object.fromEntries([...L].map((c) => [c, $(`.tile[data-c=${c}]`)])), aO = anchor(tile.o.firstChild);
[...orders[0]].forEach((c, i) => { gsap.set(tile[c], { x: sx(i), y: -340, rotation: (i % 2 ? 1 : -1) * 14 }); tl.to(tile[c], { y: 560, rotation: 0, duration: 0.45, ease: "bounce.out" }, 25.3 + i * 0.05); });
hop(P, 25.45, 0.3, aO, "power2.in"); tl.set("#g1 .hole", { background: SUN }, 25.47);
squash(P, 25.75, 0.25);
[26.0, 26.5, 27.0].forEach((t, n) => {
  const A = orders[n], B = orders[n + 1]; let up = true;
  [...A].forEach((c, i) => { const j = B.indexOf(c); if (i === j) return;
    const d = up ? -185 : 40; up = false;
    tl.to(tile[c], { x: sx(j), duration: 0.38, ease: "power2.inOut" }, t - 0.2);
    tl.to(tile[c], { y: 560 + d, rotation: d < 0 ? 12 : -5, duration: 0.19, ease: "power2.out" }, t - 0.2).to(tile[c], { y: 560, rotation: 0, duration: 0.19, ease: "power2.in" }, t - 0.01);
    tl.to(tile[c], { scaleY: 0.86, scaleX: 1.08, transformOrigin: "50% 100%", duration: 0.05 }, t + 0.18).to(tile[c], { scaleY: 1, scaleX: 1, duration: 0.35, ease: "elastic.out(1,.5)" }, t + 0.23);
  });
});
gsap.set("#win", { autoAlpha: 0, scale: 0.5 });
const conf = { p: 0 };
tl.set("#win", { autoAlpha: 1 }, 27.5).to("#win", { scale: 1, duration: 0.5, ease: "elastic.out(1,.5)" }, 27.5);
tl.to(conf, { p: 1, duration: 1.1, ease: "none" }, 27.5);
[...L].forEach((c, i) => tl.to(tile[c], { y: 505, duration: 0.14, ease: "power2.out" }, 27.5 + i * 0.045).to(tile[c], { y: 560, duration: 0.3, ease: "bounce.out" }, 27.64 + i * 0.045));

/* ---------- H: .list ---------- */
const col = { p: 0 };
tl.to(col, { p: 1, duration: 0.5, ease: "none" }, 28.05).set(col, { p: 0 }, 28.56);
show("#H", 28.55, 34.05);
const aH = cmd("#h1", "", "list"), aH2 = cmd("#h2", "", "install https://gist.github.com/…");
$("#h3").innerHTML = `<span class="ch" style="color:${SUN}">/</span>` + chars("addbot");
hop(P, 28.15, 0.35, aH, "snap"); type("#h1 .ch", 28.55, 0.05);
const names = ["ping", "id", "list", "start", "save", "dl", "pp", "ytdl", "manga", "scrambled", "gpp", "gname", "setvar", "update", "reboot", "install", "plugin", "remove"];
$("#wall").innerHTML = Array.from({ length: 20 }, (_, i) => `<div class="cell" style="${i > 17 ? "background:none;box-shadow:inset 0 0 0 5px #3a4150" : ""}"><span></span></div>`).join("");
const cells = gsap.utils.toArray(".cell"), spans = cells.map((c) => c.firstChild);
const big = (i) => ({ x: (i % 5) * 332, y: Math.floor(i / 5) * 190 }), small = (i) => ({ x: (i % 4) * 224, y: 12 + Math.floor(i / 4) * 130 });
cells.forEach((c, i) => { gsap.set(c, { ...big(i), scale: 0, transformOrigin: "50% 50%" }); tl.to(c, { scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 28.6 + (i % 5) * 0.06 + Math.floor(i / 5) * 0.09 + (i > 17 ? 0.6 : 0)); });
const SC = [["ᴀ","ʙ","ᴄ","ᴅ","ᴇ","ғ","ɢ","ʜ","ɪ","ᴊ","ᴋ","ʟ","ᴍ","ɴ","ᴏ","ᴘ","ǫ","ʀ","s","ᴛ","ᴜ","ᴠ","ᴡ","x","ʏ","ᴢ"]][0];
const styles = [0x1d51e, 0x1d68a, 0x1d41a, 0x1d656, 0x1d5ee, 0x1d552, 0x1d622, "sc"]; // the alphabets in plugins/utils/fancy.ts
const fancy = (s, k) => [...s].map((c) => { const n = c.charCodeAt(0) - 97; return styles[k] === "sc" ? SC[n] : String.fromCodePoint(styles[k] + n); }).join("");
const drawWall = (t) => spans.forEach((s, i) => {
  if (i > 17) return;
  const step = Math.floor((t - 28.5) * 8), settled = t > 30.25 + i * 0.012;
  const k = (step + i * 3) % 8;
  s.textContent = settled ? "." + names[i] : fancy(names[i], Math.max(0, k));
  s.style.cssText = settled ? "font:600 38px Mono;font-stretch:80%;letter-spacing:-.03em" : k === 7 ? "font:600 46px Caps" : "font:400 52px MathAlpha";
  s.style.color = !settled && (step + i) % 6 === 0 ? SUN : "#fff";
});
gsap.set("#count", { autoAlpha: 0, x: 60 });
tl.to("#count", { autoAlpha: 1, x: 0, duration: 0.4, ease: "snap" }, 29.0).to("#count", { autoAlpha: 0, x: 60, duration: 0.25, ease: "power2.in" }, 30.3);

/* ---------- I: plugins ---------- */
cells.forEach((c, i) => { tl.set(c, { transformOrigin: "0 0" }, 30.4); tl.to(c, { ...small(i), scale: 0.66, duration: 0.6, ease: "swing" }, 30.4 + (i % 5) * 0.015); });
tl.set("#h1", { autoAlpha: 0 }, 30.45); hop(P, 30.45, 0.2, aH2, "power2.out"); type("#h2 .ch", 30.6, 0.02);
$("#gist").innerHTML = `<b>Module</b>(\n  {\n    pattern: "hello",\n    fromMe: true,\n    desc: "says hi",\n  },\n  async (m) => m.send("hi")\n);`;
gsap.set("#gist", { x: 900, rotation: 10 }); tl.set("#gist", { autoAlpha: 0 }, 0).set("#gist", { autoAlpha: 1 }, 30.9);
tl.to("#gist", { x: 0, rotation: 0, duration: 0.5, ease: "back.out(1.3)" }, 31.0);
const slot = (i) => { const s = small(i); return { x: 140 + s.x + 103, y: 250 + s.y + 56 }; };
const gr = { x: 1060 + 360, y: 262 + $("#gist").offsetHeight / 2 }, s18 = slot(18), s19 = slot(19);
tl.to("#gist", { scale: 1.05, duration: 0.2, ease: "power2.out" }, 31.75);
tl.to("#gist", { x: s18.x - gr.x, duration: 0.4, ease: "power2.in" }, 32.0 - 0.03).to("#gist", { y: s18.y - gr.y, duration: 0.4, ease: "power3.in" }, 31.97).to("#gist", { scale: 0.27, rotation: -6, duration: 0.4, ease: "power2.in" }, 31.97).set("#gist", { autoAlpha: 0 }, 32.38);
const fill = (i, t, html, bg, fg) => { tl.set(cells[i], { background: bg, boxShadow: "none", color: fg }, t).set(spans[i], { opacity: 1 }, t); gsap.set(spans[i], { opacity: 0 }); spans[i].innerHTML = html; spans[i].style.cssText += ";font:700 38px Mono;font-stretch:80%;letter-spacing:-.03em";
  tl.fromTo(cells[i], { scale: 0.8 }, { scale: 0.66, duration: 0.5, ease: "elastic.out(1.1,.4)", immediateRender: false }, t); };
fill(18, 32.38, ".hello", SUN, INK); fill(19, 33.25, "mybot", SKY, WHITE);
$("#say").innerHTML = `<div style="overflow:hidden;padding-bottom:.12em"><div id="sy1">hello installed.</div></div><div style="overflow:hidden;padding-bottom:.12em"><div id="sy2">mybot installed.</div></div>`;
gsap.set("#say", { top: 640 }); gsap.set("#sy1,#sy2", { yPercent: 125 });
tl.to("#sy1", { yPercent: 0, duration: 0.4, ease: "snap" }, 32.4).to("#sy2", { yPercent: 0, duration: 0.4, ease: "snap" }, 33.25);
tl.set("#h2", { autoAlpha: 0 }, 32.8).set(P, { op: 0 }, 32.8); type("#h3 .ch", 32.85, 0.04);
tl.set(Q, { op: 1, fill: SUN, x: s18.x, y: s18.y, w: 206, h: 112, r: 20 }, 33.75).to(Q, { w: 3900, h: 3900, r: 1950, duration: 0.42, ease: "power3.in" }, 33.76);
tl.set(Q, { op: 0, r: 9999 }, 34.2);

/* ---------- J: login ---------- */
show("#J", 34.18);
$("#qtxt h2").innerHTML = `<div style="overflow:hidden;padding:.05em 0"><div id="q1">Scan<i class="hole" style="margin-left:.05em"></i></div></div><div style="overflow:hidden;padding:.05em 0 .1em"><div id="q2">You’re in.</div></div>`;
const aQ = anchor($("#q1 .hole"));
gsap.set("#q1,#q2", { yPercent: 125 }); gsap.set("#stat span", { autoAlpha: 0 });
tl.to("#q1", { yPercent: 0, duration: 0.45, ease: "snap" }, 34.3);
tl.set(P, { op: 1, fill: INK, a: aQ, b: aQ, k: 1, sx: 0, sy: 0 }, 34.6).to(P, { sx: 1, sy: 1, duration: 0.4, ease: "elastic.out(1.2,.4)" }, 34.61); P._at = aQ;
tl.to("#st1", { autoAlpha: 1, duration: 0.2 }, 34.75);
const qx = { p: 0, x: 1050, y: 170, s: 730, beam: -1, on: 0 };
tl.set(qx, { on: 1 }, 34.18).to(qx, { p: 1, duration: 1.0, ease: "none" }, 34.2);
tl.set(Q, { op: 1, fill: WHITE, x: 1415, y: 130, w: 0, h: 18 }, 35.3).to(Q, { w: 860, duration: 0.2, ease: "snap" }, 35.3);
tl.to(Q, { y: 940, duration: 0.5, ease: "power2.inOut" }, 35.5).to(Q, { w: 0, duration: 0.2, ease: "power2.in" }, 36.0).set(Q, { op: 0 }, 36.2);
tl.set("#st1", { autoAlpha: 0 }, 36.25).set("#st2", { autoAlpha: 1 }, 36.25);
tl.to("#q2", { yPercent: 0, duration: 0.45, ease: "snap" }, 36.25);

/* ---------- K: run it ---------- */
$("#term").innerHTML = ["git clone …/Darkbot", "npm install", "npm run dev"].map((s, i) => `<div><em class="t${i}">&gt; </em>${`<span class="g${i}">${chars(s)}</span>`}</div>`).join("") + `<div id="lg1" style="opacity:.6">Bot is starting...</div><div id="lg2"><em>Bot is ready</em><i class="hole" style="margin-left:.12em"></i></div>`;
const aT = anchor($("#lg2 .hole"));
gsap.set("#term", { y: 1000 }); tl.to("#term", { y: 0, duration: 0.55, ease: "snap" }, 37.35).to("#qtxt,#stat", { autoAlpha: 0, duration: 0.01 }, 37.7);
tl.to(P, { sx: 0, sy: 0, duration: 0.2, ease: "power2.in" }, 37.2);
gsap.set("#term em[class^=t],#lg1,#lg2", { opacity: 0 });
[37.75, 38.25, 38.75].forEach((t, i) => { tl.set(`.t${i}`, { opacity: 1 }, t); type(`.g${i} .ch`, t + 0.04, 0.02); });
tl.set("#lg1", { opacity: 0.6 }, 39.25).set("#lg2", { opacity: 1 }, 39.75);
tl.set(P, { fill: SUN, a: aT, b: aT, k: 1, sx: 0, sy: 0 }, 39.74).to(P, { sx: 1, sy: 1, duration: 0.4, ease: "elastic.out(1.4,.35)" }, 39.75); P._at = aT;

/* ---------- L: end card ---------- */
tl.to(P, { sx: 1.6, sy: 1.6, duration: 0.2, ease: "power2.out" }, 40.2);
gsap.set("#url>*", { autoAlpha: 0, y: 50 });
tl.to("#term", { y: 1000, duration: 0.4, ease: "power3.in" }, 40.25);
hop(P, 40.3, 0.4, aW2, "power2.inOut"); tl.set(P, { sx: 1, sy: 1 }, 40.42).set(P, { fill: INK }, 40.5);
squash(P, 40.7, 0.18);
const w2 = gsap.utils.toArray("#w2 .m>span"); gsap.set(w2, { yPercent: 115, "--st": "125%" });
tl.to(w2, { yPercent: 0, duration: 0.55, ease: "snap", stagger: { each: 0.05, from: 5 } }, 40.6);
tl.to(qx, { x: 1396, y: 566, s: 372, duration: 0.6, ease: "swing" }, 40.3);
tl.to("#url>*", { autoAlpha: 1, y: 0, duration: 0.45, ease: "snap", stagger: 0.25 }, 41.0);
const iris = { r: 1200, on: 0 };
tl.set(iris, { on: 1 }, 43.0).to(iris, { r: 48, duration: 0.55, ease: "power3.inOut" }, 43.0);
tl.set(P, { op: 0 }, 43.5);
tl.set(P, { op: 1, fill: SUN, a: 0, b: 0, x: 960, y: 540, w: 96, h: 96, sx: 1, sy: 1 }, 43.55).set("#J", { visibility: "hidden" }, 43.55).set(qx, { on: 0 }, 43.55);
squash(P, 43.75, 0.22);
tl.to(P, { sx: 0, sy: 0, duration: 0.14, ease: "power3.in" }, 44.2);
tl.set({}, {}, DURATION);

/* ---------- drawing that is easier by hand ---------- */
const cv = $("#fx"), g = cv.getContext("2d");
const circle = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); };
const drawHalftone = () => {
  const s = 64, R = s * 0.74; g.fillStyle = FOG; g.beginPath();
  for (let j = -1; j < 21; j++) for (let i = -1; i < 32; i++) {
    const x = i * s + (j % 2 ? s / 2 : 0), y = j * s * 0.87, d = (x + y * 0.35) / 2300;
    const r = R * clamp(ht.p * 2.1 - d * 1.05); if (r > 0.3) circle(x, y, r);
  } g.fill();
};
const drawCols = () => { g.fillStyle = INK; for (let i = 0; i < 5; i++) { const k = clamp(col.p * 1.7 - i * 0.14); const e = 1 - Math.pow(1 - k, 4); g.fillRect(i * 384, 1080 * (1 - e), 385, 1081); } };
const cr = mulberry(42), confetti = Array.from({ length: 90 }, () => ({ a: -Math.PI * cr(), v: 700 + cr() * 1300, r: 8 + cr() * 20, c: [SUN, INK][Math.floor(cr() * 2)], x: 960 + (cr() - 0.5) * 900 }));
const g2 = $("#cf").getContext("2d");
const drawConf = () => { const g = g2, circle = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); }; g.clearRect(0, 0, 1920, 1080); const t = conf.p * 1.1; for (const c of confetti) { g.fillStyle = c.c; g.beginPath(); circle(c.x + Math.cos(c.a) * c.v * t * 0.8, 860 + Math.sin(c.a) * c.v * t + 1500 * t * t, c.r * clamp(t * 12)); g.fill(); } };
const qn = qr.size, mods = []; { const r = mulberry(5); const eyeAt = (x, y) => (x < 7 && y < 7) || (x >= qn - 7 && y < 7) || (x < 7 && y >= qn - 7);
  for (let y = 0; y < qn; y++) for (let x = 0; x < qn; x++) if (qr.data[y * qn + x] && !eyeAt(x, y)) { const c = small(Math.floor(r() * 20)); mods.push({ x, y, sx: 140 + c.x + r() * 200, sy: 250 + c.y + r() * 110, d: r() * 0.5, b: r() }); } }
const back = (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const rr2 = (x, y, w, r) => g.roundRect(x, y, w, w, r);
const drawQR = () => {
  const m = qx.s / qn; g.fillStyle = INK; const beam = Q.op && qx.p >= 1 && tl.time() < 36.25 ? Q.y : -999;
  for (const q of mods) {
    const k = clamp((qx.p - q.d) / 0.5), e = k * k * (3 - 2 * k), tx = qx.x + (q.x + 0.5) * m, ty = qx.y + (q.y + 0.5) * m;
    const x = mix(q.sx, tx, e), y = mix(q.sy, ty, e) - Math.sin(e * 3.1416) * 160 * (q.b - 0.3);
    const near = Math.max(0, 1 - Math.abs(ty - beam) / 70);
    const r = m * (mix(0.9, 0.47, e) + near * 0.16) * clamp(qx.p * 8);
    g.beginPath(); if (e > 0.98) rr2(x - r, y - r, r * 2, r * 0.75); else circle(x, y, r); g.fill();
  }
  [[0, 0], [qn - 7, 0], [0, qn - 7]].forEach(([ex, ey], i) => {
    const k = clamp((qx.p - 0.55 - i * 0.12) / 0.2); if (!k) return; const s = Math.max(0, back(k)), cx = qx.x + (ex + 3.5) * m, cy = qx.y + (ey + 3.5) * m;
    g.beginPath(); rr2(cx - 3.5 * m * s, cy - 3.5 * m * s, 7 * m * s, 1.9 * m * s); rr2(cx - 2.5 * m * s, cy - 2.5 * m * s, 5 * m * s, 1.2 * m * s); g.fill("evenodd");
    g.beginPath(); circle(cx, cy, 1.62 * m * s); g.fill();
  });
};
const drawDot = (el, d) => {
  let [x, y, w, h] = place(d); w = Math.max(0, w * d.sx); h = Math.max(0, h * d.sy);
  // squash against the floor rather than about the centre
  if (d.sy < 1 && d.sx > 1 && d.a === 0 && d.b === 0) y += (d.h - h) / 2;
  el.setAttribute("x", x - w / 2); el.setAttribute("y", y - h / 2); el.setAttribute("width", w); el.setAttribute("height", h);
  const r = Math.min(Math.min(w, h) / 2, d.r); el.setAttribute("rx", r); el.setAttribute("ry", r);
  el.setAttribute("fill", d.fill); el.setAttribute("opacity", d.op); el.setAttribute("transform", `rotate(${d.rot} ${x} ${y})`);
  return [x, y, w, h];
};
const E = { p1: $("#p1"), p2: $("#p2"), trail: $("#trail"), ring: $("#ring"), tri: $("#tri"), badge: $("#badge"), line: $("#line"), msn: $("#msn"), J: $("#J") };

window.seek = (t) => {
  tl.time(clamp(t, 0, DURATION));
  const lx = gsap.getProperty(E.line, "x");
  if (rev.on && rev.p > 0) { P.x = lx + rev.p * (lineW - 15); P.y = ground; }
  if (t > 28 && t < 34.1) drawWall(t);
  const p = drawDot(E.p1, P); drawDot(E.p2, Q);
  if (t < 4) E.line.style.clipPath = rev.p > 0 ? `inset(-20% ${Math.max(0, lineW - (p[0] - lx) + p[2] * 0.4)}px -20% 0)` : "inset(0 100% 0 0)";
  E.msn.textContent = Math.round(lat.v);
  const tw = trail.on && t < 7.2 ? Math.abs(p[0] - trail.x) : 0;
  E.trail.setAttribute("d", tw > 2 ? `M${trail.x} ${TY}L${p[0]} ${TY}` : "M0 0"); E.trail.setAttribute("stroke-width", tw > 2 ? 22 : 0); E.trail.setAttribute("opacity", 0.45);
  E.ring.setAttribute("cx", ring.x); E.ring.setAttribute("cy", ring.y); E.ring.setAttribute("r", ring.r); E.ring.setAttribute("stroke-width", ring.w); E.ring.setAttribute("opacity", ring.w > 0.1 ? 1 : 0);
  E.tri.setAttribute("transform", `translate(${p[0]} ${p[1]}) scale(${tri.s})`); E.tri.setAttribute("opacity", tri.s > 0.01 ? 1 : 0);
  E.badge.setAttribute("x", p[0]); E.badge.setAttribute("y", p[1] + 27 * badge.s); E.badge.setAttribute("font-size", 80 * badge.s || 0.01); E.badge.setAttribute("opacity", badge.s > 0.01 ? 1 : 0);
  g.clearRect(0, 0, 1920, 1080);
  if (ht.on && ht.p > 0) drawHalftone();
  if (conf.p > 0 && t < 28.56) drawConf();
  if (col.p > 0) drawCols();
  const clip = iris.on ? `circle(${iris.r}px at 960px 540px)` : "none";
  E.J.style.clipPath = clip; cv.style.clipPath = t > 42 ? clip : "none"; E.p1.style.clipPath = "none";
  $("#over").style.clipPath = iris.on && t < 43.55 ? clip : "none";
  if (qx.on) drawQR();
};
window.DURATION = DURATION;
if (new URLSearchParams(location.search).has("play")) { const t0 = performance.now(); const f = () => { window.seek(((performance.now() - t0) / 1000) % DURATION); requestAnimationFrame(f); }; f(); } else window.seek(0);
window.READY = true;
