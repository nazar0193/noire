import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { FAMILIES, PRODUCTS, fromPrice, type Family } from '../data/products';
import { PageShell, Footer, searchProducts } from '../components/Overlays';
import { ProductCard } from '../components/ProductCard';
import { EASE, Icon, Rise, SplitText } from '../components/primitives';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'number';

const SORTS: { id: Sort; label: string }[] = [
  { id: 'number', label: 'Catalogue order' },
  { id: 'featured', label: 'Most worn first' },
  { id: 'price-asc', label: 'Price, low to high' },
  { id: 'price-desc', label: 'Price, high to low' },
];

export default function Collection() {
  const [params, setParams] = useSearchParams();
  const family = (params.get('family') as Family | null) ?? null;
  const sort = (params.get('sort') as Sort | null) ?? 'number';
  const q = params.get('q') ?? '';

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const list = useMemo(() => {
    let items = q.trim() ? searchProducts(q) : [...PRODUCTS];
    if (family) items = items.filter((p) => p.family === family);
    switch (sort) {
      case 'price-asc':
        items.sort((a, b) => fromPrice(a) - fromPrice(b));
        break;
      case 'price-desc':
        items.sort((a, b) => fromPrice(b) - fromPrice(a));
        break;
      case 'number':
        items.sort((a, b) => a.number.localeCompare(b.number));
        break;
      default:
        if (!q.trim()) items.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.number.localeCompare(b.number));
    }
    return items;
  }, [family, sort, q]);

  const familyLine = FAMILIES.find((f) => f.id === family)?.line;

  return (
    <PageShell>
      <section className="coll-hero" data-theme="ink">
        <div className="wrap">
          <p className="eyebrow dim">The Collection · {PRODUCTS.length} compositions</p>
          <h1 className="serif coll-title">
            <SplitText text="Eight ways" trigger delay={0.5} />
            <br />
            <SplitText text="to be remembered." className="italic" trigger delay={0.65} />
          </h1>
          <Rise delay={0.7} className="coll-intro">
            <p className="dim">Every composition is available in 30, 50 and 100 ml, in our heavy hand-finished flacon. Choose by family, or search by a note you already love.</p>
          </Rise>
        </div>
      </section>

      <section className="coll-body" data-theme="paper">
        <div className="coll-bar-wrap">
          <div className="wrap coll-bar">
            <LayoutGroup id="families">
              <div className="coll-filters" role="tablist" aria-label="Olfactory family">
                {[null, ...FAMILIES.map((f) => f.id)].map((f) => {
                  const on = family === f;
                  const n = f ? PRODUCTS.filter((p) => p.family === f).length : PRODUCTS.length;
                  return (
                    <button key={f ?? 'all'} type="button" role="tab" aria-selected={on} className={`filter ${on ? 'is-on' : ''}`} onClick={() => update('family', f)}>
                      {on && <motion.span layoutId="filter-pill" className="filter-pill" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                      <span className="filter-label">{f ?? 'All'}</span>
                      <sup>{n}</sup>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
            <div className="coll-tools">
              <label className="coll-search">
                <Icon.Search size={16} />
                <span className="sr-only">Search by name or note</span>
                <input value={q} onChange={(e) => update('q', e.target.value || null)} placeholder="Search a note…" />
                {q && (
                  <button type="button" onClick={() => update('q', null)} aria-label="Clear search">
                    <Icon.Close size={14} />
                  </button>
                )}
              </label>
              <label className="coll-sort">
                <span className="dim">Sort</span>
                <select value={sort} onChange={(e) => update('sort', e.target.value === 'number' ? null : e.target.value)}>
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="wrap">
          <AnimatePresence mode="wait">
            <motion.p key={`${family}-${q}`} className="coll-status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
              <span className="serif italic">{familyLine ?? (q ? `Compositions with “${q}”` : 'The complete collection')}</span>
              <span className="dim"> · {list.length} {list.length === 1 ? 'fragrance' : 'fragrances'}</span>
            </motion.p>
          </AnimatePresence>

          <motion.div className="coll-grid" layout>
            <AnimatePresence mode="popLayout">
              {list.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  <ProductCard product={p} index={i} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {list.length === 0 && (
            <div className="coll-empty">
              <p className="serif">Nothing matches, for now.</p>
              <p className="dim coll-empty-hint">
                Try a note the atelier works with often:{' '}
                {['Orris', 'Fig', 'Oud', 'Tobacco', 'Hinoki'].map((n, i) => (
                  <span key={n}>
                    {i > 0 && ', '}
                    <button type="button" className="coll-empty-note" onClick={() => update('q', n.toLowerCase())}>
                      {n}
                    </button>
                  </span>
                ))}
                .
              </p>
              <button
                type="button"
                className="text-link"
                onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}
              >
                Show the full collection <Icon.Arrow size={14} />
              </button>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </PageShell>
  );
}
