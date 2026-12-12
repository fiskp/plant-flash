import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider.jsx';
import CheckEmailPage from './auth/CheckEmailPage.jsx';
import LoginPage from './auth/LoginPage.jsx';
import RegisterPage from './auth/RegisterPage.jsx';
import ResetPasswordPage from './auth/ResetPasswordPage.jsx';
import UpdatePasswordPage from './auth/UpdatePasswordPage.jsx';
import { GuestOnly, RequireAuth } from './auth/RouteGuards.jsx';
import { supabaseConfigured } from './lib/supabase.js';
import OnboardingPage from './onboarding/OnboardingPage.jsx';
import CarePage from './plants/CarePage.jsx';
import PlantDetailPage from './plants/PlantDetailPage.jsx';
import PlantFormPage from './plants/PlantFormPage.jsx';
import PlantsPage from './plants/PlantsPage.jsx';
import ProfilePage from './profile/ProfilePage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import PlannedFeature from './pages/PlannedFeature.jsx';
import AccountSettingsPage from './settings/AccountSettingsPage.jsx';
import SettingsPage from './settings/SettingsPage.jsx';
import AppLayout from './shell/AppLayout.jsx';

export default function App() {
  if (!supabaseConfigured) {
    return (
      <main className="page center">
        <h1>Supabase is not configured</h1>
        <p className="muted">
          Copy <code>.env.example</code> to <code>.env</code>, add the project URL and anon key, then restart{' '}
          <code>npm run dev</code>.
        </p>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* UC1 Authentication system (Daksha Arvind) */}
          <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
          <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/check-email" element={<CheckEmailPage />} />
          {/* UC3 Onboarding guide (Daksha Arvind) */}
          <Route
            path="/onboarding"
            element={<RequireAuth allowIncompleteOnboarding><OnboardingPage /></RequireAuth>}
          />
          {/* UC2 Password reset flow (Thrity Golzari) */}
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/update-password" element={<UpdatePasswordPage />} />

          {/* UC6 Dashboard shell and navigation (Joanna Keziah Austin): every signed-in screen */}
          <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
            <Route index element={<HomePage />} />
            {/* UC8 Plant growth cycle tracking (Brian Gomez Garcia, Joseph Huynh, Joanna Keziah Austin) */}
            <Route path="plants" element={<PlantsPage />} />
            <Route path="plants/new" element={<PlantFormPage />} />
            <Route path="plants/:id" element={<PlantDetailPage />} />
            <Route path="plants/:id/edit" element={<PlantFormPage />} />
            <Route path="care" element={<CarePage />} />
            <Route path="identify" element={<PlannedFeature feature="identify" />} />
            <Route path="community" element={<PlannedFeature feature="community" />} />
            <Route path="settings" element={<SettingsPage />} />
            {/* UC9 Account settings and verification (Daksha Arvind 60%, Thrity Golzari 40%) */}
            <Route path="settings/account" element={<AccountSettingsPage />} />
            {/* UC7 User profile and preferences (Thrity Golzari 76%, Brian Gomez Garcia 24%) */}
            <Route path="settings/profile" element={<ProfilePage />} />
            <Route path="settings/offline" element={<PlannedFeature feature="offline" backTo="/settings" backLabel="Back to settings" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
