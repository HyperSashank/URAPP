import { useCallback, useEffect, useState } from 'react';
import financeService from '../services/financeService';

const useFinance = (selectedDate) => {
  const [transactions, setTransactions] = useState([]);
  const [selectedBalance, setSelectedBalance] = useState(0);
  const [startingBalance, setStartingBalance] = useState(0);
  const [balanceUpdatedAt, setBalanceUpdatedAt] = useState(null);
  const [monthlyBalanceExists, setMonthlyBalanceExists] = useState(false);

  const [monthlyCredits, setMonthlyCredits] = useState(0);
  const [monthlyDebits, setMonthlyDebits] = useState(0);

  const [todaySpent, setTodaySpent] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectedMonth = selectedDate
    ? selectedDate.slice(0, 7)
    : '';

  const loadFinance = useCallback(async () => {
    if (!selectedDate || !selectedMonth) return;

    setLoading(true);
    setError('');

    try {
      const [overviewResponse, statementResponse] = await Promise.all([
        financeService.getOverview(selectedDate),
        financeService.getStatement(selectedMonth)
      ]);

      const overview = overviewResponse.data || {};
      const statement = statementResponse.data || {};

      const monthTransactions = statement.transactions || [];
      const dayTransactions = overview.expenses || [];

      setTransactions(monthTransactions);

      setSelectedBalance(Number(overview.balance) || 0);
      setStartingBalance(Number(statement.startingBalance) || 0);
      setBalanceUpdatedAt(statement.balanceUpdatedAt || null);
      setMonthlyBalanceExists(Boolean(overview.monthlyBalanceExists));

      setMonthlyCredits(Number(statement.totalCredits) || 0);
      setMonthlyDebits(Number(statement.totalDebits) || 0);

      // Calculate selected-date spending from both new and legacy records.
      const selectedDateDebits = dayTransactions
        .filter((item) => item.type === 'debit')
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

      setTodaySpent(selectedDateDebits);

      setTotalSpent(Number(overview.totalDebits) || 0);
      setTotalCredits(Number(overview.totalCredits) || 0);
    } catch (err) {
      setError(err.message || 'Unable to load finance records.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedMonth]);

  useEffect(() => {
    loadFinance();
  }, [loadFinance]);

  const saveBalance = async (amount) => {
    if (!selectedMonth) return false;

    setSaving(true);
    setError('');

    try {
      await financeService.saveBalance({
        month: selectedMonth,
        amount: Number(amount)
      });

      await loadFinance();
      return true;
    } catch (err) {
      setError(err.message || 'Unable to save monthly balance.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addTransaction = async (transaction) => {
    setSaving(true);
    setError('');

    try {
      await financeService.createTransaction({
        type: transaction.type,
        date: transaction.date,
        amount: Number(transaction.amount),
        category: transaction.category,
        description: transaction.description
      });

      await loadFinance();
      return true;
    } catch (err) {
      setError(err.message || 'Unable to save transaction.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const deleteTransaction = async (transaction) => {
    if (!transaction?._id) {
      setError('Transaction ID is missing.');
      return false;
    }

    setSaving(true);
    setError('');

    try {
      if (transaction.legacy) {
        await financeService.deleteLegacyExpense(transaction._id);
      } else {
        await financeService.deleteTransaction(transaction._id);
      }

      await loadFinance();
      return true;
    } catch (err) {
      setError(err.message || 'Unable to delete transaction.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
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
    refreshFinance: loadFinance
  };
};

export default useFinance;