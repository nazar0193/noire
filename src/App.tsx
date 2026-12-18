import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { Header } from './components/Header';
import { CartDrawer } from './components/CartDrawer';
import { Cursor, Footer, Loader, SearchOverlay, Toast } from './components/Overlays';
import { useSectionTheme } from './hooks/useSectionTheme';
import { scrollToTop, startLenis } from './lib/scroll';
import Home from './pages/Home';
import Collection from './pages/Collection';
import ProductPage from './pages/ProductPage';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';
import NotFound from './pages/NotFound';
import Maison from './pages/Maison';
import ClientCare from './pages/ClientCare';
import DiscoverySet from './pages/DiscoverySet';
import About from './pages/About';

const Studio = import.meta.env.DEV ? lazy(() => import('./three/Studio')) : null;
const Concepts = import.meta.env.DEV ? lazy(() => import('./three/concepts/Concepts')) : null;

export default function App() {
  const location = useLocation();
  useSectionTheme();

  useEffect(() => {
    startLenis();
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  if (Concepts && location.pathname === '/concepts') {
    return (
      <Suspense fallback={null}>
        <Concepts />
      </Suspense>
    );
  }

  if (Studio && location.pathname === '/studio') {
    return (
      <Suspense fallback={null}>
        <Studio />
      </Suspense>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <Loader />
      <Header />
      <AnimatePresence mode="wait" onExitComplete={() => scrollToTop(true)}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/fragrance/:slug" element={<ProductPage />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/maison" element={<Maison />} />
          <Route path="/client-care" element={<ClientCare />} />
          <Route path="/discovery-set" element={<DiscoverySet />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
      <CartDrawer />
      <SearchOverlay />
      <Toast />
      <Cursor />
    </MotionConfig>
  );
}

export { Footer };
