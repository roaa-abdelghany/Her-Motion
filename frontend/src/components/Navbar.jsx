import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { useTheme } from '../hooks/useTheme.js';

const navLinks = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/exercises', label: 'Exercises' },
  { to: '/routines', label: 'My routines' },
  { to: '/profile', label: 'Profile' },
];

const desktopLinkClass = ({ isActive }) =>
  [
    'rounded-lg px-1 py-2 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 dark:focus-visible:ring-offset-stone-900',
    isActive
      ? 'font-semibold text-deep-rose underline decoration-2 underline-offset-8 dark:text-blush'
      : 'text-stone-700 hover:underline dark:text-stone-200',
  ].join(' ');

const mobileLinkClass = ({ isActive }) =>
  [
    'flex min-h-11 items-center rounded-xl px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose',
    isActive
      ? 'bg-blush/60 font-semibold text-deep-rose dark:bg-stone-700 dark:text-blush'
      : 'text-stone-700 hover:bg-soft-gray dark:text-stone-200 dark:hover:bg-stone-700',
  ].join(' ');

function Logo() {
  return (
    <svg viewBox="0 0 442 495" fill="none" className="h-7 w-7" aria-hidden="true">
      <path
        d="M197 368C190 250 150 90 90 68C60 58 38 110 40 170C45 280 130 400 212 468C300 390 405 240 410 90C405 40 370 15 340 20C280 40 235 200 227 368"
        stroke="currentColor"
        strokeWidth="28"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SessionArea({ session, onLogout, onNavigate }) {
  if (!session) {
    return (
      <Link
        to="/login"
        onClick={onNavigate}
        className="inline-flex min-h-11 items-center rounded-lg bg-deep-rose px-4 py-2 text-xs font-semibold text-white hover:bg-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 dark:focus-visible:ring-offset-stone-900"
      >
        Log in
      </Link>
    );
  }

  const initial = session.name?.trim()?.charAt(0)?.toUpperCase() || 'U';

  return (
    <div className="flex items-center gap-3">
      <Link
        to="/profile"
        onClick={onNavigate}
        aria-label="Your profile"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-blush text-xs font-semibold text-deep-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:bg-stone-700 dark:text-blush"
      >
        {initial}
      </Link>
      <button
        type="button"
        onClick={onLogout}
        className="min-h-11 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
      >
        Log out
      </button>
    </div>
  );
}

function Navbar({ onOpenQuickSearch }) {
  const { session, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const closeButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const openButtonRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [location.pathname]);

  useFocusTrap({
    active: isDrawerOpen,
    containerRef: drawerRef,
    initialFocusRef: closeButtonRef,
    onEscape: () => setIsDrawerOpen(false),
  });

  function closeDrawer() {
    setIsDrawerOpen(false);
  }

  return (
    <header className="relative z-40 border-b border-stone-200 bg-cream dark:border-stone-700 dark:bg-stone-900">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8"
      >
        <Link
          to="/"
          className="flex items-center gap-3 font-heading text-lg font-medium text-deep-rose focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose focus-visible:ring-offset-2 dark:text-blush dark:focus-visible:ring-offset-stone-900"
        >
          <Logo />
          her motion
        </Link>

        <ul className="hidden gap-6 text-sm lg:flex">
          {navLinks.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} className={desktopLinkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <SessionArea session={session} onLogout={logout} />
          </div>

          <button
            type="button"
            onClick={onOpenQuickSearch}
            aria-label="Open quick search (Ctrl+K)"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-700 transition hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
          >
            <span aria-hidden="true" className="text-base">
              ⌕
            </span>
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-stone-200 bg-cream px-1.5 py-0.5 text-[10px] font-medium app-muted dark:border-stone-600 dark:bg-stone-900 md:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-200 bg-white text-base text-stone-700 transition hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
          </button>

          <button
            ref={openButtonRef}
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={isDrawerOpen}
            aria-controls="mobile-menu"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-stone-800 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-stone-100 dark:hover:bg-stone-700 lg:hidden"
          >
            ☰
          </button>
        </div>
      </nav>

      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={closeDrawer}
            className="absolute inset-0 h-full w-full bg-stone-900/40 motion-safe:animate-fade-in"
          />

          <div
            ref={drawerRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl motion-safe:animate-drawer-in dark:bg-stone-800"
          >
            <div className="flex items-center justify-between border-b border-stone-200 p-4 dark:border-stone-700">
              <span className="font-heading text-base font-medium app-heading">Menu</span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-lg text-xl text-stone-700 hover:bg-soft-gray focus:outline-none focus-visible:ring-2 focus-visible:ring-deep-rose dark:text-stone-200 dark:hover:bg-stone-700"
              >
                ✕
              </button>
            </div>

            <nav aria-label="Mobile main" className="flex-1 overflow-y-auto p-4">
              <ul className="space-y-1">
                {navLinks.map((link) => (
                  <li key={link.to}>
                    <NavLink to={link.to} className={mobileLinkClass}>
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>

              <div className="mt-6 border-t border-stone-200 pt-4 dark:border-stone-700">
                <SessionArea
                  session={session}
                  onLogout={() => {
                    logout();
                    closeDrawer();
                  }}
                  onNavigate={closeDrawer}
                />
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
