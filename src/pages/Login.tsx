import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { ApiError, api } from '../api/client';
import { PasswordField } from '../components/PasswordField';
import './Login.css';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot-password panel
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSending, setForgotSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/my-work');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in. Is the server running?');
    } finally {
      setSubmitting(false);
    }
  };

  const openForgot = () => {
    setForgotOpen(true);
    setForgotMessage('');
    setForgotError('');
    // Save them retyping what they already entered above.
    setForgotEmail(email);
  };

  const handleForgot = async () => {
    setForgotError('');
    setForgotMessage('');
    if (!forgotEmail.trim()) {
      setForgotError('Please enter your email address.');
      return;
    }
    setForgotSending(true);
    try {
      // The API always answers 200, on purpose: it must not reveal which
      // addresses are registered.
      const resp = await api.post<{ message: string }>('/api/auth/forgot-password', {
        email: forgotEmail.trim(),
      });
      setForgotMessage(resp.message);
    } catch (err) {
      setForgotError(
        err instanceof ApiError ? err.message : 'Could not send the reset email. Please try again.',
      );
    } finally {
      setForgotSending(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Login to continue your Python journey.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              required
              value={email}
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          <button type="button" className="forgot-link" onClick={openForgot}>
            Forgot your password?
          </button>
          <button type="submit" className="btn-primary full-width" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Login'}
          </button>
        </form>

        {forgotOpen && (
          <div className="forgot-panel">
            <h3>Reset your password</h3>
            <p>Enter your email and we'll send you a link to choose a new password.</p>
            {forgotError && <div className="auth-error">{forgotError}</div>}
            {forgotMessage && <div className="auth-success">{forgotMessage}</div>}
            {!forgotMessage && (
              <>
                <div className="form-group">
                  <label htmlFor="forgot-email">Email</label>
                  <input
                    type="email"
                    id="forgot-email"
                    placeholder="Enter your email"
                    value={forgotEmail}
                    autoComplete="email"
                    onChange={(e) => setForgotEmail(e.target.value)}
                  />
                </div>
                <div className="forgot-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleForgot}
                    disabled={forgotSending}
                  >
                    {forgotSending ? 'Sending…' : 'Send reset link'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setForgotOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register">Register here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
