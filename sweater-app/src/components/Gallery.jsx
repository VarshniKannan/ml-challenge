// Every option drawn side by side (open the app with #gallery). Used to check drawings.
import Sweater from './Sweater.jsx';
import { NECKLINES_FOR, PATTERNS, TEXTURES } from '../data/options.js';
import { normalize } from '../engine/design.js';

const PALETTE = ['#E9B8B5', '#8FA58A', '#2E3A59', '#F2EAD8', '#7A5038'];
const base = {
  garment: 'pullover', neckline: 'crew', sleeves: 'full', fit: 'regular', length: 'regular', texture: 'plain',
  pattern: 'solid', patternScale: 'small', buttons: 'wood', palette: PALETTE,
  zones: { body: 0, sleeves: 0, trim: -1, patA: 1, patB: 2 }, tipping: false, text: '', number: '', pet: null,
  font: "'Nunito', sans-serif", size: 'M', cut: 'unisex',
};

const items = [];
for (const [g, necks] of Object.entries(NECKLINES_FOR)) for (const n of necks) items.push({ label: `${g} / ${n}`, d: { garment: g, neckline: n } });
for (const p of Object.keys(PATTERNS)) items.push({ label: `pattern ${p}`, d: { pattern: p } });
for (const p of ['checker', 'hearts', 'argyle']) items.push({ label: `${p} large`, d: { pattern: p, patternScale: 'large' } });
for (const t of Object.keys(TEXTURES)) items.push({ label: `knit ${t}`, d: { texture: t } });
items.push({ label: 'balloon cropped fitted', d: { sleeves: 'balloon', length: 'cropped', fit: 'fitted' } });
items.push({ label: 'half oversized long', d: { sleeves: 'half', fit: 'oversized', length: 'long' } });
items.push({ label: 'tipped + trim', d: { pattern: 'tipped', neckline: 'v', zones: { ...base.zones, trim: 3 } } });
items.push({ label: 'contrast sleeves', d: { zones: { ...base.zones, sleeves: 2 } } });
items.push({ label: 'dog + name', d: { pet: { type: 'dog', fur: '#D9A35B', ears: 'floppy', name: 'Biscuit' } } });
items.push({ label: 'cat + text + number', d: { pet: { type: 'cat', fur: '#2A2522', ears: 'pointy', name: 'Luna' }, text: 'Paris', number: '7', garment: 'hoodie' } });
items.push({ label: 'number only', d: { number: '18', zones: { ...base.zones, body: 2 } } });
items.push({ label: 'busy + all personal', d: { pattern: 'fairisle', pet: { type: 'dog', fur: '#F7F5F0', ears: 'floppy', name: 'Max' }, text: 'Mumbai', number: '10' } });

export default function Gallery() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, padding: 12 }}>
      {items.map(({ label, d }) => (
        <div key={label} style={{ background: '#fff', borderRadius: 10, padding: 4, fontSize: 11 }}>
          <Sweater design={normalize({ ...base, ...d, zones: d.zones || base.zones })} />
          {label}
        </div>
      ))}
    </div>
  );
}
