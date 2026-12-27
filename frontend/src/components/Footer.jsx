import { Link } from 'react-router-dom';
import identity from '../content/identity.json';
import { ATTRIBUTION } from '../content/site';

export default function Footer() {
  const { person, project } = identity;
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-meta">
          <p>
            Built by <a href={person.url} rel="noopener noreferrer">{person.name}</a>
          </p>
          <p>Rates: {ATTRIBUTION}. Not financial advice.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/about">About &amp; contact</Link>
          <a href={project.repo} target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
