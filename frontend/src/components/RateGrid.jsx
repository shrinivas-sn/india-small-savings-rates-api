import { longDate } from '../content/site';

// Every scheme on every date in the table. Scrolls sideways on narrow screens.
export default function RateGrid({ schemes, dates }) {
  return (
    <div className="table-scroll rate-grid" role="region" aria-label="Rates on every date in the table" tabIndex={0}>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Scheme</th>
            {dates.map((d) => <th key={d} scope="col" className="num">{longDate(d)}</th>)}
          </tr>
        </thead>
        <tbody>
          {schemes.map((s) => (
            <tr key={s.id}>
              <th scope="row">{s.name}</th>
              {s.rates.map((r) => <td key={r.date} className="num">{r.rate}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
