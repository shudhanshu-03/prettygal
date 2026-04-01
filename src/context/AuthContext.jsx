import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);   // { id, first_name, last_name, email }
  const [token, setToken] = useState(null);   // JWT access token string
  const [loading, setLoading] = useState(true); // hydrating from localStorage

  // ── Hydrate from localStorage on mount ───────────────────────────────────
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('pg_access');
      const savedUser  = localStorage.getItem('pg_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch {
      // Corrupt storage — clear it
      localStorage.removeItem('pg_access');
      localStorage.removeItem('pg_user');
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Persist whenever token / user changes ────────────────────────────────
  const _persist = (accessToken, userData) => {
    if (accessToken && userData) {
      localStorage.setItem('pg_access', accessToken);
      localStorage.setItem('pg_user',   JSON.stringify(userData));
    } else {
      localStorage.removeItem('pg_access');
      localStorage.removeItem('pg_user');
    }
    setToken(accessToken);
    setUser(userData);
  };

  // ── Login ─────────────────────────────────────────────────────────────────
  // SimpleJWT's TokenObtainPairView expects { username, password }.
  // We use email as username, but we send it under the 'username' key.
  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API}/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: email.toLowerCase(), password }),
    });

    const data = await res.json();
    if (!res.ok) {
      // Normalise error to a readable string
      const msg = data?.detail
        || data?.non_field_errors?.[0]
        || 'Invalid email or password.';
      throw new Error(msg);
    }

    // Fetch profile with the new token
    const meRes = await fetch(`${API}/me/`, {
      headers: { Authorization: `Bearer ${data.access}` },
    });
    const me = await meRes.json();
    _persist(data.access, me);
    window.dispatchEvent(new CustomEvent('pg:toast', {
      detail: { message: `Welcome back, ${me.first_name || 'there'} ✓` }
    }));
    return me;
  }, []);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async ({ firstName, lastName, email, password }) => {
    const res = await fetch(`${API}/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        first_name: firstName,
        last_name:  lastName,
        email,
        password,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      // DRF validation errors are field-keyed dicts
      const firstField = Object.keys(data)[0];
      const msg = Array.isArray(data[firstField]) ? data[firstField][0] : String(data[firstField]);
      throw new Error(msg || 'Registration failed. Please try again.');
    }

    _persist(data.access, data.user);
    window.dispatchEvent(new CustomEvent('pg:toast', {
      detail: { message: 'Account created — welcome! ✓' }
    }));
    return data.user;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    _persist(null, null);
  }, []);

  // ── Update Profile ────────────────────────────────────────────────────────
  const updateProfile = useCallback(async ({ firstName, lastName }) => {
    if (!token) throw new Error('Not authenticated.');
    const res = await fetch(`${API}/me/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ first_name: firstName, last_name: lastName }),
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = data?.detail || Object.values(data)[0]?.[0] || 'Update failed.';
      throw new Error(msg);
    }
    _persist(token, data);   // update state + localStorage with fresh server data
    return data;
  }, [token]);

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
