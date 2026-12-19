// Personality profile -> sweater designs.
// 1. Score every option against the personality blend (+ occasion, climate, cut).
// 2. Pick the best option layer by layer, skipping combinations that don't work.
// 3. Make 3 different variations.

import {
  GARMENTS, NECKLINES, NECKLINES_FOR, SLEEVES, FITS, LENGTHS, TEXTURES, PATTERNS, BUTTONS,
  PATTERN_NOT_ON, TEXTURE_NOT_ON,
} from '../data/options.js';
import { STYLES, STYLE_IDS } from '../data/styles.js';
import { MOODS, contrast as contrastRatio, luminance } from '../data/colors.js';

function score(opt, profile) {
  let s = 0;
  for (const st of STYLE_IDS) s += 3 * profile.weights[st] * ((opt.aff || {})[st] || 0);
  s += 0.6 * ((opt.occ || {})[profile.occasion] || 0);
  s += 0.6 * ((opt.clim || {})[profile.climate] || 0);
  s += 0.6 * ((opt.cut || {})[profile.cut] || 0);
  return s;
}

function rank(table, profile, allowed = Object.keys(table)) {
  return allowed
    .map((id) => ({ id, s: score(table[id], profile) }))
    .sort((a, b) => b.s - a.s)
    .map((x) => x.id);
}

function affinity(profile, aff) {
  return STYLE_IDS.reduce((sum, st) => sum + profile.weights[st] * (aff[st] || 0), 0);
}

export function allowedNecklines(garment) {
  return NECKLINES_FOR[garment];
}
export function allowedSleeves(garment) {
  return garment === 'vest' ? ['none'] : ['full', 'balloon', 'half'];
}
export function allowedTextures(garment, fit) {
  return Object.keys(TEXTURES).filter(
    (t) => !(TEXTURE_NOT_ON[garment] || []).includes(t) && !(fit === 'fitted' && t === 'chunky'),
  );
}
export function allowedPatterns(garment) {
  return Object.keys(PATTERNS).filter((p) => !(PATTERN_NOT_ON[p] || []).includes(garment));
}

// Make any design valid again (used after the user customises something).
export function normalize(d) {
  const out = { ...d };
  if (!allowedNecklines(out.garment).includes(out.neckline)) out.neckline = allowedNecklines(out.garment)[0];
  if (!allowedSleeves(out.garment).includes(out.sleeves)) out.sleeves = allowedSleeves(out.garment)[0];
  if (!allowedTextures(out.garment, out.fit).includes(out.texture)) out.texture = out.fit === 'fitted' ? 'rib' : 'plain';
  if (!allowedPatterns(out.garment).includes(out.pattern)) out.pattern = 'solid';
  out.tipping = out.pattern === 'tipped';
  return out;
}

// pick = how to choose from a ranked list. The best design takes the top one;
// the endless feed takes one of the top few at random, favouring higher ranks.
const best = (list) => list[0];
function randomPick(rng, depth) {
  return (list) => {
    const n = Math.min(depth, list.length);
    const r = rng();
    return list[Math.min(n - 1, Math.floor(r * r * n))];
  };
}

function buildDesign(profile, force = {}, pick = best) {
  const garment = force.garment || pick(rank(GARMENTS, profile));
  const neckline = pick(rank(NECKLINES, profile, allowedNecklines(garment)));
  const sleeves = pick(rank(SLEEVES, profile, allowedSleeves(garment)).slice(0, 2));
  const fit = pick(rank(FITS, profile));
  const length = pick(rank(LENGTHS, profile));
  const texture = pick(rank(TEXTURES, profile, allowedTextures(garment, fit)));
  const patterns = rank(PATTERNS, profile, allowedPatterns(garment)).filter((p) => !(force.notPatterns || []).includes(p));
  const pattern = force.pattern || pick(patterns) || 'solid';
  const buttons = pick(rank(BUTTONS, profile));

  const palette = profile.palette.map((p) => p.hex);
  const slots = force.slots || (force.swap ? { body: 1, patA: 0, patB: 2 } : { body: 0, patA: 1, patB: 2 });

  // Contrast trims: Classic, Streetwear and Creative love a contrast collar and cuffs.
  const trimContrast = pattern === 'tipped' || affinity(profile, { classic: 2, street: 2, creative: 1, polished: 1 }) > 1.1;
  const body = palette[slots.body];
  const trim = trimContrast ? bestContrastSlot(body, palette, slots.body) : -1;

  // Streetwear / Creative: contrast sleeves on plain bodies.
  const sleeveContrast = ['solid', 'tipped'].includes(pattern) && garment !== 'vest'
    && affinity(profile, { street: 3, creative: 2, dramatic: 1 }) > 1.2;

  const bigPatterns = affinity(profile, { dramatic: 2, street: 2, creative: 1 }) > 1;

  const p = profile.personal || {};
  return normalize({
    garment,
    neckline,
    sleeves,
    fit,
    length,
    texture,
    pattern,
    patternScale: bigPatterns ? 'large' : 'small',
    buttons,
    palette,
    zones: {
      body: slots.body,
      sleeves: sleeveContrast ? slots.patA : slots.body,
      trim,
      patA: pattern === 'clouds' ? lightestSlot(palette, slots.body) : slots.patA,
      patB: slots.patB,
    },
    tipping: pattern === 'tipped',
    text: p.text || '',
    number: p.number || '',
    pet: p.pet || null,
    font: STYLES[profile.main].font,
    size: profile.size,
    cut: profile.cut,
  });
}

function bestContrastSlot(base, palette, skip) {
  let best = -1;
  let bestC = 0;
  palette.forEach((hex, i) => {
    if (i === skip) return;
    const c = contrastRatio(base, hex);
    if (c > bestC) {
      bestC = c;
      best = i;
    }
  });
  return best;
}

function lightestSlot(palette, skip) {
  let best = 0;
  palette.forEach((hex, i) => {
    if (i !== skip && luminance(hex) > luminance(palette[best])) best = i;
  });
  return best === skip ? 3 : best;
}

export function generateDesigns(profile) {
  const first = buildDesign(profile);
  const garments = rank(GARMENTS, profile).filter((g) => g !== first.garment);
  const second = buildDesign(profile, { garment: garments[0], notPatterns: [first.pattern] });
  const third = buildDesign(profile, { garment: first.garment, notPatterns: [first.pattern, second.pattern], swap: true });
  return [first, second, third];
}

// Endless feed ("doomscroll"): more designs for the same person, each one
// still built from their scores, just not always the top pick.
const SLOT_ORDERS = [
  { body: 0, patA: 1, patB: 2 }, { body: 1, patA: 0, patB: 2 }, { body: 0, patA: 2, patB: 1 },
  { body: 3, patA: 0, patB: 1 }, { body: 2, patA: 0, patB: 3 }, { body: 4, patA: 0, patB: 3 },
  { body: 1, patA: 3, patB: 0 },
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function feedDesigns(profile, start, count) {
  const out = [];
  for (let i = start; i < start + count; i++) {
    const rng = mulberry32(i * 7919 + 17);
    const slots = SLOT_ORDERS[Math.floor(rng() * SLOT_ORDERS.length)];
    out.push(buildDesign(profile, { slots }, randomPick(rng, 4)));
  }
  return out;
}

// ---------- explanations ----------

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function explain(design, profile) {
  const reasons = [];
  const main = STYLES[profile.main];

  // Colours: name, meaning, and the answer that put it there.
  profile.palette.slice(0, 3).forEach((c) => {
    const mood = MOODS[c.mood];
    const src = [...(profile.moodSources[c.mood] || [])].sort((a, b) => b.pts - a.pts)[0];
    const because = src ? ` You picked “${src.label}”.` : '';
    const balance = c.balance ? ' Added to balance the palette.' : '';
    reasons.push({
      kind: 'colour',
      hex: c.hex,
      text: `${c.name}: ${mood.family.toLowerCase()} often feels like ${mood.meaning}.${because}${balance}`,
    });
  });

  const g = GARMENTS[design.garment];
  const n = NECKLINES[design.neckline];
  const shape = [g.why, design.garment === 'hoodie' || design.garment === 'quarterzip' ? null : n.why, FITS[design.fit].why]
    .filter(Boolean)
    .join(', ');
  reasons.push({ kind: 'shape', text: `${cap(shape)}. It suits their ${main.name} side: ${main.about.charAt(0).toLowerCase()}${main.about.slice(1)}` });

  reasons.push({ kind: 'knit', text: `${cap(TEXTURES[design.texture].why)} with ${PATTERNS[design.pattern].why}.` });

  if (profile.climate === 'mild') reasons.push({ kind: 'climate', text: 'Kept light and breathable for mild winters.' });
  if (profile.climate === 'cold') reasons.push({ kind: 'climate', text: 'Made warm and cosy for proper cold.' });
  if (design.pet) reasons.push({ kind: 'personal', text: `${design.pet.name || 'Their pet'} gets a spot on the chest, because the best things in life are furry.` });

  return reasons;
}

export function quoteFor(profile) {
  const q = STYLES[profile.main].quotes;
  const seed = Object.values(profile.moodScores).reduce((a, b) => a + b, 0);
  return q[seed % q.length];
}

export function relatableLines(profile) {
  const lines = [...STYLES[profile.main].lines.slice(0, 2)];
  if (profile.second !== profile.main) lines.push(STYLES[profile.second].lines[0]);
  else lines.push(STYLES[profile.main].lines[2]);
  return lines;
}
