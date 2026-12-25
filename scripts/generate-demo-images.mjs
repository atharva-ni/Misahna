// Draws the flat garment illustrations used by the demo catalogue
// (public/demo/{tshirt,sweatshirt,hoodie}-{white,beige,black}.svg).
// Run with: npm run demo-images
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "demo");
mkdirSync(out, { recursive: true });

const palettes = {
  white: { fill: "#FFFFFF", shade: "#E4DFD6", stroke: "#5E574D", rib: "#8F877B", seam: "#8F877B" },
  beige: { fill: "#CFC09F", shade: "#B4A47F", stroke: "#7F7258", rib: "#9A8B6B", seam: "#8E8063" },
  black: { fill: "#0B0B0B", shade: "#2B2B2B", stroke: "#3C3C3C", rib: "#4A4A4A", seam: "#6A6A6A" },
};

const ribLines = (x1, x2, y1, y2, step, color) => {
  let s = "";
  for (let x = x1 + step; x < x2; x += step) {
    s += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${color}" stroke-width="1.2" opacity=".55"/>`;
  }
  return s;
};

const wrap = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" fill="none" stroke-linejoin="round" stroke-linecap="round">${inner}</svg>\n`;

function tshirt(p) {
  return wrap(`
  <path d="M340 252 Q400 292 460 252 L572 286 Q602 296 614 334 L644 424 L556 452 L536 388 L536 708 Q400 716 264 708 L264 388 L244 452 L156 424 L186 334 Q198 296 228 286 Z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  <path d="M332 250 Q400 304 468 250 L460 252 Q400 292 340 252 Z" fill="${p.shade}" stroke="${p.stroke}" stroke-width="2.5"/>
  <path d="M348 262 Q400 300 452 262" stroke="${p.seam}" stroke-width="1.5" stroke-dasharray="5 5"/>
  <path d="M270 694 Q400 702 530 694" stroke="${p.seam}" stroke-width="1.5" stroke-dasharray="5 5"/>
  <path d="M166 412 L250 438 M634 412 L550 438" stroke="${p.seam}" stroke-width="1.5" stroke-dasharray="5 5"/>
  <path d="M300 640 Q306 690 300 706 M500 640 Q494 690 500 706" stroke="${p.shade}" stroke-width="10" opacity=".35"/>`);
}

function longSleeveBody(p) {
  return `
  <path d="M342 252 Q400 284 458 252 L556 282 Q600 296 612 346 L652 682 L598 690 L560 424 L560 690 L240 690 L240 424 L202 690 L148 682 L188 346 Q200 296 244 282 Z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  <path d="M148 682 L202 690 L198 726 L144 718 Z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  ${ribLines(144, 202, 686, 722, 7, p.rib)}
  <path d="M598 690 L652 682 L656 718 L602 726 Z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  ${ribLines(598, 656, 686, 722, 7, p.rib)}
  <path d="M240 690 L560 690 L560 732 Q400 738 240 732 Z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  ${ribLines(240, 560, 692, 732, 8, p.rib)}
  <path d="M286 600 Q292 660 286 686 M514 600 Q508 660 514 686" stroke="${p.shade}" stroke-width="10" opacity=".35"/>`;
}

function sweatshirt(p) {
  return wrap(`${longSleeveBody(p)}
  <path d="M334 250 Q400 300 466 250 L458 252 Q400 284 342 252 Z" fill="${p.shade}" stroke="${p.stroke}" stroke-width="2.5"/>
  <path d="M388 270 L400 292 L412 270" stroke="${p.stroke}" stroke-width="2.5"/>`);
}

function hoodie(p) {
  return wrap(`${longSleeveBody(p)}
  <path d="M322 268 C306 170 352 112 400 110 C448 112 494 170 478 268 Q400 312 322 268 Z" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  <path d="M348 254 C338 182 368 140 400 138 C432 140 462 182 452 254 Q400 290 348 254 Z" fill="${p.shade}" stroke="${p.stroke}" stroke-width="2.5"/>
  <path d="M338 246 C330 180 364 128 400 126 C436 128 470 180 462 246" stroke="${p.seam}" stroke-width="1.5" stroke-dasharray="5 5"/>
  <path d="M384 286 L381 384 M416 286 L419 392" stroke="${p.stroke}" stroke-width="3"/>
  <rect x="377" y="382" width="8" height="18" rx="2" fill="${p.stroke}"/>
  <rect x="415" y="390" width="8" height="18" rx="2" fill="${p.stroke}"/>
  <path d="M304 684 L330 566 L470 566 L496 684" fill="${p.fill}" stroke="${p.stroke}" stroke-width="3"/>
  <path d="M318 676 L340 578 M482 676 L460 578" stroke="${p.seam}" stroke-width="1.5" stroke-dasharray="5 5"/>`);
}

const garments = { tshirt, sweatshirt, hoodie };
for (const [name, draw] of Object.entries(garments)) {
  for (const [colour, p] of Object.entries(palettes)) {
    writeFileSync(join(out, `${name}-${colour}.svg`), draw(p));
  }
}
console.log("Wrote demo images to", out);
