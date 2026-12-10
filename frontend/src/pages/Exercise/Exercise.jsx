
import { useState } from 'react';
import { useSelectedDate } from '../../context/SelectedDateContext';
import useExercide from '../../hooks/useExercise';
import './Exercise.css';

const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Legs',
  'Arms',
  'Abs',
  'Cardio',
  'Full Body',
  'Other'
];

const EMPTY_EXERCISE = {
  exerciseName: '',
  sets: 3,
  reps: 10,
  weight: 0,
  notes: ''
};

const formatNumber = (value) => {
  return Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 1
  });
};

const Exercise = () => {
  const { selectedDate } = useSelectedDate();

  const {
    workouts,
    personalRecords,
    totals,
    loading,
    saving,
    error,
    addWorkout,
    editWorkout,
    removeWorkout
  } = useExercide(selectedDate);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [muscleGroup, setMuscleGroup] = useState('Chest');
  const [notes, setNotes] = useState('');
  const [exercises, setExercises] = useState([
    { ...EMPTY_EXERCISE }
  ]);

  const [message, setMessage] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setMuscleGroup('Chest');
    setNotes('');
    setExercises([{ ...EMPTY_EXERCISE }]);
    setShowForm(false);
  };

  const openAddForm = () => {
    setMessage('');
    setEditingId(null);
    setMuscleGroup('Chest');
    setNotes('');
    setExercises([{ ...EMPTY_EXERCISE }]);
    setShowForm(true);
  };

  const openEditForm = (workout) => {
    setMessage('');
    setEditingId(workout._id);
    setMuscleGroup(workout.muscleGroup);
    setNotes(workout.notes || '');

    setExercises(
      workout.exercises.map(item => ({
        exerciseName: item.exerciseName,
        sets: item.sets,
        reps: item.reps,
        weight: item.weight,
        notes: item.notes || ''
      }))
    );

    setShowForm(true);
  };

  const updateExercise = (index, field, value) => {
    setExercises(previous =>
      previous.map((exercise, i) =>
        i === index
          ? { ...exercise, [field]: value }
          : exercise
      )
    );
  };

  const addExerciseRow = () => {
    setExercises(previous => [
      ...previous,
      { ...EMPTY_EXERCISE }
    ]);
  };

  const removeExerciseRow = (index) => {
    setExercises(previous =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    const invalidExercise = exercises.some(exercise =>
      !exercise.exerciseName.trim() ||
      Number(exercise.sets) <= 0 ||
      Number(exercise.reps) <= 0 ||
      Number(exercise.weight) < 0 ||
      !Number.isFinite(Number(exercise.sets)) ||
      !Number.isFinite(Number(exercise.reps)) ||
      !Number.isFinite(Number(exercise.weight))
    );

    if (invalidExercise) {
      setMessage('Please enter valid details for every exercise.');
      return;
    }

    const payload = {
      date: selectedDate,
      muscleGroup,
      notes,
      exercises: exercises.map(exercise => ({
        exerciseName: exercise.exerciseName.trim(),
        sets: Number(exercise.sets),
        reps: Number(exercise.reps),
        weight: Number(exercise.weight),
        notes: exercise.notes
      }))
    };

    const result = editingId
      ? await editWorkout(editingId, payload)
      : await addWorkout(payload);

    if (result.success) {
      setMessage(
        editingId
          ? 'Workout updated successfully.'
          : 'Workout added successfully.'
      );

      resetForm();
    } else {
      setMessage(result.message || 'Something went wrong.');
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this workout?'
    );

    if (!confirmed) return;

    const result = await removeWorkout(id);

    setMessage(
      result.success
        ? 'Workout deleted successfully.'
        : result.message
    );
  };

  const getWorkoutVolume = (workout) => {
    return (workout.exercises || []).reduce((total, exercise) => {
      return total +
        Number(exercise.sets) *
        Number(exercise.reps) *
        Number(exercise.weight);
    }, 0);
  };

  if (loading) {
    return (
      <div className="exercise-page exercise-loading">
        <div className="exercise-loader"></div>
        <p>Loading your fitness data...</p>
      </div>
    );
  }

  return (
    <div className="exercise-page">

      {/* Header */}
      <div className="exercise-header">
        <div>
          <span className="exercise-eyebrow">
            FITNESS TRACKER
          </span>

          <h1>Exercise <span>& Fitness</span></h1>

          <p>
            Track your workouts, monitor strength and beat your records.
          </p>
        </div>

        <button
          className="exercise-add-btn"
          onClick={openAddForm}
        >
          <span>＋</span> Add Workout
        </button>
      </div>

      {/* Date */}
      <div className="exercise-date">
        <span>Selected date</span>
        <strong>
          {selectedDate
            ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
                'en-IN',
                {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric'
                }
              )
            : '--'}
        </strong>
      </div>

      {/* Error and success messages */}
      {error && (
        <div className="exercise-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="exercise-alert">
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="exercise-stats">

        <div className="exercise-stat-card">
          <div className="exercise-stat-icon">🏋️</div>
          <div>
            <span>Workouts</span>
            <h2>{totals.workouts}</h2>
            <small>Sessions today</small>
          </div>
        </div>

        <div className="exercise-stat-card">
          <div className="exercise-stat-icon">💪</div>
          <div>
            <span>Exercises</span>
            <h2>{totals.totalExercises}</h2>
            <small>Exercises completed</small>
          </div>
        </div>

        <div className="exercise-stat-card">
          <div className="exercise-stat-icon">🔥</div>
          <div>
            <span>Total Volume</span>
            <h2>{formatNumber(totals.totalVolume)}</h2>
            <small>kg lifted</small>
          </div>
        </div>

        <div className="exercise-stat-card">
          <div className="exercise-stat-icon">🏆</div>
          <div>
            <span>Personal Records</span>
            <h2>{personalRecords.length}</h2>
            <small>Tracked exercises</small>
          </div>
        </div>

      </div>

      {/* Workout form */}
      {showForm && (
        <section className="exercise-form-card">

          <div className="exercise-section-heading">
            <div>
              <span className="exercise-eyebrow">
                WORKOUT DETAILS
              </span>
              <h2>
                {editingId ? 'Edit Workout' : 'Add New Workout'}
              </h2>
            </div>

            <button
              type="button"
              className="exercise-close-btn"
              onClick={resetForm}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="exercise-form-top">
              <div className="exercise-field">
                <label>Muscle Group</label>

                <select
                  value={muscleGroup}
                  onChange={e => setMuscleGroup(e.target.value)}
                >
                  {MUSCLE_GROUPS.map(group => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exercise-field">
                <label>Workout Date</label>
                <input
                  type="text"
                  value={selectedDate || ''}
                  disabled
                />
              </div>
            </div>

            <div className="exercise-section-heading exercise-subheading">
              <h3>Exercises</h3>

              <button
                type="button"
                className="exercise-secondary-btn"
                onClick={addExerciseRow}
              >
                + Add Exercise
              </button>
            </div>

            {exercises.map((exercise, index) => (
              <div className="exercise-entry" key={index}>

                <div className="exercise-entry-heading">
                  <strong>Exercise {index + 1}</strong>

                  {exercises.length > 1 && (
                    <button
                      type="button"
                      className="exercise-remove-btn"
                      onClick={() => removeExerciseRow(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="exercise-form-grid">

                  <div className="exercise-field exercise-name-field">
                    <label>Exercise Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Bench Press"
                      value={exercise.exerciseName}
                      onChange={e =>
                        updateExercise(
                          index,
                          'exerciseName',
                          e.target.value
                        )
                      }
                      required
                    />
                  </div>

                  <div className="exercise-field">
                    <label>Sets</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={exercise.sets}
                      onChange={e =>
                        updateExercise(index, 'sets', e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="exercise-field">
                    <label>Reps</label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={exercise.reps}
                      onChange={e =>
                        updateExercise(index, 'reps', e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="exercise-field">
                    <label>Weight (kg)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={exercise.weight}
                      onChange={e =>
                        updateExercise(index, 'weight', e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="exercise-field exercise-name-field">
                    <label>Exercise Notes</label>
                    <input
                      type="text"
                      placeholder="Optional notes"
                      value={exercise.notes}
                      onChange={e =>
                        updateExercise(index, 'notes', e.target.value)
                      }
                    />
                  </div>

                </div>
              </div>
            ))}

            <div className="exercise-field exercise-workout-notes">
              <label>Workout Notes</label>
              <textarea
                placeholder="How did your workout go?"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows="3"
              />
            </div>

            <div className="exercise-form-actions">
              <button
                type="button"
                className="exercise-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="exercise-add-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Workout'
                    : 'Save Workout'}
              </button>
            </div>

          </form>
        </section>
      )}

      {/* Today's workouts */}
      <section className="exercise-content-section">

        <div className="exercise-section-heading">
          <div>
            <span className="exercise-eyebrow">
              DAILY ACTIVITY
            </span>
            <h2>Workout Sessions</h2>
          </div>

          <span className="exercise-count">
            {workouts.length} sessions
          </span>
        </div>

        {workouts.length === 0 ? (
          <div className="exercise-empty">
            <div>🏋️</div>
            <h3>No workouts logged yet</h3>
            <p>
              Start tracking your fitness progress by adding your first workout.
            </p>

            <button
              className="exercise-secondary-btn"
              onClick={openAddForm}
            >
              + Add Your First Workout
            </button>
          </div>
        ) : (
          <div className="exercise-workout-list">

            {workouts.map(workout => (
              <article
                className="exercise-workout-card"
                key={workout._id}
              >

                <div className="exercise-workout-header">
                  <div className="exercise-workout-title">
                    <div className="exercise-muscle-icon">💪</div>

                    <div>
                      <h3>{workout.muscleGroup}</h3>
                      <span>
                        {workout.exercises.length} exercises
                      </span>
                    </div>
                  </div>

                  <div className="exercise-workout-actions">
                    <button
                      onClick={() => openEditForm(workout)}
                      title="Edit workout"
                    >
                      ✎
                    </button>

                    <button
                      onClick={() => handleDelete(workout._id)}
                      title="Delete workout"
                    >
                      🗑
                    </button>
                  </div>
                </div>

                <div className="exercise-table-wrapper">
                  <table className="exercise-table">
                    <thead>
                      <tr>
                        <th>Exercise</th>
                        <th>Sets</th>
                        <th>Reps</th>
                        <th>Weight</th>
                        <th>Volume</th>
                      </tr>
                    </thead>

                    <tbody>
                      {workout.exercises.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <strong>{item.exerciseName}</strong>
                            {item.notes && (
                              <small>{item.notes}</small>
                            )}
                          </td>
                          <td>{item.sets}</td>
                          <td>{item.reps}</td>
                          <td>{formatNumber(item.weight)} kg</td>
                          <td>
                            {formatNumber(
                              item.sets * item.reps * item.weight
                            )} kg
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {workout.notes && (
                  <p className="exercise-workout-note">
                    {workout.notes}
                  </p>
                )}

                <div className="exercise-workout-footer">
                  <span>Workout volume</span>
                  <strong>
                    {formatNumber(getWorkoutVolume(workout))} kg
                  </strong>
                </div>

              </article>
            ))}

          </div>
        )}
      </section>

      {/* Personal Records */}
      <section className="exercise-content-section">

        <div className="exercise-section-heading">
          <div>
            <span className="exercise-eyebrow">
              STRENGTH PROGRESS
            </span>
            <h2>Personal Records</h2>
          </div>

          <span className="exercise-count">
            {personalRecords.length} records
          </span>
        </div>

        {personalRecords.length === 0 ? (
          <div className="exercise-empty exercise-record-empty">
            <div>🏆</div>
            <h3>Your records will appear here</h3>
            <p>
              Log your workouts to start tracking your maximum weight and reps.
            </p>
          </div>
        ) : (
          <div className="exercise-record-grid">

            {personalRecords.map(record => (
              <div
                className="exercise-record-card"
                key={record._id}
              >
                <div className="exercise-record-top">
                  <span>🏆</span>
                  <small>PERSONAL BEST</small>
                </div>

                <h3>{record.exercise}</h3>

                <div className="exercise-record-values">
                  <div>
                    <strong>
                      {formatNumber(record.maxWeight)}
                      <small> kg</small>
                    </strong>
                    <span>Max Weight</span>
                    {record.maxWeightDate && (
                      <small className="exercise-record-date">
                        {record.maxWeightDate}
                      </small>
                    )}
                  </div>

                  <div>
                    <strong>
                      {formatNumber(record.maxReps)}
                    </strong>
                    <span>Max Reps</span>
                    {record.maxRepsDate && (
                      <small className="exercise-record-date">
                        {record.maxRepsDate}
                      </small>
                    )}
                  </div>
                </div>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
};

export default Exercise;
