import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null); // Supabase session access_token
  const [loading, setLoading] = useState(true);

  // Map Supabase user to our standard format, but include user_metadata for compatibility
  const normalizeUser = (supabaseUser) => {
    if (!supabaseUser) return null;
    return {
      id: supabaseUser.id,
      email: supabaseUser.email,
      first_name: supabaseUser.user_metadata?.first_name || '',
      last_name: supabaseUser.user_metadata?.last_name || '',
      user_metadata: supabaseUser.user_metadata
    };
  };

  useEffect(() => {
    // Initial fetch of session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setToken(session.access_token);
        setUser(normalizeUser(session.user));
      }
      setLoading(false);
    });

    // Listen for auth changes (login, logout, token refresh, auto rehydration)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setToken(session.access_token);
        setUser(normalizeUser(session.user));
      } else {
        setToken(null);
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription?.unsubscribe();
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
    const normalizedUser = normalizeUser(data.user);
    window.dispatchEvent(new CustomEvent('pg:toast', {
      detail: { message: `Welcome back, ${normalizedUser.first_name || 'there'} ✓` }
    }));
    return normalizedUser;
  }, []);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async ({ firstName, lastName, email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
        }
      }
    });
    if (error) {
      throw new Error(error.message);
    }
    const normalizedUser = normalizeUser(data.user);
    window.dispatchEvent(new CustomEvent('pg:toast', {
      detail: { message: 'Account created — welcome! ✓' }
    }));
    return normalizedUser;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Error signing out:", error.message);
  }, []);

  // ── Update Profile ────────────────────────────────────────────────────────
  const updateProfile = useCallback(async ({ firstName, lastName }) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { first_name: firstName, last_name: lastName }
    });
    if (error) {
      throw new Error(error.message);
    }
    return normalizeUser(data.user);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
