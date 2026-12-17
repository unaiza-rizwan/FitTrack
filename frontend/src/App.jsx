import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import { Skeleton } from './components/ui';
import Login from './pages/Login';
import Register from './pages/Register';
import { ForgotPassword, ResetPassword, VerifyEmail } from './pages/Recover';

const PublicLayout = lazy(() => import('./landing/PublicLayout'));
const LandingHome = lazy(() => import('./landing/LandingHome'));
const LHome = lazy(() => import('./landing/Home'));
const LFeatures = lazy(() => import('./landing/Features'));
const LPrograms = lazy(() => import('./landing/Programs'));
const LAbout = lazy(() => import('./landing/About'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Workouts = lazy(() => import('./pages/Workouts'));
const Nutrition = lazy(() => import('./pages/Nutrition'));
const Progress = lazy(() => import('./pages/Progress'));
const Goals = lazy(() => import('./pages/Goals'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Community = lazy(() => import('./pages/Community'));
const PostDetail = lazy(() => import('./pages/PostDetail'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Reminders = lazy(() => import('./pages/Reminders'));
const Reports = lazy(() => import('./pages/Reports'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const Support = lazy(() => import('./pages/Support'));
const Guide = lazy(() => import('./pages/Guide'));
const Help = lazy(() => import('./pages/Help'));
const Privacy = lazy(() => import('./pages/Privacy'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Guard({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="page"><Skeleton h={120} count={3} /></div>;
  if (user) return children;
  // Visitors see the marketing landing page at "/"; every other private page asks them to log in
  if (loc.pathname === '/') return <LandingHome />;
  return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Suspense fallback={<div className="page"><Skeleton h={120} count={3} /></div>}>
      <Routes>
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
        <Route path="/reset-password" element={<GuestOnly><ResetPassword /></GuestOnly>} />
        <Route path="/verify-email" element={<GuestOnly><VerifyEmail /></GuestOnly>} />
        <Route path="/privacy" element={<Privacy />} />
        <Route element={<PublicLayout />}>
          <Route path="/welcome" element={<LHome />} />
          <Route path="/features" element={<LFeatures />} />
          <Route path="/programs" element={<LPrograms />} />
          <Route path="/about" element={<LAbout />} />
        </Route>
        <Route element={<Guard><Layout /></Guard>}>
          <Route index element={<Dashboard />} />
          <Route path="workouts" element={<Workouts />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="progress" element={<Progress />} />
          <Route path="goals" element={<Goals />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="community" element={<Community />} />
          <Route path="community/posts/:id" element={<PostDetail />} />
          <Route path="community/users/:id" element={<UserProfile />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="reminders" element={<Reminders />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="support" element={<Support />} />
          <Route path="guide" element={<Guide />} />
          <Route path="help" element={<Help />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
