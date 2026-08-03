import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ApiError, api } from '../api/client';
import './Legal.css';

/** Landing page for the link in the verification email: /verify-email?token=… */
const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  // A missing token is knowable before any effect runs, so it is the initial
  // state rather than something set from inside one.
  const [state, setState] = useState<'working' | 'done' | 'failed'>(
    token ? 'working' : 'failed',
  );
  const [message, setMessage] = useState(
    token ? '' : 'This page needs the link from your confirmation email.',
  );
  // React mounts effects twice in development; without this the token would be
  // posted twice.
  const attempted = useRef(false);

  useEffect(() => {
    if (!token || attempted.current) return;
    attempted.current = true;

    api
      .post('/api/auth/verify-email', { token })
      .then(() => setState('done'))
      .catch((err) => {
        setState('failed');
        setMessage(
          err instanceof ApiError
            ? err.message
            : 'Could not confirm your email. Please try again.',
        );
      });
  }, [token]);

  return (
    <div className="legal-page">
      <article className="glass-panel legal-card">
        {state === 'working' && <h1>Confirming your email…</h1>}

        {state === 'done' && (
          <>
            <h1>Email confirmed</h1>
            <p>
              Thank you. You'll now receive booking confirmations and the Zoom link for your
              coaching sessions at this address.
            </p>
            <p><Link to="/my-work">Back to your exercises</Link></p>
          </>
        )}

        {state === 'failed' && (
          <>
            <h1>We couldn't confirm that</h1>
            <p>{message}</p>
            <p>
              The link may have expired. Open your{' '}
              <Link to="/profile">profile page</Link> and ask for a new one.
            </p>
          </>
        )}
      </article>
    </div>
  );
};

export default VerifyEmail;
