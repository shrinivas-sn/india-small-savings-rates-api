import { useState } from 'react';
import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import snapshot from '../generated/snapshot.json';

export default function HomePage({ origin }) {
  const { common } = snapshot;
  const [article, setArticle] = useState('54');
  const [sub, setSub] = useState('');
  const [start, setStart] = useState('2025-03-10');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function estimate(event) {
    event.preventDefault();
    setError('');
    setResult(null);
    const params = new URLSearchParams({ article, start, ...(sub && { sub }) });
    try {
      const res = await fetch(`/v1/deadline?${params}`, { headers: { Accept: 'application/json' } });
      const body = await res.json();
      if (res.ok) setResult(body.data);
      else setError(body.error.message);
    } catch {
      setError('The request did not reach the server. Try again.');
    }
  }

  return (
    <>
      <section className="section">
        <div className="wrap">
          <h1>Limitation periods under the Limitation Act, 1963</h1>
          <p>
            All 137 articles of the Schedule as JSON: what each covers, the period and the event that starts it. Free, no
            key. Results are estimates, not legal advice.
          </p>

          <form className="block" onSubmit={estimate}>
            <h2>Estimate a last date</h2>
            <div className="form-row">
              <label className="field" htmlFor="home-article">
                <span>Article (1 to 137)</span>
                <input id="home-article" inputMode="numeric" value={article} onChange={(e) => setArticle(e.target.value)} />
              </label>
              <label className="field" htmlFor="home-sub">
                <span>Part, if any (a, b)</span>
                <input id="home-sub" value={sub} onChange={(e) => setSub(e.target.value)} />
              </label>
              <label className="field" htmlFor="home-start">
                <span>Date time starts</span>
                <input id="home-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
              </label>
              <button type="submit" className="button">Estimate</button>
            </div>
            <div aria-live="polite">
              {error && <p className="notice notice--error">{error}</p>}
              {result && (
                <div className="notice">
                  <p>
                    <strong>Estimated last day: {result.last_day} ({result.last_day_weekday})</strong>
                  </p>
                  <p>Article {result.ref}: {result.period.text}. Time starts: {result.time_begins}</p>
                  <ul className="plain">
                    {result.warnings.map((w) => <li key={w}>{w}</li>)}
                  </ul>
                </div>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Articles people look up often</h2>
          <div className="table-scroll table-scroll--wide" role="region" aria-label="Common articles" tabIndex={0}>
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Article</th>
                  <th scope="col">In plain words</th>
                  <th scope="col">Period</th>
                  <th scope="col">Time starts (Act text)</th>
                </tr>
              </thead>
              <tbody>
                {common.map((row) => (
                  <tr key={row.ref}>
                    <td className="nowrap">{row.ref}</td>
                    <td>{row.note}</td>
                    <td className="nowrap">{row.period}</td>
                    <td>{row.from}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Quick start</h2>
          <CodeSnippet label="Search the Schedule" text={`curl "${origin}/v1/search?q=money+lent"`} />
          <CodeSnippet label="One article" text={`curl "${origin}/v1/articles/116"`} />
          <p>
            Every parameter is in the <Link to="/docs">API docs</Link>. Read how to count days in the{' '}
            <Link to="/guides">Guides</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
