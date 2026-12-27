import { Link, useParams } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import { GUIDES } from '../content/guidesData';
import NotFoundPage from './NotFoundPage';

export default function GuideDetailPage({ origin }) {
  const { slug } = useParams();
  const guide = GUIDES.find((g) => g.id === slug);
  if (!guide) return <NotFoundPage />;

  return (
    <article className="wrap section">
      <p className="small">
        <Link to="/guides">&larr; All guides</Link>
      </p>
      <h1>{guide.title}</h1>
      <p className="muted small">Last updated: {guide.modified}</p>
      <p>{guide.summary}</p>
      {guide.sections.map((s) => (
        <section key={s.heading} className="block">
          <h2>{s.heading}</h2>
          <p>{s.body}</p>
        </section>
      ))}
      <section className="block">
        <h2>Try this query</h2>
        <CodeSnippet label="curl" text={`curl "${origin}${guide.sample}"`} />
      </section>
    </article>
  );
}
