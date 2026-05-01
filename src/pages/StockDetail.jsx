import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { ALL_ASSETS } from '../data/mockData';

export default function StockDetail({ stock, setStock }) {
  const [period, setPeriod] = useState('1D');
  const s = stock || ALL_ASSETS[0];
  const color = s.changePct >= 0 ? 'var(--green)' : 'var(--red)';

  return (
    <div style={styles.page}>

      {/* Asset Selector */}
      <div style={styles.selectorRow}>
        {ALL_ASSETS.map(a => (
          <button
            key={a.ticker}
            onClick={() => setStock(a)}
            style={{ ...styles.pill, borderColor: s.ticker === a.ticker ? 'var(--accent)' : 'var(--border)', background: s.ticker === a.ticker ? 'rgba(0,207,255,0.12)' : 'none', color: s.ticker === a.ticker ? 'var(--accent)' : 'var(--text2)' }}
          >
            {a.ticker}
          </button>
        ))}
      </div>

      {/* Hero Row */}
      <div style={styles.heroRow}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <h1 style={styles.ticker}>{s.ticker}</h1>
            <span style={styles.name}>{s.name}</span>
            <span style={styles.badge}>{s.sector}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={styles.price}>${s.price.toLocaleString()}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 16, color }}>{s.changePct >= 0 ? '▲ +' : '▼ '}{s.changePct.toFixed(2)}%</span>
          </div>
        </div>

        {/* AI Prediction Card */}
        <div style={styles.predCard}>
          <div style={styles.label}>AI PREDICTION</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0' }}>
            <span style={{ ...styles.dirBadge, background: s.direction === 'UP' ? 'rgba(5,232,122,0.15)' : 'rgba(255,61,90,0.15)', color: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', border: `1px solid ${s.direction === 'UP' ? 'rgba(5,232,122,0.4)' : 'rgba(255,61,90,0.4)'}` }}>
              {s.direction === 'UP' ? '▲ BULLISH' : '▼ BEARISH'}
            </span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text3)' }}>next 24h</span>
          </div>
          <div style={styles.label}>CONFIDENCE</div>
          <div style={styles.confBar}>
            <div style={{ height: '100%', width: `${s.confidence}%`, background: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', borderRadius: 4 }} />
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 18, fontWeight: 700, color: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', marginTop: 4 }}>{s.confidence}%</div>
        </div>
      </div>

      {/* Chart + Sidebar */}
      <div style={styles.grid}>
        <div>
          {/* Price Chart */}
          <div style={styles.card}>
            <div style={styles.chartHeader}>
              <div style={styles.label}>PRICE CHART</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['1D', '1W', '1M', '3M', '1Y'].map(p => (
                  <button key={p} onClick={() => setPeriod(p)} style={{ ...styles.periodBtn, borderColor: period === p ? 'var(--accent)' : 'var(--border)', background: period === p ? 'rgba(0,207,255,0.1)' : 'none', color: period === p ? 'var(--accent)' : 'var(--text3)' }}>{p}</button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={s.data}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={color} stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="time" tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} interval={5} />
                <YAxis domain={['auto','auto']} tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 11 }} />
                <Area type="monotone" dataKey="price" stroke={color} strokeWidth={2} fill="url(#priceGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Volume Chart */}
          <div style={{ ...styles.card, marginTop: 16 }}>
            <div style={styles.label}>VOLUME</div>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={s.data}>
                <Bar dataKey="volume" fill="var(--accent)" opacity={0.5} />
                <XAxis dataKey="time" tick={{ fill: 'var(--text3)', fontSize: 9, fontFamily: 'var(--mono)' }} interval={7} />
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 11 }} formatter={v => [v.toLocaleString(), 'Volume']} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Key Stats */}
          <div style={styles.card}>
            <div style={styles.label}>KEY STATS</div>
            {[
              ['Open',     `$${(s.price * 0.998).toFixed(2)}`],
              ['High',     `$${(s.price * 1.015).toFixed(2)}`],
              ['Low',      `$${(s.price * 0.985).toFixed(2)}`],
              ['Volume',   '43.2M'],
              ['Mkt Cap',  s.mktCap || 'N/A'],
              ['52W High', `$${(s.price * 1.28).toFixed(2)}`],
              ['52W Low',  `$${(s.price * 0.71).toFixed(2)}`],
            ].map(([k, v]) => (
              <div key={k} style={styles.statRow}>
                <span style={{ color: 'var(--text3)' }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>

          {/* Technical Indicators */}
          <div style={styles.card}>
            <div style={styles.label}>TECHNICAL INDICATORS</div>
            {[
              ['RSI (14)', '62.4',                                'neutral'],
              ['MACD',     '+1.24',                               'bullish'],
              ['SMA 50',   `$${(s.price * 0.96).toFixed(2)}`,    'bullish'],
              ['SMA 200',  `$${(s.price * 0.88).toFixed(2)}`,    'bullish'],
              ['Bollinger','Mid Band',                            'neutral'],
            ].map(([k, v, sig]) => (
              <div key={k} style={styles.statRow}>
                <span style={{ color: 'var(--text3)' }}>{k}</span>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>{v}</span>
                  <span style={{ ...styles.sigBadge, background: sig === 'bullish' ? 'rgba(5,232,122,0.15)' : sig === 'bearish' ? 'rgba(255,61,90,0.15)' : 'rgba(255,194,51,0.15)', color: sig === 'bullish' ? 'var(--green)' : sig === 'bearish' ? 'var(--red)' : 'var(--yellow)' }}>{sig}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page:        { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label:       { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  selectorRow: { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  pill:        { padding: '6px 14px', border: '1px solid', borderRadius: 20, fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' },
  heroRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  ticker:      { fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700, color: 'var(--accent)' },
  name:        { fontSize: 18, color: 'var(--text2)' },
  badge:       { background: 'rgba(0,207,255,0.12)', color: 'var(--accent)', border: '1px solid rgba(0,207,255,0.3)', borderRadius: 4, padding: '2px 8px', fontFamily: 'var(--mono)', fontSize: 10 },
  price:       { fontFamily: 'var(--mono)', fontSize: 36, fontWeight: 700 },
  predCard:    { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 16, minWidth: 200 },
  dirBadge:    { borderRadius: 4, padding: '3px 10px', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 },
  confBar:     { height: 8, borderRadius: 4, background: 'var(--bg4)', overflow: 'hidden' },
  grid:        { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 },
  card:        { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  periodBtn:   { padding: '4px 10px', border: '1px solid', borderRadius: 4, fontFamily: 'var(--mono)', fontSize: 10, cursor: 'pointer', transition: 'all 0.15s' },
  statRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 12 },
  sigBadge:    { borderRadius: 3, padding: '1px 6px', fontFamily: 'var(--mono)', fontSize: 10 },
};