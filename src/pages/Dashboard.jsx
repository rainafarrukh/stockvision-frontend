import React from 'react';
import {
  LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import MiniChart from '../components/MiniChart';
import { STOCKS, NEWS } from '../data/mockData';

// ── market index mock data ───────────────────────────────────────────────────
const marketData = Array.from({ length: 24 }, (_, i) => ({
  hour:   `${String(i).padStart(2, '0')}:00`,
  sp500:  5200 + Math.sin(i / 3) * 80  + i * 2,
  nasdaq: 16400 + Math.sin(i / 2.5) * 200 + i * 3,
}));

export default function Dashboard({ setPage, setSelectedStock }) {
  return (
    <div style={styles.page}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={styles.label}>MARKET INTELLIGENCE PLATFORM</div>
        <h1 style={styles.h1}>
          Good morning.{' '}
          <span style={{ color: 'var(--accent)' }}>Markets are open.</span>
        </h1>
      </div>

      {/* ── Stat Cards ── */}
      <div style={styles.statsRow}>
        {[
          { label: 'S&P 500',      value: '5,218.44', sub: '▲ +0.42% today',         color: 'var(--green)'  },
          { label: 'NASDAQ',       value: '16,489.22', sub: '▲ +0.61% today',         color: 'var(--green)'  },
          { label: 'AI SIGNALS',   value: '7 / 9',    sub: 'bullish predictions',     color: 'var(--accent)' },
          { label: 'NEWS MOOD',    value: 'POSITIVE',  sub: '6 positive articles today', color: 'var(--green)' },
        ].map((s, i) => (
          <div key={i} style={styles.card}>
            <div style={styles.cardLabel}>{s.label}</div>
            <div style={styles.cardValue}>{s.value}</div>
            <div style={{ ...styles.cardSub, color: s.color }}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Main Grid ── */}
      <div style={styles.mainGrid}>

        {/* Market Chart */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <div style={styles.label}>INTRADAY OVERVIEW</div>
              <div style={styles.sectionTitle}>S&P 500 vs NASDAQ</div>
            </div>
            <div style={{ display: 'flex', gap: 16, fontFamily: 'var(--mono)', fontSize: 11 }}>
              <span style={{ color: 'var(--accent)'  }}>● S&P 500</span>
              <span style={{ color: 'var(--purple)'  }}>● NASDAQ</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={marketData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="hour"  tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} interval={3} />
              <YAxis yAxisId="l" domain={['auto','auto']} tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} />
              <YAxis yAxisId="r" orientation="right" domain={['auto','auto']} tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 11 }} />
              <Line yAxisId="l" type="monotone" dataKey="sp500"  stroke="var(--accent)" strokeWidth={1.5} dot={false} />
              <Line yAxisId="r" type="monotone" dataKey="nasdaq" stroke="var(--purple)" strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Movers */}
        <div style={styles.card}>
          <div style={styles.label}>TOP MOVERS TODAY</div>
          <div style={{ marginTop: 12 }}>
            {[...STOCKS]
              .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
              .slice(0, 5)
              .map(s => (
                <div
                  key={s.ticker}
                  onClick={() => { setSelectedStock(s); setPage('stockdetail'); }}
                  style={styles.moverRow}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={styles.tickerBox}>{s.ticker}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name.split(' ')[0]}</div>
                    <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' }}>${s.price}</div>
                  </div>
                  <div style={{ width: 60 }}>
                    <MiniChart data={s.data} color={s.changePct >= 0 ? 'var(--green)' : 'var(--red)'} height={32} />
                  </div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: s.changePct >= 0 ? 'var(--green)' : 'var(--red)', minWidth: 54, textAlign: 'right' }}>
                    {s.changePct >= 0 ? '+' : ''}{s.changePct.toFixed(2)}%
                  </div>
                </div>
              ))}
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
          {NEWS.slice(0, 4).map(n => (
            <div key={n.id} style={styles.newsRow}>
              <div style={{ ...styles.newsDot, background: n.sentiment === 'positive' ? 'var(--green)' : n.sentiment === 'negative' ? 'var(--red)' : 'var(--yellow)' }} />
              <div>
                <div style={{ fontSize: 13, lineHeight: 1.4, marginBottom: 3 }}>{n.title}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)' }}>{n.source} · {n.time}</div>
              </div>
            </div>
          ))}
        </div>

        {/* AI Summary */}
        <div style={styles.card}>
          <div style={styles.label}>AI PREDICTION SUMMARY</div>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {STOCKS.slice(0, 5).map(s => (
              <div key={s.ticker} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)', width: 48 }}>{s.ticker}</div>
                <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--bg4)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${s.confidence}%`, background: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', borderRadius: 3 }} />
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', width: 70, textAlign: 'right' }}>
                  {s.direction} {s.confidence}%
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => setPage('predictions')}
            style={styles.btn}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--bg4)'}
          >
            View Full AI Analysis →
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:        { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label:       { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  h1:          { fontSize: 26, fontWeight: 700, fontFamily: 'var(--display)', letterSpacing: '-0.02em' },
  statsRow:    { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 20 },
  mainGrid:    { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 16, marginBottom: 16 },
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