import { PageShell } from '../components/Overlays';
import { Button } from '../components/primitives';

export default function NotFound() {
  return (
    <PageShell>
      <section className="notfound grain" data-theme="ink">
        <p className="eyebrow dim">Error 404</p>
        <h1 className="serif">
          This page has <span className="italic">evaporated.</span>
        </h1>
        <p className="dim">Like the top notes of a perfume, it was here a moment ago. The collection, however, remains.</p>
        <Button to="/collection" variant="paper" arrow>
          Return to the collection
        </Button>
      </section>
    </PageShell>
  );
}
