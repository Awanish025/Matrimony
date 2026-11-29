import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Analytics } from '@vercel/analytics/react';
import {
  clearSessionState,
  hydrateAuth,
  incrementUnreadNotifications,
} from './store/slices/authSlice.js';
import { connectSocket, disconnectSocket } from './services/socketClient.js';
import { MainLayout } from './components/layout/MainLayout.jsx';
import { ProtectedRoute } from './components/auth/ProtectedRoute.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { SearchPage } from './pages/SearchPage.jsx';
import { ProfileDetailPage } from './pages/ProfileDetailPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage.jsx';
import { TermsPage } from './pages/TermsPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { VerifyOtpPage } from './pages/VerifyOtpPage.jsx';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from './pages/ResetPasswordPage.jsx';
import { ProfileWizardPage } from './pages/ProfileWizardPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { InterestsPage } from './pages/InterestsPage.jsx';
import { ShortlistsPage } from './pages/ShortlistsPage.jsx';
import { MessagesPage } from './pages/MessagesPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { AccountSettingsPage } from './pages/AccountSettingsPage.jsx';
import { MembershipPage } from './pages/MembershipPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(hydrateAuth());
    const onUnauthorized = () => {
      dispatch(clearSessionState());
    };
    window.addEventListener('pm:unauthorized', onUnauthorized);
    return () => window.removeEventListener('pm:unauthorized', onUnauthorized);
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      return;
    }

    const socket = connectSocket();
    if (!socket) return;

    const onNotification = (notif) => {
      dispatch(incrementUnreadNotifications());
      toast(notif.title, { icon: '🔔' });
    };

    socket.on('notification:new', onNotification);
    return () => {
      socket.off('notification:new', onNotification);
    };
  }, [isAuthenticated, dispatch]);

  return (
    <MainLayout>
      <Analytics />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/profile/:id" element={<ProfileDetailPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          path="/verify-account"
          element={
            <ProtectedRoute>
              <VerifyOtpPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/wizard"
          element={
            <ProtectedRoute>
              <ProfileWizardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/interests"
          element={
            <ProtectedRoute>
              <InterestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shortlists"
          element={
            <ProtectedRoute>
              <ShortlistsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <MessagesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/membership"
          element={
            <ProtectedRoute>
              <MembershipPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <AccountSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </MainLayout>
  );
}
