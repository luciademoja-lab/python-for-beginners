import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookPromo } from '../components/BookPromo';
import { Reviews } from '../components/Reviews';
import { NextStepBanner } from '../components/NextStepBanner';
import { ACCESS_ID_LOCATION, purchaseUrl } from '../data/book';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <header className="hero-section text-center">
        <h1 className="gradient-text">Master Python, One Line at a Time</h1>
        <p className="subtitle">
          Interactive, engaging, and practical lessons designed specifically for beginners.
          Start your coding journey today!
        </p>

        {isAuthenticated ? (
          <div className="hero-cta">
            <Link to="/my-work" className="btn-primary large-btn">Continue learning</Link>
            <Link to="/coaching" className="btn-secondary large-btn">Book a coaching session</Link>
          </div>
        ) : (
          <>
            <div className="hero-cta">
              {/* Sign-up is the way in for everyone now: the book code goes in
                  the form itself, and anyone without it can still start free. */}
              <Link to="/register" className="btn-primary large-btn">
                I have the book — let me in
              </Link>
              {purchaseUrl() ? (
                <a
                  href={purchaseUrl()}
                  className="btn-secondary large-btn"
                  target="_blank"
                  rel="noreferrer"
                >
                  Get the book
                </a>
              ) : (
                <Link to="/login" className="btn-secondary large-btn">
                  I already have an account
                </Link>
              )}
            </div>
            {/* Said here, before the sign-up form asks for it. */}
            <p className="hero-note">
              Got the book? {ACCESS_ID_LOCATION}
            </p>
          </>
        )}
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

      {/* Visitors who haven't signed in are the ones who need to know what the
          book is, what comes with it, and where the access ID comes from. */}
      {!isAuthenticated && <BookPromo />}

      {/* Renders nothing until there are enough approved reviews. */}
      <Reviews />

      {/* Last on the page on purpose: the only link that sends a visitor
          somewhere else sits below everything that pays for this one. */}
      <NextStepBanner />
    </div>
  );
};

export default Home;
