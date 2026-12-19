import { useState } from 'react';
import { QUESTIONS, CUTS, SIZES, PET_FURS } from '../data/quiz.js';
import { COLORS } from '../data/colors.js';

function FitStep({ value, onChange }) {
  const v = { cut: 'unisex', size: 'M', ...value };
  return (
    <div className="fit-step">
      <p className="label">Cut</p>
      <div className="chips">
        {CUTS.map((c) => (
          <button key={c.id} className={`chip ${v.cut === c.id ? 'on' : ''}`} onClick={() => onChange({ ...v, cut: c.id })}>
            {c.label}
          </button>
        ))}
      </div>
      <p className="label">Size</p>
      <div className="chips">
        {SIZES.map((s) => (
          <button key={s} className={`chip size ${v.size === s ? 'on' : ''}`} onClick={() => onChange({ ...v, size: s })}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PersonalFields({ value, onChange, compact }) {
  const v = { text: '', number: '', pet: null, ...value };
  const pet = v.pet;
  const setPet = (p) => onChange({ ...v, pet: p ? { type: 'dog', fur: PET_FURS[1].hex, ears: 'floppy', name: '', ...pet, ...p } : null });

  return (
    <div className={`personal ${compact ? 'compact' : ''}`}>
      <div className="field">
        <p className="label">🐾 Do they have a pet?</p>
        <div className="chips">
          <button className={`chip ${!pet ? 'on' : ''}`} onClick={() => setPet(null)}>No pet</button>
          <button className={`chip ${pet?.type === 'dog' ? 'on' : ''}`} onClick={() => setPet({ type: 'dog', ears: pet?.ears || 'floppy' })}>🐶 Dog</button>
          <button className={`chip ${pet?.type === 'cat' ? 'on' : ''}`} onClick={() => setPet({ type: 'cat', ears: 'pointy' })}>🐱 Cat</button>
        </div>
        {pet && (
          <div className="pet-details">
            <p className="label small">Fur colour</p>
            <div className="furs">
              {PET_FURS.map((f) => (
                <button
                  key={f.id}
                  className={`fur ${pet.fur === f.hex ? 'on' : ''}`}
                  style={{ background: f.hex }}
                  title={f.label}
                  aria-label={f.label}
                  onClick={() => setPet({ fur: f.hex })}
                />
              ))}
            </div>
            <p className="label small">Ears</p>
            <div className="chips">
              <button className={`chip ${pet.ears === 'floppy' ? 'on' : ''}`} onClick={() => setPet({ ears: 'floppy' })}>Floppy</button>
              <button className={`chip ${pet.ears === 'pointy' ? 'on' : ''}`} onClick={() => setPet({ ears: 'pointy' })}>Pointy</button>
            </div>
            <input
              className="text-input"
              placeholder="Pet’s name (optional)"
              maxLength={12}
              value={pet.name}
              onChange={(e) => setPet({ name: e.target.value })}
            />
          </div>
        )}
      </div>
      <div className="field">
        <p className="label">✍️ A name, word or short line</p>
        <input
          className="text-input"
          placeholder="e.g. their name, a city, a band, a favourite line"
          maxLength={18}
          value={v.text}
          onChange={(e) => onChange({ ...v, text: e.target.value })}
        />
        {!compact && <p className="tiny">Type it yourself. We knit it in our own fonts (no logos or characters).</p>}
      </div>
      <div className="field">
        <p className="label">⚽ A lucky or jersey number</p>
        <input
          className="text-input short"
          inputMode="numeric"
          placeholder="e.g. 7"
          maxLength={2}
          value={v.number}
          onChange={(e) => onChange({ ...v, number: e.target.value.replace(/\D/g, '') })}
        />
      </div>
    </div>
  );
}

export default function Quiz({ onDone, onExit }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ cut: { cut: 'unisex', size: 'M' }, personal: {} });
  const q = QUESTIONS[step];
  const last = step === QUESTIONS.length - 1;

  const next = (a = answers) => {
    if (last) onDone(a);
    else setStep(step + 1);
  };
  const pick = (id) => {
    const a = { ...answers, [q.id]: id };
    setAnswers(a);
    setTimeout(() => next(a), 180);
  };

  return (
    <div className="quiz">
      <div className="quiz-top">
        <button className="ghost" onClick={() => (step === 0 ? onExit() : setStep(step - 1))}>← Back</button>
        <div className="progress"><div style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} /></div>
        <span className="count">{step + 1}/{QUESTIONS.length}</span>
      </div>

      <div className="question" key={q.id}>
        <h2>{q.title}</h2>
        {q.hint && <p className="hint">{q.hint}</p>}

        {q.type === 'single' && (
          <div className={`options ${q.options.length > 6 ? 'many' : ''}`}>
            {q.options.map((o) => (
              <button key={o.id} className={`option ${answers[q.id] === o.id ? 'on' : ''}`} onClick={() => pick(o.id)}>
                {o.emoji && <span className="emoji">{o.emoji}</span>}
                <span>{o.label}</span>
              </button>
            ))}
          </div>
        )}

        {q.type === 'swatch' && (
          <div className="swatches">
            {q.options.map((o) => (
              <button key={o.id} className={`swatch-card ${answers[q.id] === o.id ? 'on' : ''}`} onClick={() => pick(o.id)}>
                <div className="strip">
                  {o.swatch.map((c) => <span key={c} style={{ background: COLORS[c].hex }} />)}
                </div>
                <span>{o.label}</span>
              </button>
            ))}
          </div>
        )}

        {q.type === 'fit' && (
          <>
            <FitStep value={answers.cut} onChange={(v) => setAnswers({ ...answers, cut: v })} />
            <button className="primary" onClick={() => next()}>Next</button>
          </>
        )}

        {q.type === 'personal' && (
          <>
            <PersonalFields value={answers.personal} onChange={(v) => setAnswers({ ...answers, personal: v })} />
            <button className="primary" onClick={() => next()}>Knit my sweater ✨</button>
          </>
        )}
      </div>
    </div>
  );
}
