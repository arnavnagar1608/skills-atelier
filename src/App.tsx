import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthModal } from './components/AuthModal';
import { Header } from './components/Header';
import { SiteErrorBoundary } from './components/SiteErrorBoundary';
import { SiteLoader, useInitialSiteLoader } from './components/SiteLoader';
import { SiteReadyProvider } from './components/SiteReadyContext';
import { VisitingCardFooter } from './components/VisitingCardFooter';
import { siteConfig } from './config/site.config';
import { themeConfig } from './config/theme.config';
import { installButtonClickSound, installUserScrollSound } from './utils/sound';
import { AuthProvider } from './context/AuthContext';
import { CheckoutSuccessPage } from './pages/CheckoutSuccessPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PodcastClipperPage } from './pages/PodcastClipperPage';
import { SkillDetailPage } from './pages/SkillDetailPage';

interface ScrollManagerProps {
  isContentReady: boolean;
}

function ScrollManager({ isContentReady }: ScrollManagerProps) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname === '/') {
      document.title = `${siteConfig.brand.name} — ${siteConfig.brand.sublabel}`;
    }

    if (!isContentReady) {
      return;
    }

    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash, isContentReady]);

  return null;
}

interface RoutedViewsProps {
  isContentReady: boolean;
}

function RoutedViews({ isContentReady }: RoutedViewsProps) {
  const { pathname } = useLocation();

  return (
    <div
      className={`site-app-content ${
        isContentReady ? 'site-app-content--visible' : 'site-app-content--hidden'
      }`}
      aria-hidden={!isContentReady}
    >
      <div className="site-shell paper-grain">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Header />
        <SiteErrorBoundary resetKey={pathname}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/podcast-clipper" element={<PodcastClipperPage />} />
            <Route path="/skills/podcast-clipper" element={<PodcastClipperPage />} />
            <Route path="/skills/:slug" element={<SkillDetailPage />} />
            <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </SiteErrorBoundary>
        <VisitingCardFooter />
      </div>
      <AuthModal />
    </div>
  );
}

export function App() {
  const { isContentReady, isLoaderLeaving, isLoaderMounted } = useInitialSiteLoader();

  useEffect(() => {
    document.documentElement.dataset.palette = themeConfig.activePalette;
  }, []);

  useEffect(() => {
    const cleanupClicks = installButtonClickSound();
    const cleanupScroll = installUserScrollSound();
    return () => {
      cleanupClicks();
      cleanupScroll();
    };
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteReadyProvider value={isContentReady}>
          <ScrollManager isContentReady={isContentReady} />
          <RoutedViews isContentReady={isContentReady} />
          {isLoaderMounted ? <SiteLoader leaving={isLoaderLeaving} /> : null}
        </SiteReadyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
