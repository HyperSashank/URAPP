import { useMemo } from 'react';

import {
  Apple,
  Coffee,
  Sun,
  Moon,
  Cookie,
  Pencil,
  Trash2
} from 'lucide-react';

import './MealList.css';

const mealGroups = [
  {
    id: 'breakfast',
    label: 'Breakfast',
    icon: Coffee
  },
  {
    id: 'lunch',
    label: 'Lunch',
    icon: Sun
  },
  {
    id: 'dinner',
    label: 'Dinner',
    icon: Moon
  },
  {
    id: 'snacks',
    label: 'Snacks',
    icon: Cookie
  }
];

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 1
  });

function MealList({
  meals,
  onEdit,
  onDelete,
  saving
}) {
  const grouped = useMemo(() => {
    return mealGroups.map((group) => ({
      ...group,
      meals: meals.filter(
        meal => meal.mealType === group.id
      )
    }));
  }, [meals]);

  if (!meals.length) {
    return (
      <div className="diet-empty-state">
        <div>
          <Apple size={27} />
        </div>

        <h3>No meals logged yet</h3>

        <p>
          Add your first meal to start tracking today's nutrition.
        </p>
      </div>
    );
  }

  return (
    <div className="diet-meal-groups">

      {grouped
        .filter(group => group.meals.length > 0)
        .map((group) => {
          const Icon = group.icon;

          return (
            <section
              className="diet-meal-group"
              key={group.id}
            >
              <div className="diet-meal-group-heading">
                <div className="diet-meal-group-icon">
                  <Icon size={17} />
                </div>

                <h3>{group.label}</h3>

                <span>
                  {group.meals.length}{' '}
                  {group.meals.length === 1
                    ? 'entry'
                    : 'entries'}
                </span>
              </div>

              <div className="diet-meal-items">

                {group.meals.map((meal) => (
                  <article
                    className="diet-meal-item"
                    key={meal._id}
                  >
                    <div className="diet-meal-food-icon">
                      <Apple size={18} />
                    </div>

                    <div className="diet-meal-food-info">
                      <strong>{meal.foodName}</strong>

                      <span>{meal.quantity}</span>

                      <div className="diet-meal-macros">
                        <span>
                          {formatNumber(meal.protein)}g protein
                        </span>

                        <span>
                          {formatNumber(meal.carbs)}g carbs
                        </span>

                        <span>
                          {formatNumber(meal.fats)}g fats
                        </span>
                      </div>
                    </div>

                    <div className="diet-meal-calories">
                      <strong>
                        {formatNumber(meal.calories)}
                      </strong>
                      <span>kcal</span>
                    </div>

                    <div className="diet-meal-actions">
                      <button
                        type="button"
                        title="Edit meal"
                        onClick={() => onEdit(meal)}
                        disabled={saving}
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        title="Delete meal"
                        onClick={() => onDelete(meal)}
                        disabled={saving}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}

              </div>
            </section>
          );
        })}

    </div>
  );
}

export default MealList;