import { Toaster } from "@/components/ui/toaster"
import { useEffect } from 'react';
import { loadAdSense } from '@/lib/adsense';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
// Add page imports here
import Home from '@/pages/Home';
import Learn from '@/pages/Learn';
import ThankYou from '@/pages/ThankYou';
import Feedback from '@/pages/Feedback';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import VisitorCounter from '@/components/VisitorCounter';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Never redirect while already on an auth page: redirectToLogin() puts
      // the current URL into ?from_url=, so redirecting from /login back to
      // /login re-encodes the URL on every hop and grows without limit (the
      // endless login loop). Auth pages render normally instead.
      const onAuthPage = /^\/(login|register|forgot-password|reset-password|mfa)(\/|$)/.test(
        window.location.pathname
      );
      if (!onAuthPage) {
        navigateToLogin();
        return null;
      }
    }
  }

  // Render the main app
  return (
    <>
      <VisitorCounter />
      <Routes>
      {/* Add your page Route elements here */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<Home />} />
      <Route path="/learn" element={<Learn />} />
      <Route path="/feedback" element={<Feedback />} />
      <Route path="/ThankYou" element={<ThankYou />} />
      <Route path="*" element={<PageNotFound />} />
      </Routes>
    </>
  );
};


function App() {
  // Load the Google AdSense publisher script once at the app root so it stays
  // present on every page (required for AdSense to crawl and approve the site).
  useEffect(() => {
    loadAdSense();
  }, []);

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App