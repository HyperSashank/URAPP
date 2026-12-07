
import {
  ShoppingCart,
  Utensils,
  Shirt,
  Home,
  Zap,
  Car,
  ShoppingBag,
  Film,
  HeartPulse,
  HandCoins,
  CircleEllipsis,
  Pencil,
  Trash2,
  Receipt,
  CalendarDays
} from 'lucide-react';

import './ExpenseList.css';

const categoryIcons = {
  Grocery: ShoppingCart,
  Food: Utensils,
  Clothing: Shirt,
  Rent: Home,
  Electricity: Zap,
  Travel: Car,
  Shopping: ShoppingBag,
  Entertainment: Film,
  Medical: HeartPulse,
  Lending: HandCoins,
  Other: CircleEllipsis
};

function ExpenseList({
  expenses,
  onEdit,
  onDelete,
  title = 'Expenses',
  mode = 'saved'
}) {
  const isDraft = mode === 'draft';

  const formatDate = (date) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  };

  const total = expenses.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  return (
    <div className="expense-list-section">

      <div className="expense-list-heading">
        <div>
          <h3>{title}</h3>
          <p>
            {expenses.length} {expenses.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        {isDraft && expenses.length > 0 && (
          <span className="draft-badge">UNSAVED</span>
        )}
      </div>

      {!expenses.length ? (
        <div className="expense-empty">
          <Receipt size={30} />
          <h3>
            {isDraft ? 'Your cart is empty' : 'No saved expenses'}
          </h3>
          <p>
            {isDraft
              ? 'Add expenses to start building your daily cart.'
              : 'Saved expenses for this date will appear here.'}
          </p>
        </div>
      ) : (
        <div className="expense-tiles">

          {expenses.map((expense, index) => {
            const Icon =
              categoryIcons[expense.category] || CircleEllipsis;

            return (
              <div className="expense-tile" key={expense.id}>
                <div className="expense-tile-left">

                  <div className="expense-tile-icon">
                    <Icon size={19} />
                  </div>

                  <div className="expense-tile-details">
                    <h4>
                      {expense.message || expense.category}
                    </h4>

                    <div className="expense-tile-meta">
                      <span>{expense.category}</span>

                      <span className="expense-meta-dot">•</span>

                      <span>
                        <CalendarDays size={11} />
                        {formatDate(expense.date)}
                      </span>
                    </div>
                  </div>

                </div>

                <div className="expense-tile-right">

                  <strong>
                    ₹{Number(expense.amount).toLocaleString('en-IN')}
                  </strong>

                  {isDraft && (
                    <div className="expense-actions">
                      <button
                        onClick={() => onEdit(expense)}
                        title="Edit item"
                      >
                        <Pencil size={14} />
                      </button>

                      <button
                        onClick={() => onDelete(expense.id)}
                        className="delete-expense"
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}

                </div>
              </div>
            );
          })}

        </div>
      )}

      {expenses.length > 0 && (
        <div className="expense-list-total">
          <span>{isDraft ? 'Cart Total' : 'Saved Total'}</span>

          <strong>
            ₹{total.toLocaleString('en-IN')}
          </strong>
        </div>
      )}

    </div>
  );
}

export default ExpenseList;
