import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../atoms/Button/Button';
import '../../Navbar.css';

const Header = () => {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-brand">
        <Link to="/">Python for Beginners</Link>
      </div>
      <ul className="navbar-links">
        {isAuthenticated ? (
          <>
            <li><Link to="/my-work">My Work</Link></li>
            <li><Link to="/scores">Scores</Link></li>
            <li><Link to="/cheat-sheet">Cheat Sheet</Link></li>
            <li><Link to="/coaching">Coaching</Link></li>
            {isAdmin && <li><Link to="/admin">📊 Back office</Link></li>}
          </>
        ) : (
          /* Signed-out visitors had no links at all: nothing to explore and no
             way back to the book once they'd scrolled past it. */
          <>
            <li><Link to="/#book">The book</Link></li>
            <li><Link to="/register">Redeem your Book ID</Link></li>
          </>
        )}
      </ul>
      <div className="navbar-auth">
        {isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Link to="/profile" className="navbar-greeting">
              Hi, {user?.name ?? user?.email}
            </Link>
            <Button variant="secondary" onClick={handleLogout}>Logout</Button>
          </div>
        ) : (
          <>
            <Link to="/login" className="btn-secondary">Login</Link>
            <Link to="/register" className="btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Header;
