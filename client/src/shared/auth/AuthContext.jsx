import { createContext, useContext, useEffect, useState } from 'react';
import { httpClient } from '../api/httpClient.js';

const MOCK_USER = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'alice@stackit.dev',
  name: 'Alice Chen',
  role: 'USER',
  status: 'ACTIVE',
  reputation: 420
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const useMockAuth = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';
  const [user, setUser] = useState(useMockAuth ? MOCK_USER : null);
  const [loading, setLoading] = useState(!useMockAuth);

  useEffect(() => {
    if (useMockAuth) {
      setUser(MOCK_USER);
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('stackit_token');
    if (!token) {
      setLoading(false);
      return;
    }

    httpClient
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem('stackit_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [useMockAuth]);

  const login = (userData, token) => {
    if (token) localStorage.setItem('stackit_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('stackit_token');
    setUser(useMockAuth ? MOCK_USER : null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isMockAuth: useMockAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
