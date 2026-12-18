import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import { FAMILIES, PRODUCTS, fromPrice, type Product } from '../data/products';
import { EDITORIAL } from '../data/editorial';
import { useUI } from '../store/ui';
import { useShop } from '../store/shop';
import { CURRENCIES, type CurrencyCode } from '../lib/money';

const CREDITS = Object.values(EDITORIAL).flatMap((e) => (e.credit ? [e.credit] : []));
import { usePrice } from '../hooks/usePrice';
import { lockScroll } from '../lib/scroll';
import { BottleShot } from './ProductCard';
import { CairnMark, EASE, EASE_IN_OUT, Icon, Wordmark } from './primitives';

/* ── Search ─────────────────────────────────────────────────── */

/** Notes to show beside a hit: the ones the query matched first, then the opening notes. */
function hitNotes(p: Product, q: string) {
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = [...p.notes.top, ...p.notes.heart, ...p.notes.base];
  const matched = all.filter((n) => terms.some((t) => n.toLowerCase().includes(t)));
  return [...matched, ...all.filter((n) => !matched.includes(n))].slice(0, 3).map((n) => ({ n, hit: matched.includes(n) }));
}

export function searchProducts(q: string): Product[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  const terms = query.split(/\s+/);
  return PRODUCTS.map((p) => {
    const hay = {
      name: `${p.name} no ${p.number} nº${p.number}`.toLowerCase(),
      family: p.family.toLowerCase(),
      notes: [...p.notes.top, ...p.notes.heart, ...p.notes.base].join(' ').toLowerCase(),
      text: `${p.tagline} ${p.description}`.toLowerCase(),
    };
    let score = 0;
    for (const t of terms) {
      if (hay.name.includes(t)) score += 10;
      else if (hay.family.includes(t)) score += 6;
      else if (hay.notes.includes(t)) score += 4;
      else if (hay.text.includes(t)) score += 1;
      else return { p, score: 0 };
    }
    return { p, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}

const SUGGESTED = ['Orris', 'Smoke', 'Vanilla', 'Fig', 'Amber', 'Hinoki'];

export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen);
  const setSearch = useUI((s) => s.setSearch);
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchProducts(q), [q]);
  const price = usePrice();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearch(!useUI.getState().searchOpen);
      }
      if (e.key === 'Escape') setSearch(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearch]);

  useEffect(() => {
    lockScroll(open);
    if (open) window.setTimeout(() => input.current?.focus(), 450);
    else setQ('');
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="search"
          role="dialog"
          aria-modal="true"
          aria-label="Search"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.85, ease: EASE_IN_OUT }}
          data-lenis-prevent
        >
          <div className="wrap search-inner">
            <div className="search-top">
              <span className="eyebrow dim">Search the collection</span>
              <button type="button" className="icon-btn" onClick={() => setSearch(false)} aria-label="Close search">
                <Icon.Close size={22} />
              </button>
            </div>
            <motion.label className="search-field" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.9, ease: EASE }}>
              <span className="sr-only">Search by name, note or family</span>
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="A name, a note, a mood…"
                className="serif"
                autoComplete="off"
                spellCheck={false}
              />
              <span className="search-line" />
            </motion.label>

            {!q && (
              <motion.div className="search-suggest" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}>
                <span className="eyebrow dim">Try</span>
                {SUGGESTED.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => setQ(s)}>
                    {s}
                  </button>
                ))}
              </motion.div>
            )}

            <div className="search-results">
              {q && results.length === 0 && (
                <p className="search-empty dim">
                  Nothing in the collection answers to “{q}”. Try a note such as <em>iris</em> or a family such as <em>woody</em>.
                </p>
              )}
              <ul>
                <AnimatePresence mode="popLayout">
                  {results.map((p, i) => (
                    <motion.li
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.6, ease: EASE } }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    >
                      <Link to={`/fragrance/${p.slug}`} className="search-hit" onClick={() => setSearch(false)}>
                        <BottleShot product={p} />
                        <span className="num dim">Nº{p.number}</span>
                        <span className="serif search-hit-name">{p.name}</span>
                        <span className="search-hit-notes dim">
                          {p.family} ·{' '}
                          {hitNotes(p, q).map(({ n, hit }, k) => (
                            <span key={n}>
                              {k > 0 && ', '}
                              {hit ? <mark>{n}</mark> : n}
                            </span>
                          ))}
                        </span>
                        <span className="search-hit-price">{price(fromPrice(p))}</span>
                        <Icon.Arrow />
                      </Link>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Custom cursor ──────────────────────────────────────────── */

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const [down, setDown] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });
  const { pathname } = useLocation();

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const apply = () => {
      setEnabled(fine.matches);
      document.documentElement.classList.toggle('has-cursor', fine.matches);
    };
    apply();
    fine.addEventListener('change', apply);
    return () => fine.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    setLabel(null);
    setActive(false);
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as HTMLElement | null;
      const labelled = t?.closest<HTMLElement>('[data-cursor]');
      const interactive = t?.closest('a, button, input, select, textarea, label, [role="button"]');
      setLabel(labelled?.dataset.cursor || null);
      setActive(!!interactive && !labelled);
    };
    const dn = () => setDown(true);
    const up = () => setDown(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', dn);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', dn);
      window.removeEventListener('pointerup', up);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} animate={{ scale: label ? 0 : down ? 0.6 : 1 }} />
      <motion.div
        className={`cursor-ring ${label ? 'has-label' : ''}`}
        style={{ x: sx, y: sy }}
        animate={{ width: label ? 92 : active ? 54 : 34, height: label ? 92 : active ? 54 : 34, scale: down ? 0.88 : 1 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <AnimatePresence>
          {label && (
            <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.3 }}>
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

/* ── Currency ───────────────────────────────────────────────── */

function CurrencySwitch() {
  const currency = useShop((s) => s.currency);
  const setCurrency = useShop((s) => s.setCurrency);
  return (
    <div className="currency" role="group" aria-label="Display prices in">
      <p className="eyebrow dim">Prices in</p>
      <div className="currency-opts">
        {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
          <button key={c} type="button" className={c === currency ? 'is-on' : ''} aria-pressed={c === currency} onClick={() => setCurrency(c)}>
            {c} <span aria-hidden>{CURRENCIES[c].symbol}</span>
          </button>
        ))}
      </div>
      {currency !== 'KZT' && <p className="currency-note dim">Indicative; orders are charged in tenge.</p>}
    </div>
  );
}

/* ── First-visit loader ─────────────────────────────────────── */

// Shown once per visit; a return within the same session goes straight in.
const SEEN_KEY = 'noire-seen';
const seenThisSession = (() => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
})();

export function Loader() {
  if (seenThisSession) return null;
  return <LoaderInner />;
}

function LoaderInner() {
  const loaded = useUI((s) => s.loaded);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 1200);
      // Ease toward 92 by time; the final stretch waits for the 3D scene.
      setCount((c) => Math.max(c, Math.round(92 * (1 - Math.pow(1 - k, 3)))));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setMinElapsed(true);
    };
    raf = requestAnimationFrame(tick);
    // Never hold the visitor hostage: release after 6s regardless.
    const failsafe = window.setTimeout(() => useUI.getState().setLoaded(), 6000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    if (loaded && minElapsed) {
      setCount(100);
      const t = window.setTimeout(() => setDone(true), 450);
      return () => window.clearTimeout(t);
    }
  }, [loaded, minElapsed]);

  useEffect(() => {
    lockScroll(!done);
    if (done) {
      try {
        sessionStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* private mode: the loader simply shows again */
      }
    }
  }, [done]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="loader" exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 1.1, ease: EASE_IN_OUT }}>
          <motion.div className="loader-cairn" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, ease: EASE }}>
            <CairnMark size={44} />
          </motion.div>
          <motion.div className="loader-mark" initial={{ opacity: 0, scale: 1.08, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 2.2, ease: EASE }}>
            <Wordmark />
          </motion.div>
          <motion.p className="loader-tag serif italic" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 1.2, ease: EASE }}>
            The Art of Scent
          </motion.p>
          <div className="loader-foot">
            <span className="eyebrow dim">Maison de Parfum</span>
            <span className="loader-count num">{String(count).padStart(3, '0')}</span>
          </div>
          <motion.div className="loader-bar" style={{ scaleX: count / 100 }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Toast ──────────────────────────────────────────────────── */

export function Toast() {
  const toast = useUI((s) => s.toast);
  const dismiss = useUI((s) => s.dismissToast);
  const openCart = useUI((s) => s.openCart);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismiss, 3400);
    return () => window.clearTimeout(t);
  }, [toast, dismiss]);
  const isBag = toast?.title.toLowerCase().includes('bag');
  return (
    <div className="toast-host" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <span className="toast-check">
              <Icon.Check size={14} />
            </span>
            <div>
              <p className="toast-title">{toast.title}</p>
              {toast.body && <p className="toast-body dim">{toast.body}</p>}
            </div>
            {isBag && (
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  dismiss();
                  openCart();
                }}
              >
                View bag
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Footer ─────────────────────────────────────────────────── */

export function Footer() {
  return (
    <footer className="footer grain">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-intro">
            <p className="serif footer-quote">
              Composed slowly, <em>in small batches,</em> for those who wear scent as a private language.
            </p>
          </div>
          <div className="footer-cols">
            <div>
              <p className="eyebrow dim">Shop</p>
              <ul>
                <li>
                  <Link to="/collection">The Collection</Link>
                </li>
                {FAMILIES.slice(0, 4).map((f) => (
                  <li key={f.id}>
                    <Link to={`/collection?family=${f.id}`}>{f.id}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/discovery-set">The Discovery Set</Link>
                </li>
                <li>
                  <Link to="/wishlist">Wishlist</Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow dim">Client care</p>
              <ul>
                <li>
                  <Link to="/client-care#delivery">Delivery</Link>
                </li>
                <li>
                  <Link to="/client-care#returns">Returns</Link>
                </li>
                <li>
                  <Link to="/client-care#gifting">Samples &amp; gifting</Link>
                </li>
                <li>
                  <Link to="/client-care#faq">Questions</Link>
                </li>
                <li>
                  <Link to="/client-care#contact">Write to us</Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow dim">The Maison</p>
              <ul>
                <li>
                  <Link to="/maison">Our story</Link>
                </li>
                <li>
                  <Link to="/maison">Le Cairn flacon</Link>
                </li>
                <li>
                  <Link to="/about">About this project</Link>
                </li>
              </ul>
              <CurrencySwitch />
            </div>
          </div>
        </div>
        <div className="footer-mark" aria-hidden>
          <Wordmark />
        </div>
        <div className="footer-bottom">
          <span className="dim">© {new Date().getFullYear()} NOIRÉ Maison de Parfum. A fictional house, made as a design study.</span>
          <span className="dim footer-credits">
            Photography via Unsplash:{' '}
            {CREDITS.map((c, i, all) => (
              <span key={c.url}>
                <a href={`${c.url}?utm_source=noire&utm_medium=referral`} target="_blank" rel="noreferrer">
                  {c.name}
                </a>
                {i < all.length - 1 ? ', ' : '.'}
              </span>
            ))}{' '}
            Flacons rendered in-house.
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ── Page transition curtain ────────────────────────────────── */

export function PageShell({ children, waitForHero }: { children: React.ReactNode; waitForHero?: boolean }) {
  const setLoaded = useUI((s) => s.setLoaded);
  useEffect(() => {
    if (!waitForHero) setLoaded();
  }, [waitForHero, setLoaded]);
  return (
    <>
      <motion.div
        className="curtain"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0, transition: { duration: 0.65, ease: EASE_IN_OUT, delay: 0.02 } }}
        exit={{ scaleY: 1, transition: { duration: 0.5, ease: EASE_IN_OUT } }}
        style={{ originY: 0 }}
        aria-hidden
      >
        <Wordmark />
      </motion.div>
      <motion.main
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay: 0.12 } }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
      >
        {children}
      </motion.main>
    </>
  );
}

export { FAMILIES };
