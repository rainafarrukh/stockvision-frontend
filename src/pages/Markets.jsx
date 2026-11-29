import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Term } from '../glossary';

export const HORIZONS = [
  ['1_day', '1 day'],
  ['1_week', '1 week'],
  ['2_weeks', '2 weeks'],
  ['3_weeks', '3 weeks'],
  ['4_weeks', '4 weeks'],
];
export const signalColor = (label) =>
  label === 'Leaning up' ? 'var(--green)' : label === 'Leaning down' ? 'var(--red)' : 'var(--text3)';
// Every prediction is Up or Down by the sign of its expected change; "strong" ones (Leaning up/down) were right about 6 times in 10
export const direction = (change, signal) => ({
  text: change > 0 ? 'Up' : change < 0 ? 'Down' : 'No change',
  color: change > 0 ? 'var(--green)' : change < 0 ? 'var(--red)' : 'var(--text3)',
  strong: signal !== 'No clear signal',
});

export default function Markets({ setPage, setSelectedStock }) {
  const [horizon, setHorizon] = useState('1_week');
  const [label, setLabel] = useState('');
  const [text, setText] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setData(null);
    api(`/signals?horizon=${horizon}&limit=600`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [horizon]);

  const rows = [...(data?.stocks || [])]
    .sort((a, b) => a.ticker.localeCompare(b.ticker))
    .filter(
      (s) =>
        (!label || direction(s.change_pct).text === label) &&
        (!text || s.ticker.includes(text.toUpperCase()) || (s.name || '').toLowerCase().includes(text.toLowerCase())),
    );

  const btn = (on) => ({
    ...styles.badge,
    cursor: 'pointer',
    background: on ? 'rgba(0,207,255,0.12)' : 'none',
    color: on ? 'var(--accent)' : 'var(--text2)',
    border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
  });

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.label}>MARKET OVERVIEW {data && `· SIGNALS AS OF ${data.as_of}`}</div>
          <h1 style={styles.h1}>Today's signal for every stock</h1>
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Filter by ticker or name"
          style={{
            ...styles.badge,
            padding: '8px 12px',
            width: 220,
            background: 'var(--bg4)',
            border: '1px solid var(--border2)',
            color: 'var(--text)',
            outline: 'none',
          }}
        />
      </div>

      {/* Horizon + signal filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {HORIZONS.map(([h, name]) => (
          <button key={h} onClick={() => setHorizon(h)} style={btn(horizon === h)}>
            {name}
          </button>
        ))}
        <span style={{ width: 16 }} />
        {['', 'Up', 'Down'].map((l) => (
          <button key={l} onClick={() => setLabel(l)} style={btn(label === l)}>
            {l ? `Going ${l.toLowerCase()}` : 'All'}
            {data && l ? ` (${data.stocks.filter((s) => direction(s.change_pct).text === l).length})` : ''}
          </button>
        ))}
      </div>

      {error && <div style={{ color: 'var(--red)', marginBottom: 16 }}>{error}</div>}

      {/* Table */}
      <div style={styles.table}>
        <div style={styles.tableHead}>
          <span style={{ width: 80 }}>TICKER</span>
          <span style={{ flex: 1 }}>NAME</span>
          <span style={{ width: 120 }}>PRICE TODAY</span>
          <span style={{ width: 140 }}>
            <Term name="Predicted price" label="PREDICTED PRICE" />
          </span>
          <span style={{ width: 110 }}>
            <Term name="Expected change" label="EXPECTED" />
          </span>
          <span style={{ width: 170 }}>
            <Term name="Likely range" label="LIKELY RANGE" />
          </span>
        </div>

        {!data && !error && (
          <div style={{ ...styles.tableRow, color: 'var(--text3)', cursor: 'default' }}>Loading...</div>
        )}
        {rows.map((s) => (
          <div
            key={s.ticker}
            onClick={() => {
              setSelectedStock(s.ticker);
              setPage('stockdetail');
            }}
            style={styles.tableRow}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg3)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
          >
            <span
              style={{ width: 80, fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}
            >
              {s.ticker}
            </span>
            <span style={{ flex: 1, fontSize: 13 }}>{s.name}</span>
            <span style={{ width: 120, fontFamily: 'var(--mono)', fontSize: 13 }}>${s.current_close.toFixed(2)}</span>
            <span style={{ width: 140, fontFamily: 'var(--mono)', fontSize: 13 }}>${s.predicted_close.toFixed(2)}</span>
            <span
              style={{
                width: 110,
                fontFamily: 'var(--mono)',
                fontSize: 12,
                color: s.change_pct === 0 ? 'var(--text3)' : s.change_pct > 0 ? 'var(--green)' : 'var(--red)',
                fontWeight: s.signal === 'No clear signal' ? 400 : 700,
              }}
            >
              {s.signal === 'Leaning up' ? '▲ ' : s.signal === 'Leaning down' ? '▼ ' : ''}
              {s.change_pct > 0 ? '+' : ''}
              {s.change_pct.toFixed(Math.abs(s.change_pct) < 0.001 ? 5 : Math.abs(s.change_pct) < 0.1 ? 3 : 2)}%
            </span>
            <span style={{ width: 170, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>
              ${s.low.toFixed(2)} to ${s.high.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      {data && <div style={{ ...styles.label, marginTop: 16, lineHeight: 1.5, letterSpacing: 0 }}>{data.note}</div>}
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label: { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  h1: { fontSize: 24, fontWeight: 700, fontFamily: 'var(--display)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  table: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 },
  tableHead: {
    display: 'flex',
    alignItems: 'center',
    padding: '12px 20px',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--mono)',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.08em',
  },
  tableRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px 20px',
    borderBottom: '1px solid var(--border)',
    cursor: 'pointer',
    transition: 'background 0.1s',
  },
  badge: { borderRadius: 4, padding: '3px 8px', fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600 },
};
