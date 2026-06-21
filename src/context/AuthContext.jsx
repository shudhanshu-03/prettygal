import { createContext, useContext, useState, useEffect, useCallback } from 'react';

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // ── Session Rehydration ───────────────────────────────────────────────────
  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API}/auth/me/`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          // Token invalid or expired
          setToken(null);
          setUser(null);
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Failed to fetch user:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [token]);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res = await fetch(`${API}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Login failed');
    }
    setToken(data.access);
    localStorage.setItem('token', data.access);
    // Note: To be fully robust, we would also save the refresh token, 
    // but the original implementation just used access token.
    
    // After login, we fetch /auth/me/ via the effect since token changed, 
    // but we can also fetch it immediately to return the user
    const userRes = await fetch(`${API}/auth/me/`, {
      headers: { 'Authorization': `Bearer ${data.access}` }
    });
    const userData = await userRes.json();
    setUser(userData);
    
    window.dispatchEvent(new CustomEvent('pg:toast', {
      detail: { message: `Welcome back, ${userData.first_name || 'there'} ✓` }
    }));
    return userData;
  }, []);

  // ── Register ──────────────────────────────────────────────────────────────
  const register = useCallback(async ({ firstName, lastName, email, password }) => {
    const res = await fetch(`${API}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        email,
        password
      })
    });
    const data = await res.json();
    if (!res.ok) {
      const errMessage = Object.values(data)[0];
      throw new Error(Array.isArray(errMessage) ? errMessage[0] : 'Registration failed');
    }
    
    setToken(data.access);
    localStorage.setItem('token', data.access);
    setUser(data.user);
    
    window.dispatchEvent(new CustomEvent('pg:toast', {
      detail: { message: 'Account created — welcome! ✓' }
    }));
    return data.user;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  }, []);

  // ── Update Profile ────────────────────────────────────────────────────────
  const updateProfile = useCallback(async ({ firstName, lastName }) => {
    const res = await fetch(`${API}/auth/me/`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || 'Failed to update profile');
    }
    setUser(data);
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
