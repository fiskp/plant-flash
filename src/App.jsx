import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider.jsx';
import CheckEmailPage from './auth/CheckEmailPage.jsx';
import LoginPage from './auth/LoginPage.jsx';
import RegisterPage from './auth/RegisterPage.jsx';
import { GuestOnly, RequireAuth } from './auth/RouteGuards.jsx';
import { supabaseConfigured } from './lib/supabase.js';
import OnboardingPage from './onboarding/OnboardingPage.jsx';
import { HomePlaceholder, ResetPasswordPlaceholder } from './pages/Placeholders.jsx';
import AccountSettingsPage from './settings/AccountSettingsPage.jsx';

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
          {/* UC9 Account settings and verification (Daksha Arvind 60%, Thrity Golzari 40%) */}
          <Route path="/settings/account" element={<RequireAuth><AccountSettingsPage /></RequireAuth>} />

          {/* Placeholders: replaced by UC2 (Thrity Golzari) and UC6 dashboard shell (Joanna Keziah Austin) */}
          <Route path="/reset-password" element={<ResetPasswordPlaceholder />} />
          <Route path="/" element={<RequireAuth><HomePlaceholder /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
