// The endless "doomscroll" feed: keeps knitting new ideas for the same person
// as you scroll. Tap one to open it in the big preview and customise it.
import { useEffect, useRef, useState } from 'react';
import Sweater from './Sweater.jsx';
import { feedDesigns } from '../engine/design.js';
import { GARMENTS, PATTERNS } from '../data/options.js';

const PAGE = 12;

export default function Feed({ profile, onPick }) {
  const [items, setItems] = useState(() => feedDesigns(profile, 0, PAGE));
  const sentinel = useRef(null);

  useEffect(() => {
    setItems(feedDesigns(profile, 0, PAGE));
  }, [profile]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return undefined;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) setItems((cur) => [...cur, ...feedDesigns(profile, cur.length, PAGE)]);
    }, { rootMargin: '400px' });
    io.observe(el);
    return () => io.disconnect();
  }, [profile]);

  return (
    <section className="feed">
      <div className="feed-head">
        <h2>Keep scrolling for more ideas</h2>
        <p>Every one is still made from their quiz. Tap one you love to open and customise it.</p>
      </div>
      <div className="feed-grid">
        {items.map((d, i) => (
          <button key={i} className="feed-card" onClick={() => onPick(d)}>
            <Sweater design={d} />
            <span>{PATTERNS[d.pattern].label} {GARMENTS[d.garment].label.toLowerCase()}</span>
          </button>
        ))}
      </div>
      <div ref={sentinel} className="feed-more">Knitting more…</div>
    </section>
  );
}
