
import api from './api';

const authService = {
  login(credentials) {
    return api('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },

  register(userData) {
    return api('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  },

  verifyRegistration(data) {
    return api('/auth/verify-registration', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  forgotPassword(data) {
    return api('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  resetPassword(data) {
    return api('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  getMe() {
    return api('/auth/me', {
      method: 'GET'
    });
  }
};

export default authService;
