import { useRef, type ReactNode, type CSSProperties } from 'react';
import { motion, useInView, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import { Link } from 'react-router';

export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;

/* ── Wordmark ───────────────────────────────────────────────── */
export function Wordmark({ className = '', size }: { className?: string; size?: string }) {
  return (
    <span className={`wordmark ${className}`} style={size ? { fontSize: size } : undefined} aria-label="NOIRÉ" role="img">
      {['N', 'O', 'I', 'R'].map((l) => (
        <span key={l} aria-hidden>
          <span className="wm-l">{l}</span>
        </span>
      ))}
      <span aria-hidden>
        <span className="wordmark-e">
          <span className="wm-l">E</span>
          <i className="wordmark-accent" />
        </span>
      </span>
    </span>
  );
}

/* ── Le Cairn mark ──────────────────────────────────────────────
 * The flacon reduced to two strokes: a heavy pebble of glass and a smaller
 * stone set on it at 28°, the angle of the accent on the É. Used for the
 * favicon, size picker, loader and empty states. */
export function CairnMark({ size = 24, className = '', filled = false, title }: { size?: number; className?: string; filled?: boolean; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={`cairn-mark ${className}`} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path
        d="M20.4 15.2c8.6 0 14.6 3.4 14.6 10.2 0 6.9-6.3 10.6-15 10.6S5 32.3 5 25.4c0-6.8 6.6-10.2 15.4-10.2Z"
        fill={filled ? 'currentColor' : 'none'}
        fillOpacity={filled ? 0.16 : undefined}
        stroke="currentColor"
        strokeWidth={1.4}
      />
      <rect x="20.6" y="12.6" width="2.6" height="2.6" rx="0.5" fill="currentColor" opacity={0.7} />
      <ellipse cx="23.4" cy="9" rx="7.4" ry="2.7" transform="rotate(-28 23.4 9)" fill="currentColor" />
    </svg>
  );
}

/* ── Line icons (1.25px strokes, drawn for the brand) ───────── */
type IconProps = { size?: number; className?: string };
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Icon = {
  Search: ({ size = 18, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" {...stroke} />
      <path d="M15.5 15.5 20 20" {...stroke} />
    </svg>
  ),
  Bag: ({ size = 18, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M5 8h14l-1 12H6L5 8Z" {...stroke} />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" {...stroke} />
    </svg>
  ),
  Heart: ({ size = 18, className, filled }: IconProps & { filled?: boolean }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6Z"
        {...stroke}
        fill={filled ? 'currentColor' : 'none'}
      />
    </svg>
  ),
  Close: ({ size = 18, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" {...stroke} />
    </svg>
  ),
  Arrow: ({ size = 18, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 12h15M14 7l5 5-5 5" {...stroke} />
    </svg>
  ),
  ArrowLeft: ({ size = 18, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M20 12H5M10 7l-5 5 5 5" {...stroke} />
    </svg>
  ),
  Plus: ({ size = 14, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 5v14M5 12h14" {...stroke} />
    </svg>
  ),
  Minus: ({ size = 14, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M5 12h14" {...stroke} />
    </svg>
  ),
  Check: ({ size = 16, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="m5 12.5 4.5 4.5L19 7.5" {...stroke} />
    </svg>
  ),
  Rotate: ({ size = 16, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4 12a8 3.5 0 1 0 8-3.5" {...stroke} />
      <path d="m10 6 2.2 2.5L10 11" {...stroke} />
    </svg>
  ),
};

/* ── Text that rises line by line from a mask ───────────────── */
export function SplitText({
  text,
  as: Tag = 'span',
  className = '',
  delay = 0,
  stagger = 0.06,
  once = true,
  trigger,
}: {
  text: string;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
  stagger?: number;
  once?: boolean;
  /** Force play state instead of in-view detection. */
  trigger?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: '0px 0px -12% 0px' });
  const play = trigger ?? inView;
  const reduced = useReducedMotion();
  const words = text.split(' ');
  const MotionTag = motion[Tag] as typeof motion.span;
  return (
    <MotionTag ref={ref as never} className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <span className="split-mask" key={i} aria-hidden>
          <motion.span
            className="split-word"
            initial={reduced ? false : { y: '108%', rotate: 2 }}
            animate={play ? { y: '0%', rotate: 0 } : undefined}
            transition={{ duration: 1.15, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </MotionTag>
  );
}

/* ── Fade + rise on enter ───────────────────────────────────── */
export function Rise({
  children,
  delay = 0,
  y = 28,
  className,
  style,
  as = 'div',
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  style?: CSSProperties;
  as?: 'div' | 'p' | 'li' | 'span';
}) {
  const reduced = useReducedMotion();
  const M = motion[as] as typeof motion.div;
  return (
    <M
      className={className}
      style={style}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

/* ── Image revealed by a curtain, with gentle parallax ──────── */
export function RevealImage({
  src,
  alt,
  className = '',
  parallax = 0.12,
  delay = 0,
  children,
  eager,
  srcSet,
  sizes,
  position,
}: {
  src?: string;
  srcSet?: string;
  sizes?: string;
  position?: string;
  alt: string;
  className?: string;
  parallax?: number;
  delay?: number;
  children?: ReactNode;
  eager?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [`${-parallax * 100}%`, `${parallax * 100}%`]);
  // The in-view trigger lives on the unclipped wrapper: Chrome intersects
  // against the element's own clip-path, so a fully clipped tall image would
  // otherwise never be considered visible.
  return (
    <motion.div
      ref={ref}
      className={`reveal-img ${className}`}
      initial={reduced ? false : 'hidden'}
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
    >
      <motion.div
        className="reveal-img-clip"
        variants={{ hidden: { clipPath: 'inset(100% 0% 0% 0%)' }, shown: { clipPath: 'inset(0% 0% 0% 0%)' } }}
        transition={{ duration: 1.4, ease: EASE_IN_OUT, delay }}
      >
        <motion.div
          className="reveal-img-inner"
          style={{ y: reduced ? 0 : y }}
          variants={{ hidden: { scale: 1.35 }, shown: { scale: 1 + parallax * 2 } }}
          transition={{ duration: 2.2, ease: EASE, delay }}
        >
          {src ? (
            <img src={src} srcSet={srcSet} sizes={sizes} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" style={position ? { objectPosition: position } : undefined} />
          ) : (
            children
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ── Buttons ────────────────────────────────────────────────── */
type BtnProps = {
  children: ReactNode;
  to?: string;
  onClick?: () => void;
  variant?: 'solid' | 'ghost' | 'line' | 'paper';
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  arrow?: boolean;
  cursor?: string;
};

/** Text rolls up on hover; a fill wipes in from the bottom. */
export function Button({ children, to, onClick, variant = 'solid', type = 'button', disabled, className = '', arrow, cursor }: BtnProps) {
  const inner = (
    <>
      <span className="btn-fill" aria-hidden />
      <span className="btn-roll">
        <span className="btn-label">{children}</span>
        <span className="btn-label btn-label-clone" aria-hidden>
          {children}
        </span>
      </span>
      {arrow && <Icon.Arrow size={16} className="btn-arrow" />}
    </>
  );
  const cls = `btn btn-${variant} ${className}`;
  if (to)
    return (
      <Link to={to} className={cls} data-cursor={cursor}>
        {inner}
      </Link>
    );
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled} data-cursor={cursor}>
      {inner}
    </button>
  );
}

/* ── Scroll-scrubbed opacity per word (manifesto paragraphs) ─── */
export function ScrubText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={`scrub ${className}`}>
      {words.map((w, i) => (
        <ScrubWord key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </ScrubWord>
      ))}
    </p>
  );
}

function ScrubWord({ children, progress, range }: { children: string; progress: ReturnType<typeof useScroll>['scrollYProgress']; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const smooth = useSpring(opacity, { stiffness: 120, damping: 30 });
  const italic = children.startsWith('_');
  const word = italic ? children.slice(1) : children;
  return (
    <motion.span style={{ opacity: smooth }} className={italic ? 'italic' : undefined}>
      {word}{' '}
    </motion.span>
  );
}

/* ── Quantity stepper ───────────────────────────────────────── */
export function Stepper({ value, onChange, min = 1, max = 9, small }: { value: number; onChange: (v: number) => void; min?: number; max?: number; small?: boolean }) {
  return (
    <div className={`stepper ${small ? 'stepper-sm' : ''}`} role="group" aria-label="Quantity">
      <button type="button" onClick={() => onChange(Math.max(min - (min === 1 && small ? 1 : 0), value - 1))} aria-label="Decrease quantity" disabled={!small && value <= min}>
        <Icon.Minus />
      </button>
      <span className="stepper-val" aria-live="polite">
        <motion.span key={value} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35, ease: EASE }}>
          {value}
        </motion.span>
      </span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="Increase quantity" disabled={value >= max}>
        <Icon.Plus />
      </button>
    </div>
  );
}
