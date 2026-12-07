import { useMemo, useState } from 'react';

import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  Plus,
  Target,
  CalendarDays,
  RefreshCw
} from 'lucide-react';

import { useSelectedDate } from '../../context/SelectedDateContext';

import useDiet from '../../hooks/useDiet';

import MealForm from '../../components/Diet/MealForm';
import MealList from '../../components/Diet/MealList';

import './Diet.css';

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 1
  });

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(
    'en-IN',
    {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }
  );

function ProgressCard({
  label,
  value,
  goal,
  unit,
  icon: Icon,
  className
}) {
  const percentage = goal > 0
    ? Math.min((value / goal) * 100, 100)
    : 0;

  const remaining = Math.max(goal - value, 0);

  return (
    <div className={`diet-progress-card ${className}`}>

      <div className="diet-progress-top">
        <div className="diet-progress-icon">
          <Icon size={19} />
        </div>

        <span>{label}</span>
      </div>

      <div className="diet-progress-numbers">
        <strong>
          {formatNumber(value)}
          <small> {unit}</small>
        </strong>

        <span>
          of {formatNumber(goal)} {unit}
        </span>
      </div>

      <div className="diet-progress-track">
        <div style={{ width: `${percentage}%` }} />
      </div>

      <div className="diet-progress-bottom">
        <span>{Math.round(percentage)}% completed</span>

        <span>
          {remaining > 0
            ? `${formatNumber(remaining)} ${unit} left`
            : 'Goal reached'}
        </span>
      </div>

    </div>
  );
}

function Diet() {
  const { selectedDate } = useSelectedDate();

  const {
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
  } = useDiet(selectedDate);

  const [showMealForm, setShowMealForm] = useState(false);

  const [editingMeal, setEditingMeal] = useState(null);

  const [showGoalsForm, setShowGoalsForm] = useState(false);

  const [goalDraft, setGoalDraft] = useState(goals);

  const [successMessage, setSuccessMessage] = useState('');

  const mealCount = meals.length;

  const remainingCalories = Math.max(
    Number(goals.calories || 0) -
    Number(totals.calories || 0),
    0
  );

  const macros = useMemo(() => [
    {
      label: 'Protein',
      value: totals.protein,
      goal: goals.protein,
      unit: 'g',
      icon: Beef,
      className: 'protein'
    },
    {
      label: 'Carbs',
      value: totals.carbs,
      goal: goals.carbs,
      unit: 'g',
      icon: Wheat,
      className: 'carbs'
    },
    {
      label: 'Fats',
      value: totals.fats,
      goal: goals.fats,
      unit: 'g',
      icon: Droplets,
      className: 'fats'
    }
  ], [totals, goals]);

  const handleSaveMeal = async (data) => {
    const success = editingMeal
      ? await updateMeal(editingMeal._id, data)
      : await addMeal(data);

    if (success) {
      setEditingMeal(null);
      setShowMealForm(false);

      setSuccessMessage(
        editingMeal
          ? 'Meal updated successfully.'
          : 'Meal added successfully.'
      );
    }

    return success;
  };

  const handleDeleteMeal = async (meal) => {
    const confirmed = window.confirm(
      `Delete "${meal.foodName}" from your meal log?`
    );

    if (!confirmed) return;

    const success = await deleteMeal(meal._id);

    if (success) {
      setSuccessMessage('Meal deleted successfully.');
    }
  };

  const openAddForm = () => {
    setEditingMeal(null);
    setShowMealForm(true);
    setSuccessMessage('');
  };

  const openEditForm = (meal) => {
    setEditingMeal(meal);
    setShowMealForm(true);
    setSuccessMessage('');
  };

  const handleSaveGoals = async (event) => {
    event.preventDefault();

    const success = await updateGoals({
      calories: Number(goalDraft.calories),
      protein: Number(goalDraft.protein),
      carbs: Number(goalDraft.carbs),
      fats: Number(goalDraft.fats)
    });

    if (success) {
      setShowGoalsForm(false);
      setSuccessMessage(
        'Daily nutrition targets updated successfully.'
      );
    }
  };

  if (!selectedDate) {
    return (
      <div className="diet-page">
        <div className="diet-message">
          Select a date to view your nutrition dashboard.
        </div>
      </div>
    );
  }

  return (
    <div className="diet-page">

      {/* Page heading */}

      <section className="diet-page-heading">

        <div>
          <div className="diet-eyebrow">
            <span />
            DAILY NUTRITION
          </div>

          <h2>
            Diet<span>.</span>
          </h2>

          <p>
            Track what you eat and monitor your daily nutrition.
          </p>
        </div>

        <button
          className="diet-add-meal-btn"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add Meal
        </button>

      </section>

      {/* Selected date */}

      <div className="diet-date-strip">

        <div>
          <CalendarDays size={17} />

          <span>Nutrition log for</span>

          <strong>
            {formatDate(selectedDate)}
          </strong>
        </div>

        <button
          onClick={refreshDiet}
          disabled={loading || saving}
          title="Refresh"
        >
          <RefreshCw
            size={15}
            className={loading ? 'diet-spin' : ''}
          />

          Refresh
        </button>

      </div>

      {/* Error */}

      {error && (
        <div className="diet-message diet-error">
          {error}
        </div>
      )}

      {/* Success */}

      {successMessage && (
        <div className="diet-message diet-success">
          {successMessage}

          <button
            onClick={() => setSuccessMessage('')}
          >
            ×
          </button>
        </div>
      )}

      {loading ? (

        <div className="diet-loading">
          <div />
          Loading nutrition data...
        </div>

      ) : (

        <>

          {/* Calorie overview */}

          <section className="diet-calorie-card">

            <div className="diet-calorie-main">

              <div className="diet-calorie-icon">
                <Flame size={22} />
              </div>

              <div>
                <span>CALORIES CONSUMED</span>

                <h3>
                  {formatNumber(totals.calories)}
                  <small> kcal</small>
                </h3>

                <p>
                  {formatNumber(remainingCalories)} kcal remaining
                  from your daily target
                </p>
              </div>

            </div>

            <div className="diet-calorie-side">

              <span>DAILY TARGET</span>

              <strong>
                {formatNumber(goals.calories)}
                <small> kcal</small>
              </strong>

              <div className="diet-calorie-track">
                <div
                  style={{
                    width: `${Math.min(
                      (totals.calories /
                        Math.max(goals.calories, 1)) * 100,
                      100
                    )}%`
                  }}
                />
              </div>

              <small>
                {Math.round(
                  (totals.calories /
                    Math.max(goals.calories, 1)) * 100
                )}% of target
              </small>

            </div>

          </section>

          {/* Nutrition breakdown */}

          <section className="diet-section">

            <div className="diet-section-heading">

              <div>
                <span>YOUR DAILY INTAKE</span>
                <h3>Nutrition breakdown</h3>
              </div>

              <button
                className="diet-target-btn"
                onClick={() => {
                  setGoalDraft(goals);
                  setShowGoalsForm(true);
                }}
              >
                <Target size={15} />
                Edit targets
              </button>

            </div>

            <div className="diet-progress-grid">

              {macros.map((macro) => (
                <ProgressCard
                  key={macro.label}
                  {...macro}
                />
              ))}

            </div>

          </section>

          {/* Meal history */}

          <section className="diet-meals-section">

            <div className="diet-section-heading">

              <div>
                <span>FOOD JOURNAL</span>

                <h3>
                  Today's meals

                  <small>
                    {mealCount}{' '}
                    {mealCount === 1 ? 'entry' : 'entries'}
                  </small>
                </h3>
              </div>

              <button
                className="diet-add-inline-btn"
                onClick={openAddForm}
              >
                <Plus size={15} />
                Add food
              </button>

            </div>

            <MealList
              meals={meals}
              onEdit={openEditForm}
              onDelete={handleDeleteMeal}
              saving={saving}
            />

          </section>

        </>
      )}

      {/* Add / Edit meal modal */}

      {showMealForm && (
        <MealForm
          selectedDate={selectedDate}
          meal={editingMeal}
          onClose={() => {
            setShowMealForm(false);
            setEditingMeal(null);
          }}
          onSave={handleSaveMeal}
          saving={saving}
        />
      )}

      {/* Nutrition targets modal */}

      {showGoalsForm && (
        <div
          className="diet-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowGoalsForm(false);
            }
          }}
        >

          <form
            className="diet-meal-modal diet-goals-modal"
            onSubmit={handleSaveGoals}
          >

            <div className="diet-modal-heading">

              <div className="diet-modal-title-icon">
                <Target size={19} />
              </div>

              <div>
                <h3>Daily nutrition targets</h3>
                <p>Set your personal daily goals</p>
              </div>

              <button
                type="button"
                className="diet-modal-close"
                onClick={() => setShowGoalsForm(false)}
              >
                ×
              </button>

            </div>

            <div className="diet-form-grid">

              {[
                ['calories', 'Calories (kcal)'],
                ['protein', 'Protein (g)'],
                ['carbs', 'Carbs (g)'],
                ['fats', 'Fats (g)']
              ].map(([key, label]) => (

                <label
                  className="diet-field"
                  key={key}
                >
                  <span>{label}</span>

                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    required
                    value={goalDraft[key] ?? ''}
                    onChange={(event) => {
                      setGoalDraft((previous) => ({
                        ...previous,
                        [key]: event.target.value
                      }));
                    }}
                  />
                </label>

              ))}

            </div>

            <div className="diet-modal-actions">

              <button
                type="button"
                className="diet-secondary-btn"
                onClick={() => setShowGoalsForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="diet-primary-btn"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save targets'}
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}

export default Diet;