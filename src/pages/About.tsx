import { PageShell, Footer } from '../components/Overlays';
import { Rise, SplitText } from '../components/primitives';
import { usePageMeta } from '../hooks/usePageMeta';

const REAL = [
  'Catalogue of eight products with sizes, prices, notes and scent profiles',
  'Bag and wishlist, saved in your browser (localStorage)',
  'Search across names, families and notes',
  'Collection filtering by family, with sorting by number, popularity and price',
  'Fragrance finder on the home page',
  'Currency display in KZT, EUR or USD (fixed demo rates)',
  'Checkout flow with validation, delivery options, samples and gift message',
  'Real-time 3D flacon (Three.js), rendered procedurally; no 3D files are downloaded',
  'Product images rendered from the same 3D model in an in-house studio tool',
];

const DEMO = [
  'NOIRÉ, its perfumers, compositions and story are fictional',
  'No payment is taken; checkout never asks for card details',
  'Orders are not stored or shipped; the order number is generated in the browser',
  'The contact form and newsletter check input but send nothing',
  'No accounts or sign-in; nothing leaves your device',
  'Exchange rates are fixed sample values',
  'Boutique addresses, opening hours and delivery promises are illustrative',
];

const STACK = [
  ['Interface', 'React 19, TypeScript, React Router'],
  ['3D', 'Three.js via React Three Fiber and drei: transmission glass, clipping-plane liquid, projected print'],
  ['Motion', 'Motion (Framer Motion), Lenis smooth scroll'],
  ['State', 'Zustand with persistence'],
  ['Build', 'Vite (Rolldown), hosted on Vercel'],
  ['Type', 'Cormorant Garamond and Inter Tight, self-hosted'],
] as const;

export default function About() {
  usePageMeta({
    title: 'About this project',
    description: 'NOIRÉ is a fictional luxury perfume house built as a front-end portfolio project. What is real, what is demonstration, and how it was made.',
  });
  return (
    <PageShell>
      <section className="page-hero" data-theme="ink">
        <div className="wrap">
          <p className="eyebrow dim">Colophon</p>
          <h1 className="serif coll-title">
            <SplitText text="About this" trigger delay={0.35} /> <SplitText text="project." className="italic" trigger delay={0.5} />
          </h1>
          <Rise delay={0.6}>
            <p className="page-lead">
              NOIRÉ is a fictional niche perfume house, designed and built end to end as a portfolio piece: brand, flacon, 3D rendering, product photography and a complete storefront. To be clear about what you are looking at, here is what works and what is staged.
            </p>
          </Rise>
        </div>
      </section>
      <section className="section" data-theme="paper">
        <div className="wrap about-cols">
          <div>
            <h2 className="serif about-h">Working</h2>
            <ul className="about-list is-real">
              {REAL.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="serif about-h">Demonstration only</h2>
            <ul className="about-list is-demo">
              {DEMO.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section" data-theme="ink">
        <div className="wrap">
          <h2 className="serif about-h">Built with</h2>
          <dl className="about-stack">
            {STACK.map(([k, v]) => (
              <div key={k}>
                <dt className="eyebrow dim">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="dim about-src">
            Source code and case study: <a href="https://github.com/nazar0193/noire" target="_blank" rel="noreferrer">github.com/nazar0193/noire</a>. Editorial photographs are from Unsplash and credited in the footer; every flacon image is rendered in-house.
          </p>
        </div>
      </section>
      <Footer />
    </PageShell>
  );
}
