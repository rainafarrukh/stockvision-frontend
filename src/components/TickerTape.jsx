import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function TickerTape() {
  const [quotes, setQuotes] = useState([]);

  useEffect(() => {
    api('/dashboard/ticker-tape')
      .then((d) => setQuotes(d.quotes || []))
      .catch(() => {});
  }, []);

  const items = quotes
    .map(
      (q) =>
        `${q.symbol}  ${q.price.toLocaleString()}  ${q.change_pct >= 0 ? '▲' : '▼'} ${Math.abs(q.change_pct).toFixed(2)}%`,
    )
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
        {items}
        {'    ·    '}
        {items}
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
