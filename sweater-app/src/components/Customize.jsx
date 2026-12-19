import { GARMENTS, NECKLINES, SLEEVES, FITS, LENGTHS, TEXTURES, PATTERNS, BUTTONS } from '../data/options.js';
import { SIZES } from '../data/quiz.js';
import { allowedNecklines, allowedSleeves, allowedTextures, allowedPatterns, normalize } from '../engine/design.js';
import { PersonalFields } from './Quiz.jsx';

function Select({ label, value, options, table, onChange }) {
  return (
    <label className="select">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((id) => <option key={id} value={id}>{table ? table[id].label : id}</option>)}
      </select>
    </label>
  );
}

const ZONES = [
  ['body', 'Body'],
  ['sleeves', 'Sleeves'],
  ['trim', 'Collar, cuffs & hem'],
  ['patA', 'Pattern colour 1'],
  ['patB', 'Pattern colour 2'],
];

export default function Customize({ design, onChange }) {
  const d = design;
  const set = (patch) => onChange(normalize({ ...d, ...patch }));
  const setZone = (k, v) => onChange({ ...d, zones: { ...d.zones, [k]: Number(v) } });
  const setColour = (i, hex) => onChange({ ...d, palette: d.palette.map((c, j) => (j === i ? hex : c)) });
  const hasButtons = d.garment === 'cardigan' || d.neckline === 'polo';

  return (
    <div className="customize">
      <h3>Shape</h3>
      <div className="grid">
        <Select label="Type" value={d.garment} options={Object.keys(GARMENTS)} table={GARMENTS} onChange={(v) => set({ garment: v })} />
        <Select label="Neck" value={d.neckline} options={allowedNecklines(d.garment)} table={NECKLINES} onChange={(v) => set({ neckline: v })} />
        <Select label="Sleeves" value={d.sleeves} options={allowedSleeves(d.garment)} table={SLEEVES} onChange={(v) => set({ sleeves: v })} />
        <Select label="Fit" value={d.fit} options={Object.keys(FITS)} table={FITS} onChange={(v) => set({ fit: v })} />
        <Select label="Length" value={d.length} options={Object.keys(LENGTHS)} table={LENGTHS} onChange={(v) => set({ length: v })} />
        <Select label="Size" value={d.size} options={SIZES} onChange={(v) => set({ size: v })} />
      </div>

      <h3>Knit &amp; pattern</h3>
      <div className="grid">
        <Select label="Knit" value={d.texture} options={allowedTextures(d.garment, d.fit)} table={TEXTURES} onChange={(v) => set({ texture: v })} />
        <Select label="Pattern" value={d.pattern} options={allowedPatterns(d.garment)} table={PATTERNS} onChange={(v) => set({ pattern: v })} />
        <label className="select">
          <span>Pattern size</span>
          <select value={d.patternScale} onChange={(e) => set({ patternScale: e.target.value })}>
            <option value="small">Small</option>
            <option value="large">Large</option>
          </select>
        </label>
        {hasButtons && <Select label="Buttons" value={d.buttons} options={Object.keys(BUTTONS)} table={BUTTONS} onChange={(v) => set({ buttons: v })} />}
      </div>

      <h3>Colours</h3>
      <div className="colour-row">
        {d.palette.map((hex, i) => (
          <label key={i} className="colour-pick" title="Change this colour">
            <input type="color" value={hex} onChange={(e) => setColour(i, e.target.value)} />
            <span>{i + 1}</span>
          </label>
        ))}
      </div>
      <div className="zones">
        {ZONES.map(([k, label]) => (
          <div key={k} className="zone">
            <span>{label}</span>
            <div className="zone-dots">
              {k === 'trim' && (
                <button className={`dot auto ${d.zones.trim === -1 ? 'on' : ''}`} title="Match the body" onClick={() => setZone('trim', -1)}>=</button>
              )}
              {d.palette.map((hex, i) => (
                <button
                  key={i}
                  className={`dot ${d.zones[k] === i ? 'on' : ''}`}
                  style={{ background: hex }}
                  aria-label={`${label}: colour ${i + 1}`}
                  onClick={() => setZone(k, i)}
                />
              ))}
            </div>
          </div>
        ))}
        <label className="toggle">
          <input type="checkbox" checked={d.tipping} onChange={(e) => onChange({ ...d, tipping: e.target.checked })} />
          Stripes on collar and cuffs
        </label>
      </div>

      <h3>Personal touches</h3>
      <PersonalFields
        compact
        value={{ text: d.text, number: d.number, pet: d.pet }}
        onChange={(p) => onChange({ ...d, text: p.text, number: p.number, pet: p.pet })}
      />
    </div>
  );
}
