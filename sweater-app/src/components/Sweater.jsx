// Draws a sweater from a design object, as layered SVG shapes:
// sleeves -> body -> hem/cuffs -> neckline -> buttons/zip -> personal motifs.
// Patterns and knit textures are SVG <pattern> tiles used as fills.

import { useId } from 'react';
import { darken, lighten, contrast, luminance } from '../data/colors.js';
import { PATTERNS } from '../data/options.js';

const CX = 200;
const NECK_Y = 86;
const NW = 34; // half neck width
const SH_Y = 102; // shoulder tip height
const BODY_HALF = { fitted: 84, regular: 98, oversized: 114 };
const HEM_Y = { cropped: 318, regular: 372, long: 420 };
const TEE = '#F1ECE3';

const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

function heartPath(x, y, r) {
  return `M${x},${y + r * 0.9} C${x - r * 1.6},${y - r * 0.1} ${x - r * 0.7},${y - r * 1.3} ${x},${y - r * 0.35} C${x + r * 0.7},${y - r * 1.3} ${x + r * 1.6},${y - r * 0.1} ${x},${y + r * 0.9} Z`;
}

// ---------- geometry ----------

function geometry(d) {
  const bw = BODY_HALF[d.fit];
  const hemY = HEM_Y[d.length];
  const L = CX - bw;
  const R = CX + bw;
  const fitted = d.fit === 'fitted';
  const inset = fitted ? 5 : 0;
  const midY = (SH_Y + hemY) / 2 + 20;
  const hb = d.length === 'cropped' ? 16 : 20;

  const body = [
    `M${CX - NW},${NECK_Y}`,
    `L${L},${SH_Y}`,
    fitted ? `Q${L + 12},${midY} ${L + inset},${hemY}` : `L${L},${hemY}`,
    `L${R - inset},${hemY}`,
    fitted ? `Q${R - 12},${midY} ${R},${SH_Y}` : `L${R},${SH_Y}`,
    `L${CX + NW},${NECK_Y}`,
    `Q${CX},${NECK_Y + 8} ${CX - NW},${NECK_Y}`,
    'Z',
  ].join(' ');

  const hem = `M${L + inset},${hemY - hb} L${R - inset},${hemY - hb} L${R - inset},${hemY} L${L + inset},${hemY} Z`;

  // left sleeve (the right one is mirrored)
  const S = [L, SH_Y];
  const Ar = [L, SH_Y + (d.fit === 'oversized' ? 94 : 78)];
  let sleeve = null;
  let cuff = null;
  let tipLines = [];
  if (d.sleeves === 'full' || d.sleeves === 'half') {
    const spread = d.fit === 'oversized' ? 72 : d.fit === 'fitted' ? 52 : 60;
    const O = d.sleeves === 'full' ? [L - spread, 352] : [L - 50, 206];
    const I = d.sleeves === 'full' ? [L - 26, 360] : [L - 14, 214];
    sleeve = `M${pt(S)} L${pt(O)} L${pt(I)} L${pt(Ar)} Z`;
    const band = d.sleeves === 'full' ? 22 : 14;
    const P1 = lerp(S, O, 1 - band / dist(S, O));
    const P4 = lerp(Ar, I, 1 - band / dist(Ar, I));
    cuff = `M${pt(P1)} L${pt(O)} L${pt(I)} L${pt(P4)} Z`;
    tipLines = [0.35, 0.65].map((t) => [lerp(P1, O, t), lerp(P4, I, t)]);
  } else if (d.sleeves === 'balloon') {
    const O = [L - 54, 342];
    const I = [L - 24, 348];
    sleeve = `M${pt(S)} Q${L - 104},${236} ${pt(O)} L${pt(I)} Q${L - 26},${246} ${pt(Ar)} Z`;
    const O2 = [O[0] + 6, O[1] + 18];
    const I2 = [I[0] + 2, I[1] + 16];
    cuff = `M${pt(O)} L${pt(I)} L${pt(I2)} L${pt(O2)} Z`;
    tipLines = [0.35, 0.7].map((t) => [lerp(O, O2, t), lerp(I, I2, t)]);
  }

  // centre line of the left sleeve (shoulder -> cuff), for text down the arm
  let arm = null;
  if (d.sleeves === 'full' || d.sleeves === 'balloon') {
    const top = lerp(S, Ar, 0.5);
    const bottom = d.sleeves === 'full' ? [L - (d.fit === 'oversized' ? 49 : d.fit === 'fitted' ? 39 : 43), 330] : [L - 44, 320];
    arm = { top, bottom, angle: (Math.atan2(bottom[1] - top[1], bottom[0] - top[0]) * 180) / Math.PI };
  }

  return { bw, hemY, L, R, hb, inset, body, hem, sleeve, cuff, tipLines, S, Ar, arm };
}

// ---------- pattern + texture tiles ----------

function PatternDef({ id, kind, base, a, b, large, hemY }) {
  const s = large ? 1.8 : 1;
  const common = { id, patternUnits: 'userSpaceOnUse' };

  switch (kind) {
    case 'breton':
      return (
        <pattern {...common} width="20" height={22 * s}>
          <rect width="20" height={22 * s} fill={base} />
          <rect y={8 * s} width="20" height={5 * s} fill={a} />
        </pattern>
      );
    case 'stripes':
      return (
        <pattern {...common} width="20" height={56 * s}>
          <rect width="20" height={56 * s} fill={base} />
          <rect y={28 * s} width="20" height={28 * s} fill={a} />
        </pattern>
      );
    case 'colorblock':
      return (
        <pattern {...common} width="400" height="460">
          <rect width="400" height="460" fill={base} />
          <rect width="400" height="166" fill={a} />
          <rect y="166" width="400" height="66" fill={b} />
        </pattern>
      );
    case 'chevron': {
      const w = 40 * s;
      const zig = (y) => `M0 ${y + 10 * s} L${10 * s} ${y} L${20 * s} ${y + 10 * s} L${30 * s} ${y} L${40 * s} ${y + 10 * s}`;
      return (
        <pattern {...common} width={w} height={36 * s}>
          <rect width={w} height={36 * s} fill={base} />
          <path d={zig(4 * s)} stroke={a} strokeWidth={6 * s} fill="none" strokeLinejoin="round" />
          <path d={zig(22 * s)} stroke={b} strokeWidth={4 * s} fill="none" strokeLinejoin="round" />
        </pattern>
      );
    }
    case 'argyle': {
      const w = 48 * s;
      const h = 64 * s;
      return (
        <pattern {...common} width={w} height={h}>
          <rect width={w} height={h} fill={base} />
          <polygon points={`${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}`} fill={a} />
          <g stroke={b} strokeWidth={1.6 * s} strokeDasharray={`${4 * s} ${3 * s}`}>
            <line x1="0" y1="0" x2={w} y2={h} />
            <line x1={w} y1="0" x2="0" y2={h} />
          </g>
        </pattern>
      );
    }
    case 'checker': {
      const q = large ? 52 : 22;
      return (
        <pattern {...common} width={q * 2} height={q * 2}>
          <rect width={q * 2} height={q * 2} fill={base} />
          <rect width={q} height={q} fill={a} />
          <rect x={q} y={q} width={q} height={q} fill={a} />
        </pattern>
      );
    }
    case 'hearts': {
      const w = 56 * s;
      return (
        <pattern {...common} width={w} height={w}>
          <rect width={w} height={w} fill={base} />
          <path d={heartPath(14 * s, 15 * s, 9 * s)} fill={b} />
          <path d={heartPath(42 * s, 43 * s, 9 * s)} fill={a} />
        </pattern>
      );
    }
    case 'daisies': {
      const w = 64 * s;
      const flower = (x, y) => (
        <g transform={`translate(${x} ${y})`}>
          {[0, 60, 120, 180, 240, 300].map((r) => (
            <ellipse key={r} cx="0" cy={-6 * s} rx={3.4 * s} ry={6.5 * s} fill={a} transform={`rotate(${r})`} />
          ))}
          <circle r={3.6 * s} fill={b} />
        </g>
      );
      return (
        <pattern {...common} width={w} height={w}>
          <rect width={w} height={w} fill={base} />
          {flower(18 * s, 18 * s)}
          {flower(48 * s, 50 * s)}
        </pattern>
      );
    }
    case 'fairisle': {
      const xs = Array.from({ length: 18 }, (_, i) => i * 24);
      return (
        <pattern {...common} width="400" height="460">
          <rect width="400" height="460" fill={base} />
          <rect y="122" width="400" height="6" fill={a} />
          <rect y="206" width="400" height="6" fill={a} />
          {xs.map((x) => (
            <g key={x}>
              <polygon points={`${x + 12},${136} ${x + 22},${150} ${x + 12},${164} ${x + 2},${150}`} fill={a} />
              <rect x={x + 10} y="172" width="4" height="14" fill={b} />
              <rect x={x + 5} y="177" width="14" height="4" fill={b} />
              <circle cx={x} cy="196" r="2.5" fill={a} />
              <circle cx={x + 12} cy={hemY - 52} r="3" fill={b} />
            </g>
          ))}
          <rect y={hemY - 62} width="400" height="4" fill={a} />
          <rect y={hemY - 44} width="400" height="4" fill={a} />
        </pattern>
      );
    }
    case 'granny': {
      const q = 60 * s;
      const square = (x, c1, c2) => (
        <g transform={`translate(${x} 0)`}>
          <rect width={q} height={q} fill={darken(base, 0.18)} />
          <rect x={3 * s} y={3 * s} width={q - 6 * s} height={q - 6 * s} fill={c1} />
          <rect x={10 * s} y={10 * s} width={q - 20 * s} height={q - 20 * s} fill={base} />
          <rect x={17 * s} y={17 * s} width={q - 34 * s} height={q - 34 * s} fill={c2} />
          <rect x={24 * s} y={24 * s} width={q - 48 * s} height={q - 48 * s} fill={lighten(base, 0.4)} />
          {[[6, 6], [q / s - 6, 6], [6, q / s - 6], [q / s - 6, q / s - 6]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx * s} cy={cy * s} r={1.6 * s} fill="rgba(0,0,0,0.25)" />
          ))}
        </g>
      );
      return (
        <pattern {...common} width={q * 2} height={q}>
          {square(0, a, b)}
          {square(q, b, a)}
        </pattern>
      );
    }
    case 'clouds': {
      const w = 140 * s;
      const h = 110 * s;
      const cloud = (x, y) => (
        <g transform={`translate(${x} ${y}) scale(${s})`} fill={a}>
          <circle cx="0" cy="0" r="12" />
          <circle cx="16" cy="-6" r="16" />
          <circle cx="34" cy="0" r="12" />
          <rect x="0" y="0" width="34" height="12" />
        </g>
      );
      return (
        <pattern {...common} width={w} height={h}>
          <rect width={w} height={h} fill={base} />
          {cloud(22 * s, 30 * s)}
          {cloud(88 * s, 84 * s)}
        </pattern>
      );
    }
    case 'ombre':
      return (
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2={hemY}>
          <stop offset="0" stopColor={a} />
          <stop offset="0.85" stopColor={base} />
        </linearGradient>
      );
    default:
      return (
        <pattern {...common} width="10" height="10">
          <rect width="10" height="10" fill={base} />
        </pattern>
      );
  }
}

function TextureDef({ id, kind }) {
  const common = { id, patternUnits: 'userSpaceOnUse' };
  switch (kind) {
    case 'rib':
      return (
        <pattern {...common} width="8" height="8">
          <rect x="0" width="3" height="8" fill="rgba(0,0,0,0.09)" />
          <rect x="5" width="1" height="8" fill="rgba(255,255,255,0.09)" />
        </pattern>
      );
    case 'cable':
      return (
        <pattern {...common} width="44" height="48">
          <rect x="2" width="2" height="48" fill="rgba(0,0,0,0.08)" />
          <rect x="40" width="2" height="48" fill="rgba(0,0,0,0.08)" />
          <g fill="none" strokeWidth="3.2" strokeLinecap="round">
            <path d="M14 0 Q30 12 14 24 Q-2 36 14 48" stroke="rgba(0,0,0,0.16)" />
            <path d="M30 0 Q14 12 30 24 Q46 36 30 48" stroke="rgba(0,0,0,0.16)" />
            <path d="M15.5 0 Q31.5 12 15.5 24 Q-0.5 36 15.5 48" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
          </g>
        </pattern>
      );
    case 'chunky':
      return (
        <pattern {...common} width="18" height="16">
          <path d="M2 2 L9 14 L16 2" stroke="rgba(0,0,0,0.1)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M3 1.5 L9 11" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2" fill="none" />
        </pattern>
      );
    case 'waffle':
      return (
        <pattern {...common} width="12" height="12">
          <rect x="1" y="1" width="10" height="10" fill="none" stroke="rgba(0,0,0,0.13)" strokeWidth="2" />
        </pattern>
      );
    default:
      return (
        <pattern {...common} width="8" height="8">
          <path d="M1 1 L4 6 L7 1" stroke="rgba(0,0,0,0.08)" strokeWidth="1" fill="none" />
        </pattern>
      );
  }
}

// ---------- small parts ----------

function Button({ x, y, kind, trim, accent }) {
  if (kind === 'heart') return <path d={heartPath(x, y, 5)} fill={accent} stroke="rgba(0,0,0,0.3)" strokeWidth="0.8" />;
  const fill = { wood: '#9B6B43', gold: '#C9A54A', pearl: '#F4EFE6' }[kind] || darken(trim, 0.4);
  return (
    <g>
      <circle cx={x} cy={y} r="5.2" fill={fill} stroke="rgba(0,0,0,0.35)" strokeWidth="0.8" />
      {kind === 'pearl' || kind === 'gold' ? (
        <circle cx={x - 1.6} cy={y - 1.6} r="1.6" fill="rgba(255,255,255,0.7)" />
      ) : (
        <>
          <circle cx={x - 1.5} cy={y} r="0.9" fill="rgba(0,0,0,0.45)" />
          <circle cx={x + 1.5} cy={y} r="0.9" fill="rgba(0,0,0,0.45)" />
        </>
      )}
    </g>
  );
}

function PetFace({ x, y, s, pet }) {
  const fur = pet.fur;
  const dark = darken(fur, 0.28);
  const line = darken(fur, 0.45);
  const eye = '#2A2522';
  const pointy = pet.ears === 'pointy';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {pointy ? (
        <>
          <polygon points="-24,-12 -26,-44 -4,-24" fill={fur} stroke={line} strokeWidth="1.4" strokeLinejoin="round" />
          <polygon points="24,-12 26,-44 4,-24" fill={fur} stroke={line} strokeWidth="1.4" strokeLinejoin="round" />
          <polygon points="-20,-18 -22,-36 -10,-24" fill="#E8A7A7" />
          <polygon points="20,-18 22,-36 10,-24" fill="#E8A7A7" />
        </>
      ) : (
        <>
          <ellipse cx="-27" cy="-4" rx="10" ry="21" fill={dark} transform="rotate(18 -27 -4)" />
          <ellipse cx="27" cy="-4" rx="10" ry="21" fill={dark} transform="rotate(-18 27 -4)" />
        </>
      )}
      <ellipse cx="0" cy="0" rx="28" ry="25" fill={fur} stroke={line} strokeWidth="1.4" />
      {pet.patch && <ellipse cx="11" cy="-6" rx="10" ry="9" fill={pet.patch} />}
      {pet.type === 'dog' && <ellipse cx="0" cy="11" rx="14" ry="10" fill={lighten(fur, 0.35)} />}
      <ellipse cx="-10" cy="-4" rx="3.6" ry="4.4" fill={eye} />
      <ellipse cx="10" cy="-4" rx="3.6" ry="4.4" fill={eye} />
      <circle cx="-9" cy="-5.5" r="1.2" fill="#fff" />
      <circle cx="11" cy="-5.5" r="1.2" fill="#fff" />
      {pet.type === 'dog' ? (
        <>
          <ellipse cx="0" cy="6" rx="5.5" ry="4" fill={eye} />
          <path d="M0 10 Q-5 16 -9 13 M0 10 Q5 16 9 13" stroke={eye} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M-3 15 Q0 22 3 15 Z" fill="#E77F86" />
        </>
      ) : (
        <>
          <polygon points="-3.5,5 3.5,5 0,9" fill="#E58C95" />
          <path d="M0 9 Q-4 13 -8 11 M0 9 Q4 13 8 11" stroke={eye} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <g stroke={line} strokeWidth="0.9">
            <line x1="-12" y1="8" x2="-30" y2="5" />
            <line x1="-12" y1="11" x2="-30" y2="13" />
            <line x1="12" y1="8" x2="30" y2="5" />
            <line x1="12" y1="11" x2="30" y2="13" />
          </g>
        </>
      )}
    </g>
  );
}

// ---------- the sweater ----------

export default function Sweater({ design: d, className }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ids = { pat: `${uid}pat`, tex: `${uid}tex`, rib: `${uid}rib`, shade: `${uid}shade`, spat: `${uid}spat` };
  const pal = d.palette;
  const z = d.zones;
  const body = pal[z.body];
  const sleeveBase = pal[z.sleeves];
  const trim = z.trim >= 0 ? pal[z.trim] : darken(body, 0.1);
  const a = pal[z.patA];
  const b = pal[z.patB];
  const inner = darken(d.pattern === 'colorblock' ? a : body, 0.32);
  const outline = darken(body, 0.38);
  const g = geometry(d);
  const large = d.patternScale === 'large';
  const tipColor = contrast(trim, b) > 1.6 ? b : contrast(trim, a) > 1.6 ? a : luminance(trim) > 0.4 ? '#22304A' : '#F2EAD8';
  const sleeveFill = sleeveBase === body ? `url(#${ids.pat})` : `url(#${ids.spat})`;
  const showTexture = d.pattern !== 'granny';
  const isCardigan = d.garment === 'cardigan';
  const isVest = d.garment === 'vest';
  const isHoodie = d.garment === 'hoodie';

  // ----- personal motif layout (one hero piece rule) -----
  // Plain fronts: the pet is the hero in the centre, text under it.
  // Busy patterns / cardigans: the pet sits on a small chest patch, text runs
  // down the left sleeve, the number goes on the right sleeve.
  const busy = PATTERNS[d.pattern].busy || ['colorblock', 'stripes', 'breton'].includes(d.pattern);
  const centerFree = !busy && !isCardigan;
  const ranked = [...pal].sort((x, y) => contrast(body, y) - contrast(body, x));
  const textColor = ranked[0];
  const halo = contrast(textColor, '#ffffff') > contrast(textColor, '#000000') ? lighten(body, 0.75) : darken(body, 0.7);
  const patchFill = z.trim >= 0 ? trim : lighten(body, 0.55);
  const chestY = isHoodie ? 178 : 186;
  const motifs = [];
  const sleeveFreeL = !!g.arm;
  const sleeveFreeR = !!g.arm;
  const chestX = isCardigan ? CX + 46 : CX - 48;

  if (d.pet) {
    if (centerFree) motifs.push({ kind: 'pet', x: CX, y: chestY, s: 1.45, nameY: chestY + 56, nameSize: 20 });
    else motifs.push({ kind: 'pet', x: chestX, y: 158, s: 0.62, patch: 26, nameY: 197, nameSize: 12 });
  }
  if (d.text) {
    const size = d.text.length > 10 ? 18 : 24;
    if (centerFree) motifs.push({ kind: 'text', x: CX, y: d.pet ? chestY + 92 : chestY + 8, size: d.pet ? Math.min(size, 20) : size + 6 });
    else if (sleeveFreeL) motifs.push({ kind: 'text', sleeve: 'left', size: d.text.length > 12 ? 13 : 16 });
    else motifs.push({ kind: 'text', x: chestX, y: d.pet ? 222 : 160, size: 13 });
  }
  if (d.number) {
    if (centerFree && !d.pet && !d.text) motifs.push({ kind: 'number', x: CX, y: chestY + 30, size: 84 });
    else if (sleeveFreeR) motifs.push({ kind: "number", sleeve: "right", size: 22 });
    else motifs.push({ kind: 'number', x: isCardigan ? CX - 46 : CX + 48, y: 172, size: 30 });
  }

  const SleeveShapes = ({ mirror }) => {
    if (!g.sleeve) return null;
    const transform = mirror ? `translate(${CX * 2} 0) scale(-1 1)` : undefined;
    return (
      <g transform={transform}>
        <path d={g.sleeve} fill={sleeveFill} stroke={outline} strokeWidth="1.2" />
        {showTexture && <path d={g.sleeve} fill={`url(#${ids.tex})`} />}
        <path d={g.sleeve} fill={`url(#${ids.shade})`} />
        <path d={g.cuff} fill={trim} stroke={outline} strokeWidth="1.2" />
        <path d={g.cuff} fill={`url(#${ids.rib})`} />
        {d.tipping && g.tipLines.map(([p, q], i) => (
          <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={tipColor} strokeWidth="2.6" />
        ))}
      </g>
    );
  };

  const ShirtSleeves = () => {
    // vest: a crisp shirt underneath
    const S = [g.L + 4, SH_Y + 2];
    const O = [g.L - 58, 352];
    const I = [g.L - 22, 360];
    const Ar = [g.L + 4, SH_Y + 86];
    const path = `M${pt(S)} L${pt(O)} L${pt(I)} L${pt(Ar)} Z`;
    const cuff = `M${pt(lerp(S, O, 0.92))} L${pt(O)} L${pt(I)} L${pt(lerp(Ar, I, 0.92))} Z`;
    return [false, true].map((mirror) => (
      <g key={String(mirror)} transform={mirror ? `translate(${CX * 2} 0) scale(-1 1)` : undefined}>
        <path d={path} fill={TEE} stroke="#B9B2A6" strokeWidth="1.2" />
        <path d={path} fill={`url(#${ids.shade})`} />
        <path d={cuff} fill="#E7E1D6" stroke="#B9B2A6" strokeWidth="1" />
      </g>
    ));
  };

  // ----- neckline -----
  let neck = null;
  const ribFill = `url(#${ids.rib})`;
  if (d.neckline === 'crew') {
    neck = (
      <g>
        <ellipse cx={CX} cy={NECK_Y + 2} rx={NW + 10} ry="17" fill={trim} stroke={outline} strokeWidth="1.2" />
        <ellipse cx={CX} cy={NECK_Y + 2} rx={NW + 10} ry="17" fill={ribFill} />
        {d.tipping && <ellipse cx={CX} cy={NECK_Y + 4} rx={NW + 6} ry="13" fill="none" stroke={tipColor} strokeWidth="2.4" />}
        <ellipse cx={CX} cy={NECK_Y - 2} rx={NW} ry="10" fill={isCardigan ? TEE : inner} />
      </g>
    );
  } else if (d.neckline === 'v') {
    const depth = isCardigan ? (d.length === 'cropped' ? 92 : 112) : 88;
    const outer = isCardigan
      ? `${CX - NW - 8},${NECK_Y - 4} ${CX + NW + 8},${NECK_Y - 4} ${CX + 8},${NECK_Y + depth} ${CX - 8},${NECK_Y + depth}`
      : `${CX - NW - 8},${NECK_Y - 4} ${CX + NW + 8},${NECK_Y - 4} ${CX},${NECK_Y + depth}`;
    neck = (
      <g>
        <ellipse cx={CX} cy={NECK_Y - 3} rx={NW + 6} ry="8" fill={trim} stroke={outline} strokeWidth="1" />
        <polygon points={outer} fill={trim} stroke={outline} strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points={outer} fill={ribFill} />
        {d.tipping && (
          <polyline
            points={`${CX - NW - 3},${NECK_Y - 3} ${CX},${NECK_Y + depth - 10} ${CX + NW + 3},${NECK_Y - 3}`}
            fill="none" stroke={tipColor} strokeWidth="2.6" strokeLinejoin="round"
          />
        )}
        <polygon
          points={`${CX - NW + 2},${NECK_Y - 4} ${CX + NW - 2},${NECK_Y - 4} ${CX},${NECK_Y + depth - 18}`}
          fill={isCardigan || isVest ? TEE : inner}
        />
        {isVest && (
          <g fill={TEE} stroke="#B9B2A6" strokeWidth="1" strokeLinejoin="round">
            <polygon points={`${CX - 2},${NECK_Y + 6} ${CX - NW + 4},${NECK_Y - 6} ${CX - NW + 10},${NECK_Y + 24}`} />
            <polygon points={`${CX + 2},${NECK_Y + 6} ${CX + NW - 4},${NECK_Y - 6} ${CX + NW - 10},${NECK_Y + 24}`} />
          </g>
        )}
      </g>
    );
  } else if (d.neckline === 'turtle' || d.neckline === 'mock') {
    const h = d.neckline === 'turtle' ? 54 : 34;
    neck = (
      <g>
        <rect x={CX - NW - 4} y={NECK_Y - h + 6} width={(NW + 4) * 2} height={h} rx="10" fill={trim} stroke={outline} strokeWidth="1.2" />
        <rect x={CX - NW - 4} y={NECK_Y - h + 6} width={(NW + 4) * 2} height={h} rx="10" fill={ribFill} />
        {d.neckline === 'turtle' && (
          <>
            <rect x={CX - NW - 7} y={NECK_Y - 22} width={(NW + 7) * 2} height="28" rx="9" fill={trim} stroke={outline} strokeWidth="1.2" />
            <rect x={CX - NW - 7} y={NECK_Y - 22} width={(NW + 7) * 2} height="28" rx="9" fill={ribFill} />
          </>
        )}
        <ellipse cx={CX} cy={NECK_Y - h + 7} rx={NW - 1} ry="5" fill={inner} />
      </g>
    );
  } else if (d.neckline === 'polo') {
    const flap = `${CX - 1},${NECK_Y + 4} ${CX - NW - 10},${NECK_Y - 8} ${CX - NW - 2},${NECK_Y + 30} ${CX - 14},${NECK_Y + 44}`;
    neck = (
      <g>
        <ellipse cx={CX} cy={NECK_Y - 1} rx={NW + 4} ry="10" fill={inner} />
        <rect x={CX - 9} y={NECK_Y + 2} width="18" height="66" fill={trim} stroke={outline} strokeWidth="1" />
        <rect x={CX - 9} y={NECK_Y + 2} width="18" height="66" fill={ribFill} />
        {[NECK_Y + 22, NECK_Y + 42, NECK_Y + 60].map((y) => (
          <Button key={y} x={CX} y={y} kind={d.buttons} trim={trim} accent={b} />
        ))}
        <polygon points={flap} fill={trim} stroke={outline} strokeWidth="1.2" strokeLinejoin="round" />
        <polygon points={flap} fill={`url(#${ids.rib})`} transform={`translate(${CX * 2} 0) scale(-1 1)`} opacity="0" />
        <g transform={`translate(${CX * 2} 0) scale(-1 1)`}>
          <polygon points={flap} fill={trim} stroke={outline} strokeWidth="1.2" strokeLinejoin="round" />
        </g>
        {d.tipping && <line x1={CX - NW - 4} y1={NECK_Y + 26} x2={CX - 12} y2={NECK_Y + 37} stroke={tipColor} strokeWidth="2" />}
      </g>
    );
  } else if (d.neckline === 'zip') {
    const half = `${CX - NW - 6},${NECK_Y + 6} ${CX - NW - 2},${NECK_Y - 28} ${CX - 1},${NECK_Y - 22} ${CX - 1},${NECK_Y + 8}`;
    neck = (
      <g>
        <ellipse cx={CX} cy={NECK_Y - 24} rx={NW - 1} ry="6" fill={inner} />
        <rect x={CX - 6} y={NECK_Y} width="12" height="86" fill={trim} stroke={outline} strokeWidth="1" />
        {[false, true].map((m) => (
          <g key={String(m)} transform={m ? `translate(${CX * 2} 0) scale(-1 1)` : undefined}>
            <polygon points={half} fill={trim} stroke={outline} strokeWidth="1.2" strokeLinejoin="round" />
            <polygon points={half} fill={ribFill} />
          </g>
        ))}
        <line x1={CX} y1={NECK_Y - 22} x2={CX} y2={NECK_Y + 84} stroke="#A9A9AE" strokeWidth="3" strokeDasharray="2 1.5" />
        <rect x={CX - 3.5} y={NECK_Y - 18} width="7" height="16" rx="2" fill="#8E8E94" />
      </g>
    );
  } else if (d.neckline === 'hood') {
    neck = (
      <g>
        <path
          d={`M${CX - 40},${NECK_Y + 8} C${CX - 46},${NECK_Y - 52} ${CX + 46},${NECK_Y - 52} ${CX + 40},${NECK_Y + 8} Q${CX},${NECK_Y + 24} ${CX - 40},${NECK_Y + 8} Z`}
          fill={inner} stroke={darken(body, 0.2)} strokeWidth="5"
        />
        <g stroke="#F3EFE6" strokeWidth="3" strokeLinecap="round">
          <line x1={CX - 13} y1={NECK_Y + 16} x2={CX - 17} y2={NECK_Y + 74} />
          <line x1={CX + 13} y1={NECK_Y + 16} x2={CX + 17} y2={NECK_Y + 74} />
        </g>
        <rect x={CX - 19.5} y={NECK_Y + 72} width="5" height="9" rx="1.5" fill="#CFC8BB" />
        <rect x={CX + 14.5} y={NECK_Y + 72} width="5" height="9" rx="1.5" fill="#CFC8BB" />
      </g>
    );
  }

  // ----- cardigan placket + buttons -----
  let placket = null;
  if (isCardigan) {
    const top = d.neckline === 'v' ? NECK_Y + (d.length === 'cropped' ? 84 : 104) : NECK_Y + 14;
    const bottom = g.hemY;
    const n = Math.max(3, Math.floor((bottom - top - 20) / 40));
    const ys = Array.from({ length: n }, (_, i) => top + 18 + (i * (bottom - top - 40)) / (n - 1));
    placket = (
      <g>
        <rect x={CX - 7} y={top} width="14" height={bottom - top} fill={trim} stroke={outline} strokeWidth="1.1" />
        <rect x={CX - 7} y={top} width="14" height={bottom - top} fill={ribFill} />
        {ys.map((y) => <Button key={y} x={CX} y={y} kind={d.buttons} trim={trim} accent={b} />)}
      </g>
    );
  }

  // ----- hoodie pocket -----
  const pocketTop = g.hemY - g.hb - (d.length === 'cropped' ? 56 : 74);
  const pocket = isHoodie
    ? `M${CX - 56},${pocketTop} L${CX + 56},${pocketTop} L${CX + 74},${g.hemY - g.hb - 2} L${CX - 74},${g.hemY - g.hb - 2} Z`
    : null;

  return (
    <svg viewBox="0 0 400 460" className={className} role="img" aria-label="Sweater design">
      <defs>
        <PatternDef id={ids.pat} kind={d.pattern} base={body} a={a} b={b} large={large} hemY={g.hemY} />
        <PatternDef id={ids.spat} kind={['solid', 'tipped'].includes(d.pattern) ? 'solid' : d.pattern} base={sleeveBase} a={a} b={b} large={large} hemY={g.hemY} />
        <TextureDef id={ids.tex} kind={d.texture} />
        <TextureDef id={ids.rib} kind="rib" />
        <linearGradient id={ids.shade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.22" stopColor="#000" stopOpacity="0" />
          <stop offset="0.78" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      {/* hood behind the body */}
      {isHoodie && (
        <path
          d={`M${CX - 62},${NECK_Y + 12} C${CX - 80},${NECK_Y - 74} ${CX + 80},${NECK_Y - 74} ${CX + 62},${NECK_Y + 12} Z`}
          fill={`url(#${ids.pat})`} stroke={outline} strokeWidth="1.2"
        />
      )}

      {/* shirt under a vest */}
      {isVest && (
        <>
          <ShirtSleeves />
          <rect x={g.L + 8} y={g.hemY - 10} width={(CX - g.L - 8) * 2} height="22" fill={TEE} stroke="#B9B2A6" strokeWidth="1" />
        </>
      )}

      <SleeveShapes mirror={false} />
      <SleeveShapes mirror />

      {/* body */}
      <path d={g.body} fill={`url(#${ids.pat})`} stroke={outline} strokeWidth="1.2" />
      {showTexture && <path d={g.body} fill={`url(#${ids.tex})`} />}
      <path d={g.body} fill={`url(#${ids.shade})`} />

      {isVest && (
        <g stroke={trim} strokeWidth="9" fill="none">
          <path d={`M${g.L + 3},${SH_Y + 2} Q${g.L + 14},${SH_Y + 46} ${g.L + 3},${SH_Y + 88}`} />
          <path d={`M${g.R - 3},${SH_Y + 2} Q${g.R - 14},${SH_Y + 46} ${g.R - 3},${SH_Y + 88}`} />
        </g>
      )}

      {pocket && (
        <g>
          <path d={pocket} fill={`url(#${ids.pat})`} stroke={outline} strokeWidth="1.2" />
          {showTexture && <path d={pocket} fill={`url(#${ids.tex})`} />}
          <path d={pocket} fill="rgba(0,0,0,0.06)" />
        </g>
      )}

      {/* hem band */}
      <path d={g.hem} fill={trim} stroke={outline} strokeWidth="1.2" />
      <path d={g.hem} fill={ribFill} />
      {d.tipping && (
        <g stroke={tipColor} strokeWidth="2.6">
          <line x1={g.L + g.inset} y1={g.hemY - g.hb + 6} x2={g.R - g.inset} y2={g.hemY - g.hb + 6} />
          <line x1={g.L + g.inset} y1={g.hemY - g.hb + 12} x2={g.R - g.inset} y2={g.hemY - g.hb + 12} />
        </g>
      )}

      {placket}
      {neck}

      {/* personal touches */}
      {motifs.map((m, i) => {
        const textProps = {
          fill: textColor, stroke: busy ? halo : 'none', strokeWidth: busy ? 3 : 0, paintOrder: 'stroke', strokeLinejoin: 'round',
        };
        if (m.kind === 'pet') {
          return (
            <g key={i}>
              {m.patch && <circle cx={m.x} cy={m.y + 1} r={m.patch} fill={patchFill} stroke={outline} strokeWidth="1.2" strokeDasharray="3 2" />}
              <PetFace x={m.x} y={m.y} s={m.s} pet={d.pet} />
              {d.pet.name && (
                <text x={m.x} y={m.nameY} textAnchor="middle" fontSize={m.nameSize} fontFamily={d.font} fontWeight="700" {...textProps}>
                  {d.pet.name}
                </text>
              )}
            </g>
          );
        }
        if (m.kind === 'text') {
          if (m.sleeve) {
            const { top, bottom, angle } = g.arm;
            const mid = lerp(top, bottom, 0.45);
            return (
              <text key={i} x={mid[0]} y={mid[1]} textAnchor="middle" dominantBaseline="middle" fontSize={m.size} fontFamily={d.font} fontWeight="800"
                transform={`rotate(${angle} ${mid[0]} ${mid[1]})`} letterSpacing="1" {...textProps}>
                {d.text}
              </text>
            );
          }
          return (
            <text key={i} x={m.x} y={m.y} textAnchor="middle" fontSize={m.size} fontFamily={d.font} fontWeight="700" {...textProps}>
              {d.text}
            </text>
          );
        }
        let { x, y } = m;
        let rot = 0;
        if (m.sleeve) {
          const p = lerp(g.arm.top, g.arm.bottom, 0.22);
          x = CX * 2 - p[0] - 3;
          y = p[1] + 9;
          rot = -(g.arm.angle - 90);
        }
        return (
          <text
            key={i} x={x} y={y} textAnchor="middle" fontSize={m.size}
            fontFamily="'Graduate', 'Arial Black', sans-serif" fontWeight="700"
            fill={textColor} stroke={busy || m.sleeve ? halo : darken(textColor, 0.3)} strokeWidth={busy || m.sleeve ? 3 : m.size > 40 ? 1.5 : 0.6} paintOrder="stroke"
            transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
          >
            {d.number}
          </text>
        );
      })}
    </svg>
  );
}
