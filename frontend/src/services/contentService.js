
import api from './api';

const contentService = {
  getOverview() {
    return api('/content/overview');
  },

  createContent(data) {
    return api('/content', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  updateContent(id, data) {
    return api(`/content/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  deleteContent(id) {
    return api(`/content/${id}`, {
      method: 'DELETE'
    });
  }
};

export default contentService;
