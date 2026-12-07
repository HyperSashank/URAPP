
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('urapp_token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await authService.getMe();
        setUser(response.user);
      } catch (error) {
        localStorage.removeItem('urapp_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);

    localStorage.setItem('urapp_token', response.token);
    setUser(response.user);

    return response;
  };

  const register = async (userData) => {
    const response = await authService.register(userData);

    localStorage.setItem('urapp_token', response.token);
    setUser(response.user);

    return response;
  };

  const logout = () => {
    localStorage.removeItem('urapp_token');
    setUser(null);
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
};
