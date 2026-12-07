
import api from './api';

const authService = {
  register: (userData) =>
    api('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    }),

  login: (credentials) =>
    api('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    }),

  getMe: () =>
    api('/auth/me', {
      method: 'GET'
    }),

  forgotPassword: (email) =>
    api('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    }),

  resetPassword: (data) =>
    api('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data)
    })
};

export default authService;
