import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import Logo from '../ui/Logo';
import ThemeToggle from '../ui/ThemeToggle';
import { mainNav } from '../../config/navigation';
import { signOut, useSignedInUser } from '../../utils/authState';

/** Returns a matcher that decides whether a nav link (path or "/#hash") is currently active. */
function useActiveMatcher() {
  const { pathname, hash } = useLocation();

  return (to) => {
    const [path, fragment] = to.split('#');
    if (fragment) return pathname === path && hash === `#${fragment}`;
    if (path === '/') return pathname === '/' && !hash;
    return pathname.startsWith(path);
  };
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);
  const location = useLocation();
  const isActive = useActiveMatcher();
  const navigate = useNavigate();
  const user = useSignedInUser(); // undefined while checking, null when signed out

  async function handleLogout() {
    await signOut();
    setOpen(false);
    navigate('/');
  }

  // Close the mobile menu after any navigation.
  useEffect(() => {
    setOpen(false);
  }, [location.key]);

  // Add a border/shadow once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the menu and returns focus to the toggle button.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Close the mobile menu if the viewport grows to desktop width.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const onChange = (event) => {
      if (event.matches) setOpen(false);
    };
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  const linkClasses = (active, mobile = false) =>
    [
      'focus-ring rounded-lg font-medium transition-colors',
      mobile ? 'block px-3 py-3 text-base' : 'px-3 py-2 text-sm',
      active
        ? 'text-primary-700 dark:text-primary-300'
        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
      mobile && active ? 'bg-primary-50 dark:bg-primary-500/10' : '',
      mobile && !active ? 'hover:bg-slate-100 dark:hover:bg-slate-800' : '',
    ]
      .filter(Boolean)
      .join(' ');

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-lg transition-all duration-300 ${
        scrolled || open
          ? 'border-slate-200 bg-white/90 shadow-sm dark:border-slate-800 dark:bg-slate-950/90'
          : 'border-transparent bg-white/70 dark:bg-slate-950/70'
      }`}
    >
      <nav aria-label="Main" className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 md:flex">
          {mainNav.map((item) => {
            const active = isActive(item.to);
            return (
              <li key={item.to}>
                <Link to={item.to} className={linkClasses(active)} aria-current={active ? 'page' : undefined}>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <Button variant="secondary" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            ) : user === null ? (
              <>
                <Button to="/login" variant="ghost" size="sm">
                  Log in
                </Button>
                <Button to="/signup" size="sm">
                  Sign up
                </Button>
              </>
            ) : null}
          </div>

          {/* Mobile hamburger */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 md:hidden"
          >
            <Icon icon={open ? X : Menu} />
          </button>
        </div>
      </nav>

      {/* Mobile menu — animated open/close; `invisible` removes hidden links from the tab order */}
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        className={`grid transition-all duration-300 ease-out md:hidden ${
          open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="container-page border-t border-slate-200 pb-6 pt-4 dark:border-slate-800">
            <ul className="flex flex-col gap-1">
              {mainNav.map((item) => {
                const active = isActive(item.to);
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={linkClasses(active, true)}
                      aria-current={active ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {user ? (
              <div className="mt-4">
                <Button variant="secondary" fullWidth onClick={handleLogout}>
                  Log out
                </Button>
              </div>
            ) : user === null ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button to="/login" variant="secondary">
                  Log in
                </Button>
                <Button to="/signup">Sign up</Button>
              </div>
            ) : null}
          </div>
        </div>
      </nav>
    </header>
  );
}
