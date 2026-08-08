import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, api } from '../api/client';
import { BOOK_TITLE } from '../data/book';
import './Legal.css';

interface RedeemQuestion {
  question: string;
  required: boolean;
}

/**
 * Where a reader turns their copy of the book into a personal access code.
 *
 * Amazon ships identical copies, so a unique code cannot be printed in each
 * one. The book carries a link here instead; the question — answerable in
 * seconds by anyone actually holding the book — is checked server-side, and
 * the code arrives by email so the address is known to be reachable.
 */
const Redeem = () => {
  const [config, setConfig] = useState<RedeemQuestion | null>(null);
  const [email, setEmail] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<RedeemQuestion>('/api/redeem')
      .then(setConfig)
      .catch(() => setConfig({ question: '', required: false }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (config?.required && !answer.trim()) {
      setError('Please answer the question from the book.');
      return;
    }
    setSubmitting(true);
    try {
      const resp = await api.post<{ message: string }>('/api/redeem', {
        email: email.trim(),
        answer: answer.trim(),
      });
      setSent(resp.message);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not send your code. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="legal-page">
      <article className="glass-panel legal-card">
        <h1>Get your Book Access ID</h1>
        <p>
          You've got <em>{BOOK_TITLE}</em> — here's how you unlock the 97 interactive
          exercises and your free 1:1 coaching session.
        </p>

        {sent ? (
          <>
            <div className="auth-success">{sent}</div>
            <p>
              The code works for one account. Once it arrives,{' '}
              <Link to="/register">create your account</Link>.
            </p>
            <p className="field-hint">
              Nothing after a few minutes? Check your spam folder before asking again.
            </p>
          </>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="auth-error">{error}</div>}

            <div className="form-group">
              <label htmlFor="redeem-email">Your email address</label>
              <input
                type="email"
                id="redeem-email"
                placeholder="Where should we send your code?"
                required
                value={email}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {config?.required && (
              <div className="form-group">
                <label htmlFor="redeem-answer">{config.question}</label>
                <input
                  type="text"
                  id="redeem-answer"
                  placeholder="Your answer"
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
                <p className="field-hint">
                  Capital letters and punctuation don't matter.
                </p>
              </div>
            )}

            <button type="submit" className="btn-primary full-width" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send me my access ID'}
            </button>
          </form>
        )}

        <p className="legal-footer-link">
          Already have a code? <Link to="/register">Create your account</Link>.
        </p>
      </article>
    </div>
  );
};

export default Redeem;
