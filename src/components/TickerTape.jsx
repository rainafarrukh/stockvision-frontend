import React from 'react';
import { ALL_ASSETS } from '../data/mockData';

export default function TickerTape() {
  const items = ALL_ASSETS
    .map(s => `${s.ticker}  ${s.changePct > 0 ? '▲' : '▼'} ${Math.abs(s.changePct).toFixed(2)}%`)
    .join('    ·    ');

  return (
    <div style={styles.wrapper}>
      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>
      <div style={styles.track}>
        {items}{'    ·    '}{items}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    background: '#060810',
    borderBottom: '1px solid var(--border)',
    overflow: 'hidden',
    height: 28,
    display: 'flex',
    alignItems: 'center',
  },
  track: {
    whiteSpace: 'nowrap',
    animation: 'marquee 35s linear infinite',
    fontFamily: 'var(--mono)',
    fontSize: 11,
    color: 'var(--text2)',
    letterSpacing: '0.05em',
  },
};