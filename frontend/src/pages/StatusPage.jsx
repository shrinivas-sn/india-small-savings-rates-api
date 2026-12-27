import snapshot from '../generated/snapshot.json';
import { SOURCE_URL } from '../content/site';

export default function StatusPage() {
  const { meta, parts, amendments } = snapshot;
  return (
    <div className="wrap section">
      <div>
        <h1>Status &amp; coverage</h1>
        <p>
          {meta.counts.articles} articles, {meta.counts.entries} separate periods (some articles have parts). Read on{' '}
          <strong>{meta.latest_fetched_at}</strong> from the{' '}
          <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">High Court of Tripura copy of the Act</a>.
        </p>
      </div>
      <div className="table-scroll" role="region" aria-label="Parts of the Schedule" tabIndex={0}>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Division</th>
              <th scope="col">Part</th>
              <th scope="col">Articles</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.from}>
                <td>{p.division}</td>
                <td>{p.part || 'No parts'}</td>
                <td className="nowrap">{p.from} to {p.to}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section>
        <h2>Amendments footnoted in the source</h2>
        <ul className="plain">
          {amendments.map((a) => (
            <li key={a.article}>Article {a.article}: {a.notes.join(' ')}</li>
          ))}
        </ul>
        <h2>Known gaps</h2>
        <ul className="plain">
          {meta.caveats.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </section>
    </div>
  );
}
