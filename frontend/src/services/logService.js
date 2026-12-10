
import api from './api';

const logService = {
  getEntry(date) {
    return api(`/log/${date}`);
  },

  getAllEntries() {
    return api('/log/entries');
  },

  saveEntry(date, message) {
    return api(`/log/${date}`, {
      method: 'PUT',
      body: JSON.stringify({ message })
    });
  },

  deleteEntry(date) {
    return api(`/log/${date}`, {
      method: 'DELETE'
    });
  }
};

export default logService;
