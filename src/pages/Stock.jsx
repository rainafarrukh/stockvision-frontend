import React, { useState } from 'react';
import { api } from '../api';
import StockDetail from './StockDetail';
import Predictions from './Predictions';

// One page per stock: search, then two tabs (Overview and Predictions)
export default function Stock({ stock, setStock, page, setPage }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const search = async () => {
    setError('');
    if (!query.trim()) return;
    try {
      setResults((await api(`/search?q=${encodeURIComponent(query.trim())}`)).results);
    } catch (err) {
      setError(err.message);
    }
  };

  const open = (t) => {
    setResults([]);
    setQuery('');
    setStock(t);
  };

  const tab = (id, label) => (
    <button
      onClick={() => setPage(id)}
      style={{
        ...styles.tab,
        color: page === id ? 'var(--accent)' : 'var(--text2)',
        borderBottom: `2px solid ${page === id ? 'var(--accent)' : 'transparent'}`,
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={styles.page}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border)' }}>
          {tab('stockdetail', 'Overview')}
          {tab('predictions', 'Predictions & Profit Simulator')}
        </div>
        <div style={{ position: 'relative', width: 420 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search()}
              placeholder="Search any US stock by name or ticker"
              style={styles.input}
            />
            <button onClick={search} style={styles.btn}>
              Search
            </button>
          </div>
          {error && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 6 }}>{error}</div>}
          {results.length > 0 && (
            <div style={styles.results}>
              {results.map((r) => (
                <div key={r.ticker} onClick={() => open(r.ticker)} style={styles.result}>
                  <span style={{ color: 'var(--accent)' }}>{r.ticker}</span>
                  <span style={{ color: 'var(--text2)', fontSize: 11 }}>
                    {r.name}
                    {!r.tracked && ' (new)'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {page === 'predictions' ? <Predictions stock={stock} setPage={setPage} /> : <StockDetail stock={stock} />}
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  tab: {
    background: 'none',
    border: 'none',
    padding: '10px 16px',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    cursor: 'pointer',
    marginBottom: -1,
  },
  input: {
    flex: 1,
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '8px 12px',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--text)',
    outline: 'none',
  },
  btn: {
    padding: '7px 14px',
    border: '1px solid var(--accent)',
    borderRadius: 6,
    fontFamily: 'var(--mono)',
    fontSize: 11,
    cursor: 'pointer',
    background: 'none',
    color: 'var(--accent)',
  },
  results: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    zIndex: 10,
  },
  result: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 12px',
    cursor: 'pointer',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--mono)',
    fontSize: 12,
  },
};
