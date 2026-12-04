import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminApi } from '../services/api';

const AuthContext = createContext(null);

/**
 * AuthContext manages ONLY Admin authentication.
 * Rozana Update is an open-access public news portal: visitors never need to log in.
 */
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  const refreshAdmin = useCallback(async () => {
    const hasToken = localStorage.getItem('np_admin_token');
    if (!hasToken) {
      setAdmin(null);
      setLoadingAdmin(false);
      return;
    }
    try {
      const { data } = await adminApi.get('/admin/auth/me');
      setAdmin(data.admin || null);
    } catch {
      localStorage.removeItem('np_admin_token');
      setAdmin(null);
    } finally {
      setLoadingAdmin(false);
    }
  }, []);

  useEffect(() => {
    refreshAdmin();
  }, [refreshAdmin]);

  const loginAdmin = async (credentials) => {
    const { data } = await adminApi.post('/admin/auth/login', credentials);
    if (data.token) localStorage.setItem('np_admin_token', data.token);
    setAdmin(data.admin);
    return data;
  };

  const logoutAdmin = async () => {
    try {
      await adminApi.post('/admin/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('np_admin_token');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        loadingAdmin,
        loginAdmin,
        logoutAdmin,
        refreshAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
