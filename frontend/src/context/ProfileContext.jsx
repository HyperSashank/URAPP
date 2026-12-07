
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from 'react';

import profileService from '../services/profileService';

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await profileService.getProfile();
      setProfile(response.data);
      return response.data;
    } catch (err) {
      setError(err.message || 'Unable to load profile.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile().catch(() => {});
  }, [refreshProfile]);

  const updateProfile = async (data) => {
    setError('');

    try {
      const response = await profileService.updateProfile(data);
      setProfile(response.data);
      return response.data;
    } catch (err) {
      setError(err.message || 'Unable to update profile.');
      throw err;
    }
  };

  const value = {
    profile,
    loading,
    error,
    refreshProfile,
    updateProfile
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error('useProfile must be used inside ProfileProvider');
  }

  return context;
}
