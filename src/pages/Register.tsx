import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import '../pages/Login.css';

// Simulated database of valid Book IDs
const VALID_BOOK_IDS = ['PYTHON-BOOK-2026', 'TEST-ID-123'];

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [bookId, setBookId] = useState('');

  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate Book Access ID
    if (!VALID_BOOK_IDS.includes(bookId)) {
      setError('Invalid Book Access ID. Please check your book and try again.');
      return;
    }
    
    setError('');
    login(email);
    navigate('/my-work');
  };
  return (
    <div className="auth-container">
      <div className="glass-panel auth-card">
        <h2>Create an Account</h2>
        <p className="auth-subtitle">Join us and master Python!</p>
        
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div style={{ color: '#ff4d4d', marginBottom: '1rem', fontSize: '0.9rem', backgroundColor: 'rgba(255, 77, 77, 0.1)', padding: '0.5rem', borderRadius: '4px' }}>{error}</div>}
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input type="text" id="name" placeholder="Enter your full name" required />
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
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" placeholder="Create a password" required />
          </div>
          <button type="submit" className="btn-primary full-width">Register</button>
        </form>
        
        <div className="auth-footer">
          <p>Already have an account? <Link to="/login">Login here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Register;
