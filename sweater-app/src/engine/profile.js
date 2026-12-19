// Quiz answers -> personality profile (style blend + colour moods + palette).

import { QUESTIONS } from '../data/quiz.js';
import { STYLES, STYLE_IDS } from '../data/styles.js';
import { COLORS, MOODS, MOOD_TONE } from '../data/colors.js';

const MOOD_IDS = Object.keys(MOODS);

export function computeProfile(answers) {
  const styleScores = Object.fromEntries(STYLE_IDS.map((s) => [s, 0]));
  const moodScores = Object.fromEntries(MOOD_IDS.map((m) => [m, 0]));
  const moodSources = Object.fromEntries(MOOD_IDS.map((m) => [m, []]));
  const settings = { occasion: 'casual', climate: 'cool' };

  for (const q of QUESTIONS) {
    if (q.type !== 'single' && q.type !== 'swatch') continue;
    const opt = q.options.find((o) => o.id === answers[q.id]);
    if (!opt) continue;
    for (const [s, pts] of Object.entries(opt.s || {})) styleScores[s] += pts;
    for (const [m, pts] of Object.entries(opt.m || {})) {
      moodScores[m] += pts;
      moodSources[m].push({ label: opt.label, pts });
    }
    Object.assign(settings, opt.set || {});
  }

  const total = Object.values(styleScores).reduce((a, b) => a + b, 0) || 1;
  const weights = Object.fromEntries(STYLE_IDS.map((s) => [s, styleScores[s] / total]));
  const ranked = [...STYLE_IDS].sort((a, b) => styleScores[b] - styleScores[a]);
  const main = ranked[0];
  const second = styleScores[ranked[1]] > 0 ? ranked[1] : ranked[0];

  const fit = answers.cut || {};
  const profile = {
    styleScores,
    weights,
    main,
    second,
    ranked,
    moodScores,
    moodSources,
    occasion: settings.occasion,
    climate: settings.climate,
    cut: fit.cut || 'unisex',
    size: fit.size || 'M',
    personal: answers.personal || {},
  };
  profile.palette = buildPalette(profile);
  return profile;
}

// Five colours: 3 from their strongest moods (in their style's tone) + 2 style neutrals.
export function buildPalette(profile) {
  const tone = STYLES[profile.main].tone;
  const moods = [...MOOD_IDS].sort((a, b) => profile.moodScores[b] - profile.moodScores[a]);
  const picked = [];

  for (const mood of moods) {
    if (picked.length === 3) break;
    const id = MOOD_TONE[mood][tone];
    if (picked.some((p) => p.id === id)) continue;
    picked.push({ id, mood });
  }

  // Balance rule: three warm (or three cool) colours feel flat, so swap the
  // third for the strongest mood colour from the other side.
  const temps = picked.map((p) => COLORS[p.id].temp);
  if (temps.every((t) => t === 'warm') || temps.every((t) => t === 'cool')) {
    const other = temps[0] === 'warm' ? 'cool' : 'warm';
    const swap = moods
      .map((mood) => ({ id: MOOD_TONE[mood][tone], mood }))
      .find((c) => COLORS[c.id].temp === other && !picked.some((p) => p.id === c.id));
    if (swap) picked[2] = { ...swap, balance: true };
  }

  const used = new Set(picked.map((p) => p.id));
  const fallback = ['cream', 'charcoal', 'oatmeal', 'white', 'black', 'grey', 'taupe'];
  const pickNeutral = (want) => {
    const id = !used.has(want) ? want : fallback.find((f) => !used.has(f));
    used.add(id);
    return id;
  };
  const neutral = pickNeutral(STYLES[profile.main].neutral);
  const contrast = pickNeutral(STYLES[profile.main].contrast);

  const roles = ['Main', 'Second', 'Accent'];
  return [
    ...picked.map((p, i) => ({ ...p, hex: COLORS[p.id].hex, name: COLORS[p.id].name, role: roles[i] })),
    { id: neutral, hex: COLORS[neutral].hex, name: COLORS[neutral].name, role: 'Neutral' },
    { id: contrast, hex: COLORS[contrast].hex, name: COLORS[contrast].name, role: 'Contrast' },
  ];
}

export function aestheticName(profile) {
  const main = STYLES[profile.main];
  if (profile.second === profile.main) return main.title;
  return `${STYLES[profile.second].adjective} ${main.title}`;
}
