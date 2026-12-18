import { getProduct, renderUrl } from '../data/products';
import { PageShell, Footer } from '../components/Overlays';
import { Button, CairnMark, RevealImage, Rise, SplitText, Wordmark } from '../components/primitives';
import { usePageMeta } from '../hooks/usePageMeta';

const silence = getProduct('silence')!;
const afterHours = getProduct('after-hours')!;
const stillness = getProduct('stillness')!;

const PRINCIPLES = [
  {
    k: '01',
    t: 'One flacon, eight moments',
    d: 'Every composition is tied to an hour of the day and lives in the same flacon. The juice, the print and the light change; the stone never does.',
  },
  {
    k: '02',
    t: 'Weight is a promise',
    d: 'Cast glass, thick at the base and in the walls, so the flacon sits low in the hand. What feels heavy is kept.',
  },
  {
    k: '03',
    t: 'One angle, everywhere',
    d: 'The accent on the É, the stone on the flacon and the rule in our typography share a single angle: 28°. It is the house signature at every size.',
  },
];

export default function Maison() {
  usePageMeta({
    title: 'The Maison',
    description: 'NOIRÉ is a house of eight compositions in one flacon, Le Cairn: heavy cast glass closed by a stone of black ceramic set at 28°, the angle of the accent in our name.',
  });

  return (
    <PageShell>
      <section className="page-hero" data-theme="ink">
        <div className="wrap">
          <p className="eyebrow dim">The Maison</p>
          <h1 className="serif coll-title">
            <SplitText text="A house for the" trigger delay={0.35} /> <SplitText text="hours that stay." className="italic" trigger delay={0.5} />
          </h1>
          <Rise delay={0.6}>
            <p className="page-lead">
              NOIRÉ composes for moments rather than seasons: the quiet after a door closes, a bar that never quite shuts, the last light on a wall. Eight compositions, one flacon, and a single angle that ties them together.
            </p>
          </Rise>
        </div>
      </section>

      <section className="section maison-cairn" data-theme="umber">
        <div className="wrap maison-cairn-grid">
          <div className="maison-cairn-copy">
            <p className="eyebrow dim">The flacon</p>
            <h2 className="serif maison-h2">
              Le Cairn<span className="italic">.</span>
            </h2>
            <p>
              A cairn is a small stack of stones left to mark a path: the oldest way we have of saying <em>remember this place</em>. The flacon is that idea made into an object.
            </p>
            <p>
              A palm-sized pebble of cast glass, weighted low and leaning a little, carries a smaller stone of black ceramic. The stone is set at 28°, the exact angle of the accent on the É. Matte for the Eaux de Parfum, polished for the Extraits.
            </p>
            <dl className="maison-facts">
              <div>
                <dt className="eyebrow dim">Glass</dt>
                <dd>Cast, thick-walled, weighted at the base</dd>
              </div>
              <div>
                <dt className="eyebrow dim">Stone</dt>
                <dd>Black ceramic, matte or polished</dd>
              </div>
              <div>
                <dt className="eyebrow dim">Angle</dt>
                <dd className="num">28°</dd>
              </div>
              <div>
                <dt className="eyebrow dim">Print</dt>
                <dd>Champagne foil on dark juices, ink on pale ones</dd>
              </div>
            </dl>
          </div>
          <div className="maison-cairn-media">
            <RevealImage src={renderUrl(afterHours, 'hero')} alt="Le Cairn flacon in After Hours amber, seen from the front" />
            <RevealImage src={renderUrl(silence, 'angle')} alt="Le Cairn seen almost side-on: a slim lens of glass under its stone" />
          </div>
        </div>
      </section>

      <section className="section maison-system" data-theme="paper">
        <div className="wrap">
          <p className="eyebrow dim">The signature</p>
          <h2 className="serif maison-h2">
            One angle<span className="italic">, at every size.</span>
          </h2>
          <div className="maison-system-row">
            <figure>
              <div className="maison-sys-tile">
                <Wordmark />
              </div>
              <figcaption className="eyebrow dim">The accent</figcaption>
            </figure>
            <figure>
              <div className="maison-sys-tile">
                <CairnMark size={96} />
              </div>
              <figcaption className="eyebrow dim">The mark</figcaption>
            </figure>
            <figure>
              <div className="maison-sys-tile maison-angle" aria-hidden>
                <svg viewBox="0 0 160 100" width="160" height="100">
                  <line x1="20" y1="80" x2="140" y2="80" stroke="currentColor" strokeWidth="1" opacity="0.35" />
                  <line x1="20" y1="80" x2="132" y2="20.4" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M70 80 A50 50 0 0 0 64.1 56.5" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
                  <text x="78" y="72" fontSize="13" fill="currentColor" fontFamily="var(--sans)">28°</text>
                </svg>
              </div>
              <figcaption className="eyebrow dim">The angle</figcaption>
            </figure>
            <figure>
              <div className="maison-sys-tile maison-sys-photo">
                <img src={renderUrl(stillness, 'detail')} alt="The ceramic stone on the Stillness flacon" loading="lazy" />
              </div>
              <figcaption className="eyebrow dim">The stone</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section" data-theme="ink">
        <div className="wrap maison-principles">
          {PRINCIPLES.map((p, i) => (
            <Rise key={p.k} delay={i * 0.08} className="maison-principle">
              <span className="num dim">{p.k}</span>
              <h3 className="serif">{p.t}</h3>
              <p className="dim">{p.d}</p>
            </Rise>
          ))}
        </div>
        <div className="wrap maison-cta">
          <Button to="/collection" variant="paper" arrow>
            Discover the eight
          </Button>
          <Button to="/discovery-set" variant="line">
            Begin with the Discovery Set
          </Button>
        </div>
        <p className="wrap maison-note dim">
          NOIRÉ is a fictional house, designed and built as a portfolio project. <a href="/about">Read what is real and what is demonstration.</a>
        </p>
      </section>
      <Footer />
    </PageShell>
  );
}
