import { useEffect, useState } from 'react';
import { X, Utensils, Save } from 'lucide-react';

import './MealForm.css';

const createEmptyForm = (date) => ({
  date,
  mealType: 'breakfast',
  foodName: '',
  quantity: '',
  calories: '',
  protein: '',
  carbs: '',
  fats: ''
});

function MealForm({
  selectedDate,
  meal,
  onClose,
  onSave,
  saving
}) {
  const [form, setForm] = useState(
    createEmptyForm(selectedDate)
  );

  useEffect(() => {
    if (meal) {
      setForm({
        date: meal.date || selectedDate,
        mealType: meal.mealType || 'breakfast',
        foodName: meal.foodName || '',
        quantity: meal.quantity || '',
        calories: String(meal.calories ?? ''),
        protein: String(meal.protein ?? ''),
        carbs: String(meal.carbs ?? ''),
        fats: String(meal.fats ?? '')
      });
    } else {
      setForm(createEmptyForm(selectedDate));
    }
  }, [meal, selectedDate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      ...form,
      calories: Number(form.calories),
      protein: Number(form.protein),
      carbs: Number(form.carbs),
      fats: Number(form.fats)
    };

    const success = await onSave(payload);

    if (success) {
      onClose();
    }
  };

  return (
    <div
      className="diet-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <form
        className="diet-meal-modal"
        onSubmit={handleSubmit}
      >
        <div className="diet-modal-heading">
          <div className="diet-modal-title-icon">
            <Utensils size={19} />
          </div>

          <div>
            <h3>{meal ? 'Edit Meal' : 'Add Meal'}</h3>
            <p>
              Record food and its nutritional values
            </p>
          </div>

          <button
            type="button"
            className="diet-modal-close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <div className="diet-form-grid">

          <label className="diet-field diet-field-wide">
            <span>Meal type</span>

            <select
              name="mealType"
              value={form.mealType}
              onChange={handleChange}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snacks">Snacks</option>
            </select>
          </label>

          <label className="diet-field diet-field-wide">
            <span>Food name</span>

            <input
              name="foodName"
              value={form.foodName}
              onChange={handleChange}
              placeholder="e.g. Paneer bhurji"
              required
              maxLength="100"
            />
          </label>

          <label className="diet-field diet-field-wide">
            <span>Quantity / serving</span>

            <input
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              placeholder="e.g. 150 g, 1 bowl, 2 pieces"
              required
              maxLength="60"
            />
          </label>

          <label className="diet-field">
            <span>Calories (kcal)</span>

            <input
              type="number"
              name="calories"
              value={form.calories}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </label>

          <label className="diet-field">
            <span>Protein (g)</span>

            <input
              type="number"
              name="protein"
              value={form.protein}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </label>

          <label className="diet-field">
            <span>Carbs (g)</span>

            <input
              type="number"
              name="carbs"
              value={form.carbs}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </label>

          <label className="diet-field">
            <span>Fats (g)</span>

            <input
              type="number"
              name="fats"
              value={form.fats}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </label>

        </div>

        <div className="diet-modal-actions">
          <button
            type="button"
            className="diet-secondary-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="diet-primary-btn"
            disabled={saving}
          >
            <Save size={16} />

            {saving
              ? 'Saving...'
              : meal
                ? 'Update Meal'
                : 'Save Meal'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default MealForm;