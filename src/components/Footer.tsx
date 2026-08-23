import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, CONTROLLER_LEGAL_NAME, SITE_NAME } from '../data/legal';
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
      {/* The legal name, not the pen name. The footer sits next to the privacy
          and terms links, which is where a visitor looks for who is actually
          behind a site — and where the GDPR expects to find a real person.
          Jane Parker stays on the book: the brand is the pen name, the
          responsibility has a name. */}
      <p className="site-footer-brand">
        {SITE_NAME} — by {CONTROLLER_LEGAL_NAME}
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
