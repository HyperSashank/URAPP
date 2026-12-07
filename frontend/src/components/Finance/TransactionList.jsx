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
  Wallet,
  BriefcaseBusiness,
  TrendingUp,
  Trash2,
  Receipt,
  CalendarDays,
  Gift,
  Banknote
} from 'lucide-react';

import './TransactionList.css';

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
  Salary: Wallet,
  Freelance: BriefcaseBusiness,
  Business: BriefcaseBusiness,
  Investment: TrendingUp,
  Gift,
  Refund: Banknote,
  Interest: Banknote,
  Other: CircleEllipsis
};

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function formatDate(date) {
  if (!date) return 'Date unavailable';

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    'en-IN',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }
  );
}

function TransactionList({
  transactions = [],
  onDelete,
  deleting = false,
  title = 'Transaction History'
}) {
  const totalCredits = transactions
    .filter((item) => item.type === 'credit')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalDebits = transactions
    .filter((item) => item.type === 'debit')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <section className="transaction-list-section">
      <div className="transaction-list-heading">
        <div>
          <span className="finance-label">ACTIVITY</span>
          <h3>{title}</h3>
          <p>
            {transactions.length}{' '}
            {transactions.length === 1 ? 'transaction' : 'transactions'} recorded
          </p>
        </div>

        <div className="transaction-list-icon">
          <Receipt size={20} />
        </div>
      </div>

      <div className="transaction-list-totals">
        <div>
          <span>Total Money In</span>
          <strong className="credit-text">
            +₹{formatCurrency(totalCredits)}
          </strong>
        </div>

        <div>
          <span>Total Money Out</span>
          <strong className="debit-text">
            -₹{formatCurrency(totalDebits)}
          </strong>
        </div>
      </div>

      {!transactions.length ? (
        <div className="transaction-empty">
          <Receipt size={32} />
          <h4>No transactions yet</h4>
          <p>Your income and expenses will appear here.</p>
        </div>
      ) : (
        <div className="transaction-table">
          {transactions.map((transaction, index) => {
            const isCredit = transaction.type === 'credit';
            const Icon =
              categoryIcons[transaction.category] || CircleEllipsis;

            const transactionId = transaction._id || transaction.id;

            return (
              <div
                className="transaction-row"
                key={transactionId || `${transaction.date}-${index}`}
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
              >
                <div className={`transaction-category-icon ${isCredit ? 'credit' : 'debit'}`}>
                  <Icon size={19} />
                </div>

                <div className="transaction-main-details">
                  <h4>
                    {transaction.description ||
                      transaction.message ||
                      transaction.category}
                  </h4>

                  <div className="transaction-meta">
                    <span>{transaction.category}</span>
                    <span className="transaction-meta-dot">•</span>
                    <span>
                      <CalendarDays size={11} />
                      {formatDate(transaction.date)}
                    </span>

                    {transaction.legacy && (
                      <>
                        <span className="transaction-meta-dot">•</span>
                        <span className="legacy-label">Legacy</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="transaction-amount-area">
                  <strong className={isCredit ? 'credit-text' : 'debit-text'}>
                    {isCredit ? '+' : '-'}₹{formatCurrency(transaction.amount)}
                  </strong>

                  <span>{isCredit ? 'Income' : 'Expense'}</span>
                </div>

                {onDelete && (
                  <button
                    type="button"
                    className="transaction-delete-btn"
                    title="Delete transaction"
                    aria-label="Delete transaction"
                    disabled={deleting || !transactionId}
                    onClick={() => onDelete(transaction)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default TransactionList;