import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import { useShop } from '../store/shop';
import { useUI } from '../store/ui';
import { EASE, EASE_IN_OUT, Icon, Wordmark } from './primitives';
import { FAMILIES } from '../data/products';
import { lockScroll, scrollToEl } from '../lib/scroll';

/** Navigate to a home-page chapter, from any route. */
export function useChapterLink() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (id: string) => {
    if (pathname === '/') scrollToEl(`#${id}`);
    else {
      navigate('/');
      window.setTimeout(() => scrollToEl(`#${id}`), 1100);
    }
  };
}

function Count({ n }: { n: number }) {
  return (
    <AnimatePresence initial={false}>
      {n > 0 && (
        <motion.span
          key={n}
          className="hdr-count"
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.4, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 26 }}
        >
          {n}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export function Header() {
  const count = useShop((s) => s.cart.reduce((a, l) => a + l.qty, 0));
  const wishCount = useShop((s) => s.wishlist.length);
  const { openCart, setSearch, menuOpen, setMenu } = useUI();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const { pathname } = useLocation();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > 240 && y > prev && !menuOpen);
  });

  useEffect(() => {
    setMenu(false);
    setHidden(false);
  }, [pathname, setMenu]);

  useEffect(() => {
    lockScroll(menuOpen);
  }, [menuOpen]);

  return (
    <>
      <motion.header
        className={`hdr ${solid ? 'is-solid' : ''} ${menuOpen ? 'is-menu' : ''}`}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="hdr-inner">
          <nav className="hdr-nav hdr-left" aria-label="Primary">
            <button
              type="button"
              className={`hdr-burger ${menuOpen ? 'is-open' : ''}`}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenu(!menuOpen)}
            >
              <span />
              <span />
            </button>
            <NavLink to="/collection" className="hdr-link">
              <span>Collection</span>
            </NavLink>
            <NavLink to="/maison" className="hdr-link">
              <span>Maison</span>
            </NavLink>
            <NavLink to="/discovery-set" className="hdr-link">
              <span>Discovery Set</span>
            </NavLink>
          </nav>

          <Link to="/" className="hdr-logo" aria-label="NOIRÉ — home">
            <Wordmark />
          </Link>

          <div className="hdr-nav hdr-right">
            <button type="button" className="hdr-icon" onClick={() => setSearch(true)} aria-label="Search">
              <Icon.Search />
              <span className="hdr-icon-label">Search</span>
            </button>
            <Link to="/wishlist" className="hdr-icon hdr-wish" aria-label={`Wishlist, ${wishCount} saved`}>
              <Icon.Heart />
              <Count n={wishCount} />
            </Link>
            <button type="button" className="hdr-icon" onClick={openCart} aria-label={`Bag, ${count} items`}>
              <Icon.Bag />
              <span className="hdr-icon-label">Bag</span>
              <Count n={count} />
            </button>
          </div>
        </div>
      </motion.header>
      <MobileMenu />
    </>
  );
}

function MobileMenu() {
  const { menuOpen, setMenu, setSearch } = useUI();
  const chapter = useChapterLink();
  const items: { label: string; to?: string; chapter?: string }[] = [
    { label: 'The Collection', to: '/collection' },
    { label: 'The Discovery Set', to: '/discovery-set' },
    { label: 'Find your scent', chapter: 'discovery' },
    { label: 'Maison', to: '/maison' },
    { label: 'Client care', to: '/client-care' },
    { label: 'Wishlist', to: '/wishlist' },
  ];
  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          className="mmenu"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: EASE_IN_OUT }}
        >
          <ul className="mmenu-list">
            {items.map((it, i) => (
              <li key={it.label} className="split-mask">
                <motion.div
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  exit={{ y: '110%' }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.25 + i * 0.07 }}
                >
                  {it.to ? (
                    <Link to={it.to} onClick={() => setMenu(false)} className="serif">
                      <span className="num">0{i + 1}</span> {it.label}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="serif"
                      onClick={() => {
                        setMenu(false);
                        chapter(it.chapter!);
                      }}
                    >
                      <span className="num">0{i + 1}</span> {it.label}
                    </button>
                  )}
                </motion.div>
              </li>
            ))}
          </ul>
          <motion.div
            className="mmenu-foot"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 0.6 } }}
            exit={{ opacity: 0 }}
          >
            <p className="eyebrow dim">Olfactory families</p>
            <div className="mmenu-families">
              {FAMILIES.map((f) => (
                <Link key={f.id} to={`/collection?family=${f.id}`} onClick={() => setMenu(false)}>
                  {f.id}
                </Link>
              ))}
            </div>
            <button
              type="button"
              className="mmenu-search"
              onClick={() => {
                setMenu(false);
                setSearch(true);
              }}
            >
              <Icon.Search /> Search the collection
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
