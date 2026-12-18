import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { PRODUCTS, priceFor, productById } from '../data/products';
import { cartTotals, FREE_SHIPPING_FROM, useShop } from '../store/shop';
import { useUI } from '../store/ui';
import { usePrice } from '../hooks/usePrice';
import { lockScroll } from '../lib/scroll';
import { BottleShot } from './ProductCard';
import { Button, EASE, EASE_IN_OUT, Icon, Stepper } from './primitives';

export function CartDrawer() {
  const open = useUI((s) => s.cartOpen);
  const close = useUI((s) => s.closeCart);
  const cart = useShop((s) => s.cart);
  const setQty = useShop((s) => s.setQty);
  const removeLine = useShop((s) => s.removeLine);
  const addToCart = useShop((s) => s.addToCart);
  const price = usePrice();
  const navigate = useNavigate();
  const { subtotal, count, shipping } = cartTotals(cart);
  const remaining = Math.max(0, FREE_SHIPPING_FROM - subtotal);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  const suggestions = PRODUCTS.filter((p) => p.bestseller && !cart.some((l) => l.productId === p.id)).slice(0, 2);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="scrim"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.85, ease: EASE_IN_OUT }}
            data-lenis-prevent
          >
            <div className="drawer-head">
              <h2 className="serif">
                Your bag <span className="num dim">({count})</span>
              </h2>
              <button type="button" className="icon-btn" onClick={close} aria-label="Close bag">
                <Icon.Close />
              </button>
            </div>

            {cart.length > 0 && (
              <div className="drawer-ship">
                <p>
                  {remaining > 0 ? (
                    <>
                      <span className="dim">Complimentary delivery in</span> {price(remaining)}
                    </>
                  ) : (
                    'Your order travels with complimentary delivery.'
                  )}
                </p>
                <div className="drawer-ship-bar">
                  <motion.span
                    initial={false}
                    animate={{ scaleX: Math.min(1, subtotal / FREE_SHIPPING_FROM) }}
                    transition={{ duration: 0.9, ease: EASE }}
                  />
                </div>
              </div>
            )}

            <div className="drawer-body">
              {cart.length === 0 ? (
                <motion.div className="drawer-empty" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8, ease: EASE }}>
                  <p className="serif drawer-empty-title">Your bag is empty.</p>
                  <p className="dim">Perhaps begin with one of the house signatures.</p>
                  <div className="drawer-suggest">
                    {suggestions.map((p) => (
                      <Link key={p.id} to={`/fragrance/${p.slug}`} onClick={close} className="drawer-suggest-item">
                        <BottleShot product={p} />
                        <span className="serif">{p.name}</span>
                        <span className="eyebrow dim">Nº{p.number}</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <ul className="drawer-lines">
                  <AnimatePresence initial={false}>
                    {cart.map((l, i) => {
                      const p = productById(l.productId);
                      if (!p) return null;
                      return (
                        <motion.li
                          key={`${l.productId}-${l.ml}`}
                          className="line"
                          layout
                          initial={{ opacity: 0, x: 40 }}
                          animate={{ opacity: 1, x: 0, transition: { delay: 0.2 + i * 0.05, duration: 0.7, ease: EASE } }}
                          exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0, paddingBottom: 0, transition: { duration: 0.5, ease: EASE } }}
                        >
                          <Link to={`/fragrance/${p.slug}`} onClick={close} className="line-media">
                            <BottleShot product={p} />
                          </Link>
                          <div className="line-info">
                            <div className="line-top">
                              <div>
                                <span className="eyebrow dim">Nº{p.number}</span>
                                <h3 className="serif">{p.name}</h3>
                                <p className="dim line-meta">
                                  {p.concentration} · {l.ml} ml
                                </p>
                              </div>
                              <span className="line-price">{price(priceFor(p, l.ml) * l.qty)}</span>
                            </div>
                            <div className="line-bottom">
                              <Stepper small value={l.qty} onChange={(v) => setQty(l.productId, l.ml, v)} />
                              <button type="button" className="link-btn" onClick={() => removeLine(l.productId, l.ml)}>
                                Remove
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}

              {cart.length > 0 && suggestions.length > 0 && (
                <div className="drawer-upsell">
                  <p className="eyebrow dim">Often worn together</p>
                  {suggestions.slice(0, 1).map((p) => (
                    <div key={p.id} className="upsell">
                      <BottleShot product={p} />
                      <div>
                        <span className="serif">{p.name}</span>
                        <span className="dim">30 ml · {price(p.sizes[0].price)}</span>
                      </div>
                      <button type="button" className="link-btn" onClick={() => addToCart(p.id, p.sizes[0].ml)}>
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="drawer-foot">
                <div className="drawer-row">
                  <span className="dim">Subtotal</span>
                  <span>{price(subtotal)}</span>
                </div>
                <div className="drawer-row">
                  <span className="dim">Delivery</span>
                  <span>{shipping === 0 ? 'Complimentary' : price(shipping)}</span>
                </div>
                <p className="drawer-note dim">Two samples of your choice and gift wrapping are included with every order.</p>
                <Button
                  variant="paper"
                  arrow
                  className="drawer-cta"
                  onClick={() => {
                    close();
                    navigate('/checkout');
                  }}
                >
                  Checkout · {price(subtotal + shipping)}
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
