
import api from './api';

const profileService = {
  getProfile() {
    return api('/profile', {
      method: 'GET'
    });
  },

  updateProfile(data) {
    return api('/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  changePassword(data) {
    return api('/profile/change-password', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }
};

export default profileService;
