
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './AuthPage.css';

const initialForm = {
  fullName: '',
  username: '',
  email: '',
  identifier: '',
  password: ''
};

const AuthPage = () => {
  const [mode, setMode] = useState('login');
  const [step, setStep] = useState('form');

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [resendSeconds, setResendSeconds] = useState(0);

  const {
    login,
    register,
    verifyRegistration,
    forgotPassword,
    resetPassword
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (resendSeconds <= 0) return;

    const timer = setTimeout(() => {
      setResendSeconds((seconds) => seconds - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const updateField = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));

    setError('');
    setSuccess('');
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStep('form');
    setError('');
    setSuccess('');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setResendSeconds(0);
  };

  const goToDashboard = () => {
    const destination = location.state?.from?.pathname || '/';
    navigate(destination, { replace: true });
  };

  // SIGN IN OR START SIGNUP
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.password.length < 8 || form.password.length > 72) {
      setError('Password must be between 8 and 72 characters.');
      return;
    }

    if (mode === 'register') {
      if (
        !form.fullName.trim() ||
        !form.username.trim() ||
        !form.email.trim()
      ) {
        setError('Please complete all fields.');
        return;
      }

      if (!/^[a-z0-9_]{3,20}$/i.test(form.username.trim())) {
        setError(
          'Username must be 3–20 characters using letters, numbers or underscores.'
        );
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

        goToDashboard();
      } else {
        await register({
          fullName: form.fullName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password
        });

        setStep('signup-otp');
        setOtp('');
        setResendSeconds(30);

        setSuccess(
          'A verification code has been sent to your email address.'
        );
      }

    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // VERIFY SIGNUP OTP
  const handleVerifySignup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid six-digit OTP.');
      return;
    }

    try {
      setSubmitting(true);

      await verifyRegistration({
        email: form.email.trim(),
        otp
      });

      goToDashboard();

    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  // RESEND SIGNUP OTP
  const handleResendSignupOTP = async () => {
    setError('');
    setSuccess('');

    try {
      setSubmitting(true);

      await register({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password
      });

      setOtp('');
      setResendSeconds(30);
      setSuccess('A new verification code has been sent.');

    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  // SEND FORGOT PASSWORD OTP
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setSubmitting(true);

      await forgotPassword({
        email: form.email.trim()
      });

      setStep('reset-otp');
      setOtp('');
      setResendSeconds(30);

      setSuccess(
        'If an account exists for this email, a reset code has been sent.'
      );

    } catch (err) {
      setError(err.message || 'Unable to send reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  // VERIFY RESET OTP AND UPDATE PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid six-digit OTP.');
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError('New password must be between 8 and 72 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);

      await resetPassword({
        email: form.email.trim(),
        otp,
        newPassword
      });

      setStep('form');
      setMode('login');

      setForm((previous) => ({
        ...previous,
        identifier: form.email.trim(),
        password: ''
      }));

      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setResendSeconds(0);

      setSuccess('Password updated successfully. Please sign in.');

    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  // RESEND PASSWORD RESET OTP
  const handleResendResetOTP = async () => {
    setError('');
    setSuccess('');

    try {
      setSubmitting(true);

      await forgotPassword({
        email: form.email.trim()
      });

      setOtp('');
      setResendSeconds(30);

      setSuccess('A new reset code has been requested.');

    } catch (err) {
      setError(err.message || 'Unable to resend reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const backToLogin = () => {
    setStep('form');
    setMode('login');
    setError('');
    setSuccess('');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setResendSeconds(0);
  };

  const isSignupOTP = step === 'signup-otp';
  const isResetOTP = step === 'reset-otp';
  const isForgotPassword = step === 'forgot-password';

  const heading = isSignupOTP
    ? 'Verify email.'
    : isResetOTP
      ? 'Verify code.'
      : isForgotPassword
        ? 'Forgot password.'
        : mode === 'login'
          ? 'Sign in.'
          : 'Create account.';

  const eyebrow = isSignupOTP
    ? 'EMAIL VERIFICATION'
    : isResetOTP
      ? 'PASSWORD RECOVERY'
      : isForgotPassword
        ? 'ACCOUNT RECOVERY'
        : mode === 'login'
          ? 'WELCOME BACK'
          : 'GET STARTED';

  const description = isSignupOTP
    ? `Enter the six-digit code sent to ${form.email}.`
    : isResetOTP
      ? `Enter the reset code sent to ${form.email}.`
      : isForgotPassword
        ? 'Enter your registered email address to receive a reset code.'
        : mode === 'login'
          ? 'Continue where you left off.'
          : 'Start building your personal space.';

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
                {eyebrow}
              </div>

              <h2>{heading}</h2>
              <p>{description}</p>
            </div>

            {step === 'form' && (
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
            )}

            {/* LOGIN OR SIGNUP FORM */}
            {step === 'form' && (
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
                      <button
                        type="button"
                        className="auth-link-button"
                        onClick={() => {
                          setStep('forgot-password');
                          setError('');
                          setSuccess('');
                          setForm((previous) => ({
                            ...previous,
                            email: previous.identifier.includes('@')
                              ? previous.identifier.trim()
                              : ''
                          }));
                        }}
                      >
                        Forgot password?
                      </button>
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
                        mode === 'login'
                          ? 'current-password'
                          : 'new-password'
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
                      : 'CONTINUE TO EMAIL VERIFICATION'}

                  {!submitting && <span>→</span>}
                </button>
              </form>
            )}

            {/* SIGNUP OTP */}
            {isSignupOTP && (
              <form onSubmit={handleVerifySignup} className="auth-form">
                <div className="auth-field">
                  <label>6-DIGIT VERIFICATION CODE</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setError('');
                    }}
                    maxLength={6}
                    required
                  />
                </div>

                {error && (
                  <div className="auth-message auth-error">{error}</div>
                )}

                {success && (
                  <div className="auth-message auth-success">{success}</div>
                )}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={submitting || otp.length !== 6}
                >
                  {submitting ? 'VERIFYING...' : 'VERIFY EMAIL'}
                  {!submitting && <span>→</span>}
                </button>

                <div className="auth-otp-resend">
                  {resendSeconds > 0 ? (
                    <span>Resend code in {resendSeconds}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendSignupOTP}
                      disabled={submitting}
                    >
                      Resend OTP
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="auth-link-button auth-back-button"
                  onClick={() => {
                    setStep('form');
                    setError('');
                    setSuccess('');
                  }}
                >
                  ← Back to signup
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD EMAIL */}
            {isForgotPassword && (
              <form onSubmit={handleForgotPassword} className="auth-form">
                <div className="auth-field">
                  <label>REGISTERED EMAIL ADDRESS</label>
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

                {error && (
                  <div className="auth-message auth-error">{error}</div>
                )}

                {success && (
                  <div className="auth-message auth-success">{success}</div>
                )}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={submitting}
                >
                  {submitting ? 'SENDING OTP...' : 'SEND RESET CODE'}
                  {!submitting && <span>→</span>}
                </button>

                <button
                  type="button"
                  className="auth-link-button auth-back-button"
                  onClick={backToLogin}
                >
                  ← Back to sign in
                </button>
              </form>
            )}

            {/* PASSWORD RESET OTP AND NEW PASSWORD */}
            {isResetOTP && (
              <form onSubmit={handleResetPassword} className="auth-form">

                <div className="auth-field">
                  <label>6-DIGIT RESET CODE</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="Enter OTP"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setError('');
                    }}
                    maxLength={6}
                    required
                  />
                </div>

                <div className="auth-otp-resend">
                  {resendSeconds > 0 ? (
                    <span>Resend code in {resendSeconds}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendResetOTP}
                      disabled={submitting}
                    >
                      Resend OTP
                    </button>
                  )}
                </div>

                <div className="auth-field">
                  <label>NEW PASSWORD</label>
                  <div className="auth-password-wrapper">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setError('');
                      }}
                      minLength={8}
                      maxLength={72}
                      required
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? 'HIDE' : 'SHOW'}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label>CONFIRM NEW PASSWORD</label>
                  <input
                    type="password"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError('');
                    }}
                    minLength={8}
                    maxLength={72}
                    required
                  />
                </div>

                {error && (
                  <div className="auth-message auth-error">{error}</div>
                )}

                {success && (
                  <div className="auth-message auth-success">{success}</div>
                )}

                <button
                  type="submit"
                  className="auth-submit"
                  disabled={submitting || otp.length !== 6}
                >
                  {submitting ? 'UPDATING PASSWORD...' : 'RESET PASSWORD'}
                  {!submitting && <span>→</span>}
                </button>

                <button
                  type="button"
                  className="auth-link-button auth-back-button"
                  onClick={backToLogin}
                >
                  ← Back to sign in
                </button>
              </form>
            )}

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
