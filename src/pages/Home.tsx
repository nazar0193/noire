import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { PRODUCTS, getProduct, fromPrice, type Product } from '../data/products';
import { EDITORIAL } from '../data/editorial';
import { useUI } from '../store/ui';
import { usePrice } from '../hooks/usePrice';
import { scrollToEl } from '../lib/scroll';
import { PageShell, Footer } from '../components/Overlays';
import { ProductCard, BottleShot } from '../components/ProductCard';
import { EditorialImage } from '../components/EditorialArt';
import { Button, EASE, Icon, Rise, ScrubText, SplitText, RevealImage } from '../components/primitives';
import { Newsletter } from '../components/Newsletter';

const HeroScene = lazy(() => import('../three/HeroScene'));

const SIGNATURES = ['after-hours', 'velvet-smoke', 'silence'].map((s) => getProduct(s)!);

/* ── Hero ───────────────────────────────────────────────────── */

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const loaded = useUI((s) => s.loaded);
  const setLoaded = useUI((s) => s.setLoaded);
  const [current, setCurrent] = useState<Product>(SIGNATURES[0]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-35%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const lineScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  return (
    <section ref={ref} className="hero grain" data-theme="ink">
      <div className="hero-canvas">
        <Suspense fallback={null}>
          <HeroScene product={current} progress={scrollYProgress} onReady={setLoaded} />
        </Suspense>
      </div>

      <motion.div className="hero-type" style={{ y: copyY, opacity: copyOpacity, scale: lineScale }} aria-hidden>
        <span className="hero-line hero-line-1 serif">
          <SplitText text="Scent is" trigger={loaded} delay={0.15} />
        </span>
        <span className="hero-line hero-line-2 serif">
          <SplitText text="a form of" trigger={loaded} delay={0.3} />
        </span>
        <span className="hero-line hero-line-3 serif italic">
          <SplitText text="memory." trigger={loaded} delay={0.45} />
        </span>
      </motion.div>
      <h1 className="sr-only">Scent is a form of memory.</h1>

      <motion.div className="hero-meta wrap" style={{ opacity: copyOpacity }}>
        <motion.div className="hero-intro" initial={{ opacity: 0, y: 20 }} animate={loaded ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.9, duration: 1.2, ease: EASE }}>
          <p className="eyebrow dim">Maison de Parfum · Collection Nº I</p>
          <p className="hero-desc">
            Eight compositions on memory, light and stillness. Composed slowly, bottled by hand, and made to be worn close.
          </p>
          <Button to="/collection" variant="paper" arrow cursor="Enter">
            Discover the collection
          </Button>
        </motion.div>

        <motion.div className="hero-switch" initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : undefined} transition={{ delay: 1.2, duration: 1 }}>
          <p className="eyebrow dim">In the light</p>
          <ul>
            {SIGNATURES.map((p) => (
              <li key={p.id}>
                <button type="button" className={current.id === p.id ? 'is-on' : ''} onClick={() => setCurrent(p)} aria-pressed={current.id === p.id}>
                  <span className="num">Nº{p.number}</span>
                  <span>{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <AnimatePresence mode="wait">
            <motion.p key={current.id} className="hero-switch-tag serif italic" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5, ease: EASE }}>
              {current.tagline}{' '}
              <Link to={`/fragrance/${current.slug}`} className="hero-switch-link">
                View <Icon.Arrow size={14} />
              </Link>
            </motion.p>
          </AnimatePresence>
        </motion.div>

        <motion.button type="button" className="hero-scroll" onClick={() => scrollToEl('#house', 0)} initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : undefined} transition={{ delay: 1.4, duration: 1 }}>
          <span className="eyebrow">Scroll</span>
          <span className="hero-scroll-line" />
        </motion.button>
      </motion.div>
    </section>
  );
}

/* ── The house (manifesto) ──────────────────────────────────── */

function House() {
  const facts = [
    { k: '22%', v: 'Average perfume concentration across the collection' },
    { k: '6', v: 'Weeks of maceration before every bottling' },
    { k: 'Nº', v: 'Each flacon numbered by hand in the atelier' },
  ];
  return (
    <section id="house" className="section house" data-theme="ink">
      <div className="wrap house-grid">
        <Rise className="house-eyebrow">
          <p className="eyebrow dim">I — The House</p>
        </Rise>
        <ScrubText
          className="serif house-text"
          text="NOIRÉ is a house of _quiet perfumery. We compose slowly, from raw materials chosen for their character rather than their cost. Each fragrance begins with a single memory, a room, a season, an hour, and is refined until it says _only _what _is _necessary."
        />
        <div className="house-facts">
          {facts.map((f, i) => (
            <Rise key={f.v} delay={i * 0.1} className="fact">
              <span className="fact-k serif">{f.k}</span>
              <span className="fact-v dim">{f.v}</span>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Featured collection: asymmetric editorial grid ─────────── */

function Featured() {
  const price = usePrice();
  const picks = ['silence', 'after-hours', 'velvet-smoke', 'midnight-fig', 'black-orchid'].map((s) => getProduct(s)!);
  return (
    <section className="section featured" data-theme="paper">
      <div className="wrap">
        <header className="featured-head">
          <p className="eyebrow dim">II — The Collection</p>
          <SplitText as="h2" text="Eight compositions," className="serif featured-title" />
          <SplitText as="h2" text="one quiet obsession." className="serif featured-title italic" delay={0.15} />
          <Rise delay={0.3} className="featured-intro">
            <p className="dim">
              Each perfume in the collection is numbered in the order it was finished. Together they map a single year of the perfumers’ lives, from the first cold morning to the last warm evening.
            </p>
            <Link to="/collection" className="text-link">
              View all eight <Icon.Arrow size={15} />
            </Link>
          </Rise>
        </header>

        <div className="featured-grid">
          {picks.map((p, i) => (
            <article key={p.id} className={`feat feat-${i}`}>
              <Link to={`/fragrance/${p.slug}`} className="feat-media" data-cursor="Discover">
                <RevealImage src={`/renders/${p.slug}-${i === 0 ? 'card' : i % 2 ? 'hero' : 'angle'}.webp`} alt={`Nº${p.number} ${p.name}`} parallax={0.06} delay={(i % 2) * 0.12} />
              </Link>
              <Rise className="feat-caption" delay={0.15}>
                <span className="num feat-num">Nº{p.number}</span>
                <div>
                  <h3 className="serif">
                    <Link to={`/fragrance/${p.slug}`}>{p.name}</Link>
                  </h3>
                  <p className="dim">{p.tagline}</p>
                </div>
                <span className="feat-price">
                  {p.family} · {price(fromPrice(p))}
                </span>
              </Rise>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Campaign band ──────────────────────────────────────────── */

function Campaign() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['6%', '-22%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-24%', '4%']);
  return (
    <section ref={ref} className="campaign" data-theme="ink">
      <EditorialImage slot={EDITORIAL.campaign} className="campaign-img" parallax={0.14} />
      <div className="campaign-veil" />
      <div className="campaign-type serif" aria-hidden>
        <motion.span style={{ x: x1 }}>Composed in darkness</motion.span>
        <motion.span style={{ x: x2 }} className="italic">
          worn in light
        </motion.span>
      </div>
      <div className="wrap campaign-foot">
        <Rise>
          <p className="eyebrow">Campaign · Winter</p>
        </Rise>
        <Rise delay={0.1}>
          <p className="campaign-copy">
            For the new season the maison returns to its first material: shadow. Five compositions for the long, slow hours after dark.
          </p>
        </Rise>
      </div>
    </section>
  );
}

/* ── Bestsellers rail ───────────────────────────────────────── */

function Bestsellers() {
  const rail = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const items = useMemo(() => [...PRODUCTS.filter((p) => p.bestseller), ...PRODUCTS.filter((p) => !p.bestseller)], []);

  const onScroll = () => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
  };

  const nudge = (dir: number) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.card');
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 360) + 24), behavior: 'smooth' });
  };

  // Drag-to-scroll with the mouse (touch scrolls natively)
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = false;
    const dn = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const mv = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startLeft - dx;
    };
    const up = () => {
      down = false;
    };
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener('pointerdown', dn);
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', dn);
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('click', click, true);
    };
  }, []);

  return (
    <section className="section best" data-theme="sand">
      <div className="wrap best-head">
        <div>
          <p className="eyebrow dim">III — Most worn</p>
          <SplitText as="h2" text="The signatures" className="serif best-title" />
        </div>
        <div className="best-controls">
          <button type="button" className="round-btn" onClick={() => nudge(-1)} aria-label="Previous">
            <Icon.ArrowLeft />
          </button>
          <button type="button" className="round-btn" onClick={() => nudge(1)} aria-label="Next">
            <Icon.Arrow />
          </button>
        </div>
      </div>
      <div className="best-rail" ref={rail} onScroll={onScroll} data-cursor="Drag" data-lenis-prevent-horizontal>
        {items.map((p, i) => (
          <div className="best-item" key={p.id}>
            <ProductCard product={p} index={i} />
          </div>
        ))}
      </div>
      <div className="wrap">
        <div className="best-progress">
          <motion.span style={{ scaleX: 0.18 + progress * 0.82 }} />
        </div>
      </div>
    </section>
  );
}

/* ── Philosophy ─────────────────────────────────────────────── */

function Philosophy() {
  const pillars = [
    {
      n: 'I',
      t: 'Restraint',
      d: 'We remove before we add. A NOIRÉ perfume is finished not when nothing more can be added, but when nothing more can be taken away without losing its memory.',
    },
    {
      n: 'II',
      t: 'Material',
      d: 'Orris butter aged for three years. Olibanum from a single Omani grove. Hinoki distilled from reclaimed timber. Every raw material is chosen for its voice, and named on the label.',
    },
    {
      n: 'III',
      t: 'Time',
      d: 'Each batch rests for six weeks before it is filtered and bottled by hand. The wait cannot be rushed. It is the reason the compositions feel finished on skin.',
    },
  ];
  return (
    <section id="philosophy" className="section philo" data-theme="ink">
      <div className="wrap philo-grid">
        <div className="philo-media">
          <EditorialImage slot={EDITORIAL.philosophy} className="philo-img" parallax={0.1} />
          <EditorialImage slot={EDITORIAL.atelier} className="philo-img-sm" parallax={0.16} />
        </div>
        <div className="philo-copy">
          <p className="eyebrow dim">IV — Philosophy</p>
          <SplitText as="h2" text="Perfume as a" className="serif philo-title" />
          <SplitText as="h2" text="private language." className="serif philo-title italic" delay={0.12} />
          <ol className="philo-list">
            {pillars.map((p, i) => (
              <Rise as="li" key={p.n} delay={i * 0.08} className="pillar">
                <span className="pillar-n num">{p.n}</span>
                <div>
                  <h3 className="serif">{p.t}</h3>
                  <p className="dim">{p.d}</p>
                </div>
              </Rise>
            ))}
          </ol>
          <Rise delay={0.2}>
            <blockquote className="philo-quote serif italic">
              “The best perfume is the one someone remembers after you have left the room.”
              <cite className="eyebrow dim">Céline Varaud, Master Perfumer</cite>
            </blockquote>
          </Rise>
        </div>
      </div>
    </section>
  );
}

/* ── Discovery: a two-question scent finder ─────────────────── */

const HOURS = [
  { id: 'morning', label: 'First light', moment: 'the first hours of the day', hint: 'Clean, airy, awake', w: { freshness: 1, warmth: -0.4, depth: -0.3, sweetness: -0.2 } },
  { id: 'afternoon', label: 'Late afternoon', moment: 'the long, golden end of the afternoon', hint: 'Warm, luminous, easy', w: { warmth: 0.5, sweetness: 0.5, freshness: 0.3, depth: -0.2 } },
  { id: 'night', label: 'After dark', moment: 'the hours after dark', hint: 'Deep, close, magnetic', w: { depth: 1, warmth: 0.6, sweetness: 0.3, freshness: -0.6 } },
] as const;

const TEXTURES = [
  { id: 'smoke', label: 'Smoke & wood', taste: 'smoke and dry woods', family: 'Woody' },
  { id: 'skin', label: 'Skin & cashmere', taste: 'skin and soft cashmere', family: 'Musk' },
  { id: 'petals', label: 'Petals & fruit', taste: 'petals and ripe fruit', family: 'Floral' },
  { id: 'leaves', label: 'Leaves & cold air', taste: 'green leaves and cold air', family: 'Green' },
  { id: 'resin', label: 'Resin & warmth', taste: 'resins and quiet warmth', family: 'Amber' },
] as const;

function recommend(hour: (typeof HOURS)[number], texture: (typeof TEXTURES)[number]) {
  const scored = PRODUCTS.map((p) => {
    const w = hour.w as Record<string, number>;
    let s = 0;
    for (const k of Object.keys(w)) s += w[k] * p.profile[k as keyof typeof p.profile];
    if (p.family === texture.family) s += 1.2;
    return { p, s };
  }).sort((a, b) => b.s - a.s);
  return { match: scored[0].p, also: scored[1].p };
}

function Discovery() {
  const [hour, setHour] = useState<(typeof HOURS)[number] | null>(null);
  const [texture, setTexture] = useState<(typeof TEXTURES)[number] | null>(null);
  const result = hour && texture ? recommend(hour, texture) : null;
  const step = !hour ? 0 : !texture ? 1 : 2;
  const price = usePrice();

  return (
    <section id="discovery" className="section disc" data-theme="umber">
      <div className="wrap disc-grid">
        <div className="disc-side">
          <p className="eyebrow dim">V — Discovery</p>
          <SplitText as="h2" text="Find the scent" className="serif disc-title" />
          <SplitText as="h2" text="that remembers you." className="serif disc-title italic" delay={0.12} />
          <Rise delay={0.2}>
            <p className="dim disc-intro">Two questions, asked the way our perfumers ask them in the atelier. There are no wrong answers, only different hours.</p>
          </Rise>
          <div className="disc-steps" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i <= step ? 'is-on' : ''} />
            ))}
          </div>
          <EditorialImage slot={EDITORIAL.discovery} className="disc-img" parallax={0.08} />
        </div>

        <div className="disc-stage">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="q1" className="disc-q" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.7, ease: EASE }}>
                <p className="disc-qn num">01 / 02</p>
                <h3 className="serif">When do you most want to be remembered?</h3>
                <div className="disc-options">
                  {HOURS.map((h, i) => (
                    <motion.button
                      type="button"
                      key={h.id}
                      className="disc-opt"
                      onClick={() => setHour(h)}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: EASE }}
                    >
                      <span className="serif">{h.label}</span>
                      <span className="dim">{h.hint}</span>
                      <Icon.Arrow size={16} />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
            {step === 1 && (
              <motion.div key="q2" className="disc-q" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.7, ease: EASE }}>
                <p className="disc-qn num">02 / 02</p>
                <h3 className="serif">Which texture do you reach for?</h3>
                <div className="disc-chips">
                  {TEXTURES.map((t, i) => (
                    <motion.button
                      type="button"
                      key={t.id}
                      className="disc-chip"
                      onClick={() => setTexture(t)}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: EASE }}
                    >
                      {t.label}
                    </motion.button>
                  ))}
                </div>
                <button type="button" className="link-btn disc-back" onClick={() => setHour(null)}>
                  <Icon.ArrowLeft size={14} /> Back
                </button>
              </motion.div>
            )}
            {step === 2 && result && (
              <motion.div key="r" className="disc-result" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                <motion.div className="disc-result-media" initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}>
                  <BottleShot product={result.match} shot="hero" />
                </motion.div>
                <motion.div className="disc-result-copy" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9, ease: EASE }}>
                  <p className="eyebrow dim">Your composition</p>
                  <h3 className="serif">
                    <span className="num">Nº{result.match.number}</span> {result.match.name}
                  </h3>
                  <p className="disc-why">
                    <em className="serif">{result.match.tagline}</em>
                    <br />
                    Composed for {hour!.moment} and a taste for {texture!.taste}, with{' '}
                    {result.match.notes.heart
                      .slice(0, 2)
                      .map((n) => n.toLowerCase())
                      .join(' and ')}{' '}
                    at its heart.
                  </p>
                  <p className="dim disc-from">From {price(fromPrice(result.match))}</p>
                  <div className="disc-actions">
                    <Button to={`/fragrance/${result.match.slug}`} variant="paper" arrow>
                      Discover Nº{result.match.number}
                    </Button>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        setHour(null);
                        setTexture(null);
                      }}
                    >
                      Begin again
                    </button>
                  </div>
                  <p className="dim disc-also">
                    You may also be drawn to{' '}
                    <Link to={`/fragrance/${result.also.slug}`} className="text-link">
                      Nº{result.also.number} {result.also.name}
                    </Link>
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <PageShell waitForHero>
      <Hero />
      <House />
      <Featured />
      <Campaign />
      <Bestsellers />
      <Philosophy />
      <Discovery />
      <Newsletter />
      <Footer />
    </PageShell>
  );
}
