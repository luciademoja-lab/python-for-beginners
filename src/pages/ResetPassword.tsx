import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ApiError, api } from '../api/client';
import { PasswordField } from '../components/PasswordField';
import './Login.css';

/**
 * Landing page for the link in the password-reset email:
 *   /reset-password?token=…
 *
 * The token is a short-lived JWT minted by POST /api/auth/forgot-password.
 * Vercel's SPA rewrite is what lets this deep link resolve on a hard load —
 * see vercel.json.
 */
const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Give them a moment to read the confirmation before moving on. Cleaning the
  // timer up matters: without it the redirect can fire after the page is gone.
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => navigate('/login'), 2500);
    return () => clearTimeout(timer);
  }, [done, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/auth/reset-password', { token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not reset your password. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-container">
        <div className="glass-panel auth-card">
          <h2>Link not valid</h2>
          <p className="auth-subtitle">
            This page needs the link from your reset email. Please open that link again, or request
            a new one.
          </p>
          <div className="auth-footer">
            <p><Link to="/login">Back to login</Link></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h2>Choose a new password</h2>
        <p className="auth-subtitle">Almost there — pick a password you'll remember.</p>

        {done ? (
          <>
            <div className="auth-success">
              Password updated. Taking you to the login page…
            </div>
            <div className="auth-footer">
              <p><Link to="/login">Go to login now</Link></p>
            </div>
          </>
        ) : (
          <>
            <form className="auth-form" onSubmit={handleSubmit}>
              {error && <div className="auth-error">{error}</div>}
              <PasswordField
                id="new-password"
                label="New Password"
                value={password}
                onChange={setPassword}
                placeholder="At least 8 characters"
                autoComplete="new-password"
              />
              <PasswordField
                id="confirm-new-password"
                label="Confirm New Password"
                value={confirmPassword}
                onChange={setConfirmPassword}
                placeholder="Type your new password again"
                autoComplete="new-password"
              />
              <button type="submit" className="btn-primary full-width" disabled={submitting}>
                {submitting ? 'Saving…' : 'Reset password'}
              </button>
            </form>

            <div className="auth-footer">
              <p>Remembered it? <Link to="/login">Back to login</Link></p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
