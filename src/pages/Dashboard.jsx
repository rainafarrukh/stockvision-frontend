import React, { useEffect, useState } from 'react';
import { api } from '../api';

const pct = (v) => `${v >= 0 ? '▲ +' : '▼ '}${v.toFixed(2)}%`;
const color = (v) => (v >= 0 ? 'var(--green)' : 'var(--red)');
const moodColor = { Positive: 'var(--green)', Negative: 'var(--red)', Neutral: 'var(--yellow)' };
let saved = null;   // last dashboard, shown straight away when you come back to this page

export default function Dashboard({ setPage, setSelectedStock }) {
  const openStock = (t) => { setSelectedStock(t); setPage('stockdetail'); };
  const [data,  setData]  = useState(saved);
  const [error, setError] = useState('');
  const [record, setRecord] = useState(null);

  useEffect(() => {
    api('/dashboard').then(d => { saved = d; setData(d); }).catch(err => !saved && setError(err.message));
    api('/track-record').then(d => setRecord(d.by_horizon['1_week'])).catch(() => {});
  }, []);

  if (error) return <div style={styles.page}><div style={{ color: 'var(--red)' }}>{error}</div></div>;
  if (!data) return <div style={styles.page}><div style={styles.label}>LOADING THE DASHBOARD...</div></div>;

  const { indices, top_movers, latest_news, news_mood_last_day: mood, top_ranked, signals_1_week } = data;
  const counts = signals_1_week.counts;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const articles = Object.values(mood).reduce((a, b) => a + b, 0);
  const mainMood = articles ? Object.keys(mood).reduce((a, b) => (mood[a] >= mood[b] ? a : b)) : null;

  const cards = [
    ...['sp500', 'nasdaq'].map(k => indices ? {
      label: indices[k].name.toUpperCase(), value: indices[k].value.toLocaleString(),
      sub: `${pct(indices[k].change_pct)} on ${indices[k].as_of}`, color: color(indices[k].change_pct),
    } : { label: k === 'sp500' ? 'S&P 500' : 'NASDAQ', value: 'N/A', sub: 'Could not reach Yahoo Finance', color: 'var(--text3)' }),
    { label: 'AI SIGNALS (1 WEEK)', value: total ? `${counts['Leaning up']} / ${total}` : 'N/A',
      sub: total ? `stocks leaning up, ${counts['Leaning down']} leaning down` : 'No daily predictions yet', color: 'var(--accent)' },
    { label: 'NEWS MOOD (LAST DAY)', value: mainMood ? mainMood.toUpperCase() : 'N/A',
      sub: mainMood ? `${mood[mainMood]} of ${articles} articles` : 'No news yet', color: moodColor[mainMood] || 'var(--text3)' },
  ];

  const moverRow = (s) => (
    <div key={s.ticker} style={styles.moverRow} onClick={() => openStock(s.ticker)}>
      <div style={styles.tickerBox}>{s.ticker}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name || s.ticker}</div>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' }}>${s.close}</div>
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: color(s.change_pct), minWidth: 64, textAlign: 'right' }}>
        {s.change_pct >= 0 ? '+' : ''}{s.change_pct.toFixed(2)}%
      </div>
    </div>
  );

  return (
    <div style={styles.page}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={styles.label}>MARKET INTELLIGENCE PLATFORM</div>
        <h1 style={styles.h1}>Welcome back.</h1>
        <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{data.summary}</div>
      </div>

      {/* ── Stat Cards ── */}
      <div style={styles.statsRow}>
        {cards.map((s, i) => (
          <div key={i} style={styles.card}>
            <div style={styles.cardLabel}>{s.label}</div>
            <div style={styles.cardValue}>{s.value}</div>
            <div style={{ ...styles.cardSub, color: s.color }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Main Grid ── */}
      <div style={styles.mainGrid}>

        {/* Top Movers */}
        <div style={styles.card}>
          <div style={styles.label}>TOP MOVERS ON {top_movers.as_of}</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 12 }}>
            <div><div style={{ ...styles.cardSub, color: 'var(--green)', marginBottom: 6 }}>GAINERS</div>{top_movers.gainers.map(moverRow)}</div>
            <div><div style={{ ...styles.cardSub, color: 'var(--red)', marginBottom: 6 }}>LOSERS</div>{top_movers.losers.map(moverRow)}</div>
          </div>
        </div>

        {/* 1-year ranking */}
        <div style={styles.card}>
          <div style={styles.label}>TOP OF THE 1-YEAR RANKING</div>
          <div style={{ marginTop: 12 }}>
            {top_ranked.length ? top_ranked.map(r => (
              <div key={r.ticker} style={styles.moverRow} onClick={() => openStock(r.ticker)}>
                <div style={styles.tickerBox}>#{r.rank}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{r.ticker}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' }}>{r.name}</div>
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: color(r.vs_market_pct), textAlign: 'right' }}>
                  {r.vs_market_pct >= 0 ? '+' : ''}{r.vs_market_pct}% vs market
                </div>
              </div>
            )) : <div style={styles.cardSub}>No ranking yet.</div>}
          </div>
        </div>
      </div>

      {/* ── Bottom Grid ── */}
      <div style={styles.bottomGrid}>

        {/* Latest News */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.label}>LATEST NEWS</div>
            <button onClick={() => setPage('news')} style={styles.viewAll}>View all →</button>
          </div>
          {latest_news.map((n, i) => (
            <a key={i} href={n.url} target="_blank" rel="noreferrer" style={{ ...styles.newsRow, color: 'inherit', textDecoration: 'none' }}>
              <div style={{ ...styles.newsDot, background: moodColor[n.mood] }} />
              <div>
                <div style={{ fontSize: 13, lineHeight: 1.4, marginBottom: 3 }}>{n.headline}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)' }}>
                  {n.tickers.join(', ')} · {n.source} · {new Date(n.date).toLocaleDateString()} · {n.mood}
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* AI Signals */}
        <div style={styles.card}>
          <div style={styles.label}>AI SIGNALS FOR THE NEXT WEEK {signals_1_week.as_of && `(AS OF ${signals_1_week.as_of})`}</div>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[['Leaning up', 'var(--green)'], ['Leaning down', 'var(--red)'], ['No clear signal', 'var(--text3)']].map(([lab, c]) => (
              <div key={lab} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)', width: 120 }}>{lab}</div>
                <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--bg4)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${total ? (counts[lab] / total) * 100 : 0}%`, background: c, borderRadius: 3 }} />
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: c, width: 50, textAlign: 'right' }}>{counts[lab] ?? 0}</div>
              </div>
            ))}
          </div>
          {record?.checked > 0 && (
            <div style={{ ...styles.cardSub, color: 'var(--text2)', marginTop: 14, lineHeight: 1.5 }}>
              On real days so far, 1-week predictions got the direction right {record.direction_right_pct}% of the time
              ({record.checked.toLocaleString()} checked).
            </div>
          )}
          <button
            onClick={() => setPage('markets')}
            style={styles.btn}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg4)'}
          >
            See every stock's signal →
          </button>
        </div>
      </div>

      <div style={{ ...styles.cardSub, color: 'var(--text3)', marginTop: 20, lineHeight: 1.5 }}>{data.note}</div>
    </div>
  );
}

const styles = {
  page:        { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label:       { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  h1:          { fontSize: 26, fontWeight: 700, fontFamily: 'var(--display)', letterSpacing: '-0.02em' },
  statsRow:    { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 },
  mainGrid:    { display: 'grid', gridTemplateColumns: '1fr 400px', gap: 16, marginBottom: 16 },
  bottomGrid:  { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  card:        { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  cardLabel:   { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 8 },
  cardValue:   { fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 600, marginBottom: 4 },
  cardSub:     { fontFamily: 'var(--mono)', fontSize: 11 },
  cardHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle:{ fontSize: 15, fontWeight: 600, marginTop: 2 },
  moverRow:    { display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', padding: '8px 10px', borderRadius: 6, transition: 'background 0.15s' },
  tickerBox:   { width: 36, height: 36, borderRadius: 6, background: 'var(--bg4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600, color: 'var(--accent)', flexShrink: 0 },
  newsRow:     { display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--border)' },
  newsDot:     { width: 8, height: 8, borderRadius: '50%', marginTop: 4, flexShrink: 0 },
  viewAll:     { background: 'none', border: 'none', color: 'var(--accent)', fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer' },
  btn:         { marginTop: 16, width: '100%', padding: 10, background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 6, color: 'var(--accent)', fontFamily: 'var(--mono)', fontSize: 12, cursor: 'pointer', transition: 'background 0.15s' },
};