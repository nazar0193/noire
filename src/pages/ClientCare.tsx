import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'react-router';
import { scrollToEl } from '../lib/scroll';
import { PageShell, Footer } from '../components/Overlays';
import { Button, Rise, SplitText } from '../components/primitives';
import { usePageMeta } from '../hooks/usePageMeta';

const CARE = [
  {
    id: 'delivery',
    t: 'Delivery',
    items: [
      'Courier across Kazakhstan in 1–3 working days; Almaty and Astana next day when ordered before 14:00.',
      'Complimentary from 100 000 ₸; otherwise 3 500 ₸.',
      'Or collect from the Almaty atelier, by appointment.',
    ],
  },
  {
    id: 'returns',
    t: 'Returns',
    items: [
      'Unopened flacons may be returned within 14 days, in their original wrapping.',
      'Open a return from your order confirmation, or write to client care.',
      'Discovery Sets and samples cannot be returned once opened.',
    ],
  },
  {
    id: 'gifting',
    t: 'Samples & gifting',
    items: [
      'Two 1.5 ml samples of your choice with every order.',
      'Every order is wrapped in the house paper and tied by hand.',
      'Add a handwritten card at checkout; prices are never included.',
    ],
  },
];

const FAQ = [
  {
    q: 'Which composition should I start with?',
    a: 'Try the Discovery Set: all eight in 2 ml vials. The home page also has a short guide that suggests one from the hour you love and the texture you are drawn to.',
  },
  { q: 'What is the difference between Eau de Parfum and Extrait?', a: 'Concentration. Our Extraits (Nº02 After Hours, Nº07 Black Orchid) carry more perfume oil and sit closer to the skin for longer. Their stones are polished; the Eaux de Parfum have matte stones.' },
  { q: 'Can the flacon be refilled?', a: 'The stone lifts away from a standard 15 mm neck, so a Cairn can be refilled at the atelier.' },
  { q: 'How should I store my fragrance?', a: 'Away from light and heat, stone on. The glass is heavy enough to stand on a bathroom shelf, but a drawer is kinder to the juice.' },
  { q: 'Is this a real shop?', a: 'No. NOIRÉ is a fictional house built as a portfolio project. Checkout is a demonstration: no payment is taken, nothing is shipped and no data leaves your browser.' },
];

export default function ClientCare() {
  usePageMeta({
    title: 'Client Care',
    description: 'Delivery, returns, samples and gifting, and answers to common questions about NOIRÉ compositions and the Cairn flacon.',
  });
  // Footer links land on a section: wait for the page transition, then glide there.
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = window.setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) scrollToEl(el, -110);
    }, 700);
    return () => window.clearTimeout(t);
  }, [hash]);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') ?? '').trim();
    const email = String(f.get('email') ?? '').trim();
    const msg = String(f.get('message') ?? '').trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || msg.length < 10) {
      setError('Please add your name, a valid email and a message of a few words.');
      return;
    }
    setError(null);
    setSent(name.split(' ')[0]);
    e.currentTarget.reset();
  };

  return (
    <PageShell>
      <section className="page-hero" data-theme="ink">
        <div className="wrap">
          <p className="eyebrow dim">Client care</p>
          <h1 className="serif coll-title">
            <SplitText text="At your" trigger delay={0.35} /> <SplitText text="service." className="italic" trigger delay={0.5} />
          </h1>
          <nav className="care-jump" aria-label="On this page">
            {[...CARE.map((c) => ({ id: c.id, t: c.t })), { id: 'faq', t: 'Questions' }, { id: 'contact', t: 'Write to us' }].map((c) => (
              <a key={c.id} href={`#${c.id}`} className="eyebrow">
                {c.t}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="section" data-theme="paper">
        <div className="wrap care-grid">
          {CARE.map((c, i) => (
            <Rise key={c.id} delay={i * 0.06} className="care-block">
              <h2 id={c.id} className="serif">
                {c.t}
              </h2>
              <ul>
                {c.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </Rise>
          ))}
        </div>
      </section>

      <section className="section" data-theme="sand">
        <div className="wrap care-faq">
          <h2 id="faq" className="serif maison-h2">
            Questions<span className="italic">, answered.</span>
          </h2>
          <div>
            {FAQ.map((f) => (
              <details key={f.q} className="care-q">
                <summary className="serif">{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section" data-theme="ink">
        <div className="wrap care-contact">
          <div>
            <h2 id="contact" className="serif maison-h2">
              Write to us<span className="italic">.</span>
            </h2>
            <p className="dim">Monday to Saturday, 11:00 to 20:00 (Almaty). We answer within a day.</p>
            <p className="dim care-demo">This form is a demonstration: it checks what you type, but nothing is sent or stored.</p>
          </div>
          {sent ? (
            <div className="care-sent" role="status">
              <p className="serif">Thank you, {sent}.</p>
              <p className="dim">In a real boutique your note would now be with client care. Here, nothing has been sent.</p>
              <Button variant="line" onClick={() => setSent(null)}>
                Write another
              </Button>
            </div>
          ) : (
            <form className="care-form" onSubmit={submit} noValidate>
              <label>
                <span className="eyebrow dim">Name</span>
                <input name="name" autoComplete="name" />
              </label>
              <label>
                <span className="eyebrow dim">Email</span>
                <input name="email" type="email" autoComplete="email" />
              </label>
              <label className="care-full">
                <span className="eyebrow dim">Message</span>
                <textarea name="message" rows={4} />
              </label>
              {error && (
                <p className="care-error care-full" role="alert">
                  {error}
                </p>
              )}
              <div className="care-full">
                <Button type="submit" variant="paper" arrow>
                  Send (demo)
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </PageShell>
  );
}
