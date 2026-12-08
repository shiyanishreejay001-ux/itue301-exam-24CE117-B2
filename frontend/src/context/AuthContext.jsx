import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    const saved = localStorage.getItem('customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const role = customer?.role || null;

  const login = useCallback((loginData) => {
    setCustomer(loginData.customer);
    setToken(loginData.token);
    localStorage.setItem('customer', JSON.stringify(loginData.customer));
    localStorage.setItem('token', loginData.token);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken(null);
    localStorage.removeItem('customer');
    localStorage.removeItem('token');
  }, []);

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
