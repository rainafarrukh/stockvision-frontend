import React, { useEffect, useState } from 'react';
import { ComposedChart, Area, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api } from '../api';
import { HORIZONS, signalColor } from './Markets';

const money = (v) => v == null ? 'N/A' : `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const big = (v) => v == null ? 'N/A' : v >= 1e12 ? `$${(v / 1e12).toFixed(2)}T` : v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${(v / 1e6).toFixed(0)}M`;
const tip = { background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 11 };

export default function StockDetail({ stock, setStock }) {
  const [period,  setPeriod]  = useState('1M');
  const [s,       setS]       = useState(null);
  const [error,   setError]   = useState('');
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState([]);
  const [added,   setAdded]   = useState('');

  useEffect(() => {
    setError(''); setAdded('');
    api(`/stocks/${stock}/detail?period=${period}`).then(setS).catch(err => setError(err.message));
  }, [stock, period]);

  const search = async () => {
    if (!query.trim()) return;
    try { setResults((await api(`/search?q=${encodeURIComponent(query.trim())}`)).results); } catch (err) { setError(err.message); }
  };

  const open = (t) => { setResults([]); setQuery(''); setS(null); setStock(t); };

  const addToMyStocks = async () => {
    try { await api(`/watchlist/${stock}`, { method: 'POST' }); setAdded('Added to My Stocks.'); } catch (err) { setAdded(err.message); }
  };

  const searchBox = (
    <div style={{ position: 'relative', marginBottom: 24, maxWidth: 420 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()}
          placeholder="Search any US stock by name or ticker" style={styles.input} />
        <button onClick={search} style={{ ...styles.periodBtn, borderColor: 'var(--accent)', color: 'var(--accent)', background: 'none' }}>Search</button>
      </div>
      {results.length > 0 && (
        <div style={styles.results}>
          {results.map(r => (
            <div key={r.ticker} onClick={() => open(r.ticker)} style={{ ...styles.statRow, cursor: 'pointer', padding: '8px 12px' }}>
              <span style={{ color: 'var(--accent)' }}>{r.ticker}</span>
              <span style={{ color: 'var(--text2)', fontSize: 11 }}>{r.name}{!r.tracked && ' (new)'}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (error) return <div style={styles.page}>{searchBox}<div style={{ color: 'var(--red)' }}>{error}</div></div>;
  if (!s) return <div style={styles.page}>{searchBox}<div style={styles.label}>LOADING {stock}... A STOCK OPENED FOR THE FIRST TIME TAKES ABOUT 10 SECONDS.</div></div>;

  const color = s.price.change_pct >= 0 ? 'var(--green)' : 'var(--red)';
  const ind = s.indicators;
  const q = s.latest_quote;
  const above = (v) => v == null ? 'neutral' : s.price.close > v ? 'bullish' : 'bearish';

  return (
    <div style={styles.page}>
      {searchBox}

      {/* Hero Row */}
      <div style={styles.heroRow}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <h1 style={styles.ticker}>{s.ticker}</h1>
            <span style={styles.name}>{s.name}</span>
            {s.sector && <span style={styles.badge}>{s.sector}</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <span style={styles.price}>{money(q?.price ?? s.price.close)}</span>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 16, color: (q?.change_pct ?? s.price.change_pct) >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {(q?.change_pct ?? s.price.change_pct) >= 0 ? '▲ +' : '▼ '}{(q?.change_pct ?? s.price.change_pct).toFixed(2)}%
            </span>
          </div>
          <div style={{ ...styles.label, marginTop: 6 }}>
            {q ? `LATEST QUOTE FROM ALPHA VANTAGE, ${q.latest_trading_day}` : `CLOSE ON ${s.as_of}`}
          </div>
          <button onClick={addToMyStocks} style={{ ...styles.periodBtn, borderColor: 'var(--accent)', color: 'var(--accent)', background: 'none', marginTop: 10 }}>
            + Add to My Stocks
          </button>
          {added && <span style={{ ...styles.label, marginLeft: 10 }}>{added}</span>}
        </div>

        {/* AI Prediction Card: every horizon and the 1-year rank */}
        <div style={styles.predCard}>
          <div style={styles.label}>AI SIGNALS {s.signals_as_of && `(AS OF ${s.signals_as_of})`}</div>
          {Object.keys(s.signals).length === 0
            ? <div style={{ fontSize: 12, color: 'var(--text3)', margin: '8px 0' }}>
                {s.just_added ? "We've just added this stock. Its signals appear after the next daily update." : 'No signals yet.'}
              </div>
            : HORIZONS.map(([h, name]) => {
                const p = s.signals[h];
                return p && (
                  <div key={h} style={styles.statRow}>
                    <span style={{ color: 'var(--text3)' }}>{name}</span>
                    <span style={{ color: signalColor(p.label) }}>
                      {p.label}{p.label !== 'No clear signal' && ` · ${p.confidence_pct}%`}
                      <span style={{ color: 'var(--text3)' }}> ({p.change_pct >= 0 ? '+' : ''}{p.change_pct.toFixed(1)}%)</span>
                    </span>
                  </div>
                );
              })}
          <div style={styles.statRow}>
            <span style={{ color: 'var(--text3)' }}>1 year</span>
            <span>{s.one_year
              ? <>#{s.one_year.rank} of {s.one_year.of} <span style={{ color: s.one_year.vs_market_pct >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  ({s.one_year.vs_market_pct >= 0 ? '+' : ''}{s.one_year.vs_market_pct}% vs market)</span></>
              : <span style={{ color: 'var(--text3)' }}>Not ranked</span>}</span>
          </div>
        </div>
      </div>

      {/* Chart + Sidebar */}
      <div style={styles.grid}>
        <div>
          {/* Price Chart */}
          <div style={styles.card}>
            <div style={styles.chartHeader}>
              <div style={styles.label}>PRICE CHART · <span style={{ color: 'var(--yellow)' }}>SMA 50</span> · <span style={{ color: 'var(--purple)' }}>SMA 200</span></div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['1W', '1M', '3M', '1Y'].map(p => (
                  <button key={p} onClick={() => setPeriod(p)} style={{ ...styles.periodBtn, borderColor: period === p ? 'var(--accent)' : 'var(--border)', background: period === p ? 'rgba(0,207,255,0.1)' : 'none', color: period === p ? 'var(--accent)' : 'var(--text3)' }}>{p}</button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={s.price_history.points}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={color} stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} minTickGap={30} />
                <YAxis domain={['auto','auto']} tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} />
                <Tooltip contentStyle={tip} />
                <Area type="monotone" dataKey="close" stroke={color} strokeWidth={2} fill="url(#priceGrad)" dot={false} />
                <Line type="monotone" dataKey="sma_50" stroke="var(--yellow)" strokeWidth={1} dot={false} />
                <Line type="monotone" dataKey="sma_200" stroke="var(--purple)" strokeWidth={1} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Volume Chart */}
          <div style={{ ...styles.card, marginTop: 16 }}>
            <div style={styles.label}>VOLUME</div>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={s.price_history.points}>
                <Bar dataKey="volume" fill="var(--accent)" opacity={0.5} />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 9, fontFamily: 'var(--mono)' }} minTickGap={30} />
                <Tooltip contentStyle={tip} formatter={v => [v.toLocaleString(), 'Volume']} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Key Stats */}
          <div style={styles.card}>
            <div style={styles.label}>KEY STATS ({s.as_of})</div>
            {[
              ['Open',     money(s.price.open)],
              ['High',     money(s.price.high)],
              ['Low',      money(s.price.low)],
              ['Volume',   s.price.volume?.toLocaleString() ?? 'N/A'],
              ['Mkt Cap',  big(s.key_stats.market_cap)],
              ['P/E',      s.key_stats.pe_ratio?.toFixed?.(1) ?? 'N/A'],
              ['52W High', money(s.key_stats.week52_high)],
              ['52W Low',  money(s.key_stats.week52_low)],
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
              ['RSI (14)', ind.rsi?.toFixed(1) ?? 'N/A', ind.rsi == null ? 'neutral' : ind.rsi > 70 ? 'bearish' : ind.rsi < 30 ? 'bullish' : 'neutral'],
              ['MACD',     ind.macd?.toFixed(2) ?? 'N/A', ind.macd_hist == null ? 'neutral' : ind.macd_hist > 0 ? 'bullish' : 'bearish'],
              ['SMA 50',   money(ind.sma_50),  above(ind.sma_50)],
              ['SMA 200',  money(ind.sma_200), above(ind.sma_200)],
              ['Bollinger', `${money(ind.bollinger.lower)} to ${money(ind.bollinger.upper)}`, 'neutral'],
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
      <div style={{ ...styles.label, marginTop: 16, letterSpacing: 0, lineHeight: 1.5 }}>{s.note} Not financial advice.</div>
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
  predCard:    { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 16, minWidth: 360 },
  input:       { flex: 1, background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 6, padding: '8px 12px', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text)', outline: 'none' },
  results:     { position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 6, zIndex: 10 },
  dirBadge:    { borderRadius: 4, padding: '3px 10px', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 },
  confBar:     { height: 8, borderRadius: 4, background: 'var(--bg4)', overflow: 'hidden' },
  grid:        { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 },
  card:        { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  periodBtn:   { padding: '4px 10px', border: '1px solid', borderRadius: 4, fontFamily: 'var(--mono)', fontSize: 10, cursor: 'pointer', transition: 'all 0.15s' },
  statRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 12 },
  sigBadge:    { borderRadius: 3, padding: '1px 6px', fontFamily: 'var(--mono)', fontSize: 10 },
};