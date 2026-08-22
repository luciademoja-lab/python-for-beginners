import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { ApiError } from '../api/client';
import { PasswordField } from '../components/PasswordField';
import { Turnstile } from '../components/Turnstile';
import { isTurnstileEnabled } from '../data/captcha';
import { AGE_RANGES, COUNTRIES, guessCountryCode } from '../data/profile';
import { BOOK_TITLE, purchaseUrl } from '../data/book';
import '../pages/Login.css';

/**
 * Three ways in — see `backend/app/services/access.py`, which is where the
 * rules actually live.
 *
 * The Amazon edition prints one shared code in every copy; the BoD edition
 * prints none, so those readers hand over an order number and the coach
 * matches it by hand. Everyone else gets a 30-day trial of the first four
 * modules. The form only asks for what each path needs: showing a "Book Access
 * ID" box to someone who hasn't bought the book is how you lose them.
 */
type AccessSource = 'amazon' | 'bod' | 'trial';

const PATHS: { value: AccessSource; label: string; hint: string }[] = [
  {
    value: 'amazon',
    label: `I have ${BOOK_TITLE}`,
    hint: 'Enter the access ID printed in the book — unlocks everything right away.',
  },
  {
    value: 'bod',
    label: 'I bought it from BoD or a bookshop',
    hint: "That edition has no printed code, so give us your order number and we'll check it by hand.",
  },
  {
    value: 'trial',
    label: "I don't have the book yet",
    hint: 'Free for 30 days: the first four modules, no card needed.',
  },
];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [accessSource, setAccessSource] = useState<AccessSource>('amazon');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [bookId, setBookId] = useState('');
  const [bodOrderNumber, setBodOrderNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  // Preselected from the browser locale, but the user can always change it.
  const [country, setCountry] = useState(guessCountryCode);
  const [ageRange, setAgeRange] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Empty until Cloudflare vouches for the browser — and empty again if the
  // proof expires while the form is being filled in.
  const [turnstileToken, setTurnstileToken] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (accessSource === 'amazon' && !bookId.trim()) {
      setError('Please enter your Book Access ID.');
      return;
    }
    if (accessSource === 'bod' && !bodOrderNumber.trim()) {
      setError('Please enter your BoD order number.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }
    if (!country) {
      setError('Please select your country.');
      return;
    }
    if (!ageRange) {
      setError('Please select your age range.');
      return;
    }
    if (isTurnstileEnabled() && !turnstileToken) {
      setError("Please complete the “I'm not a robot” check just below.");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        accessSource,
        // Send only what this path uses; the other field stays empty.
        bookId: accessSource === 'amazon' ? bookId : '',
        bodOrderNumber: accessSource === 'bod' ? bodOrderNumber : '',
        country,
        ageRange,
        turnstileToken,
      });
      navigate('/my-work');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not register. Is the server running?');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h2>Create an Account</h2>
        <p className="auth-subtitle">Join us and master Python!</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}

          <fieldset className="path-picker">
            <legend>How are you joining?</legend>
            {PATHS.map((path) => (
              <label
                key={path.value}
                className={`path-option${accessSource === path.value ? ' selected' : ''}`}
              >
                <input
                  type="radio"
                  name="accessSource"
                  value={path.value}
                  checked={accessSource === path.value}
                  onChange={() => setAccessSource(path.value)}
                />
                <span className="path-text">
                  <strong>{path.label}</strong>
                  <small>{path.hint}</small>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              placeholder="Enter your full name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {accessSource === 'amazon' && (
            <div className="form-group">
              <label htmlFor="book-id">Book Access ID</label>
              <input
                type="text"
                id="book-id"
                placeholder="Enter ID from your book"
                required
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
              />
              <p className="field-hint">
                It's in the bonus section at the end of the book.
              </p>
            </div>
          )}

          {accessSource === 'bod' && (
            <div className="form-group">
              <label htmlFor="bod-order">BoD order number</label>
              <input
                type="text"
                id="bod-order"
                placeholder="From your order confirmation email"
                required
                value={bodOrderNumber}
                onChange={(e) => setBodOrderNumber(e.target.value)}
              />
              <p className="field-hint">
                You can start straight away with the first four modules — we'll unlock the
                rest by email as soon as we've matched your order, usually within a day.
              </p>
            </div>
          )}

          {accessSource === 'trial' && (
            <p className="field-hint trial-note">
              You'll get 30 days and the first four modules, free. When you're ready,{' '}
              {purchaseUrl() ? (
                <a href={purchaseUrl()} target="_blank" rel="noreferrer">
                  the book
                </a>
              ) : (
                'the book'
              )}{' '}
              unlocks all 97 exercises and a free coaching session — and your progress
              carries over, so nothing you do now is wasted.
            </p>
          )}

          <div className="form-group">
            <label htmlFor="country">Country</label>
            <select
              id="country"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            >
              <option value="">Select your country…</option>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="age-range">Age</label>
            <select
              id="age-range"
              required
              value={ageRange}
              onChange={(e) => setAgeRange(e.target.value)}
            >
              <option value="">Select your age range…</option>
              {AGE_RANGES.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="Create a password (min 8 characters)"
            autoComplete="new-password"
          />
          <PasswordField
            id="confirm-password"
            label="Confirm Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Type your password again"
            autoComplete="new-password"
          />
          <Turnstile onToken={setTurnstileToken} />

          <button type="submit" className="btn-primary full-width" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
