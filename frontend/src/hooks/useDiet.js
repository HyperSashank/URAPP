import { useCallback, useEffect, useState } from 'react';

import dietService from '../services/dietService';

const DEFAULT_GOALS = {
  calories: 2100,
  protein: 70,
  carbs: 200,
  fats: 55
};

const getResponseData = (response) => {
  if (response?.data?.data) return response.data.data;
  if (response?.success && response.data) return response.data;
  if (response?.data) return response.data;

  return response;
};

function useDiet(selectedDate) {
  const [meals, setMeals] = useState([]);

  const [totals, setTotals] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0
  });

  const [goals, setGoals] = useState(DEFAULT_GOALS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const refreshDiet = useCallback(async () => {
    if (!selectedDate) {
      setMeals([]);
      setTotals({
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await dietService.getOverview(selectedDate);

      const data = getResponseData(response);

      setMeals(data?.meals || []);

      setTotals(data?.totals || {
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0
      });

      setGoals({
        ...DEFAULT_GOALS,
        ...(data?.goals || {})
      });

    } catch (err) {
      setError(err.message || 'Unable to load diet records.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    refreshDiet();
  }, [refreshDiet]);

  const runSave = async (action) => {
    setSaving(true);
    setError('');

    try {
      await action();
      await refreshDiet();
      return true;

    } catch (err) {
      setError(err.message || 'Operation failed.');
      return false;

    } finally {
      setSaving(false);
    }
  };

  const addMeal = (data) =>
    runSave(() => dietService.createMeal(data));

  const updateMeal = (id, data) =>
    runSave(() => dietService.updateMeal(id, data));

  const deleteMeal = (id) =>
    runSave(() => dietService.deleteMeal(id));

  const updateGoals = (data) =>
    runSave(() => dietService.saveGoals({
      date: selectedDate,
      ...data
    }));

  return {
    meals,
    totals,
    goals,
    loading,
    saving,
    error,
    addMeal,
    updateMeal,
    deleteMeal,
    updateGoals,
    refreshDiet
  };
}

export default useDiet;