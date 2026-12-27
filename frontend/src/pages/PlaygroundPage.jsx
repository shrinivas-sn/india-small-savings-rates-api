import { useState } from 'react';
import CodeSnippet from '../components/CodeSnippet';
import JsonViewer from '../components/JsonViewer';

const PRESETS = [
  ['Deadline, article 54', '/v1/deadline?article=54&start=2025-03-10'],
  ['Civil appeal to High Court', '/v1/deadline?article=116&sub=a&start=2025-01-01'],
  ['Search: money lent', '/v1/search?q=money+lent'],
  ['Article 65', '/v1/articles/65'],
  ['All appeals', '/v1/articles?division=appeals'],
  ['Source and caveats', '/v1/meta'],
];

export default function PlaygroundPage({ origin }) {
  const [path, setPath] = useState('/v1/search?q=specific+performance');
  const [lastPath, setLastPath] = useState('/v1/search?q=specific+performance');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  async function runQuery(next) {
    if (!next.startsWith('/v1/')) {
      setError('The path must start with /v1/');
      return;
    }
    setLoading(true);
    setError(null);
    setPath(next);
    setLastPath(next);
    try {
      const res = await fetch(next, { headers: { Accept: 'application/json' } });
      const data = await res.json();
      setResponse(data);
      if (!res.ok) setError(`HTTP ${res.status}: ${data?.error?.message || 'Request failed'}`);
    } catch (err) {
      setError(`Network error: ${err.message}`);
      setResponse(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="wrap section">
      <div>
        <h1>API playground</h1>
        <p>Run real GET requests against this deployment and read the JSON it returns.</p>
      </div>
      <div className="action-row" aria-label="Quick presets">
        {PRESETS.map(([label, preset]) => (
          <button key={preset} type="button" className="text-button" onClick={() => runQuery(preset)} disabled={loading}>
            {label}
          </button>
        ))}
      </div>
      <form
        className="form-row"
        onSubmit={(e) => {
          e.preventDefault();
          runQuery(path.trim());
        }}
      >
        <label className="field field--wide" htmlFor="pg-path">
          <span>Request path</span>
          <input id="pg-path" value={path} onChange={(e) => setPath(e.target.value)} />
        </label>
        <button type="submit" className="button" disabled={loading}>
          {loading ? 'Loading...' : 'Send request'}
        </button>
      </form>
      <CodeSnippet label="curl" text={`curl "${origin}${lastPath}"`} />
      {error && <p className="notice notice--error" role="alert">{error}</p>}
      {response && <JsonViewer label={`Response (${lastPath})`} data={response} />}
    </div>
  );
}
