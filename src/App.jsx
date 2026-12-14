import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';

// Route-level code splitting: each page bundle is loaded on demand.
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AICodeGenerator = lazy(() => import('./pages/AICodeGenerator'));
const IconSystem = lazy(() => import('./pages/IconSystem'));
const AIVision = lazy(() => import('./pages/AIVision'));
const Subscription = lazy(() => import('./pages/Subscription'));
const Affiliates = lazy(() => import('./pages/Affiliates'));
const AffiliateDashboard = lazy(() => import('./pages/AffiliateDashboard'));
const Support = lazy(() => import('./pages/Support'));
const SupportTicket = lazy(() => import('./pages/SupportTicket'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="tools/ai-code-generator" element={<AICodeGenerator />} />
        <Route path="tools/icon-system" element={<IconSystem />} />
        <Route path="tools/ai-vision" element={<AIVision />} />
        <Route path="account/subscription" element={<Subscription />} />
        <Route path="affiliates" element={<Affiliates />} />
        <Route path="affiliates/dashboard" element={<AffiliateDashboard />} />
        <Route path="support" element={<Support />} />
        <Route path="support/:ticketId" element={<SupportTicket />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
