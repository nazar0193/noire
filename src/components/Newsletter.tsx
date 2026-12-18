import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EDITORIAL } from '../data/editorial';
import { EditorialImage } from './EditorialArt';
import { EASE, Icon, SplitText, Rise } from './primitives';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const valid = EMAIL.test(email.trim());
  const error = touched && !valid ? (email ? 'Please check the address, it looks incomplete.' : 'An email address is needed to send the letters.') : touched && !consent ? 'Please confirm you would like to receive the letters.' : '';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid || !consent) return;
    setState('sending');
    // Local demo: stored on this device only, nothing is sent anywhere.
    window.setTimeout(() => {
      const list = JSON.parse(localStorage.getItem('noire-letters') || '[]') as string[];
      if (!list.includes(email.trim())) list.push(email.trim());
      localStorage.setItem('noire-letters', JSON.stringify(list));
      setState('done');
    }, 900);
  };

  return (
    <section className="section news" data-theme="paper">
      <div className="wrap news-grid">
        <EditorialImage slot={EDITORIAL.newsletter} className="news-img" parallax={0.08} />
        <div className="news-copy">
          <p className="eyebrow dim">VI — Correspondence</p>
          <SplitText as="h2" text="Letters from" className="serif news-title" />
          <SplitText as="h2" text="the maison." className="serif news-title italic" delay={0.12} />
          <Rise delay={0.2}>
            <p className="dim news-intro">Four times a year: a new composition before it is released, a note from the atelier, and an invitation to our private sampling evenings.</p>
          </Rise>
          <AnimatePresence mode="wait">
            {state !== 'done' ? (
              <motion.form key="form" className="news-form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
                <label className={`field ${error && !valid ? 'has-error' : ''}`}>
                  <span className="field-label">Email address</span>
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => email && setTouched(true)}
                    placeholder="you@example.com"
                    aria-invalid={!!error && !valid}
                    aria-describedby="news-error"
                  />
                  <button type="submit" className="news-submit" disabled={state === 'sending'} aria-label="Subscribe">
                    {state === 'sending' ? <span className="spinner" /> : <Icon.Arrow />}
                  </button>
                </label>
                <label className="check">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                  <span className="check-box">
                    <Icon.Check size={12} />
                  </span>
                  <span className="dim">I would like to receive letters from NOIRÉ. Unsubscribe at any time.</span>
                </label>
                <AnimatePresence>
                  {error && (
                    <motion.p id="news-error" className="field-error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.form>
            ) : (
              <motion.div key="done" className="news-done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
                <span className="news-done-mark">
                  <Icon.Check />
                </span>
                <div>
                  <p className="serif">Thank you.</p>
                  <p className="dim">The first letter will find you at the turn of the season.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
