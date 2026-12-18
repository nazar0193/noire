import { PRODUCTS } from '../data/products';
import { useShop } from '../store/shop';
import { PageShell, Footer } from '../components/Overlays';
import { ProductCard } from '../components/ProductCard';
import { Button, Rise, SplitText } from '../components/primitives';

export default function Wishlist() {
  const ids = useShop((s) => s.wishlist);
  const items = PRODUCTS.filter((p) => ids.includes(p.id));
  return (
    <PageShell>
      <section className="wish-hero" data-theme="ink">
        <div className="wrap">
          <p className="eyebrow dim">Your wishlist · {items.length} saved</p>
          <h1 className="serif coll-title">
            <SplitText text="Kept for" trigger delay={0.5} /> <SplitText text="later." className="italic" trigger delay={0.62} />
          </h1>
        </div>
      </section>
      <section className={`section wish-body ${items.length === 0 ? 'is-empty' : ''}`} data-theme="paper">
        <div className="wrap">
          {items.length === 0 ? (
            <Rise className="wish-empty">
              <p className="serif">Nothing saved yet.</p>
              <p className="dim">Tap the heart on any composition to keep it here. Your wishlist stays on this device.</p>
              <Button to="/collection" variant="solid" arrow>
                Explore the collection
              </Button>
              <p className="eyebrow dim wish-often">Most often kept</p>
              <div className="coll-grid wish-suggest">
                {PRODUCTS.filter((p) => p.bestseller)
                  .slice(0, 3)
                  .map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
              </div>
            </Rise>
          ) : (
            <div className="coll-grid">
              {items.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>
      <Footer />
    </PageShell>
  );
}
