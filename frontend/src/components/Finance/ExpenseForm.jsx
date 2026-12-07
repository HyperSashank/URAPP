
import { useState } from 'react';
import {
  X,
  IndianRupee,
  CalendarDays,
  Tag,
  MessageSquare
} from 'lucide-react';

import './ExpenseForm.css';

const categories = [
  'Grocery',
  'Food',
  'Clothing',
  'Rent',
  'Electricity',
  'Travel',
  'Shopping',
  'Entertainment',
  'Medical',
  'Lending',
  'Other'
];

function ExpenseForm({
  onClose,
  onSave,
  initialData,
  selectedDate
}) {
  const [form, setForm] = useState({
    amount: initialData?.amount ?? '',
    category: initialData?.category ?? 'Food',
    date: initialData?.date ?? selectedDate,
    message: initialData?.message ?? ''
  });

  const updateField = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      form.amount === '' ||
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0 ||
      !form.date
    ) {
      return;
    }

    onSave({
      ...form,
      amount: Number(form.amount)
    });

    onClose();
  };

  const formattedDate = form.date
    ? new Date(`${form.date}T00:00:00`).toLocaleDateString(
        'en-IN',
        {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }
      )
    : '';

  return (
    <div className="finance-modal-overlay" onClick={onClose}>
      <div
        className="finance-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="finance-modal-header">
          <div>
            <span className="finance-label">TRANSACTION</span>
            <h3>{initialData ? 'Edit Expense' : 'Add Expense'}</h3>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Amount (₹)</label>

          <div className="finance-input-wrapper">
            <IndianRupee size={18} />

            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              required
              placeholder="Enter amount"
              value={form.amount}
              onChange={updateField}
            />
          </div>

          <label>Expense Category</label>

          <div className="finance-input-wrapper">
            <Tag size={18} />

            <select
              name="category"
              value={form.category}
              onChange={updateField}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <label>Expense Date</label>

          <div className="finance-input-wrapper">
            <CalendarDays size={18} />

            <input
              type="date"
              name="date"
              required
              value={form.date}
              onChange={updateField}
            />
          </div>

          <div className="finance-date-hint">
            Selected: {formattedDate}
          </div>

          <label>Message / Description</label>

          <div className="finance-input-wrapper">
            <MessageSquare size={18} />

            <input
              type="text"
              name="message"
              placeholder="What did you spend on?"
              value={form.message}
              onChange={updateField}
              required
            />
          </div>

          <div className="finance-modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
            >
              Cancel
            </button>

            <button type="submit" className="save-btn">
              {initialData ? 'Update Cart Item' : 'Add to Cart'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ExpenseForm;
