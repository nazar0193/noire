import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, productById } from '../data/products';
import { lineView } from '../data/lines';
import { cartTotals, FREE_SHIPPING_FROM, useShop, type CartLine } from '../store/shop';
import { usePrice } from '../hooks/usePrice';
import { scrollToTop } from '../lib/scroll';
import { PageShell } from '../components/Overlays';
import { LineMedia } from '../components/ProductCard';
import { Button, EASE, Icon, Stepper } from '../components/primitives';

/**
 * Demonstration checkout. Nothing leaves the browser: no payment details are
 * requested, no network calls are made, and the "order" is a local receipt.
 */

type Step = 'details' | 'delivery' | 'payment';
const STEPS: { id: Step; label: string }[] = [
  { id: 'details', label: 'Details' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'payment', label: 'Review' },
];

const DELIVERY = [
  { id: 'courier', label: 'Courier · Almaty & Astana', eta: 'Next working day', fee: 3500 },
  { id: 'standard', label: 'Standard · Kazakhstan', eta: '2–4 working days', fee: 2500 },
  { id: 'boutique', label: 'Collect from the atelier', eta: 'Ready in 2 hours, by appointment', fee: 0 },
] as const;

type Details = { email: string; first: string; last: string; phone: string; address: string; city: string; postcode: string };
const EMPTY: Details = { email: '', first: '', last: '', phone: '', address: '', city: '', postcode: '' };

function validate(d: Details, pickup: boolean) {
  const e: Partial<Record<keyof Details, string>> = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) e.email = 'Enter a valid email address.';
  if (!d.first.trim()) e.first = 'Required.';
  if (!d.last.trim()) e.last = 'Required.';
  if (d.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a phone number with at least 10 digits.';
  if (!pickup) {
    if (d.address.trim().length < 5) e.address = 'Enter a street address.';
    if (!d.city.trim()) e.city = 'Required.';
    if (!/^\d{6}$/.test(d.postcode.trim())) e.postcode = 'Six digits, e.g. 050000.';
  }
  return e;
}

function Field({ label, name, value, onChange, error, type = 'text', autoComplete, inputMode, wide }: {
  label: string;
  name: keyof Details;
  value: string;
  onChange: (k: keyof Details, v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: 'email' | 'tel' | 'numeric' | 'text';
  wide?: boolean;
}) {
  return (
    <label className={`cfield ${error ? 'has-error' : ''} ${wide ? 'wide' : ''}`}>
      <input type={type} name={name} value={value} placeholder=" " autoComplete={autoComplete} inputMode={inputMode} onChange={(e) => onChange(name, e.target.value)} aria-invalid={!!error} />
      <span className="cfield-label">{label}</span>
      <AnimatePresence>
        {error && (
          <motion.span className="cfield-error" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

export default function Checkout() {
  const cart = useShop((s) => s.cart);
  const setQty = useShop((s) => s.setQty);
  const clearCart = useShop((s) => s.clearCart);
  const price = usePrice();

  const [step, setStep] = useState<Step>('details');
  const [details, setDetails] = useState<Details>(EMPTY);
  const [showErrors, setShowErrors] = useState(false);
  const [delivery, setDelivery] = useState<(typeof DELIVERY)[number]['id']>('courier');
  const [samples, setSamples] = useState<string[]>([]);
  const [gift, setGift] = useState(false);
  const [message, setMessage] = useState('');
  const [placing, setPlacing] = useState(false);
  const [sumOpen, setSumOpen] = useState(false);
  const [order, setOrder] = useState<{ no: string; lines: CartLine[]; total: number; email: string; delivery: string } | null>(null);

  const pickup = delivery === 'boutique';
  const errors = validate(details, pickup);
  const { subtotal, count } = cartTotals(cart);
  const opt = DELIVERY.find((d) => d.id === delivery)!;
  const shippingFee = subtotal >= FREE_SHIPPING_FROM ? 0 : opt.fee;
  const total = subtotal + shippingFee;

  const onChange = (k: keyof Details, v: string) => setDetails((d) => ({ ...d, [k]: v }));
  const err = (k: keyof Details) => (showErrors ? errors[k] : undefined);

  const go = (s: Step) => {
    setStep(s);
    scrollToTop(false);
  };

  const continueDetails = () => {
    // Address is validated on the delivery step if pick-up isn't chosen.
    const base = validate({ ...details, address: 'x'.repeat(5), city: 'x', postcode: '000000' }, false);
    if (Object.keys(base).length) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    go('delivery');
  };

  const continueDelivery = () => {
    if (Object.keys(errors).length) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    go('payment');
  };

  const place = () => {
    setPlacing(true);
    window.setTimeout(() => {
      const no = `NR-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      setOrder({ no, lines: cart, total, email: details.email, delivery: opt.label });
      clearCart();
      setPlacing(false);
      scrollToTop(false);
    }, 1600);
  };

  const sampleChoices = useMemo(() => PRODUCTS.filter((p) => !cart.some((l) => l.productId === p.id)), [cart]);
  const toggleSample = (id: string) =>
    setSamples((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 2 ? [s[1], id] : [...s, id]));

  if (order) {
    return (
      <PageShell>
        <section className="co-done" data-theme="ink">
          <div className="wrap co-done-inner">
            <motion.span className="co-done-mark" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 200, damping: 18 }}>
              <Icon.Check size={26} />
            </motion.span>
            <p className="eyebrow dim">Order {order.no} · Demonstration</p>
            <h1 className="serif">
              Thank you. <span className="italic">It is being wrapped.</span>
            </h1>
            <p className="dim co-done-copy">
              In a real boutique a confirmation would now be on its way to {order.email}. This is a demonstration checkout: no payment was taken and nothing has been sent.
            </p>
            <ul className="co-done-lines">
              {order.lines.map((l) => {
                const v = lineView(l.productId, l.ml);
                if (!v) return null;
                return (
                  <li key={`${l.productId}-${l.ml}`}>
                    <LineMedia view={v} />
                    <span className="serif">
                      {v.kind === 'product' ? `${v.number} ${v.title}` : v.title}
                    </span>
                    <span className="dim">
                      {v.kind === 'product' ? `${l.ml} ml` : v.number} × {l.qty}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="co-done-total">
              <span className="dim">{order.delivery}</span>
              <span>{price(order.total)}</span>
            </p>
            <Button to="/collection" variant="paper" arrow>
              Continue exploring
            </Button>
          </div>
        </section>
      </PageShell>
    );
  }

  if (cart.length === 0) {
    return (
      <PageShell>
        <section className="co-done" data-theme="ink">
          <div className="wrap co-done-inner">
            <p className="eyebrow dim">Checkout</p>
            <h1 className="serif">
              Your bag is <span className="italic">empty.</span>
            </h1>
            <p className="dim co-done-copy">Add a composition to your bag to continue to checkout.</p>
            <Button to="/collection" variant="paper" arrow>
              Explore the collection
            </Button>
          </div>
        </section>
      </PageShell>
    );
  }

  const stepIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <PageShell>
      <section className="co" data-theme="paper">
        <div className="wrap co-grid">
          <div className="co-main">
            <header className="co-head">
              <Link to="/collection" className="text-link co-back">
                <Icon.ArrowLeft size={14} /> Continue shopping
              </Link>
              <h1 className="serif co-title">Checkout</h1>
              <ol className="co-steps">
                {STEPS.map((s, i) => (
                  <li key={s.id} className={i === stepIndex ? 'is-on' : i < stepIndex ? 'is-done' : ''}>
                    <button type="button" disabled={i > stepIndex} onClick={() => i < stepIndex && go(s.id)}>
                      <span className="num">0{i + 1}</span> {s.label}
                    </button>
                  </li>
                ))}
              </ol>
              <p className="co-demo">
                <span className="co-demo-dot" /> Demonstration checkout. No payment details are requested and no order is transmitted.
              </p>
            </header>

            <AnimatePresence mode="wait">
              {step === 'details' && (
                <motion.div key="details" className="co-panel" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.6, ease: EASE }}>
                  <h2 className="serif co-h">Contact</h2>
                  <div className="co-fields">
                    <Field label="Email" name="email" type="email" inputMode="email" autoComplete="email" value={details.email} onChange={onChange} error={err('email')} wide />
                    <Field label="First name" name="first" autoComplete="given-name" value={details.first} onChange={onChange} error={err('first')} />
                    <Field label="Last name" name="last" autoComplete="family-name" value={details.last} onChange={onChange} error={err('last')} />
                    <Field label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={details.phone} onChange={onChange} error={err('phone')} wide />
                  </div>
                  <Button variant="solid" arrow onClick={continueDetails}>
                    Continue to delivery
                  </Button>
                </motion.div>
              )}

              {step === 'delivery' && (
                <motion.div key="delivery" className="co-panel" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.6, ease: EASE }}>
                  <h2 className="serif co-h">Delivery</h2>
                  <div className="co-options" role="radiogroup" aria-label="Delivery method">
                    {DELIVERY.map((d) => (
                      <button key={d.id} type="button" role="radio" aria-checked={delivery === d.id} className={`co-opt ${delivery === d.id ? 'is-on' : ''}`} onClick={() => setDelivery(d.id)}>
                        <span className="co-radio" />
                        <span className="co-opt-main">
                          <span>{d.label}</span>
                          <span className="dim">{d.eta}</span>
                        </span>
                        <span>{d.fee === 0 || subtotal >= FREE_SHIPPING_FROM ? 'Complimentary' : price(d.fee)}</span>
                      </button>
                    ))}
                  </div>
                  <AnimatePresence initial={false}>
                    {!pickup && (
                      <motion.div className="co-fields" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                        <Field label="Street address, apartment" name="address" autoComplete="street-address" value={details.address} onChange={onChange} error={err('address')} wide />
                        <Field label="City" name="city" autoComplete="address-level2" value={details.city} onChange={onChange} error={err('city')} />
                        <Field label="Postcode" name="postcode" inputMode="numeric" autoComplete="postal-code" value={details.postcode} onChange={onChange} error={err('postcode')} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <h2 className="serif co-h">
                    Your samples <span className="dim co-h-note">Choose two, complimentary</span>
                  </h2>
                  <div className="co-samples">
                    {sampleChoices.map((p) => (
                      <button key={p.id} type="button" className={`co-sample ${samples.includes(p.id) ? 'is-on' : ''}`} onClick={() => toggleSample(p.id)} aria-pressed={samples.includes(p.id)}>
                        <span className="co-sample-dot" style={{ background: p.look.liquid }} />
                        <span className="num">Nº{p.number}</span> {p.name}
                      </button>
                    ))}
                  </div>

                  <label className="check co-gift">
                    <input type="checkbox" checked={gift} onChange={(e) => setGift(e.target.checked)} />
                    <span className="check-box">
                      <Icon.Check size={12} />
                    </span>
                    <span>This is a gift: wrap it in our black linen box, with no prices inside.</span>
                  </label>
                  <AnimatePresence>
                    {gift && (
                      <motion.label className="cfield wide co-msg" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <textarea value={message} onChange={(e) => setMessage(e.target.value.slice(0, 180))} placeholder=" " rows={3} />
                        <span className="cfield-label">A handwritten card ({180 - message.length} characters left)</span>
                      </motion.label>
                    )}
                  </AnimatePresence>

                  <div className="co-nav">
                    <button type="button" className="link-btn" onClick={() => go('details')}>
                      <Icon.ArrowLeft size={14} /> Back
                    </button>
                    <Button variant="solid" arrow onClick={continueDelivery}>
                      Review order
                    </Button>
                  </div>
                </motion.div>
              )}

              {step === 'payment' && (
                <motion.div key="payment" className="co-panel" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.6, ease: EASE }}>
                  <h2 className="serif co-h">Review</h2>
                  <dl className="co-review">
                    <div>
                      <dt className="eyebrow dim">Contact</dt>
                      <dd>
                        {details.first} {details.last}
                        <br />
                        {details.email} · {details.phone}
                      </dd>
                    </div>
                    <div>
                      <dt className="eyebrow dim">Delivery</dt>
                      <dd>
                        {opt.label} · {opt.eta}
                        {!pickup && (
                          <>
                            <br />
                            {details.address}, {details.city} {details.postcode}
                          </>
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="eyebrow dim">With your order</dt>
                      <dd>
                        {samples.length ? samples.map((id) => `Nº${productById(id)!.number} ${productById(id)!.name}`).join(' and ') + ' samples' : 'Two samples chosen by the atelier'}
                        {gift ? ', gift wrapped' : ''}
                        {gift && message.trim() && (
                          <>
                            <br />
                            <em className="co-review-msg">“{message.trim()}”</em>
                          </>
                        )}
                      </dd>
                    </div>
                  </dl>

                  <div className="co-pay">
                    <p className="eyebrow">Payment</p>
                    <p>
                      This storefront is a design demonstration, so there is no payment step. In production this panel would hand over to a certified payment provider. <span className="dim">No card or bank details are ever collected here.</span>
                    </p>
                  </div>

                  <div className="co-nav">
                    <button type="button" className="link-btn" onClick={() => go('delivery')}>
                      <Icon.ArrowLeft size={14} /> Back
                    </button>
                    <button type="button" className={`btn btn-solid co-place ${placing ? 'is-busy' : ''}`} onClick={place} disabled={placing}>
                      <span className="btn-fill" aria-hidden />
                      <span className="btn-roll">
                        <span className="btn-label">{placing ? 'Placing order…' : `Place demo order · ${price(total)}`}</span>
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <aside className={`co-summary ${sumOpen ? 'is-open' : ''}`}>
            <button type="button" className="co-sum-toggle" aria-expanded={sumOpen} onClick={() => setSumOpen((o) => !o)}>
              <span className="eyebrow">
                {sumOpen ? 'Hide' : 'Show'} summary · {count} {count === 1 ? 'item' : 'items'}
              </span>
              <span className="serif">{price(total)}</span>
              <span className="co-sum-chev" aria-hidden />
            </button>
            <p className="eyebrow dim co-sum-label">Summary · {count} {count === 1 ? 'item' : 'items'}</p>
            <div className="co-sum-body">
            <ul className="co-lines">
              <AnimatePresence initial={false}>
                {cart.map((l) => {
                  const v = lineView(l.productId, l.ml);
                  if (!v) return null;
                  return (
                    <motion.li key={`${l.productId}-${l.ml}`} layout exit={{ opacity: 0, height: 0 }} className="co-line">
                      <LineMedia view={v} />
                      <div>
                        <p className="serif">{v.kind === 'product' ? `${v.number} ${v.title}` : v.title}</p>
                        <p className="dim">{v.kind === 'product' ? `${l.ml} ml` : v.number}</p>
                        <Stepper small value={l.qty} onChange={(v) => setQty(l.productId, l.ml, v)} />
                      </div>
                      <span>{price(v.unit * l.qty)}</span>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
            <div className="co-sum-rows">
              <div>
                <span className="dim">Subtotal</span>
                <span>{price(subtotal)}</span>
              </div>
              <div>
                <span className="dim">Delivery</span>
                <span>{shippingFee === 0 ? 'Complimentary' : price(shippingFee)}</span>
              </div>
              <div>
                <span className="dim">Samples &amp; wrapping</span>
                <span>Complimentary</span>
              </div>
              <div className="co-total">
                <span>Total</span>
                <AnimatePresence mode="wait">
                  <motion.span key={total} className="serif" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                    {price(total)}
                  </motion.span>
                </AnimatePresence>
              </div>
              <p className="dim co-vat">Prices include VAT.</p>
            </div>
            </div>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
