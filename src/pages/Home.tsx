import { Link } from 'react-router-dom';
import { Reviews } from '../components/Reviews';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <header className="hero-section text-center">
        <h1 className="gradient-text">Master Python, One Line at a Time</h1>
        <p className="subtitle">
          Interactive, engaging, and practical lessons designed specifically for beginners. 
          Start your coding journey today!
        </p>
        <div className="hero-cta">
          <Link to="/register" className="btn-primary large-btn">Start Learning for Free</Link>
          <Link to="/login" className="btn-secondary large-btn">I already have an account</Link>
        </div>
      </header>

      <section className="features-section">
        <div className="feature-card glass-panel">
          <h3>Interactive Code Editor</h3>
          <p>Write and run code directly in your browser. No setup required!</p>
        </div>
        <div className="feature-card glass-panel">
          <h3>Track Your Progress</h3>
          <p>Earn points for every challenge you solve and climb the leaderboard.</p>
        </div>
        <div className="feature-card glass-panel">
          <h3>Real-world Projects</h3>
          <p>Build applications you can show off to friends and future employers.</p>
        </div>
      </section>

      {/* Renders nothing until there are enough approved reviews. */}
      <Reviews />
    </div>
  );
};

export default Home;
