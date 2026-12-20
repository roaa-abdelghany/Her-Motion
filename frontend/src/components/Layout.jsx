import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import PageLoader from './PageLoader.jsx';
import QuickSearch from './QuickSearch.jsx';

function Layout() {
  const { pathname } = useLocation();
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // Global shortcut: Ctrl/Cmd + K opens quick search. It is ignored while the
  // visitor is typing in a field; Esc is handled by each modal and the drawer.
  useEffect(() => {
    function handleKeyDown(event) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') {
        return;
      }

      const target = event.target;
      const tagName = target?.tagName;
      const isTyping =
        target?.isContentEditable ||
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT';

      if (isTyping) {
        return;
      }

      event.preventDefault();
      setIsQuickSearchOpen(true);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openQuickSearch = useCallback(() => setIsQuickSearchOpen(true), []);
  const closeQuickSearch = useCallback(() => setIsQuickSearchOpen(false), []);

  return (
    <div className="flex min-h-screen flex-col bg-cream text-stone-800 dark:bg-stone-900 dark:text-stone-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-deep-rose focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Navbar onOpenQuickSearch={openQuickSearch} />

      <main id="main-content" className="flex-1">
        {/* Pages are lazy-loaded, so show a spinner while the page chunk arrives. */}
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      <Footer />

      <QuickSearch open={isQuickSearchOpen} onClose={closeQuickSearch} />
    </div>
  );
}

export default Layout;
