
import { useCallback, useEffect, useState } from 'react';
import contentService from '../services/contentService';

const getResponseData = (response) => {
  if (response?.data?.data) return response.data.data;
  if (response?.success && response.data) return response.data;
  if (response?.data) return response.data;
  return response;
};

const EMPTY_TOTALS = {
  total: 0,
  ideas: 0,
  inProduction: 0,
  readyToPublish: 0,
  published: 0
};

const useContent = () => {
  const [posts, setPosts] = useState([]);
  const [totals, setTotals] = useState(EMPTY_TOTALS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await contentService.getOverview();
      const data = getResponseData(response);

      setPosts(data?.posts || []);
      setTotals(data?.totals || EMPTY_TOTALS);

    } catch (err) {
      setError(err.message || 'Unable to load content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const addContent = async (contentData) => {
    try {
      setSaving(true);
      setError('');

      await contentService.createContent(contentData);
      await fetchContent();

      return { success: true };

    } catch (err) {
      const message = err.message || 'Unable to add content.';
      setError(message);

      return { success: false, message };
    } finally {
      setSaving(false);
    }
  };

  const editContent = async (id, contentData) => {
    try {
      setSaving(true);
      setError('');

      await contentService.updateContent(id, contentData);
      await fetchContent();

      return { success: true };

    } catch (err) {
      const message = err.message || 'Unable to update content.';
      setError(message);

      return { success: false, message };
    } finally {
      setSaving(false);
    }
  };

  const removeContent = async (id) => {
    try {
      setError('');

      await contentService.deleteContent(id);
      await fetchContent();

      return { success: true };

    } catch (err) {
      const message = err.message || 'Unable to delete content.';
      setError(message);

      return { success: false, message };
    }
  };

  return {
    posts,
    totals,
    loading,
    saving,
    error,
    addContent,
    editContent,
    removeContent,
    refresh: fetchContent
  };
};

export default useContent;
    