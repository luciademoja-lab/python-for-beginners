import { Link } from 'react-router-dom';
import { BRAND_NAME, CONTACT_EMAIL, SITE_NAME } from '../data/legal';
import './Footer.css';

/**
 * Site footer.
 *
 * Its real job is to make the legal pages reachable from everywhere: a privacy
 * policy nobody can find is the same as not having one, and Stripe expects the
 * links to be present on the site.
 */
export const Footer = () => (
  <footer className="site-footer">
    <div className="site-footer-inner">
      <p className="site-footer-brand">
        {SITE_NAME} — by {BRAND_NAME}
      </p>
      <nav className="site-footer-links" aria-label="Footer">
        <Link to="/privacy">Privacy Policy</Link>
        <Link to="/terms">Terms of Service</Link>
        <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a>
      </nav>
    </div>
  </footer>
);

export default Footer;
