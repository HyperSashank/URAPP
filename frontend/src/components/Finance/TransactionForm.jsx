import { useState } from 'react';
import {
  X,
  IndianRupee,
  CalendarDays,
  Tag,
  MessageSquare,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

import './TransactionForm.css';

const expenseCategories = [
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

const savingsCategories = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Gift',
  'Refund',
  'Interest',
  'Other'
];

function TransactionForm({
  type = 'debit',
  selectedDate,
  onClose,
  onSave,
  saving = false
}) {
  const isCredit = type === 'credit';

  const categories = isCredit
    ? savingsCategories
    : expenseCategories;

  const [form, setForm] = useState({
    amount: '',
    category: isCredit ? 'Salary' : 'Food',
    date: selectedDate || '',
    description: ''
  });

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const amount = Number(form.amount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !form.date ||
      !form.category ||
      !form.description.trim()
    ) {
      return;
    }

    const success = await onSave({
      type,
      date: form.date,
      amount,
      category: form.category,
      description: form.description.trim()
    });

    if (success) {
      onClose();
    }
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
        className="finance-modal transaction-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="finance-modal-header">
          <div>
            <span className="finance-label">
              {isCredit ? 'MONEY IN' : 'MONEY OUT'}
            </span>

            <h3>
              {isCredit ? 'Add Savings / Income' : 'Add Expense'}
            </h3>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <div className={`transaction-type-indicator ${isCredit ? 'credit' : 'debit'}`}>
          {isCredit ? <TrendingUp size={18} /> : <TrendingDown size={18} />}

          <span>
            {isCredit
              ? 'This amount will be added to your balance.'
              : 'This amount will be deducted from your balance.'}
          </span>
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

          <label>{isCredit ? 'Income Category' : 'Expense Category'}</label>

          <div className="finance-input-wrapper">
            <Tag size={18} />

            <select
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <label>Transaction Date</label>

          <div className="finance-input-wrapper">
            <CalendarDays size={18} />

            <input
              type="date"
              name="date"
              value={form.date}
              onChange={updateField}
              required
            />
          </div>

          <div className="finance-date-hint">
            Selected: {formattedDate}
          </div>

          <label>Description</label>

          <div className="finance-input-wrapper">
            <MessageSquare size={18} />

            <input
              type="text"
              name="description"
              placeholder={
                isCredit
                  ? 'Where did this money come from?'
                  : 'What did you spend on?'
              }
              value={form.description}
              onChange={updateField}
              maxLength={200}
              required
            />
          </div>

          <div className="finance-modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-btn"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isCredit
                  ? 'Save Income'
                  : 'Save Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionForm; 