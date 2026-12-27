import { Link } from 'react-router-dom';
import { GUIDES } from '../content/guidesData';

export default function GuidesPage() {
  return (
    <div className="wrap section">
      <div>
        <h1>Guides</h1>
        <p>Short answers about counting time under the Limitation Act, 1963, each with a request you can run.</p>
      </div>
      {GUIDES.map((g) => (
        <article key={g.id} className="guide-item">
          <h2>
            <Link to={`/guides/${g.id}`}>{g.title}</Link>
          </h2>
          <p>{g.summary}</p>
          <p className="muted small">Updated {g.modified}</p>
        </article>
      ))}
    </div>
  );
}
