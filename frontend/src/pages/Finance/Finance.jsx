import { useMemo, useState } from 'react';

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Filter,
  CalendarDays,
  Download,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  IndianRupee
} from 'lucide-react';

import { useSelectedDate } from '../../context/SelectedDateContext';

import BalanceEntryForm from '../../components/Finance/BalanceEntryForm';
import TransactionForm from '../../components/Finance/TransactionForm';
import TransactionList from '../../components/Finance/TransactionList';

import useFinance from '../../hooks/useFinance';

import './Finance.css';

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

const incomeCategories = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Gift',
  'Refund',
  'Interest',
  'Other'
];

const formatCurrency = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });

const formatMonth = (month) => {
  if (!month) return '';

  return new Date(`${month}-01T00:00:00`).toLocaleDateString(
    'en-IN',
    {
      month: 'long',
      year: 'numeric'
    }
  );
};

const formatTimestamp = (value) => {
  if (!value) return 'Not updated yet';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Not updated yet';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

function Finance() {
  const { selectedDate } = useSelectedDate();

  const {
    transactions,
    selectedBalance,
    startingBalance,
    balanceUpdatedAt,
    monthlyBalanceExists,
    monthlyCredits,
    monthlyDebits,
    todaySpent,
    totalSpent,
    totalCredits,
    selectedMonth,
    loading,
    saving,
    error,
    saveBalance,
    addTransaction,
    deleteTransaction,
    refreshFinance
  } = useFinance(selectedDate);

  const [showBalanceForm, setShowBalanceForm] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [transactionType, setTransactionType] = useState('debit');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [successMessage, setSuccessMessage] = useState('');

  const monthLabel = formatMonth(selectedMonth);

  const netChange = monthlyCredits - monthlyDebits;

  const categories = useMemo(() => {
    const selectedCategories =
      typeFilter === 'credit'
        ? incomeCategories
        : typeFilter === 'debit'
          ? expenseCategories
          : [...incomeCategories, ...expenseCategories];

    return [
      ...new Set([
        ...selectedCategories,
        ...transactions.map((item) => item.category).filter(Boolean)
      ])
    ];
  }, [typeFilter, transactions]);

  const filteredTransactions = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return transactions.filter((item) => {
      const matchesType =
        typeFilter === 'all' || item.type === typeFilter;

      const matchesCategory =
        categoryFilter === 'all' || item.category === categoryFilter;

      const description = (
        item.description ||
        item.message ||
        ''
      ).toLowerCase();

      const category = (item.category || '').toLowerCase();

      const matchesSearch =
        !searchText ||
        description.includes(searchText) ||
        category.includes(searchText) ||
        (item.date || '').includes(searchText);

      return matchesType && matchesCategory && matchesSearch;
    });
  }, [transactions, search, typeFilter, categoryFilter]);

  const handleSaveBalance = async (amount) => {
    const success = await saveBalance(amount);

    if (success) {
      setSuccessMessage('Monthly starting balance updated successfully.');
      setShowBalanceForm(false);
    }

    return success;
  };

  const handleAddTransaction = async (data) => {
    const success = await addTransaction(data);

    if (success) {
      setSuccessMessage(
        data.type === 'credit'
          ? 'Income added successfully.'
          : 'Expense added successfully.'
      );
    }

    return success;
  };

  const handleDeleteTransaction = async (transaction) => {
    const confirmed = window.confirm(
      `Delete this ${transaction.type === 'credit' ? 'income' : 'expense'} transaction of ₹${formatCurrency(transaction.amount)}?`
    );

    if (!confirmed) return;

    const success = await deleteTransaction(transaction);

    if (success) {
      setSuccessMessage('Transaction deleted successfully.');
    }
  };

  const openTransactionForm = (type) => {
    setTransactionType(type);
    setShowTransactionForm(true);
    setSuccessMessage('');
  };

  const downloadStatement = () => {
    // Use the latest monthly balance update as the calculation baseline.
    const baselineTime = balanceUpdatedAt
      ? new Date(balanceUpdatedAt).getTime()
      : null;

    // Calculate the running balance chronologically using every eligible
    // transaction, not only the currently filtered transactions.
    const eligibleTransactions = transactions
      .filter((item) => {
        if (baselineTime === null) return false;

        // Legacy expenses without their original createdAt cannot be placed
        // accurately in the transaction timeline.
        if (item.legacy && !item.hasOriginalCreatedAt) return false;

        const createdTime = new Date(item.createdAt).getTime();

        return (
          Number.isFinite(createdTime) &&
          createdTime > baselineTime
        );
      })
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      );

    let runningBalance = Number(startingBalance) || 0;
    const balanceMap = new Map();

    eligibleTransactions.forEach((item) => {
      const amount = Number(item.amount) || 0;

      if (item.type === 'credit') {
        runningBalance += amount;
      } else if (item.type === 'debit') {
        runningBalance -= amount;
      }

      const transactionId = String(item._id || item.id);
      balanceMap.set(transactionId, runningBalance);
    });

    const headers = [
      'Date',
      'Type',
      'Category',
      'Description',
      'Amount',
      'Balance After Transaction',
      'Source'
    ];

    // Keep the current statement filters for exported rows. The balance
    // values above are still calculated from the complete transaction list.
    const rows = filteredTransactions.map((item) => {
      const transactionId = String(item._id || item.id);
      const hasBalance = balanceMap.has(transactionId);

      return [
        item.date || '',
        item.type || '',
        item.category || '',
        item.description || item.message || '',
        Number(item.amount || 0),
        hasBalance ? balanceMap.get(transactionId) : '—',
        item.legacy ? 'Legacy Expense' : 'Finance Transaction'
      ];
    });

    const csvEscape = (value) => {
      const text = String(value ?? '');
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) => row.map(csvEscape).join(','))
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF', csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `URAPP-Finance-${selectedMonth}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  if (!selectedDate) {
    return (
      <div className="finance-page">
        <div className="finance-error-message">
          Select a date to view your finance dashboard.
        </div>
      </div>
    );
  }

  return (
    <div className="finance-page">

      {/* Page heading */}

      <section className="finance-page-heading">
        <div>
          <div className="dashboard-eyebrow">
            <span className="welcome-dot"></span>
            PERSONAL FINANCE
          </div>

          <h2>
            Finance<span className="welcome-saffron">.</span>
          </h2>

          <p>
            Your money, your transactions, your financial overview.
          </p>
        </div>

        <div className="finance-heading-actions">
          <button
            className="finance-add-btn finance-add-income"
            onClick={() => openTransactionForm('credit')}
          >
            <TrendingUp size={17} />
            Add Savings
          </button>

          <button
            className="finance-add-btn finance-add-expense"
            onClick={() => openTransactionForm('debit')}
          >
            <Plus size={18} />
            Add Expense
          </button>
        </div>
      </section>

      {/* Selected month */}

      <div className="finance-month-strip">
        <div>
          <CalendarDays size={17} />
          <span>Financial overview for</span>
          <strong>{monthLabel}</strong>
        </div>

        <button
          type="button"
          className="finance-refresh-btn"
          onClick={refreshFinance}
          disabled={loading || saving}
          title="Refresh finance data"
        >
          <RefreshCw size={15} className={loading ? 'finance-spinning' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="finance-error-message">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="finance-success-message">
          <span>✓</span>
          {successMessage}
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {loading ? (
        <div className="finance-loading">
          <div className="finance-loading-spinner"></div>
          Loading your financial overview...
        </div>
      ) : (
        <>
          {/* Main balance */}

          <section className="finance-balance-layout">

            <div className="finance-main-balance-card">
              <div className="finance-balance-top">
                <div>
                  <span className="finance-card-eyebrow">
                    CURRENT AVAILABLE BALANCE
                  </span>

                  <h2>
                    <span>₹</span>
                    {formatCurrency(selectedBalance)}
                  </h2>
                </div>

                <div className="finance-balance-icon">
                  <Wallet size={25} />
                </div>
              </div>

              <div className="finance-balance-divider"></div>

              <div className="finance-balance-bottom">
                <div>
                  <span>Monthly starting balance</span>
                  <strong>
                    ₹{formatCurrency(startingBalance)}
                  </strong>
                </div>

                <div>
                  <span>Last updated</span>
                  <strong className="finance-update-time">
                    {formatTimestamp(balanceUpdatedAt)}
                  </strong>
                </div>
              </div>

              <div className="finance-balance-note">
                <span className="finance-note-dot"></span>

                {monthlyBalanceExists
                  ? 'Your balance is calculated from the latest monthly starting balance and transactions recorded after its last update.'
                  : 'Set your monthly starting balance to begin tracking your available money.'}
              </div>

              <button
                className="finance-update-balance-btn"
                onClick={() => setShowBalanceForm(true)}
              >
                <IndianRupee size={15} />
                {monthlyBalanceExists
                  ? 'Update Monthly Balance'
                  : 'Set Monthly Balance'}
              </button>
            </div>

            <div className="finance-summary-grid">

              <div className="finance-summary-card income-summary">
                <div className="finance-summary-card-top">
                  <div className="finance-summary-icon">
                    <ArrowUpRight size={20} />
                  </div>
                  <span>THIS MONTH</span>
                </div>

                <p>Total Money In</p>

                <h3>
                  ₹{formatCurrency(monthlyCredits)}
                </h3>

                <small>Income and savings entries</small>
              </div>

              <div className="finance-summary-card expense-summary">
                <div className="finance-summary-card-top">
                  <div className="finance-summary-icon">
                    <ArrowDownRight size={20} />
                  </div>
                  <span>THIS MONTH</span>
                </div>

                <p>Total Money Out</p>

                <h3>
                  ₹{formatCurrency(monthlyDebits)}
                </h3>

                <small>Recorded expenses</small>
              </div>

              <div className="finance-summary-card net-summary">
                <div className="finance-summary-card-top">
                  <div className="finance-summary-icon">
                    <Wallet size={19} />
                  </div>
                  <span>NET CHANGE</span>
                </div>

                <p>Monthly Net</p>

                <h3 className={netChange >= 0 ? 'credit-text' : 'debit-text'}>
                  {netChange >= 0 ? '+' : '-'}₹{formatCurrency(Math.abs(netChange))}
                </h3>

                <small>Income minus expenses</small>
              </div>

              <div className="finance-summary-card daily-summary">
                <div className="finance-summary-card-top">
                  <div className="finance-summary-icon">
                    <CalendarDays size={19} />
                  </div>
                  <span>SELECTED DATE</span>
                </div>

                <p>Daily Spending</p>

                <h3>
                  ₹{formatCurrency(todaySpent)}
                </h3>

                <small>Expenses on selected date</small>
              </div>

            </div>
          </section>

          {/* Quick actions */}

          <section className="finance-quick-actions">
            <div className="finance-quick-action-heading">
              <div>
                <span className="finance-label">QUICK ACTIONS</span>
                <h3>Manage your money</h3>
              </div>
            </div>

            <div className="finance-action-grid">

              <button
                className="finance-action-card action-expense"
                onClick={() => openTransactionForm('debit')}
              >
                <div className="finance-action-icon">
                  <TrendingDown size={21} />
                </div>

                <div>
                  <strong>Add Expense</strong>
                  <span>Record money spent</span>
                </div>

                <Plus size={18} className="finance-action-plus" />
              </button>

              <button
                className="finance-action-card action-income"
                onClick={() => openTransactionForm('credit')}
              >
                <div className="finance-action-icon">
                  <TrendingUp size={21} />
                </div>

                <div>
                  <strong>Add Savings / Income</strong>
                  <span>Record money received</span>
                </div>

                <Plus size={18} className="finance-action-plus" />
              </button>

              <button
                className="finance-action-card action-balance"
                onClick={() => setShowBalanceForm(true)}
              >
                <div className="finance-action-icon">
                  <Wallet size={21} />
                </div>

                <div>
                  <strong>Update Balance</strong>
                  <span>Revise monthly baseline</span>
                </div>

                <Plus size={18} className="finance-action-plus" />
              </button>

            </div>
          </section>

          {/* Monthly statement */}

          <section className="finance-statement-section">

            <div className="finance-statement-heading">
              <div>
                <span className="finance-label">FINANCIAL RECORDS</span>
                <h3>
                  <Receipt size={20} />
                  Monthly Statement
                </h3>
                <p>
                  Income and expenses recorded during {monthLabel}.
                </p>
              </div>

              <button
                className="finance-download-btn"
                onClick={downloadStatement}
                disabled={!filteredTransactions.length}
              >
                <Download size={16} />
                Download CSV
              </button>
            </div>

            {/* Statement totals */}

            <div className="finance-statement-overview">
              <div>
                <span>Starting Balance</span>
                <strong>₹{formatCurrency(startingBalance)}</strong>
              </div>

              <div>
                <span>Money In</span>
                <strong className="credit-text">
                  +₹{formatCurrency(monthlyCredits)}
                </strong>
              </div>

              <div>
                <span>Money Out</span>
                <strong className="debit-text">
                  -₹{formatCurrency(monthlyDebits)}
                </strong>
              </div>

              <div>
                <span>Current Balance</span>
                <strong>₹{formatCurrency(selectedBalance)}</strong>
              </div>
            </div>

            {/* Filters */}

            <div className="finance-statement-filters">

              <div className="finance-statement-search">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search description, category or date..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="finance-statement-select">
                <Filter size={15} />

                <select
                  value={typeFilter}
                  onChange={(event) => {
                    setTypeFilter(event.target.value);
                    setCategoryFilter('all');
                  }}
                >
                  <option value="all">All Transactions</option>
                  <option value="credit">Money In</option>
                  <option value="debit">Money Out</option>
                </select>
              </div>

              <div className="finance-statement-select">
                <select
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value="all">All Categories</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <button
                className="finance-reset-filters"
                onClick={resetFilters}
                title="Reset filters"
              >
                Reset
              </button>
            </div>

            <div className="finance-statement-result-count">
              Showing <strong>{filteredTransactions.length}</strong> of{' '}
              <strong>{transactions.length}</strong> transactions
            </div>

            <TransactionList
              transactions={filteredTransactions}
              onDelete={handleDeleteTransaction}
              deleting={saving}
              title="Transaction History"
            />

          </section>
        </>
      )}

      {/* Monthly balance modal */}

      {showBalanceForm && (
        <BalanceEntryForm
          currentBalance={startingBalance}
          selectedDate={selectedDate}
          onClose={() => setShowBalanceForm(false)}
          onSave={handleSaveBalance}
          saving={saving}
        />
      )}

      {/* Credit / debit modal */}

      {showTransactionForm && (
        <TransactionForm
          type={transactionType}
          selectedDate={selectedDate}
          onClose={() => setShowTransactionForm(false)}
          onSave={handleAddTransaction}
          saving={saving}
        />
      )}

    </div>
  );
}

export default Finance;