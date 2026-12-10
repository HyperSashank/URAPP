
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

  const saveSession = (response) => {
    localStorage.setItem('urapp_token', response.token);
    setUser(response.user);
    return response;
  };

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    return saveSession(response);
  };

  // Only starts registration and sends OTP.
  // It does not save a token or authenticate the user.
  const register = async (userData) => {
    return authService.register(userData);
  };

  // Called only after the user enters the signup OTP.
  const verifyRegistration = async (data) => {
    const response = await authService.verifyRegistration(data);
    return saveSession(response);
  };

  const forgotPassword = async (data) => {
    return authService.forgotPassword(data);
  };

  const resetPassword = async (data) => {
    return authService.resetPassword(data);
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
    verifyRegistration,
    forgotPassword,
    resetPassword,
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
