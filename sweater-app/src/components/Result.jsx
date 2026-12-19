import { useMemo, useRef, useState } from 'react';
import Sweater from './Sweater.jsx';
import Customize from './Customize.jsx';
import Feed from './Feed.jsx';
import { STYLES } from '../data/styles.js';
import { MOODS } from '../data/colors.js';
import { GARMENTS, NECKLINES, FITS, TEXTURES, PATTERNS } from '../data/options.js';
import { aestheticName } from '../engine/profile.js';
import { generateDesigns, explain, quoteFor, relatableLines } from '../engine/design.js';

function summary(d) {
  const neck = d.garment === 'pullover' || d.garment === 'cardigan' ? `${NECKLINES[d.neckline].label} ` : '';
  return `${FITS[d.fit].label} ${TEXTURES[d.texture].label.toLowerCase()} ${neck.toLowerCase()}${GARMENTS[d.garment].label.toLowerCase()} · ${PATTERNS[d.pattern].label} · Size ${d.size}`;
}

export default function Result({ profile, onRetake }) {
  const initial = useMemo(() => generateDesigns(profile), [profile]);
  const [designs, setDesigns] = useState(initial);
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState(false);
  const svgWrap = useRef(null);
  const d = designs[active];
  const reasons = explain(d, profile);
  const lines = relatableLines(profile);
  const quote = quoteFor(profile);
  const main = STYLES[profile.main];

  const blend = profile.ranked
    .filter((s) => profile.weights[s] > 0)
    .slice(0, 3)
    .map((s) => ({ id: s, name: STYLES[s].name, pct: Math.round(profile.weights[s] * 100) }));

  const update = (nd) => setDesigns(designs.map((x, i) => (i === active ? nd : x)));
  const reset = () => update(initial[active] || designs[active]);

  const download = () => {
    const svg = svgWrap.current?.querySelector('svg');
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-sweater.svg';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const pickFromFeed = (nd) => {
    setDesigns([...designs, nd]);
    setActive(designs.length);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
    <div className="result">
      <section className="stage">
        <div className="sweater-frame" ref={svgWrap}>
          <Sweater design={d} className="sweater-big" />
        </div>
        <p className="summary">{summary(d)}</p>

        <div className="variants">
          {designs.map((v, i) => (
            <button key={i} className={`variant ${i === active ? 'on' : ''}`} onClick={() => setActive(i)} aria-label={`Design ${i + 1}`}>
              <Sweater design={v} />
              <span>{['Best match', 'Option 2', 'Option 3'][i] || 'From the feed'}</span>
            </button>
          ))}
        </div>

        <div className="actions">
          <button className={editing ? 'primary' : 'secondary'} onClick={() => setEditing(!editing)}>
            {editing ? 'Done customising' : '✂️ Customise'}
          </button>
          <button className="secondary" onClick={download}>⬇️ Download</button>
          <button className="ghost" onClick={onRetake}>↺ Retake quiz</button>
        </div>
        {editing && (
          <>
            <Customize design={d} onChange={update} />
            <button className="ghost small" onClick={reset}>Reset this design</button>
          </>
        )}
      </section>

      <section className="card">
        <p className="eyebrow">Their sweater personality</p>
        <h1>{aestheticName(profile)}</h1>
        <p className="about">{main.about}</p>

        <div className="blend">
          {blend.map((b) => (
            <div key={b.id} className="blend-row">
              <span>{b.name}</span>
              <div className="bar"><div style={{ width: `${b.pct}%` }} /></div>
              <span className="pct">{b.pct}%</span>
            </div>
          ))}
        </div>

        <ul className="lines">
          {lines.map((l) => <li key={l}>{l}</li>)}
        </ul>

        <div className="palette">
          {profile.palette.map((c, i) => (
            <div key={c.role} className="pal">
              <span className="sw" style={{ background: d.palette[i] }} />
              <strong>{c.name}</strong>
              <small>{c.mood ? MOODS[c.mood].trait : c.role.toLowerCase()}</small>
            </div>
          ))}
        </div>

        <h3>Why this design</h3>
        <ul className="reasons">
          {reasons.map((r, i) => (
            <li key={i}>
              {r.hex ? <span className="sw small" style={{ background: r.hex }} /> : <span className="bullet">{{ shape: '🧥', knit: '🧶', climate: '🌡️', personal: '🐾' }[r.kind]}</span>}
              <span>{r.text}</span>
            </li>
          ))}
        </ul>

        <blockquote>“{quote}”</blockquote>
        <p className="tiny">Inspired by colour psychology and stylist style-personality types. Colour meanings vary between cultures, so make it yours with Customise.</p>
      </section>
    </div>
    <Feed profile={profile} onPick={pickFromFeed} />
    </>
  );
}
