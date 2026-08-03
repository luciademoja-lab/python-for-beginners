import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './NotFound.css';

/**
 * Catch-all route. Without it a mistyped or outdated URL renders a blank page,
 * which reads as "this site is broken" rather than "that address is wrong".
 */
const NotFound = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="notfound-container">
      <div className="glass-panel notfound-card">
        <p className="notfound-code" aria-hidden="true">404</p>
        <h1>This page doesn't exist</h1>
        <p className="notfound-text">
          The address might be mistyped, or the page may have moved. Nothing is broken —
          you just took a wrong turn.
        </p>

        <div className="notfound-actions">
          <Link to="/" className="btn-primary">Back to the home page</Link>
          {isAuthenticated ? (
            <Link to="/my-work" className="btn-secondary">Continue learning</Link>
          ) : (
            <Link to="/login" className="btn-secondary">Log in</Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotFound;
