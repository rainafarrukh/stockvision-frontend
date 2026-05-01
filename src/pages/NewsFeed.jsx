import React, { useState } from 'react';
import { NEWS } from '../data/mockData';

export default function NewsFeed() {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? NEWS : NEWS.filter(n => n.sentiment === filter);

  return (
    <div style={styles.page}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.label}>MARKET INTELLIGENCE</div>
          <h1 style={styles.h1}>News & Sentiment Analysis</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'positive', 'negative', 'neutral'].map(f => {
            const col = f === 'positive' ? 'var(--green)' : f === 'negative' ? 'var(--red)' : f === 'neutral' ? 'var(--yellow)' : 'var(--accent)';
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{ ...styles.filterBtn, borderColor: filter === f ? col : 'var(--border)', color: filter === f ? col : 'var(--text3)', background: filter === f ? 'var(--bg4)' : 'none' }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentiment Summary Cards */}
      <div style={styles.summaryRow}>
        {[
          { label: 'POSITIVE', count: NEWS.filter(n => n.sentiment === 'positive').length, color: 'var(--green)',  icon: '▲' },
          { label: 'NEUTRAL',  count: NEWS.filter(n => n.sentiment === 'neutral').length,  color: 'var(--yellow)', icon: '●' },
          { label: 'NEGATIVE', count: NEWS.filter(n => n.sentiment === 'negative').length, color: 'var(--red)',    icon: '▼' },
        ].map(s => (
          <div key={s.label} style={{ ...styles.summCard, borderColor: s.color + '55' }}>
            <div style={styles.label}>{s.label} SIGNALS</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 32, fontWeight: 700, color: s.color, marginTop: 6 }}>{s.icon} {s.count}</div>
            <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>articles today</div>
          </div>
        ))}
      </div>

      {/* News Articles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((n, i) => {
          const col = n.sentiment === 'positive' ? 'var(--green)' : n.sentiment === 'negative' ? 'var(--red)' : 'var(--yellow)';
          return (
            <div key={n.id} style={{ ...styles.articleCard, borderLeft: `3px solid ${col}`, animationDelay: `${i * 0.05}s` }}>
              <div style={styles.articleInner}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 8, lineHeight: 1.4 }}>{n.title}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={styles.meta}>{n.source}</span>
                    <span style={styles.meta}>·</span>
                    <span style={styles.meta}>{n.time}</span>
                    {n.tickers.map(t => (
                      <span key={t} style={styles.tickerTag}>{t}</span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={styles.label}>SENTIMENT SCORE</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 26, fontWeight: 700, color: col, marginTop: 2 }}>
                    {n.score.toFixed(2)}
                  </div>
                  <div style={styles.scoreBar}>
                    <div style={{ height: '100%', width: `${n.score * 100}%`, background: col, borderRadius: 2 }} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  page:        { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label:       { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em' },
  h1:          { fontSize: 24, fontWeight: 700, fontFamily: 'var(--display)' },
  header:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  filterBtn:   { padding: '8px 16px', border: '1px solid', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' },
  summaryRow:  { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 },
  summCard:    { background: 'var(--bg2)', border: '1px solid', borderRadius: 8, padding: 20 },
  articleCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20, animation: 'fadeUp 0.3s ease both' },
  articleInner:{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20 },
  meta:        { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' },
  tickerTag:   { background: 'rgba(0,207,255,0.12)', color: 'var(--accent)', border: '1px solid rgba(0,207,255,0.25)', borderRadius: 4, padding: '2px 7px', fontFamily: 'var(--mono)', fontSize: 10 },
  scoreBar:    { height: 4, width: 80, borderRadius: 2, background: 'var(--bg4)', marginTop: 6 },
};