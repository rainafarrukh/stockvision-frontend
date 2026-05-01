import React from 'react';
import MiniChart from '../components/MiniChart';
import { STOCKS } from '../data/mockData';

export default function Markets({ setPage, setSelectedStock }) {
  const assets = STOCKS;

  return (
    <div style={styles.page}>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.label}>REAL-TIME MARKETS</div>
          <h1 style={styles.h1}>Market Overview</h1>
        </div>
      </div>

      {/* Table */}
      <div style={styles.table}>

        {/* Table Header */}
        <div style={styles.tableHead}>
          <span style={{ width: 80 }}>TICKER</span>
          <span style={{ flex: 1 }}>NAME</span>
          <span style={{ width: 120 }}>PRICE</span>
          <span style={{ width: 100 }}>CHANGE</span>
          <span style={{ width: 100 }}>CHG %</span>
          <span style={{ width: 140 }}>CHART</span>
          <span style={{ width: 100 }}>SIGNAL</span>
          <span style={{ width: 90 }}>CONFIDENCE</span>
        </div>

        {/* Table Rows */}
        {assets.map((s, i) => (
          <div
            key={s.ticker}
            onClick={() => { setSelectedStock(s); setPage('stockdetail'); }}
            style={styles.tableRow}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg3)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ width: 80, fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>{s.ticker}</span>
            <span style={{ flex: 1, fontSize: 13 }}>{s.name}</span>
            <span style={{ width: 120, fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 500 }}>${s.price.toLocaleString()}</span>
            <span style={{ width: 100, fontFamily: 'var(--mono)', fontSize: 12, color: s.change >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {s.change >= 0 ? '+' : ''}{s.change.toFixed(2)}
            </span>
            <span style={{ width: 100, fontFamily: 'var(--mono)', fontSize: 12, color: s.changePct >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {s.changePct >= 0 ? '+' : ''}{s.changePct.toFixed(2)}%
            </span>
            <span style={{ width: 140, height: 36 }}>
              <MiniChart data={s.data} color={s.changePct >= 0 ? 'var(--green)' : 'var(--red)'} height={36} />
            </span>
            <span style={{ width: 100 }}>
              <span style={{ ...styles.badge, background: s.direction === 'UP' ? 'rgba(5,232,122,0.15)' : 'rgba(255,61,90,0.15)', color: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', border: `1px solid ${s.direction === 'UP' ? 'rgba(5,232,122,0.4)' : 'rgba(255,61,90,0.4)'}` }}>
                {s.direction === 'UP' ? '▲ UP' : '▼ DOWN'}
              </span>
            </span>
            <span style={{ width: 90, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text2)' }}>{s.confidence}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page:      { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label:     { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em', marginBottom: 4 },
  h1:        { fontSize: 24, fontWeight: 700, fontFamily: 'var(--display)' },
  header:    { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  table:     { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 },
  tableHead: { display: 'flex', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.08em' },
  tableRow:  { display: 'flex', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.1s' },
  badge:     { borderRadius: 4, padding: '3px 8px', fontFamily: 'var(--mono)', fontSize: 11, fontWeight: 600 },
};