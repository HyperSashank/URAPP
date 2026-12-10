
import { useCallback, useEffect, useState } from 'react';
import logService from '../services/logService';

const getResponseData = (response) => {
  if (response?.data?.data !== undefined) {
    return response.data.data;
  }

  if (response?.success && response.data !== undefined) {
    return response.data;
  }

  if (response?.data !== undefined) {
    return response.data;
  }

  return response;
};

const useLogMessage = (selectedDate) => {
  const [entry, setEntry] = useState(null);
  const [entries, setEntries] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchEntry = useCallback(async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await logService.getEntry(selectedDate);
      const data = getResponseData(response);

      setEntry(data || null);
      setMessage(data?.message || '');
    } catch (err) {
      setEntry(null);
      setMessage('');
      setError(err.message || 'Unable to load journal entry.');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  const fetchAllEntries = useCallback(async () => {
    try {
      const response = await logService.getAllEntries();
      const data = getResponseData(response);

      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Unable to load journal history:', err);
    }
  }, []);

  useEffect(() => {
    fetchEntry();
  }, [fetchEntry]);

  useEffect(() => {
    fetchAllEntries();
  }, [fetchAllEntries]);

  const save = async () => {
    if (!message.trim()) {
      setError('Please write something about your day.');
      setSuccess('');
      return false;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await logService.saveEntry(
        selectedDate,
        message
      );

      const data = getResponseData(response);

      setEntry(data);
      setSuccess('Your journal entry has been saved.');
      await fetchAllEntries();

      return true;
    } catch (err) {
      setError(err.message || 'Unable to save your entry.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!entry) return false;

    setError('');
    setSuccess('');

    try {
      await logService.deleteEntry(selectedDate);

      setEntry(null);
      setMessage('');
      setSuccess('Journal entry deleted successfully.');

      await fetchAllEntries();
      return true;
    } catch (err) {
      setError(err.message || 'Unable to delete entry.');
      return false;
    }
  };

  return {
    entry,
    entries,
    message,
    setMessage,
    loading,
    saving,
    error,
    success,
    save,
    remove,
    refresh: fetchEntry
  };
};

export default useLogMessage;
