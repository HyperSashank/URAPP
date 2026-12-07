
import { useState } from 'react';
import {
  UserRound,
  Mail,
  AtSign,
  Camera,
  Save,
  LockKeyhole,
  CalendarDays,
  Clock3,
  LogOut,
  Eye,
  EyeOff,
  ShieldCheck
} from 'lucide-react';

import { ProfileProvider, useProfile } from '../../context/ProfileContext';
import { useAuth } from '../../context/AuthContext';
import profileService from '../../services/profileService';

import './Profile.css';

function formatDate(value) {
  if (!value) return 'Not available';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return 'Not available';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';
}

function ProfileContent() {
  const {
    profile,
    loading,
    error,
    updateProfile
  } = useProfile();

  const { logout } = useAuth();

  const [fullName, setFullName] = useState('');
  const [photo, setPhoto] = useState('');
  const [profileInitialized, setProfileInitialized] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [successMessage, setSuccessMessage] = useState('');
  const [pageError, setPageError] = useState('');

  // Initialize editable fields when profile data arrives.
  if (profile && !profileInitialized) {
    setFullName(profile.fullName || '');
    setPhoto(profile.photo || '');
    setProfileInitialized(true);
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setSavingProfile(true);
    setSuccessMessage('');
    setPageError('');

    try {
      await updateProfile({
        fullName,
        photo
      });

      setSuccessMessage('Your profile has been updated successfully.');
    } catch (err) {
      setPageError(err.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    setSuccessMessage('');
    setPageError('');

    if (newPassword.length < 8 || newPassword.length > 72) {
      setPageError('New password must be between 8 and 72 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPageError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);

    try {
      await profileService.changePassword({
        currentPassword,
        newPassword
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setSuccessMessage('Password changed successfully. Please sign in again.');

      // Existing JWT is not revoked by the backend, so end this session.
      setTimeout(() => logout(), 1200);
    } catch (err) {
      setPageError(err.message || 'Unable to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        Loading your profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-error">
        {error || 'Unable to load your profile. Please sign in again.'}
      </div>
    );
  }

  const initials = getInitials(profile.fullName);

  return (
    <div className="profile-page">

      <div className="profile-page-heading">
        <div>
          <span className="dashboard-eyebrow">
            <span className="welcome-dot"></span>
            PERSONAL ACCOUNT
          </span>

          <h2>
            My Profile<span className="welcome-saffron">.</span>
          </h2>

          <p>Manage your personal information and account security.</p>
        </div>
      </div>

      {(successMessage || pageError || error) && (
        <div className={
          successMessage
            ? 'profile-alert profile-alert-success'
            : 'profile-alert profile-alert-error'
        }>
          {successMessage || pageError || error}
        </div>
      )}

      <div className="profile-layout">

        {/* Profile identity */}
        <section className="profile-card profile-identity-card">
          <div className="profile-avatar-large">
            {profile.photo ? (
              <img
                src={profile.photo}
                alt="Profile"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <h3>{profile.fullName}</h3>
          <p>@{profile.username}</p>

          <div className="profile-identity-divider"></div>

          <div className="profile-identity-detail">
            <Mail size={16} />
            <span>{profile.email}</span>
          </div>

          <div className="profile-identity-detail">
            <ShieldCheck size={16} />
            <span>Active account</span>
          </div>

          <button
            className="profile-logout-btn"
            onClick={logout}
            type="button"
          >
            <LogOut size={17} />
            Logout
          </button>
        </section>

        <div className="profile-main-column">

          {/* Personal information */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <UserRound size={19} />
              </div>

              <div>
                <h3>Personal Information</h3>
                <p>Update your personal account details.</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="profile-form-grid">

                <div className="profile-field">
                  <label>Full Name</label>

                  <div className="profile-input-wrapper">
                    <UserRound size={17} />

                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      maxLength={80}
                      required
                    />
                  </div>
                </div>

                <div className="profile-field">
                  <label>Username</label>

                  <div className="profile-input-wrapper profile-input-disabled">
                    <AtSign size={17} />

                    <input
                      type="text"
                      value={profile.username}
                      readOnly
                    />
                  </div>
                </div>

                <div className="profile-field profile-full-width">
                  <label>Email Address</label>

                  <div className="profile-input-wrapper profile-input-disabled">
                    <Mail size={17} />

                    <input
                      type="email"
                      value={profile.email}
                      readOnly
                    />
                  </div>
                </div>

                <div className="profile-field profile-full-width">
                  <label>Profile Photo URL</label>

                  <div className="profile-input-wrapper">
                    <Camera size={17} />

                    <input
                      type="url"
                      value={photo}
                      onChange={(e) => setPhoto(e.target.value)}
                      placeholder="Paste an image URL"
                    />
                  </div>

                  <span className="profile-field-hint">
                    Enter a publicly accessible image URL.
                  </span>
                </div>

              </div>

              <div className="profile-form-actions">
                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={savingProfile}
                >
                  <Save size={16} />
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>

          {/* Account information */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <ShieldCheck size={19} />
              </div>

              <div>
                <h3>Account Information</h3>
                <p>Details about your URAPP account.</p>
              </div>
            </div>

            <div className="profile-account-grid">

              <div className="profile-account-item">
                <CalendarDays size={18} />
                <div>
                  <span>Account Created</span>
                  <strong>{formatDate(profile.createdAt)}</strong>
                </div>
              </div>

              <div className="profile-account-item">
                <Clock3 size={18} />
                <div>
                  <span>Last Login</span>
                  <strong>{formatDate(profile.lastLoginAt)}</strong>
                </div>
              </div>

              <div className="profile-account-item">
                <UserRound size={18} />
                <div>
                  <span>Total Logins</span>
                  <strong>{profile.loginCount || 0}</strong>
                </div>
              </div>

            </div>
          </section>

          {/* Password */}
          <section className="profile-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <LockKeyhole size={19} />
              </div>

              <div>
                <h3>Change Password</h3>
                <p>Keep your account secure with a strong password.</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword}>
              <div className="profile-password-fields">

                <div className="profile-field">
                  <label>Current Password</label>

                  <div className="profile-input-wrapper">
                    <LockKeyhole size={17} />

                    <input
                      type={showCurrent ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      required
                    />

                    <button
                      type="button"
                      className="profile-password-toggle"
                      onClick={() => setShowCurrent(!showCurrent)}
                      aria-label="Toggle current password visibility"
                    >
                      {showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="profile-field">
                  <label>New Password</label>

                  <div className="profile-input-wrapper">
                    <LockKeyhole size={17} />

                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      minLength={8}
                      maxLength={72}
                      required
                    />

                    <button
                      type="button"
                      className="profile-password-toggle"
                      onClick={() => setShowNew(!showNew)}
                      aria-label="Toggle new password visibility"
                    >
                      {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="profile-field">
                  <label>Confirm New Password</label>

                  <div className="profile-input-wrapper">
                    <LockKeyhole size={17} />

                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      minLength={8}
                      maxLength={72}
                      required
                    />

                    <button
                      type="button"
                      className="profile-password-toggle"
                      onClick={() => setShowConfirm(!showConfirm)}
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

              </div>

              <div className="profile-form-actions">
                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={savingPassword}
                >
                  <LockKeyhole size={16} />
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </section>

        </div>
      </div>
    </div>
  );
}

function Profile() {
  return (
    <ProfileProvider>
      <ProfileContent />
    </ProfileProvider>
  );
}

export default Profile;
