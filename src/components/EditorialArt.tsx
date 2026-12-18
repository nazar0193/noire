import type { EditorialSlot } from '../data/editorial';
import { RevealImage } from './primitives';

/**
 * A photograph when one is available; otherwise a procedural composition
 * (layered light, turbulence and grain) tuned to the slot's mood.
 */
export function EditorialImage({ slot, className = '', parallax }: { slot: EditorialSlot; className?: string; parallax?: number }) {
  return (
    <figure className={`editorial ${className}`}>
      <RevealImage src={slot.src} srcSet={slot.srcSet} sizes={slot.sizes} position={slot.position} alt={slot.alt} className="editorial-frame" parallax={parallax}>
        <div className={`art art-${slot.mood}`} role="img" aria-label={slot.alt}>
          <svg className="art-noise" aria-hidden>
            <filter id={`f-${slot.id}`}>
              <feTurbulence type="fractalNoise" baseFrequency={slot.mood === 'silk' ? '0.004 0.03' : '0.006'} numOctaves="4" seed={slot.id.length * 7} />
              <feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 0 0.75  0 0 0 0.55 0" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#f-${slot.id})`} />
          </svg>
        </div>
      </RevealImage>
      {slot.credit && (
        <figcaption className="credit">
          <a href={`${slot.credit.url}?utm_source=noire&utm_medium=referral`} target="_blank" rel="noreferrer">
            Photograph: {slot.credit.name}, {slot.credit.source}
          </a>
        </figcaption>
      )}
    </figure>
  );
}
