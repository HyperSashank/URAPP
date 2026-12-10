
import api from './api';

const exerciseService = {
  getOverview(date) {
    return api(`/exercise/overview?date=${date}`);
  },

  getHistory(limit = 30) {
    return api(`/exercise/history?limit=${limit}`);
  },

  getPersonalRecords() {
    return api('/exercise/records');
  },

  createWorkout(data) {
    return api('/exercise/workouts', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  updateWorkout(id, data) {
    return api(`/exercise/workouts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  deleteWorkout(id) {
    return api(`/exercise/workouts/${id}`, {
      method: 'DELETE'
    });
  }
};

export default exerciseService;
