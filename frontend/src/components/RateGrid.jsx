// Every scheme on every date in the table, newest date first so the latest rates show without scrolling.
const SHORT = { '01': 'Jan', '04': 'Apr', '07': 'Jul', 10: 'Oct' };

export default function RateGrid({ schemes, dates }) {
  return (
    <div className="table-scroll rate-grid" role="region" aria-label="Rates on every date in the table" tabIndex={0}>
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Scheme</th>
            {dates.toReversed().map((d) => {
              const [year, month] = d.split('-');
              return <th key={d} scope="col" className="num">1 {SHORT[month]}<br />{year}</th>;
            })}
          </tr>
        </thead>
        <tbody>
          {schemes.map((s) => (
            <tr key={s.id}>
              <th scope="row">{s.name}</th>
              {s.rates.toReversed().map((r) => <td key={r.date} className="num">{r.rate}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
