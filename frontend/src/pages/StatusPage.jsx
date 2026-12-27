import { longDate } from '../content/site';
import snapshot from '../generated/snapshot.json';

export default function StatusPage() {
  const { meta, dates, schemes } = snapshot;
  return (
    <div className="wrap section">
      <div>
        <h1>Status &amp; coverage</h1>
        <p>
          {meta.counts.schemes} schemes on {meta.counts.dates} dates, {meta.counts.rates} rates. The latest column is the rate on {longDate(dates.at(-1))}. Read on{' '}
          <strong>{longDate(meta.latest_fetched_at)}</strong> from {meta.source_name}.
        </p>
      </div>
      <div className="table-scroll" role="region" aria-label="Schemes covered" tabIndex={0}>
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Id</th>
              <th scope="col">Name as RBI prints it</th>
              <th scope="col" className="num">Latest</th>
            </tr>
          </thead>
          <tbody>
            {schemes.map((s) => (
              <tr key={s.id}>
                <td className="nowrap"><code>{s.id}</code></td>
                <td>{s.name}</td>
                <td className="num">{s.rates.at(-1).rate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section>
        <h2>Dates covered</h2>
        <p>{dates.map(longDate).join(', ')}.</p>
        <h2>Left out</h2>
        <p>National Savings Scheme 1992, NSC IX issue and Indira Vikas Patra are in the table with dashes only, so they have no rates here.</p>
        <h2>Known gaps</h2>
        <ul className="plain">
          {meta.caveats.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </section>
    </div>
  );
}
