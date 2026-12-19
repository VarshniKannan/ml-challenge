// Colour library, colour meanings (moods) and colour maths helpers.

export const COLORS = {
  red: { name: 'Red', hex: '#C2272F', temp: 'warm' },
  burgundy: { name: 'Burgundy', hex: '#6E1F2C', temp: 'warm' },
  rose: { name: 'Rose', hex: '#D98C95', temp: 'warm' },
  rust: { name: 'Rust', hex: '#A4502A', temp: 'warm' },
  tomato: { name: 'Tomato', hex: '#D9482B', temp: 'warm' },
  peach: { name: 'Peach', hex: '#F4B88E', temp: 'warm' },
  terracotta: { name: 'Terracotta', hex: '#C0643F', temp: 'warm' },
  orange: { name: 'Orange', hex: '#E8742A', temp: 'warm' },
  butter: { name: 'Butter', hex: '#F3DE8A', temp: 'warm' },
  mustard: { name: 'Mustard', hex: '#C9982A', temp: 'warm' },
  yellow: { name: 'Sunshine', hex: '#F2C230', temp: 'warm' },
  mint: { name: 'Mint', hex: '#BFE0CF', temp: 'cool' },
  sage: { name: 'Sage', hex: '#A3B18A', temp: 'cool' },
  forest: { name: 'Forest', hex: '#2F4A3A', temp: 'cool' },
  emerald: { name: 'Emerald', hex: '#1F7A55', temp: 'cool' },
  teal: { name: 'Teal', hex: '#2F7A78', temp: 'cool' },
  olive: { name: 'Olive', hex: '#6B7045', temp: 'cool' },
  sky: { name: 'Sky Blue', hex: '#A9C6DE', temp: 'cool' },
  denim: { name: 'Denim', hex: '#5F7C9B', temp: 'cool' },
  navy: { name: 'Navy', hex: '#22304A', temp: 'cool' },
  cobalt: { name: 'Cobalt', hex: '#2747A8', temp: 'cool' },
  cornflower: { name: 'Cornflower', hex: '#6C8FD6', temp: 'cool' },
  lilac: { name: 'Lilac', hex: '#C8B6DB', temp: 'cool' },
  mauve: { name: 'Mauve', hex: '#9C7A8E', temp: 'cool' },
  plum: { name: 'Plum', hex: '#5E3A5E', temp: 'cool' },
  violet: { name: 'Violet', hex: '#6A3FA0', temp: 'cool' },
  blush: { name: 'Blush', hex: '#F2C6C2', temp: 'warm' },
  dustyrose: { name: 'Dusty Rose', hex: '#C98F8A', temp: 'warm' },
  hotpink: { name: 'Hot Pink', hex: '#D6337A', temp: 'warm' },
  oatmeal: { name: 'Oatmeal', hex: '#D9CBB0', temp: 'neutral' },
  camel: { name: 'Camel', hex: '#C19A6B', temp: 'neutral' },
  brown: { name: 'Brown', hex: '#6B4A3A', temp: 'neutral' },
  chocolate: { name: 'Chocolate', hex: '#4A2F25', temp: 'neutral' },
  taupe: { name: 'Taupe', hex: '#A89A8E', temp: 'neutral' },
  charcoal: { name: 'Charcoal', hex: '#3A3A3D', temp: 'neutral' },
  black: { name: 'Black', hex: '#1E1E1E', temp: 'neutral' },
  cream: { name: 'Cream', hex: '#F2EAD8', temp: 'neutral' },
  white: { name: 'White', hex: '#FAFAF7', temp: 'neutral' },
  dove: { name: 'Dove Grey', hex: '#C9C9CC', temp: 'neutral' },
  stone: { name: 'Stone', hex: '#B5AE9F', temp: 'neutral' },
  slate: { name: 'Slate', hex: '#5B6B7A', temp: 'cool' },
  grey: { name: 'Grey', hex: '#9A9A9E', temp: 'neutral' },
};

// One meaning per colour family, so explanations never contradict each other.
export const MOODS = {
  passion: { family: 'Red', meaning: 'passion and confidence', trait: 'passionate' },
  social: { family: 'Orange', meaning: 'fun and friendliness', trait: 'the life of the party' },
  cheer: { family: 'Yellow', meaning: 'optimism and joy', trait: 'cheerful' },
  calm: { family: 'Green', meaning: 'calm and growth', trait: 'calm and grounded' },
  trust: { family: 'Blue', meaning: 'trust and peace', trait: 'loyal and trustworthy' },
  dreamy: { family: 'Purple', meaning: 'imagination and creativity', trait: 'a dreamer' },
  kind: { family: 'Pink', meaning: 'kindness and warmth', trait: 'kind and caring' },
  grounded: { family: 'Brown', meaning: 'reliability and warmth', trait: 'down-to-earth' },
  elegant: { family: 'Black', meaning: 'elegance and quiet power', trait: 'elegant' },
  fresh: { family: 'White', meaning: 'freshness and simplicity', trait: 'fresh and simple' },
  quiet: { family: 'Grey', meaning: 'balance and calm focus', trait: 'quietly thoughtful' },
};

// Which exact shade of a mood each style tone uses.
// Example: "kind" (pink) is blush for a Romantic, hot pink for a Dramatic.
export const MOOD_TONE = {
  passion: { soft: 'rose', earthy: 'rust', deep: 'burgundy', mono: 'burgundy', bold: 'red', eclectic: 'tomato', street: 'red' },
  social: { soft: 'peach', earthy: 'terracotta', deep: 'rust', mono: 'camel', bold: 'orange', eclectic: 'orange', street: 'orange' },
  cheer: { soft: 'butter', earthy: 'mustard', deep: 'mustard', mono: 'cream', bold: 'yellow', eclectic: 'mustard', street: 'yellow' },
  calm: { soft: 'mint', earthy: 'sage', deep: 'forest', mono: 'sage', bold: 'emerald', eclectic: 'teal', street: 'olive' },
  trust: { soft: 'sky', earthy: 'denim', deep: 'navy', mono: 'navy', bold: 'cobalt', eclectic: 'cornflower', street: 'navy' },
  dreamy: { soft: 'lilac', earthy: 'mauve', deep: 'plum', mono: 'mauve', bold: 'violet', eclectic: 'plum', street: 'violet' },
  kind: { soft: 'blush', earthy: 'dustyrose', deep: 'rose', mono: 'blush', bold: 'hotpink', eclectic: 'rose', street: 'blush' },
  grounded: { soft: 'oatmeal', earthy: 'brown', deep: 'chocolate', mono: 'camel', bold: 'chocolate', eclectic: 'terracotta', street: 'brown' },
  elegant: { soft: 'taupe', earthy: 'charcoal', deep: 'black', mono: 'black', bold: 'black', eclectic: 'charcoal', street: 'black' },
  fresh: { soft: 'cream', earthy: 'cream', deep: 'cream', mono: 'white', bold: 'white', eclectic: 'cream', street: 'white' },
  quiet: { soft: 'dove', earthy: 'stone', deep: 'slate', mono: 'grey', bold: 'charcoal', eclectic: 'slate', street: 'grey' },
};

// ---------- colour maths ----------

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}

export const darken = (hex, t) => mix(hex, '#000000', t);
export const lighten = (hex, t) => mix(hex, '#ffffff', t);

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// From a list of colours, the one that stands out most against `base`.
export function mostContrasting(base, options) {
  return options.reduce((best, c) => (contrast(base, c) > contrast(base, best) ? c : best), options[0]);
}

// A friendly name for any hex, by nearest colour in the library.
export function nameOf(hex) {
  const [r, g, b] = hexToRgb(hex);
  let best = null;
  let bestD = Infinity;
  for (const c of Object.values(COLORS)) {
    const [r2, g2, b2] = hexToRgb(c.hex);
    const d = (r - r2) ** 2 + (g - g2) ** 2 + (b - b2) ** 2;
    if (d < bestD) {
      bestD = d;
      best = c.name;
    }
  }
  return best;
}
