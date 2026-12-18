import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, getProduct, priceFor, renderUrl, type Product } from '../data/products';
import { useShop } from '../store/shop';
import { useUI } from '../store/ui';
import { usePrice } from '../hooks/usePrice';
import { usePageMeta, SITE_URL } from '../hooks/usePageMeta';
import { formatPerMl } from '../lib/money';
import { mix } from '../lib/color';
import { PageShell, Footer } from '../components/Overlays';
import { ProductCard } from '../components/ProductCard';
import { CairnMark, EASE, Icon, RevealImage, Rise, SplitText, Stepper } from '../components/primitives';
import NotFound from './NotFound';

const ProductViewer = lazy(() => import('../three/ProductViewer'));

type View = '3d' | 'hero' | 'angle' | 'detail';
const VIEWS: { id: View; label: string }[] = [
  { id: '3d', label: '3D' },
  { id: 'hero', label: 'I' },
  { id: 'angle', label: 'II' },
  { id: 'detail', label: 'III' },
];

/* ── Media stage: interactive flacon + studio stills ─────────── */

function Stage({ product, ml, bg }: { product: Product; ml: number; bg: string }) {
  const [view, setView] = useState<View>('3d');
  return (
    <div className="pdp-stage" style={{ background: bg }}>
      <AnimatePresence mode="sync">
        {view === '3d' ? (
          <motion.div key="3d" className="pdp-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <Suspense fallback={<div className="pdp-fallback" />}>
              <ProductViewer product={product} ml={ml} background={bg} />
            </Suspense>
            <motion.p className="pdp-hint eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }}>
              <Icon.Rotate size={15} /> Drag to turn the flacon
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key={view}
            className="pdp-layer pdp-still"
            initial={{ clipPath: 'inset(0 0 0 100%)' }}
            animate={{ clipPath: 'inset(0 0 0 0%)' }}
            exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.3 } }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.img
              src={renderUrl(product, view)}
              alt={`Nº${product.number} ${product.name}, studio view ${view}`}
              initial={{ scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.8, ease: EASE }}
              draggable={false}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pdp-thumbs" role="tablist" aria-label="Product views">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" role="tab" aria-selected={view === v.id} className={`pdp-thumb ${view === v.id ? 'is-on' : ''}`} onClick={() => setView(v.id)}>
            {v.id === '3d' ? (
              <span className="pdp-thumb-3d">3D</span>
            ) : (
              <img src={renderUrl(product, v.id)} alt="" loading="lazy" draggable={false} />
            )}
            <span className="sr-only">{v.id === '3d' ? 'Interactive 3D view' : `Studio view ${v.label}`}</span>
          </button>
        ))}
      </div>
      <span className="pdp-stage-num num" aria-hidden>
        Nº{product.number}
      </span>
    </div>
  );
}

/* ── Notes pyramid + scent profile ──────────────────────────── */

function Notes({ product }: { product: Product }) {
  const tiers = [
    { key: 'top', label: 'Top', time: 'First 15 minutes', items: product.notes.top },
    { key: 'heart', label: 'Heart', time: '30 minutes to 3 hours', items: product.notes.heart },
    { key: 'base', label: 'Base', time: 'From 3 hours, lingering', items: product.notes.base },
  ];
  const axes = [
    { k: 'freshness', label: 'Fresh' },
    { k: 'warmth', label: 'Warm' },
    { k: 'depth', label: 'Deep' },
    { k: 'sweetness', label: 'Sweet' },
  ] as const;
  const R = 110;
  const pts = axes.map((a, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
    const v = 0.18 + product.profile[a.k] * 0.82;
    return [Math.cos(ang) * R * v, Math.sin(ang) * R * v, Math.cos(ang) * (R + 26), Math.sin(ang) * (R + 26)];
  });
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + 'Z';

  return (
    <section className="section notes" data-theme="ink">
      <div className="wrap">
        <div className="notes-head">
          <p className="eyebrow dim">The composition</p>
          <SplitText as="h2" text="How it unfolds" className="serif notes-title" />
          <SplitText as="h2" text="on skin." className="serif notes-title italic" delay={0.1} />
        </div>
        <div className="notes-grid">
          <ol className="notes-tiers">
            {tiers.map((t, i) => (
              <Rise as="li" key={t.key} className="tier" delay={i * 0.12}>
                <div className="tier-meta">
                  <span className="num tier-n">0{i + 1}</span>
                  <span className="eyebrow">{t.label}</span>
                  <span className="dim tier-time">{t.time}</span>
                </div>
                <ul className="tier-notes">
                  {t.items.map((n, j) => (
                    <motion.li
                      key={n}
                      className="serif"
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                      transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.12 + j * 0.07 }}
                    >
                      {n}
                    </motion.li>
                  ))}
                </ul>
                <motion.span
                  className="tier-bar"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.6, ease: EASE, delay: 0.2 + i * 0.15 }}
                  style={{ opacity: 1 - i * 0.22 }}
                />
              </Rise>
            ))}
          </ol>

          <Rise className="profile" delay={0.2}>
            <svg viewBox="-170 -170 340 340" className="profile-svg" role="img" aria-label={`Scent profile: ${axes.map((a) => `${a.label} ${Math.round(product.profile[a.k] * 10)}/10`).join(', ')}`}>
              {[0.25, 0.5, 0.75, 1].map((r) => (
                <polygon
                  key={r}
                  points={axes
                    .map((_, i) => {
                      const ang = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
                      return `${Math.cos(ang) * R * r},${Math.sin(ang) * R * r}`;
                    })
                    .join(' ')}
                  className="profile-ring"
                />
              ))}
              {pts.map((p, i) => (
                <line key={i} x1="0" y1="0" x2={p[2] * 0.82} y2={p[3] * 0.82} className="profile-axis" />
              ))}
              <motion.path
                d={path}
                className="profile-shape"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.8, ease: EASE, delay: 0.3 }}
                style={{ fill: product.look.rim }}
              />
              {pts.map((p, i) => (
                <text key={i} x={p[2]} y={p[3]} className="profile-label" textAnchor="middle" dominantBaseline="middle">
                  {axes[i].label}
                </text>
              ))}
            </svg>
            <dl className="profile-facts">
              <div>
                <dt className="eyebrow dim">Sillage</dt>
                <dd className="serif">{product.sillage}</dd>
              </div>
              <div>
                <dt className="eyebrow dim">Longevity</dt>
                <dd className="serif">{product.longevity}</dd>
              </div>
              <div>
                <dt className="eyebrow dim">Family</dt>
                <dd className="serif">{product.family}</dd>
              </div>
            </dl>
          </Rise>
        </div>
      </div>
    </section>
  );
}

/* ── Accordion ──────────────────────────────────────────────── */

function Fold({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className={`fold ${open ? 'is-open' : ''}`}>
      <button type="button" className="fold-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="eyebrow">{title}</span>
        <span className="fold-icon" aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="fold-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <div className="fold-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */

export default function ProductPage() {
  const { slug = '' } = useParams();
  const product = getProduct(slug);
  if (!product) return <NotFound />;
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }: { product: Product }) {
  const [ml, setMl] = useState(product.sizes[product.sizes.length - 1].ml);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const addToCart = useShop((s) => s.addToCart);
  const wished = useShop((s) => s.wishlist.includes(product.id));
  const toggleWishlist = useShop((s) => s.toggleWishlist);
  const notify = useUI((s) => s.notify);
  const openCart = useUI((s) => s.openCart);
  const price = usePrice();
  const bg = useMemo(() => mix('#121110', product.look.backdrop, 0.32), [product]);
  const unit = priceFor(product, ml);

  const currency = useShop((s) => s.currency);
  usePageMeta({
    title: `Nº${product.number} ${product.name}, ${product.concentration}`,
    description: `${product.tagline} ${product.description}`.slice(0, 300),
    image: renderUrl(product, 'hero'),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `NOIRÉ Nº${product.number} ${product.name}`,
      description: product.description,
      image: `${SITE_URL}${renderUrl(product, 'hero')}`,
      brand: { '@type': 'Brand', name: 'NOIRÉ' },
      category: `${product.concentration}`,
      offers: product.sizes.map((s) => ({
        '@type': 'Offer',
        name: `${s.ml} ml`,
        price: s.price,
        priceCurrency: 'KZT',
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}/fragrance/${product.slug}`,
      })),
    },
  });

  // Mobile: once the main button scrolls away, a slim bar keeps "Add to bag" in reach.
  const [stickyOn, setStickyOn] = useState(false);
  useEffect(() => {
    const el = document.querySelector('.pdp-actions');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStickyOn(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 2600);
    return () => window.clearTimeout(t);
  }, [added]);

  const related = useMemo(() => {
    const same = PRODUCTS.filter((p) => p.id !== product.id && p.family === product.family);
    const rest = PRODUCTS.filter((p) => p.id !== product.id && p.family !== product.family);
    return [...same, ...rest].slice(0, 3);
  }, [product]);

  const idx = PRODUCTS.findIndex((p) => p.id === product.id);
  const next = PRODUCTS[(idx + 1) % PRODUCTS.length];

  const add = () => {
    addToCart(product.id, ml, qty);
    setAdded(true);
    notify('Added to your bag', `Nº${product.number} ${product.name} · ${ml} ml × ${qty}`);
  };

  return (
    <PageShell>
      <section className="pdp" data-theme="ink" style={{ ['--pdp-bg' as string]: bg, ['--pdp-accent' as string]: product.look.rim }}>
        <Stage product={product} ml={ml} bg={bg} />

        <div className="pdp-info">
          <nav className="pdp-crumbs eyebrow dim" aria-label="Breadcrumb">
            <Link to="/collection">Collection</Link>
            <span>/</span>
            <Link to={`/collection?family=${product.family}`}>{product.family}</Link>
          </nav>

          <div className="pdp-title-block">
            <motion.p className="pdp-num num" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }}>
              Nº{product.number}
            </motion.p>
            <h1 className="serif pdp-title">
              <SplitText text={product.name} trigger delay={0.55} />
            </h1>
            <motion.p className="pdp-tagline serif italic" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 1, ease: EASE }}>
              {product.tagline}
            </motion.p>
          </div>

          <motion.div className="pdp-buy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 1, ease: EASE }}>
            <div className="pdp-price-row">
              <AnimatePresence mode="wait">
                <motion.span key={`${unit}-${qty}`} className="pdp-price" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }}>
                  {price(unit * qty)}
                </motion.span>
              </AnimatePresence>
              <span className="dim pdp-conc">{product.concentration}</span>
            </div>

            <fieldset className="sizes">
              <legend className="eyebrow dim">Size</legend>
              <div className="sizes-row">
                {product.sizes.map((s) => (
                  <button key={s.ml} type="button" className={`size ${ml === s.ml ? 'is-on' : ''}`} onClick={() => setMl(s.ml)} aria-pressed={ml === s.ml}>
                    <span className="size-glyph" aria-hidden>
                      <CairnMark size={18 + (s.ml / 100) * 16} filled={ml === s.ml} />
                    </span>
                    <span className="size-ml">{s.ml} ml</span>
                    <span className="size-price dim">{price(s.price)}</span>
                    <span className="size-perml dim">{formatPerMl(s.price, s.ml, currency)}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="pdp-actions">
              <Stepper value={qty} onChange={setQty} />
              <button type="button" className={`btn btn-paper pdp-add ${added ? 'is-added' : ''}`} onClick={add}>
                <span className="btn-fill" aria-hidden />
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={added ? 'a' : 'b'} className="pdp-add-label" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                    {added ? (
                      <>
                        <Icon.Check size={16} /> Added to bag
                      </>
                    ) : (
                      'Add to bag'
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
              <button
                type="button"
                className={`pdp-wish ${wished ? 'is-on' : ''}`}
                onClick={() => {
                  toggleWishlist(product.id);
                  if (!wished) notify('Saved to wishlist', `Nº${product.number} ${product.name}`);
                }}
                aria-pressed={wished}
                aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              >
                <Icon.Heart filled={wished} />
              </button>
            </div>
            <AnimatePresence>
              {added && (
                <motion.button type="button" className="text-link pdp-view-bag" onClick={openCart} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  View your bag <Icon.Arrow size={14} />
                </motion.button>
              )}
            </AnimatePresence>

            <ul className="pdp-perks dim">
              <li>Two complimentary samples</li>
              <li>Signature gift wrapping</li>
              <li>Delivery in 1–3 days across Kazakhstan</li>
            </ul>
          </motion.div>

          <motion.div className="pdp-folds" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1 }}>
            <Fold title="The fragrance" defaultOpen>
              <p>{product.description}</p>
            </Fold>
            <Fold title="Notes">
              <dl className="fold-notes">
                <dt className="dim">Top</dt>
                <dd>{product.notes.top.join(', ')}</dd>
                <dt className="dim">Heart</dt>
                <dd>{product.notes.heart.join(', ')}</dd>
                <dt className="dim">Base</dt>
                <dd>{product.notes.base.join(', ')}</dd>
              </dl>
            </Fold>
            <Fold title="Details & care">
              <p>
                {product.concentration}, composed by {product.perfumer} in {product.year}. Le Cairn: a heavy flacon of cast glass, weighted low like a river stone, closed by a stone of black ceramic set at 28°, the angle of the accent in our name. Matte ceramic for the Eaux de Parfum, polished for the Extraits. Store away from light and heat; the composition deepens gently with time.
              </p>
            </Fold>
            <Fold title="Delivery & returns">
              <p>Complimentary delivery on orders from 100 000 ₸. Courier delivery in Almaty and Astana within one working day, elsewhere in 2–4 days. Unopened flacons may be returned within 14 days.</p>
            </Fold>
          </motion.div>
        </div>
      </section>

      <section className="section story" data-theme="paper">
        <div className="wrap story-grid">
          <p className="eyebrow dim">The memory</p>
          <Rise>
            <blockquote className="serif story-quote">
              <span className="italic">“</span>
              {product.story}
              <span className="italic">”</span>
            </blockquote>
          </Rise>
          <Rise delay={0.15} className="story-sign">
            <span className="serif italic">{product.perfumer}</span>
            <span className="eyebrow dim">Perfumer · {product.year}</span>
          </Rise>
          <figure className="story-detail">
            <RevealImage src={renderUrl(product, 'detail')} alt={`Nº${product.number} ${product.name}, the black ceramic stone that closes the flacon`} />
            <figcaption className="eyebrow dim">The stone, black ceramic, set at the angle of the accent</figcaption>
          </figure>
        </div>
      </section>

      <Notes product={product} />

      <section className="section related" data-theme="sand">
        <div className="wrap">
          <div className="related-head">
            <SplitText as="h2" text="You may also wear" className="serif related-title" />
            <Link to={`/fragrance/${next.slug}`} className="text-link">
              Next · Nº{next.number} {next.name} <Icon.Arrow size={14} />
            </Link>
          </div>
          <div className="related-grid">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </div>
      </section>
      <Footer />
      <AnimatePresence>
        {stickyOn && (
          <motion.div
            className="pdp-sticky"
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '110%' }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="pdp-sticky-info">
              <span className="serif">
                Nº{product.number} {product.name}
              </span>
              <span className="dim">
                {ml} ml · {price(unit)}
              </span>
            </div>
            <button type="button" className="btn btn-paper" onClick={add}>
              <span className="btn-fill" aria-hidden />
              <span>{added ? 'Added' : 'Add to bag'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
