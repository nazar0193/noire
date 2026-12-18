import { useState } from 'react';
import { Link } from 'react-router';
import { PRODUCTS } from '../data/products';
import { DISCOVERY_SET } from '../data/lines';
import { useShop } from '../store/shop';
import { useUI } from '../store/ui';
import { usePrice } from '../hooks/usePrice';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageShell, Footer } from '../components/Overlays';
import { BottleShot } from '../components/ProductCard';
import { Button, Rise, SplitText, Stepper } from '../components/primitives';

export default function DiscoverySet() {
  const price = usePrice();
  const add = useShop((s) => s.addToCart);
  const notify = useUI((s) => s.notify);
  const [qty, setQty] = useState(1);

  usePageMeta({
    title: 'The Discovery Set',
    description: 'All eight NOIRÉ compositions in 2 ml vials, in a black lacquered case. The simplest way to find yours before choosing a flacon.',
    image: '/renders/discovery-set.webp',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'NOIRÉ Discovery Set',
      description: 'Eight 2 ml vials, one of each composition.',
      image: 'https://noire-bice.vercel.app/renders/discovery-set.webp',
      brand: { '@type': 'Brand', name: 'NOIRÉ' },
      offers: { '@type': 'Offer', price: DISCOVERY_SET.price, priceCurrency: 'KZT', availability: 'https://schema.org/InStock' },
    },
  });

  const onAdd = () => {
    add(DISCOVERY_SET.id, DISCOVERY_SET.vialMl, qty);
    notify('Added to your bag', `${DISCOVERY_SET.name} · ${DISCOVERY_SET.vials} × ${DISCOVERY_SET.vialMl} ml${qty > 1 ? ` × ${qty}` : ''}`);
  };

  return (
    <PageShell>
      <section className="set-hero" data-theme="ink">
        <div className="wrap set-grid">
          <div className="set-media">
            <img src={DISCOVERY_SET.image} alt="Eight NOIRÉ flacons in miniature standing in a black lacquered case" />
          </div>
          <div className="set-copy">
            <p className="eyebrow dim">The Discovery Set · 8 × 2 ml</p>
            <h1 className="serif coll-title">
              <SplitText text="Every hour," trigger delay={0.35} /> <SplitText text="in one case." className="italic" trigger delay={0.5} />
            </h1>
            <Rise delay={0.5}>
              <p className="page-lead">
                One vial of each composition, in miniature Cairn flacons, set in a black lacquered case. Wear each for a day; the one you miss on the ninth is yours.
              </p>
              <div className="set-buy">
                <span className="set-price num">{price(DISCOVERY_SET.price)}</span>
                <span className="dim set-per">{price(Math.round(DISCOVERY_SET.price / (DISCOVERY_SET.vials * DISCOVERY_SET.vialMl)))} / ml</span>
              </div>
              <div className="pdp-actions">
                <Stepper value={qty} onChange={setQty} />
                <Button onClick={onAdd} variant="paper" className="pdp-add">
                  Add to bag
                </Button>
              </div>
              <ul className="pdp-perks dim">
                <li>The full price is credited when you choose a 100 ml flacon (demonstration copy)</li>
                <li>Complimentary delivery from 100 000 ₸</li>
                <li>Arrives gift-wrapped</li>
              </ul>
            </Rise>
          </div>
        </div>
      </section>

      <section className="section" data-theme="paper">
        <div className="wrap">
          <p className="eyebrow dim">Inside the case</p>
          <h2 className="serif maison-h2">
            Eight compositions<span className="italic">, numbered.</span>
          </h2>
          <ol className="set-list">
            {PRODUCTS.map((p) => (
              <li key={p.id}>
                <Link to={`/fragrance/${p.slug}`} className="set-item">
                  <BottleShot product={p} />
                  <span className="num dim">Nº{p.number}</span>
                  <span className="serif set-item-name">{p.name}</span>
                  <span className="dim set-item-tag">{p.tagline}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Footer />
    </PageShell>
  );
}
