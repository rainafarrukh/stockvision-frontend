import React, { Fragment, useEffect, useState } from 'react';
import { api } from '../api';
import { Term } from '../glossary';

const GROUPS = ['More likely to beat the market', 'In the middle', 'Less likely to beat the market'];
const sign = (v) => `${v >= 0 ? '+' : ''}${Number(v).toFixed(1)}%`;
const money = (v) => `$${Math.round(v).toLocaleString()}`;

export default function Ranking({ setPage, setSelectedStock }) {
  const [data, setData] = useState(null);
  const [sim, setSim] = useState(null);
  const [group, setGroup] = useState('');
  const [text, setText] = useState('');
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/ranking?limit=600')
      .then(setData)
      .catch((err) => setError(err.message));
    api('/simulator/ranking')
      .then(setSim)
      .catch(() => {});
  }, []);

  if (error)
    return (
      <div style={styles.page}>
        <div style={{ color: 'var(--red)' }}>{error}</div>
      </div>
    );
  if (!data)
    return (
      <div style={styles.page}>
        <div style={styles.label}>LOADING THE RANKING...</div>
      </div>
    );

  const rows = data.stocks.filter(
    (s) =>
      (!group || s.group === group) &&
      (!text || s.ticker.includes(text.toUpperCase()) || (s.name || '').toLowerCase().includes(text.toLowerCase())),
  );

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
        <div>
          <div style={styles.label}>
            1-YEAR RANKING · AS OF {data.as_of} · {data.stocks_ranked} S&P 500 STOCKS
          </div>
          <h1 style={styles.h1}>Which stocks are most likely to beat the market over the next year</h1>
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Filter by ticker or name"
          style={styles.input}
        />
      </div>

      {/* Has it worked before? */}
      {sim && (
        <div style={{ ...styles.card, marginBottom: 20, fontSize: 14, lineHeight: 1.6 }}>
          Buying the top 20 every January since {sim.years[0].year} with {money(sim.top20.initial_cash)} would have
          grown to <b style={{ color: 'var(--green)' }}>{money(sim.top20.final_value)}</b>.
        </div>
      )}

      {/* Group filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {['', ...GROUPS].map((g) => (
          <button key={g} onClick={() => setGroup(g)} style={styles.btn(group === g)}>
            {g || 'All'}
          </button>
        ))}
      </div>

      {/* The list, best first */}
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>
              {[
                'RANK',
                'STOCK',
                'GROUP',
                <Term name="Vs the market" label="VS THE MARKET" />,
                <Term name="Likely range (1 year)" label="LIKELY RANGE (8 IN 10)" />,
                <Term name="If the market falls 10%" label="IF MARKET FALLS 10%" />,
              ].map((c, i) => (
                <th key={i} style={styles.th}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <Fragment key={s.ticker}>
                <tr onClick={() => setOpen(open === s.ticker ? null : s.ticker)} style={{ cursor: 'pointer' }}>
                  <td style={styles.td}>#{s.rank}</td>
                  <td style={styles.td}>
                    <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{s.ticker}</span>{' '}
                    <span style={{ color: 'var(--text3)' }}>{s.name}</span>
                  </td>
                  <td style={styles.td}>{s.group}</td>
                  <td style={{ ...styles.td, color: s.vs_market_pct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                    {sign(s.vs_market_pct)}
                  </td>
                  <td style={styles.td}>
                    {sign(s.likely_range.low_pct)} to {sign(s.likely_range.high_pct)}
                  </td>
                  <td style={styles.td}>{sign(s.if_market_falls_10_pct)}</td>
                </tr>
                {open === s.ticker && (
                  <tr>
                    <td colSpan={6} style={{ ...styles.td, background: 'var(--bg3)' }}>
                      <div style={styles.label}>WHY</div>
                      <ul style={{ margin: '8px 0 10px 18px', lineHeight: 1.7, color: 'var(--text2)' }}>
                        {s.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                      <button
                        onClick={() => {
                          setSelectedStock(s.ticker);
                          setPage('predictions');
                        }}
                        style={styles.btn(true)}
                      >
                        See all of {s.ticker}'s predictions →
                      </button>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
        <div style={styles.note}>Click a stock to see why it's ranked there. {data.notes.join(' ')}</div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label: { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  h1: { fontSize: 22, fontWeight: 700, fontFamily: 'var(--display)' },
  card: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '7px 0',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--mono)',
    fontSize: 12,
  },
  note: { fontSize: 12, color: 'var(--text3)', marginTop: 12, lineHeight: 1.5 },
  input: {
    width: 240,
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '8px 12px',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--text)',
    outline: 'none',
  },
  btn: (on) => ({
    padding: '7px 14px',
    border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 6,
    fontFamily: 'var(--mono)',
    fontSize: 11,
    cursor: 'pointer',
    background: on ? 'rgba(0,207,255,0.12)' : 'none',
    color: on ? 'var(--accent)' : 'var(--text2)',
  }),
  table: { width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: 12 },
  th: {
    textAlign: 'left',
    padding: '8px 10px',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.08em',
    borderBottom: '1px solid var(--border)',
  },
  td: { padding: '9px 10px', borderBottom: '1px solid var(--border)', verticalAlign: 'top' },
};
