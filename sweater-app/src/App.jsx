import { useState } from 'react';
import Quiz from './components/Quiz.jsx';
import Result from './components/Result.jsx';
import Sweater from './components/Sweater.jsx';
import Gallery from './components/Gallery.jsx';
import { computeProfile } from './engine/profile.js';
import { generateDesigns } from './engine/design.js';

// Three sample personalities for the landing page.
const SAMPLES = [
  { vibe: 'romanticise', effort: 'neat', palette: 'pastel', group: 'care', weekend: 'book', word: 'sweet', occasion: 'date', climate: 'cool', cut: { cut: 'womens', size: 'S' }, personal: {} },
  { vibe: 'hoodie', effort: 'throw', palette: 'street', group: 'laugh', weekend: 'games', word: 'chill', occasion: 'lounge', climate: 'mild', cut: { cut: 'mens', size: 'L' }, personal: { number: '7' } },
  { vibe: 'signature', effort: 'neat', palette: 'neutrals', group: 'secrets', weekend: 'cafe', word: 'classy', occasion: 'office', climate: 'cool', cut: { cut: 'unisex', size: 'M' }, personal: {} },
].map((a) => generateDesigns(computeProfile(a))[0]);

export default function App() {
  const [screen, setScreen] = useState(window.location.hash === '#gallery' ? 'gallery' : 'home');
  const [profile, setProfile] = useState(null);

  return (
    <div className="app">
      <header className="top">
        <button className="logo" onClick={() => setScreen('home')}>Knitality<span>.</span></button>
      </header>

      {screen === 'home' && (
        <main className="home">
          <div className="hero-text">
            <p className="eyebrow">A sweater designer for the people you love</p>
            <h1>Tell us who they are.<br />We’ll knit their personality.</h1>
            <p className="lede">
              Ten quick questions about their vibe, and we design a sweater that feels like them: the colours,
              the shape, the knit and the little details, with the reasons behind every choice.
            </p>
            <button className="primary big" onClick={() => setScreen('quiz')}>Start the quiz</button>
            <p className="tiny">Takes about a minute. No sign-up.</p>
          </div>
          <div className="hero-art">
            {SAMPLES.map((d, i) => (
              <div key={i} className={`hero-sweater s${i}`}>
                <Sweater design={d} />
              </div>
            ))}
          </div>
        </main>
      )}

      {screen === 'gallery' && <Gallery />}

      {screen === 'quiz' && (
        <Quiz
          onExit={() => setScreen('home')}
          onDone={(answers) => {
            setProfile(computeProfile(answers));
            setScreen('result');
            window.scrollTo(0, 0);
          }}
        />
      )}

      {screen === 'result' && profile && <Result profile={profile} onRetake={() => setScreen('quiz')} />}
    </div>
  );
}
