
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AuthPage.css';

const AuthPage = () => {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    identifier: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const updateField = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setError('');
    setSuccess('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.password.length < 8 || form.password.length > 72) {
      setError('Password must be between 8 and 72 characters.');
      return;
    }

    if (mode === 'register') {
      if (!form.fullName.trim() || !form.username.trim() || !form.email.trim()) {
        setError('Please complete all fields.');
        return;
      }

      if (!/^[a-z0-9_]{3,20}$/i.test(form.username.trim())) {
        setError('Username must be 3–20 characters using letters, numbers or underscores.');
        return;
      }
    } else if (!form.identifier.trim()) {
      setError('Enter your username or email.');
      return;
    }

    try {
      setSubmitting(true);

      if (mode === 'login') {
        await login({
          identifier: form.identifier.trim(),
          password: form.password
        });
      } else {
        await register({
          fullName: form.fullName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password
        });
      }

      const destination = location.state?.from?.pathname || '/';
      navigate(destination, { replace: true });

    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one"></div>
      <div className="auth-glow auth-glow-two"></div>
      <div className="auth-grid"></div>

      <div className="auth-shell">

        <section className="auth-brand">
          <div className="auth-logo">
            UR<span>APP</span>
            <div className="auth-logo-dot"></div>
          </div>

          <div className="auth-brand-content">
            <div className="auth-eyebrow">
              YOUR PERSONAL SPACE
            </div>

            <h1>
              Take control of
              <br />
              your <span>everyday.</span>
            </h1>

            <p>
              Track your money, health, fitness and
              personal growth. Everything that matters,
              organized in one place.
            </p>

            <div className="auth-features">
              <div className="auth-feature">
                <span>01</span>
                <div>
                  <strong>Track your progress</strong>
                  <small>See your everyday improvements.</small>
                </div>
              </div>

              <div className="auth-feature">
                <span>02</span>
                <div>
                  <strong>Own your finances</strong>
                  <small>Understand where your money goes.</small>
                </div>
              </div>

              <div className="auth-feature">
                <span>03</span>
                <div>
                  <strong>Build better habits</strong>
                  <small>Keep your personal goals on track.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-brand-footer">
            YOUR LIFE. YOUR DATA. YOUR PROGRESS.
          </div>
        </section>

        <section className="auth-form-section">
          <div className="auth-form-card">

            <div className="auth-mobile-logo">
              UR<span>APP</span>
            </div>

            <div className="auth-form-heading">
              <div className="auth-eyebrow">
                {mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}
              </div>

              <h2>
                {mode === 'login' ? 'Sign in.' : 'Create account.'}
              </h2>

              <p>
                {mode === 'login'
                  ? 'Continue where you left off.'
                  : 'Start building your personal space.'}
              </p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={mode === 'login' ? 'active' : ''}
                onClick={() => switchMode('login')}
              >
                Sign in
              </button>

              <button
                type="button"
                className={mode === 'register' ? 'active' : ''}
                onClick={() => switchMode('register')}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">

              {mode === 'register' && (
                <>
                  <div className="auth-field">
                    <label>FULL NAME</label>
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={form.fullName}
                      onChange={updateField}
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="auth-field">
                    <label>USERNAME</label>
                    <input
                      type="text"
                      name="username"
                      placeholder="Choose a username"
                      value={form.username}
                      onChange={updateField}
                      autoComplete="username"
                      minLength={3}
                      maxLength={20}
                      required
                    />
                  </div>

                  <div className="auth-field">
                    <label>EMAIL ADDRESS</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={updateField}
                      autoComplete="email"
                      required
                    />
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="auth-field">
                  <label>USERNAME OR EMAIL</label>
                  <input
                    type="text"
                    name="identifier"
                    placeholder="Enter username or email"
                    value={form.identifier}
                    onChange={updateField}
                    autoComplete="username"
                    required
                  />
                </div>
              )}

              <div className="auth-field">
                <div className="auth-label-row">
                  <label>PASSWORD</label>

                  {mode === 'login' && (
                    <span className="auth-no-email">
                      Forgot password? Email setup pending
                    </span>
                  )}
                </div>

                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={updateField}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    required
                    minLength={8}
                    maxLength={72}
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'HIDE' : 'SHOW'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-message auth-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="auth-message auth-success">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting
                  ? 'PLEASE WAIT...'
                  : mode === 'login'
                    ? 'SIGN IN'
                    : 'CREATE ACCOUNT'}

                {!submitting && <span>→</span>}
              </button>
            </form>

            <div className="auth-switch">
              {mode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() => switchMode(
                  mode === 'login' ? 'register' : 'login'
                )}
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </div>

            <div className="auth-security">
              <span className="auth-security-dot"></span>
              SECURE PERSONAL WORKSPACE
            </div>

          </div>
        </section>

      </div>
    </main>
  );
};

export default AuthPage;
