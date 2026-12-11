import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);
const RECOVERY_KEY = 'ga:password-recovery';

/**
 * Holds the signed-in Supabase session and the user's profile row, and keeps both
 * in sync with Supabase auth events (sign in, sign out, token refresh, email change).
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  // True after the user arrives from a password reset email, until they set a new password.
  // Kept in sessionStorage so reloading /update-password doesn't lose it.
  const [recovering, setRecovering] = useState(() => sessionStorage.getItem(RECOVERY_KEY) === '1');

  const markRecovering = useCallback((value) => {
    if (value) sessionStorage.setItem(RECOVERY_KEY, '1');
    else sessionStorage.removeItem(RECOVERY_KEY);
    setRecovering(value);
  }, []);

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      return null;
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) {
      console.error('Could not load profile', error);
      return null;
    }
    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      await loadProfile(data.session?.user.id);
      if (active) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') markRecovering(true);
      if (event === 'SIGNED_OUT') markRecovering(false);
      // Defer the query so it doesn't run inside Supabase's auth lock.
      setTimeout(() => loadProfile(nextSession?.user.id), 0);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile, markRecovering]);

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    recovering,
    finishRecovery: () => markRecovering(false),
    refreshProfile: () => loadProfile(session?.user.id),
    signOut: () => supabase.auth.signOut(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
