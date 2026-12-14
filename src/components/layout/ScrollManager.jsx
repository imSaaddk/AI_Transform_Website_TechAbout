import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const MAX_ATTEMPTS = 40;
const RETRY_DELAY_MS = 50;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Handles scroll position on navigation:
 * - URLs with a hash (e.g. "/#pricing") smooth-scroll to the matching element,
 *   retrying briefly so lazily-loaded pages have time to render.
 * - Other navigations scroll back to the top.
 */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return undefined;
    }

    let attempts = 0;
    let timer;

    const scrollToTarget = () => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      } else if (attempts < MAX_ATTEMPTS) {
        attempts += 1;
        timer = window.setTimeout(scrollToTarget, RETRY_DELAY_MS);
      }
    };

    scrollToTarget();
    return () => window.clearTimeout(timer);
  }, [pathname, hash, key]);

  return null;
}
