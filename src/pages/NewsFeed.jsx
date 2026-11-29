import React, { useEffect, useState } from 'react';
import { api } from '../api';

const moodColor = { Positive: 'var(--green)', Negative: 'var(--red)', Neutral: 'var(--yellow)' };

export default function NewsFeed() {
  const [filter, setFilter] = useState('all');
  const [days, setDays] = useState(7);
  const [ticker, setTicker] = useState('');
  const [typed, setTyped] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    const params = `days=${days}&limit=100${filter !== 'all' ? `&mood=${filter}` : ''}${ticker ? `&ticker=${ticker}` : ''}`;
    api(`/news?${params}`)
      .then(setData)
      .catch((err) => {
        setData(null);
        setError(err.message);
      });
  }, [filter, days, ticker]);

  // The same story is often saved once for every company it mentions: show it once, with all its tickers.
  const articles = [];
  const seen = {};
  for (const n of data?.articles || []) {
    const key = n.url || n.headline;
    if (seen[key]) {
      if (!seen[key].tickers.includes(n.ticker)) seen[key].tickers.push(n.ticker);
      continue;
    }
    seen[key] = { ...n, tickers: [n.ticker] };
    articles.push(seen[key]);
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.label}>MARKET INTELLIGENCE</div>
          <h1 style={styles.h1}>News & Sentiment {ticker && `for ${ticker}`}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && setTicker(typed.trim())}
            placeholder="Ticker (empty = all)"
            style={{
              ...styles.filterBtn,
              width: 170,
              background: 'var(--bg4)',
              color: 'var(--text)',
              borderColor: 'var(--border2)',
              outline: 'none',
            }}
          />
          <button
            onClick={() => setTicker(typed.trim())}
            style={{ ...styles.filterBtn, borderColor: 'var(--accent)', color: 'var(--accent)', background: 'none' }}
          >
            Show
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {['all', 'positive', 'negative', 'neutral'].map((f) => {
          const col =
            f === 'positive'
              ? 'var(--green)'
              : f === 'negative'
                ? 'var(--red)'
                : f === 'neutral'
                  ? 'var(--yellow)'
                  : 'var(--accent)';
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...styles.filterBtn,
                borderColor: filter === f ? col : 'var(--border)',
                color: filter === f ? col : 'var(--text3)',
                background: filter === f ? 'var(--bg4)' : 'none',
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          );
        })}
        <span style={{ width: 16 }} />
        {[
          [1, 'Last day'],
          [7, 'Last week'],
          [30, 'Last month'],
        ].map(([d, name]) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            style={{
              ...styles.filterBtn,
              borderColor: days === d ? 'var(--accent)' : 'var(--border)',
              color: days === d ? 'var(--accent)' : 'var(--text3)',
              background: days === d ? 'var(--bg4)' : 'none',
            }}
          >
            {name}
          </button>
        ))}
      </div>

      {error && <div style={{ color: 'var(--red)', marginBottom: 16 }}>{error}</div>}
      {!data && !error && <div style={styles.label}>LOADING NEWS...</div>}

      {data && (
        <>
          {/* Sentiment Summary Cards */}
          <div style={styles.summaryRow}>
            {[
              ['Positive', '▲'],
              ['Neutral', '●'],
              ['Negative', '▼'],
            ].map(([m, icon]) => (
              <div key={m} style={{ ...styles.summCard, borderColor: moodColor[m] + '55' }}>
                <div style={styles.label}>{m.toUpperCase()} ARTICLES</div>
                <div
                  style={{
                    fontFamily: 'var(--mono)',
                    fontSize: 32,
                    fontWeight: 700,
                    color: moodColor[m],
                    marginTop: 6,
                  }}
                >
                  {icon} {data.counts[m].toLocaleString()}
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>
                  {new Date(data.from).toLocaleDateString()} to {new Date(data.to).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>

          {/* News Articles (newest 50) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {articles.map((n, i) => {
              const col = moodColor[n.mood];
              return (
                <a
                  key={i}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    ...styles.articleCard,
                    borderLeft: `3px solid ${col}`,
                    color: 'inherit',
                    textDecoration: 'none',
                    display: 'block',
                  }}
                >
                  <div style={styles.articleInner}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6, lineHeight: 1.4 }}>
                        {n.headline}
                      </div>
                      {n.summary && (
                        <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8, lineHeight: 1.5 }}>
                          {n.summary.slice(0, 220)}
                          {n.summary.length > 220 && '...'}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={styles.meta}>{n.source}</span>
                        <span style={styles.meta}>·</span>
                        <span style={styles.meta}>{new Date(n.date).toLocaleString()}</span>
                        {n.tickers.map((t) => (
                          <span key={t} style={styles.tickerTag}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={styles.label}>{n.mood.toUpperCase()}</div>
                      <div
                        style={{ fontFamily: 'var(--mono)', fontSize: 26, fontWeight: 700, color: col, marginTop: 2 }}
                      >
                        {n.sentiment_score >= 0 ? '+' : ''}
                        {n.sentiment_score.toFixed(2)}
                      </div>
                      <div style={styles.scoreBar}>
                        <div
                          style={{
                            height: '100%',
                            width: `${Math.min(Math.abs(n.sentiment_score), 1) * 100}%`,
                            background: col,
                            borderRadius: 2,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
          <div style={{ ...styles.meta, marginTop: 16 }}>
            Scores go from -1 (very negative) to +1 (very positive). Showing the newest stories. The totals above count
            a story once for each stock it's filed under.
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label: { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em' },
  h1: { fontSize: 24, fontWeight: 700, fontFamily: 'var(--display)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 },
  filterBtn: {
    padding: '8px 16px',
    border: '1px solid',
    borderRadius: 6,
    fontFamily: 'var(--mono)',
    fontSize: 11,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 },
  summCard: { background: 'var(--bg2)', border: '1px solid', borderRadius: 8, padding: 20 },
  articleCard: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: 20,
    animation: 'fadeUp 0.3s ease both',
  },
  articleInner: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20 },
  meta: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' },
  tickerTag: {
    background: 'rgba(0,207,255,0.12)',
    color: 'var(--accent)',
    border: '1px solid rgba(0,207,255,0.25)',
    borderRadius: 4,
    padding: '2px 7px',
    fontFamily: 'var(--mono)',
    fontSize: 10,
  },
  scoreBar: { height: 4, width: 80, borderRadius: 2, background: 'var(--bg4)', marginTop: 6 },
};
