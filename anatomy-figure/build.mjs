// Contactless payment: a card hovering over a terminal, built with the anatomy kit.
import { writeFileSync } from "node:fs";
import * as k from "/home/claude/skills/anatomy/kit/iso-kit.mjs";

const WIDTH = 600, HEIGHT = 420;
const PLATE = { x: -140, y: -100, w: 280, d: 200, r: 8 };
const PLATE_H = 10, FOOT_H = 5;
const BODY = { x: -42, y: -80, w: 84, d: 156, r: 12 };
const LOW_H = 22, UP_H = 10, TOP = LOW_H + UP_H;
const SCREEN = { x: -32, y: -66, w: 64, d: 46, r: 3 };
const CARD = { x: -43, y: -70, w: 86, d: 54, r: 3.5 };
const CARD_Z = TOP + 30, CARD_H = 1.6, CARD_TOP = CARD_Z + CARD_H;
const CHIP = { x: CARD.x + 10, y: CARD.y + 16, w: 12, d: 10, r: 1.6 };
const FIELD = [0, -43];

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), ...k.boxCorners(CARD, CARD_Z, CARD_TOP + 2)],
  WIDTH, HEIGHT, { pad: 28, azimuth: 40 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

function counter() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: -120, y: PLATE.y + PLATE.d - 16, w: 240, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  // rubber mat under the terminal
  const mat = { x: -58, y: -94, w: 116, d: 186, r: 10 };
  out.push(S(k.slabOf(mat, 0, 1.2, P, 6, 0.3), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(mat, 4), 1.2, P, 6), { tone: "faint" }));
  return out.join("");
}

function terminal() {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(BODY, 2), 1.2, 0.1, P)}" style="filter:blur(5px)"/>`];
  out.push(S(k.slabOf(BODY, 1.2, LOW_H - 1.2, P, 10, 1.2), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BODY, 0), 12, P, 10), { tone: "faint" }));
  const upper = k.insetPlan(BODY, 4);
  out.push(S(k.slabOf(upper, LOW_H, UP_H, P, 10, 1), { tone: "mid" }));
  // screen bezel and glass
  out.push(S(k.slabOf(SCREEN, TOP, 0.6, P, 3), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(SCREEN, 3), TOP + 0.6, P, 3), { tone: "faint" }));
  // contactless mark on the glass: three arcs from a dot
  for (const r of [6, 10, 14]) {
    const arc = [];
    for (let a = -0.7; a <= 0.71; a += 0.1) arc.push([FIELD[0] + Math.sin(a) * r, FIELD[1] + 4 - Math.cos(a) * r, TOP + 0.7]);
    out.push(L(k.polyline ? k.polyline(arc, P) : "M" + arc.map((p) => at(p).join(" ")).join(" L"), { tone: "hi" }));
  }
  out.push(D([at([FIELD[0], FIELD[1] + 4, TOP + 0.7])], { size: 0.6, tone: "hi" }));
  // status LEDs above the screen, the first one lit
  const leds = [-18, -6, 6, 18].map((x) => [x, BODY.y + 8, TOP]);
  out.push(D(leds.slice(1).map(at), { size: 0.7, tone: "lo" }));
  out.push(D([at(leds[0])], { size: 0.9, tone: "lit" }));
  // keypad: 3 x 4 keys
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    const key = { x: -27 + col * 19, y: -10 + row * 15, w: 16, d: 11, r: 2 };
    out.push(S(k.slabOf(key, TOP, 2, P, 3, 0.4), { tone: "mid" }));
  }
  // green / red keys on the bottom row edge
  out.push(D([at([-19, 54, TOP]), at([19, 54, TOP])], { size: 0.5, tone: "lo" }));
  // receipt slot at the back
  out.push(L(k.lineOnTop([-24, BODY.y + 3], [24, BODY.y + 3], LOW_H, P), { tone: "lo" }));
  out.push(D([at([BODY.x + 6, BODY.y + 6, LOW_H]), at([BODY.x + BODY.w - 6, BODY.y + 6, LOW_H])], { size: 0.4 }));
  return out.join("");
}

function field(phase = 0.35) {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const t = (i / 4 + phase) % 1;
    const z = TOP + 2 + t * (CARD_Z - TOP - 4);
    const r = 12 + t * 26;
    out.push(`<g style="opacity:${(1 - t).toFixed(2)}">${L(k.ring(FIELD[0], FIELD[1], r, z, P, 48), { tone: "hi" })}</g>`);
  }
  return out.join("");
}

function card() {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(CARD, 6), TOP + 0.7, 0.1, P)}" style="filter:blur(6px);opacity:.6"/>`];
  out.push(S(k.slabOf(CARD, CARD_Z, CARD_H, P, 4, 0.3), { tone: "mid" }));
  // antenna coil: three turns just inside the edge
  for (const inset of [4, 6.5, 9]) out.push(L(k.planOutline(k.insetPlan(CARD, inset), CARD_TOP, P, 3), { tone: "hi" }));
  // chip with its contact pads
  out.push(S(k.slabOf(CHIP, CARD_TOP, 0.6, P, 3), { tone: "hi", lit: true }));
  out.push(L(k.lineOnTop([CHIP.x + 4, CHIP.y], [CHIP.x + 4, CHIP.y + CHIP.d], CARD_TOP + 0.6, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([CHIP.x + 8, CHIP.y], [CHIP.x + 8, CHIP.y + CHIP.d], CARD_TOP + 0.6, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([CHIP.x, CHIP.y + 5], [CHIP.x + CHIP.w, CHIP.y + 5], CARD_TOP + 0.6, P), { tone: "lo" }));
  // card number as dots
  const nums = [];
  for (let g = 0; g < 4; g++) for (let d = 0; d < 4; d++) nums.push(at([CARD.x + 10 + g * 18 + d * 3, CARD.y + 40, CARD_TOP]));
  out.push(D(nums, { size: 0.45, tone: "lo" }));
  return out.join("");
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A bank card held above a payment terminal. The terminal's radio field rises from the screen and reaches the coil inside the card, which powers the chip.",
  body: [counter(), terminal(), `<g data-part="field">${field()}</g>`, card()],
});

const body = k.plateHtml({
  fig: "Fig 1", title: "Contactless payment", hint: "The field powers the chip",
  readout: "field 13.56 MHz · card powered",
  keys: [{ mark: "lit", label: "The chip: the part the field wakes up" }, { mark: "raised", label: "Antenna coil: three turns inside the card" }],
  caption: "The terminal's coil makes a radio field. Hold the card within a few centimetres and that field induces a current in the card's coil, enough to power the chip without a battery.",
  body: `<div class="iso-stage">${svg}</div>`,
});

// Cutaway draft palette: deep teal ground, bone lines, amber for the one lit part
const CUTAWAY = `<style>.iso{--anatomy-page:#072a2f;--anatomy-card:#0b3a40;--anatomy-paper:#0b3a40;--anatomy-face:#0f4a52;--anatomy-top:#0e444b;
--anatomy-shade-0:#082f34;--anatomy-shade-1:#09343a;--anatomy-shade-2:#0a383e;--anatomy-shade-3:#0b3d43;--anatomy-lit-top:#ffb020;--anatomy-lit-shade:#d48a0c;
--anatomy-hi:#e8f3ee;--anatomy-mid:#8fb3ad;--anatomy-lo:#4f7a76;--anatomy-faint:#2c5a5e;--anatomy-lit:#ffb020;--anatomy-dot:#e8f3ee;--anatomy-strong:#e8f3ee;--anatomy-text:#b9cfcb;--anatomy-muted:#8fb3ad;--anatomy-halo:#03161a}</style>`;

const plain = k.pageHtml({ title: "Contactless payment", theme: "dark", body });
writeFileSync("/home/claude/work/tap-figure/tap.html", plain);
writeFileSync("/home/claude/work/tap-figure/tap-cutaway.html", plain.replace("</head>", CUTAWAY + "</head>"));
console.log("wrote tap.html, tap-cutaway.html");
