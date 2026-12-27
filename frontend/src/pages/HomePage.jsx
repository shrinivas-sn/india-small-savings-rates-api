import { useState } from 'react';
import { Link } from 'react-router-dom';
import CodeSnippet from '../components/CodeSnippet';
import RateGrid from '../components/RateGrid';
import { longDate } from '../content/site';
import snapshot from '../generated/snapshot.json';

export default function HomePage({ origin }) {
  const { schemes, dates, meta } = snapshot;
  const latest = dates.at(-1);
  const [scheme, setScheme] = useState('ppf');
  const [on, setOn] = useState(latest);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function lookUp(event) {
    event.preventDefault();
    setError('');
    setResult(null);
    try {
      const res = await fetch(`/v1/rates/${scheme}?${new URLSearchParams({ on })}`, { headers: { Accept: 'application/json' } });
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
          <h1>Small savings interest rates of India</h1>
          <p>
            PPF, NSC, Sukanya Samriddhi, Senior Citizens, Kisan Vikas Patra and Post Office deposit rates as JSON. Free, no
            key. The figures are the {meta.counts.dates} selected dates in RBI&apos;s Handbook table, {longDate(dates[0])} to{' '}
            {longDate(latest)}, not every quarter.
          </p>

          <form className="block" onSubmit={lookUp}>
            <h2>Look up a rate</h2>
            <div className="form-row">
              <label className="field field--wide" htmlFor="home-scheme">
                <span>Scheme</span>
                <select id="home-scheme" value={scheme} onChange={(e) => setScheme(e.target.value)}>
                  {schemes.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label className="field" htmlFor="home-on">
                <span>Date</span>
                <input id="home-on" type="date" required value={on} onChange={(e) => setOn(e.target.value)} />
              </label>
              <button type="submit" className="button">Look up</button>
            </div>
            <div aria-live="polite">
              {error && <p className="notice notice--error">{error}</p>}
              {result && (
                <div className="notice">
                  {result.rate !== null ? (
                    <p>
                      <strong>{result.rate} per cent per annum</strong> for {result.name} on {longDate(result.on)}.
                    </p>
                  ) : (
                    <p>
                      <strong>RBI&apos;s table does not give {longDate(result.on)}.</strong>{' '}
                      {result.date_before && `Listed date before: ${longDate(result.date_before)}. `}
                      {result.date_after && `Listed date after: ${longDate(result.date_after)}.`}
                    </p>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Rates on every date in the table</h2>
          <p>Per cent per annum, newest date first. Each column is a date RBI lists; rates between two columns are not known from this table.</p>
          <RateGrid schemes={schemes} dates={dates} />
          <p className="small muted">{meta.attribution}. * Pertains to Kisan Vikas Patra 2014.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Quick start</h2>
          <CodeSnippet label="The schemes and their latest rate in the table" text={`curl "${origin}/v1/schemes"`} />
          <CodeSnippet label="One scheme on one date" text={`curl "${origin}/v1/rates/ppf?on=2026-07-01"`} />
          <p>
            Every parameter is in the <Link to="/docs">API docs</Link>. The <Link to="/guides">Guides</Link> explain past
            dates and gaps.
          </p>
        </div>
      </section>
    </>
  );
}
