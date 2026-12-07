import { useState } from 'react';
import { X, Wallet, CalendarDays, Info } from 'lucide-react';

import './BalanceEntryForm.css';

function BalanceEntryForm({
  onClose,
  onSave,
  currentBalance,
  selectedDate,
  saving = false
}) {
  const [amount, setAmount] = useState(
    currentBalance === 0 ? '' : String(currentBalance)
  );

  const selectedMonth = selectedDate
    ? selectedDate.slice(0, 7)
    : '';

  const formattedMonth = selectedMonth
    ? new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString(
        'en-IN',
        {
          month: 'long',
          year: 'numeric'
        }
      )
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      amount === '' ||
      !Number.isFinite(numericAmount) ||
      numericAmount < 0
    ) {
      return;
    }

    const success = await onSave(numericAmount);

    if (success) {
      onClose();
    }
  };

  return (
    <div className="finance-modal-overlay" onClick={onClose}>
      <div
        className="finance-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="finance-modal-header">
          <div>
            <span className="finance-label">MONTHLY FINANCE</span>
            <h3>Set Starting Balance</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="modal-close"
            disabled={saving}
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Monthly Starting Balance (₹)</label>

          <div className="finance-input-wrapper">
            <Wallet size={18} />

            <input
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="Enter starting balance"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <label>Balance Month</label>

          <div className="finance-input-wrapper">
            <CalendarDays size={18} />

            <input
              type="text"
              readOnly
              value={formattedMonth}
            />
          </div>

          <div className="balance-date-note">
            <Info size={16} />

            <p>
              Saving this balance resets the calculation baseline for
              {` ${formattedMonth}`}. Only transactions recorded after
              this update will be added to or deducted from this
              starting balance. Your transaction history will remain
              unchanged.
            </p>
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
              {saving ? 'Saving...' : 'Save Monthly Balance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BalanceEntryForm;