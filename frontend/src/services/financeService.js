import api from './api';

const financeService = {
  // Load the overview for the selected date.
  getOverview(date) {
    return api(`/finance/overview?date=${encodeURIComponent(date)}`);
  },

  // Load the complete statement for a month.
  getStatement(month) {
    return api(`/finance/statement?month=${encodeURIComponent(month)}`);
  },

  // Save or revise the monthly starting balance.
  saveBalance(data) {
    return api('/finance/balance', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  // Add an income or expense transaction.
  createTransaction(data) {
    return api('/finance/transactions', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // Delete a newly created transaction.
  deleteTransaction(id) {
    return api(`/finance/transactions/${id}`, {
      method: 'DELETE'
    });
  },

  // Delete an older transaction from the legacy Expense collection.
  deleteLegacyExpense(id) {
    return api(`/finance/expenses/${id}`, {
      method: 'DELETE'
    });
  }
};

export default financeService;