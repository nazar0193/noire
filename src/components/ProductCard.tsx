import { luminance } from '../lib/color';
import { useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { fromPrice, renderUrl, type Product } from '../data/products';
import { useShop } from '../store/shop';
import { useUI } from '../store/ui';
import { usePrice } from '../hooks/usePrice';
import { EASE, Icon } from './primitives';

/** Studio render of a flacon, with a soft fallback while the file loads. */
/** Media for any bag line: a flacon render, or the Discovery Set box. */
export function LineMedia({ view }: { view: import('../data/lines').LineView }) {
  if (view.kind === 'product') return <BottleShot product={view.product} />;
  return (
    <div className="shot" style={{ background: '#1a1714' }}>
      <img src={view.image} alt="The NOIRÉ Discovery Set, eight vials in a black case" loading="lazy" decoding="async" className="is-loaded" draggable={false} />
    </div>
  );
}

export function BottleShot({ product, shot = 'card', className = '', eager }: { product: Product; shot?: 'card' | 'hero' | 'angle' | 'detail'; className?: string; eager?: boolean }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`shot ${className}`} style={{ background: product.look.backdrop }}>
      <img
        src={renderUrl(product, shot)}
        alt={`NOIRÉ Nº${product.number} ${product.name}, ${product.concentration}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={loaded ? 'is-loaded' : ''}
        draggable={false}
      />
    </div>
  );
}

export function ProductCard({ product, index = 0, tone = 'paper' }: { product: Product; index?: number; tone?: 'paper' | 'ink' }) {
  const price = usePrice();
  const wished = useShop((s) => s.wishlist.includes(product.id));
  const toggleWishlist = useShop((s) => s.toggleWishlist);
  const addToCart = useShop((s) => s.addToCart);
  const notify = useUI((s) => s.notify);
  const [hover, setHover] = useState(false);
  const defaultSize = product.sizes[1] ?? product.sizes[0];

  return (
    <motion.article
      className={`card card-${tone} ${luminance(product.look.backdrop) > 0.45 ? 'card-on-light' : ''}`}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 1, ease: EASE, delay: (index % 4) * 0.08 }}
    >
      <Link to={`/fragrance/${product.slug}`} className="card-media" data-cursor="View">
        <BottleShot product={product} shot="card" className="card-shot card-shot-a" />
        <BottleShot product={product} shot="angle" className="card-shot card-shot-b" />
        <span className="card-num num">Nº{product.number}</span>
        <AnimatePresence>
          {hover && (
            <motion.span
              className="card-notes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {[product.notes.top[0], product.notes.heart[0], product.notes.base[0]].join('  ·  ')}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>

      <button
        type="button"
        className={`card-wish ${wished ? 'is-on' : ''}`}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        onClick={() => {
          toggleWishlist(product.id);
          if (!wished) notify('Saved to wishlist', `Nº${product.number} ${product.name}`);
        }}
      >
        <Icon.Heart filled={wished} size={17} />
      </button>

      <div className="card-body">
        <div className="card-title">
          <Link to={`/fragrance/${product.slug}`}>
            <h3 className="serif">{product.name}</h3>
          </Link>
          <span className="card-family eyebrow">{product.family}</span>
        </div>
        <p className="card-tagline">{product.tagline}</p>
        <div className="card-foot">
          <span className="card-price">
            <span className="dim">From</span> {price(fromPrice(product))}
          </span>
          <button
            type="button"
            className="card-add"
            onClick={() => {
              addToCart(product.id, defaultSize.ml, 1);
              notify('Added to your bag', `Nº${product.number} ${product.name} · ${defaultSize.ml} ml`);
            }}
          >
            <span>Add {defaultSize.ml} ml</span>
            <Icon.Plus size={12} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
