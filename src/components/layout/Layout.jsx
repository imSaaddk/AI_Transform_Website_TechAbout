import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollManager from './ScrollManager';
import ReferralCapture from './ReferralCapture';
import PageLoader from '../ui/PageLoader';

/** App shell: skip link, sticky navbar, routed page content, footer. */
export default function Layout() {
  const skipToContent = (event) => {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        onClick={skipToContent}
        className="focus-ring sr-only rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
      >
        Skip to main content
      </a>
      <ScrollManager />
      <ReferralCapture />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
