import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AUTH_EXPIRED_EVENT, authApi, hasToken, setToken } from '../api/index.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasToken());

  // Restore the session from a stored token
  useEffect(() => {
    if (!hasToken()) return;
    authApi
      .me()
      .then((r) => setUser(r.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  // The API answered 401 for a stored token: end the session and tell the user
  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.info('Your session has expired. Please log in again.', 'Signed out');
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [logout, toast]);

  const authenticate = useCallback(async (request) => {
    const { token, user: authenticated } = await request;
    setToken(token);
    setUser(authenticated);
    return authenticated;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      logout,
      login: (email, password) => authenticate(authApi.login(email, password)),
      register: (name, email, password) => authenticate(authApi.register(name, email, password)),
    }),
    [user, loading, logout, authenticate]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
