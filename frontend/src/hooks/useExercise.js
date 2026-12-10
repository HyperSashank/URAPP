
import { useCallback, useEffect, useState } from 'react';
import exerciseService from '../services/exerciseService';

const getResponseData = (response) => {
  if (response?.data?.data) return response.data.data;
  if (response?.success && response.data) return response.data;
  if (response?.data) return response.data;
  return response;
};

const useExercide = (selectedDate) => {
  const [workouts, setWorkouts] = useState([]);
  const [personalRecords, setPersonalRecords] = useState([]);

  const [totals, setTotals] = useState({
    workouts: 0,
    totalExercises: 0,
    totalVolume: 0
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchOverview = useCallback(async () => {
    if (!selectedDate) return;

    try {
      setLoading(true);
      setError('');

      const response = await exerciseService.getOverview(selectedDate);
      const data = getResponseData(response);

      setWorkouts(data?.workouts || []);
      setPersonalRecords(data?.personalRecords || []);
      setTotals(data?.totals || {
        workouts: 0,
        totalExercises: 0,
        totalVolume: 0
      });

    } catch (err) {
      setError(
        err.message || 'Unable to load exercise information.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const addWorkout = async (workoutData) => {
    try {
      setSaving(true);
      setError('');

      const response = await exerciseService.createWorkout(workoutData);

      await fetchOverview();

      return {
        success: true,
        data: getResponseData(response)
      };

    } catch (err) {
      const message = err.message || 'Unable to save workout.';
      setError(message);

      return {
        success: false,
        message
      };
    } finally {
      setSaving(false);
    }
  };

  const editWorkout = async (id, workoutData) => {
    try {
      setSaving(true);
      setError('');

      await exerciseService.updateWorkout(id, workoutData);
      await fetchOverview();

      return { success: true };

    } catch (err) {
      const message = err.message || 'Unable to update workout.';
      setError(message);

      return {
        success: false,
        message
      };
    } finally {
      setSaving(false);
    }
  };

  const removeWorkout = async (id) => {
    try {
      setError('');

      await exerciseService.deleteWorkout(id);
      await fetchOverview();

      return { success: true };

    } catch (err) {
      const message = err.message || 'Unable to delete workout.';
      setError(message);

      return {
        success: false,
        message
      };
    }
  };

  return {
    workouts,
    personalRecords,
    totals,
    loading,
    saving,
    error,
    addWorkout,
    editWorkout,
    removeWorkout,
    refresh: fetchOverview
  };
};

export default useExercide;
