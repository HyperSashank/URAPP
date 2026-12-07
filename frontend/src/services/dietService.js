import api from './api';

const dietService = {
  getOverview(date) {
    return api(
      `/diet/overview?date=${encodeURIComponent(date)}`
    );
  },

  createMeal(data) {
    return api('/diet/meals', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  updateMeal(id, data) {
    return api(`/diet/meals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  deleteMeal(id) {
    return api(`/diet/meals/${id}`, {
      method: 'DELETE'
    });
  },

  saveGoals(data) {
    return api('/diet/goals', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }
};

export default dietService;