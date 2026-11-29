import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ResponsiveContainer } from 'recharts';
import { api } from '../api';
import { Term } from '../glossary';
import { direction } from './Markets';

// Rows whose label has a plain-language explanation
const TERMS = {
  '52-week high': '52W High',
  '52-week low': '52W Low',
  'How jumpy (yearly)': 'How jumpy',
  'Market cap': 'Mkt Cap',
  'P/E': 'P/E',
  'Next week signal': 'Signal',
  '1-year rank': '1-year rank',
  'News mood (last 7 days)': 'News mood',
};
const COLORS = ['var(--accent)', 'var(--purple)', 'var(--yellow)', 'var(--green)'];
const sign = (v) => (v == null ? 'N/A' : `${v >= 0 ? '+' : ''}${Number(v).toFixed(2)}%`);
const money = (v) => (v == null ? 'N/A' : `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })}`);
const big = (v) => (v == null ? 'N/A' : v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : `$${(v / 1e9).toFixed(1)}B`);

export default function Compare() {
  const [tickers, setTickers] = useState(['AAPL', 'MSFT']);
  const [typed, setTyped] = useState('');
  const [period, setPeriod] = useState('1Y');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (tickers.length < 2) {
      setData(null);
      return;
    }
    api(`/compare?tickers=${tickers.join(',')}&period=${period}`)
      .then(setData)
      .catch((err) => {
        setData(null);
        setError(err.message);
      });
  }, [tickers, period]);

  const add = () => {
    const t = typed.trim().toUpperCase();
    if (!t || tickers.includes(t)) return;
    if (tickers.length >= 4) {
      setError('You can compare up to 4 stocks.');
      return;
    }
    setTickers([...tickers, t]);
    setTyped('');
  };

  // One row per date with every stock's % change, so they share one chart
  const byDate = {};
  for (const s of data?.stocks || [])
    for (const p of s.chart) (byDate[p.date] = byDate[p.date] || { date: p.date })[s.ticker] = p.change_pct;
  const chart = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));

  const rows = [
    ['Price', (s) => money(s.price.close)],
    ['Today', (s) => sign(s.price.change_pct)],
    [`Change over ${period}`, (s) => sign(s.price.period_change_pct)],
    ['52-week high', (s) => money(s.key_numbers.week52_high)],
    ['52-week low', (s) => money(s.key_numbers.week52_low)],
    ['How jumpy (yearly)', (s) => (s.key_numbers.volatility_pct == null ? 'N/A' : `${s.key_numbers.volatility_pct}%`)],
    ['Market cap', (s) => big(s.key_numbers.market_cap)],
    ['P/E', (s) => s.key_numbers.pe_ratio?.toFixed?.(1) ?? 'N/A'],
    [
      'Next week signal',
      (s) =>
        s.signal
          ? ((d) => (
              <span style={{ color: d.color, fontWeight: d.strong ? 700 : 400 }}>
                {d.text}
                {d.strong && ` · ${s.signal.confidence_pct}%`}
              </span>
            ))(direction(s.signal.change_pct, s.signal.label))
          : 'N/A',
    ],
    ['1-year rank', (s) => (s.ranking ? `#${s.ranking.rank} of ${s.ranking.of}` : 'Not ranked')],
    [
      'News mood (last 7 days)',
      (s) => (s.news.mood ? `${s.news.mood} (${s.news.articles_last_7_days} articles)` : 'No news'),
    ],
  ];

  return (
    <div style={styles.page}>
      <div style={{ marginBottom: 20 }}>
        <div style={styles.label}>COMPARE {data && `· AS OF ${data.as_of}`}</div>
        <h1 style={styles.h1}>Compare 2 to 4 stocks side by side</h1>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        {tickers.map((t, i) => (
          <span key={t} style={{ ...styles.chip, borderColor: COLORS[i], color: COLORS[i] }}>
            {t}{' '}
            <span
              onClick={() => setTickers(tickers.filter((x) => x !== t))}
              style={{ cursor: 'pointer', marginLeft: 6 }}
            >
              ×
            </span>
          </span>
        ))}
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add a ticker"
          style={styles.input}
        />
        <button onClick={add} style={styles.btn(true)}>
          Add
        </button>
        <span style={{ width: 16 }} />
        {['1W', '1M', '3M', '1Y'].map((p) => (
          <button key={p} onClick={() => setPeriod(p)} style={styles.btn(period === p)}>
            {p}
          </button>
        ))}
      </div>

      {error && <div style={{ color: 'var(--red)', marginBottom: 16 }}>{error}</div>}
      {tickers.length < 2 && <div style={styles.note}>Add at least 2 stocks to compare.</div>}
      {!data && !error && tickers.length >= 2 && <div style={styles.label}>LOADING...</div>}

      {data && (
        <>
          <div style={styles.card}>
            <div style={styles.label}>PRICE CHANGE OVER {period} (EVERY STOCK STARTS AT 0%)</div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }}
                  minTickGap={30}
                />
                <YAxis
                  tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip contentStyle={styles.tip} formatter={(v) => sign(v)} />
                <Legend />
                {data.stocks.map((s, i) => (
                  <Line key={s.ticker} dataKey={s.ticker} stroke={COLORS[i]} strokeWidth={2} dot={false} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={{ ...styles.card, marginTop: 16 }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th} />
                  {data.stocks.map((s, i) => (
                    <th key={s.ticker} style={{ ...styles.th, color: COLORS[i] }}>
                      {s.ticker}
                      <div style={{ color: 'var(--text3)', fontWeight: 400 }}>{s.name}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <td style={{ ...styles.td, color: 'var(--text3)' }}>
                      {TERMS[label] ? <Term name={TERMS[label]} label={label} /> : label}
                    </td>
                    {data.stocks.map((s) => (
                      <td key={s.ticker} style={styles.td}>
                        {value(s)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={styles.note}>{data.note}</div>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label: { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  h1: { fontSize: 22, fontWeight: 700, fontFamily: 'var(--display)' },
  card: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  note: { fontSize: 12, color: 'var(--text3)', marginTop: 12, lineHeight: 1.5 },
  chip: { border: '1px solid', borderRadius: 16, padding: '5px 12px', fontFamily: 'var(--mono)', fontSize: 12 },
  input: {
    width: 140,
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '7px 10px',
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
    fontSize: 11,
    letterSpacing: '0.05em',
    borderBottom: '1px solid var(--border)',
    verticalAlign: 'bottom',
  },
  td: { padding: '9px 10px', borderBottom: '1px solid var(--border)' },
  tip: {
    background: 'var(--bg3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    fontFamily: 'var(--mono)',
    fontSize: 11,
  },
};
