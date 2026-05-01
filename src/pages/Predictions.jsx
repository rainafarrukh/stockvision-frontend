import React, { useState, useMemo } from 'react';
import { ComposedChart, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, ResponsiveContainer } from 'recharts';
import { STOCKS, CRYPTO, buildForecast, buildHistory } from '../data/mockData';
import RiskDisclaimer from '../components/RiskDisclaimer';

const ALL = [...STOCKS, ...CRYPTO];

// Custom tooltip for the forecast chart
function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const isHistory = label <= 0;
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '10px 14px', fontFamily: 'var(--mono)', fontSize: 11 }}>
      <div style={{ color: 'var(--text3)', marginBottom: 6 }}>
        {isHistory ? (label === 0 ? 'TODAY' : `${Math.abs(label)}d ago`) : `Day +${label}`}
      </div>
      {payload.map((p, i) => p.value != null && (
        <div key={i} style={{ color: p.color || 'var(--text)', marginBottom: 2 }}>
          {p.name.toUpperCase()}: <strong>${Number(p.value).toLocaleString()}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Predictions() {
  const [selectedTicker, setSelectedTicker] = useState('AAPL');
  const [model, setModel]                   = useState('ensemble');

  const stock = ALL.find(s => s.ticker === selectedTicker) || ALL[0];

  // Build chart data once per stock selection
  const chartData = useMemo(() => {
    const history  = buildHistory(stock.price, stock.direction);
    const forecast = buildForecast(stock.price, stock.direction);
    return [
      ...history,
      ...forecast.map(f => ({ day: f.day, lstm: f.lstm, xgb: f.xgb, ensemble: f.ensemble, upper: f.upper, lower: f.lower })),
    ];
  }, [selectedTicker]);

  const forecast     = chartData.filter(d => d.day > 0);
  const finalPrice   = forecast[forecast.length - 1]?.[model] || stock.price;
  const priceChange  = finalPrice - stock.price;
  const changePct    = (priceChange / stock.price) * 100;
  const up           = stock.direction === 'UP';
  const accentColor  = up ? 'var(--green)' : 'var(--red)';

  return (
    <div style={styles.page}>

      {/* ── Page Header ── */}
      <div style={{ marginBottom: 24 }}>
        <div style={styles.label}>MACHINE LEARNING ENGINE</div>
        <h1 style={styles.h1}>AI Price Predictions</h1>
      </div>

      {/* ── Stock Selector ── */}
      <div style={styles.selectorRow}>
        {ALL.map(s => (
          <button
            key={s.ticker}
            onClick={() => setSelectedTicker(s.ticker)}
            style={{
              ...styles.pill,
              borderColor: selectedTicker === s.ticker ? 'var(--accent)' : 'var(--border)',
              background:  selectedTicker === s.ticker ? 'rgba(0,207,255,0.12)' : 'none',
              color:       selectedTicker === s.ticker ? 'var(--accent)' : 'var(--text2)',
            }}
          >
            {s.ticker}
          </button>
        ))}
      </div>

      {/* ── Main Layout ── */}
      <div style={styles.mainGrid}>

        {/* ── Left: Chart ── */}
        <div>

          {/* Hero price info */}
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <span style={styles.heroTicker}>{stock.ticker}</span>
                  <span style={styles.heroName}>{stock.name}</span>
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text3)' }}>Current Price</div>
                <div style={styles.currentPrice}>${stock.price.toLocaleString()}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>14-DAY FORECAST ({model.toUpperCase()})</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 32, fontWeight: 700, color: accentColor }}>
                  ${finalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 14, color: accentColor, marginTop: 2 }}>
                  {priceChange >= 0 ? '▲ +' : '▼ '}${Math.abs(priceChange).toFixed(2)} ({changePct >= 0 ? '+' : ''}{changePct.toFixed(2)}%)
                </div>
              </div>
            </div>

            {/* Model Selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {[['ensemble','Ensemble'],['lstm','LSTM'],['xgb','XGBoost']].map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => setModel(id)}
                  style={{ ...styles.modelBtn, borderColor: model === id ? 'var(--accent)' : 'var(--border)', background: model === id ? 'rgba(0,207,255,0.12)' : 'none', color: model === id ? 'var(--accent)' : 'var(--text2)' }}
                >
                  {label}
                </button>
              ))}
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 14, fontFamily: 'var(--mono)', fontSize: 11, alignItems: 'center' }}>
                <span style={{ color: 'var(--text3)' }}>─── Historical</span>
                <span style={{ color: accentColor }}>─── Forecast</span>
                {model === 'ensemble' && <span style={{ color: 'rgba(0,207,255,0.4)' }}>░░ Confidence Band</span>}
              </div>
            </div>

            {/* Forecast Chart */}
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }}
                  tickFormatter={v => v === 0 ? 'NOW' : v > 0 ? `+${v}d` : `${v}d`}
                  interval={4}
                />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }}
                  tickFormatter={v => `$${v.toLocaleString()}`}
                />
                <Tooltip content={<ForecastTooltip />} />

                {/* TODAY line */}
                <ReferenceLine x={0} stroke="var(--text3)" strokeDasharray="4 4" label={{ value: 'TODAY', fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} />

                {/* Confidence band (ensemble only) */}
                {model === 'ensemble' && (
                  <Area type="monotone" dataKey="upper" stroke="none" fill={up ? 'rgba(5,232,122,0.08)' : 'rgba(255,61,90,0.08)'} />
                )}
                {model === 'ensemble' && (
                  <Area type="monotone" dataKey="lower" stroke="none" fill="var(--bg)" />
                )}

                {/* Historical line */}
                <Line type="monotone" dataKey="historical" stroke="var(--text2)"   strokeWidth={2}   dot={false} name="historical" connectNulls={false} />

                {/* Forecast lines */}
                {model === 'ensemble' && <Line type="monotone" dataKey="ensemble" stroke={up ? 'var(--green)' : 'var(--red)'} strokeWidth={2.5} dot={false} name="ensemble" connectNulls={false} />}
                {model === 'lstm'     && <Line type="monotone" dataKey="lstm"     stroke={up ? 'var(--green)' : 'var(--red)'} strokeWidth={2.5} dot={false} name="lstm"     connectNulls={false} />}
                {model === 'xgb'     && <Line type="monotone" dataKey="xgb"      stroke={up ? 'var(--green)' : 'var(--red)'} strokeWidth={2.5} dot={false} name="xgb"      connectNulls={false} />}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Day-by-Day Forecast Table */}
          <div style={{ ...styles.card, marginTop: 16 }}>
            <div style={styles.label}>DAY-BY-DAY PRICE FORECAST</div>
            <div style={styles.forecastTableHead}>
              <span>DAY</span>
              <span>LSTM</span>
              <span>XGBOOST</span>
              <span>ENSEMBLE</span>
              <span>CHANGE</span>
              <span>SIGNAL</span>
            </div>
            {forecast.slice(0, 7).map((f, i) => {
              const val    = f[model] || f.ensemble;
              const prev   = i === 0 ? stock.price : (forecast[i - 1]?.[model] || forecast[i - 1]?.ensemble);
              const dayChg = val - prev;
              const dayPct = (dayChg / prev) * 100;
              const isUp   = dayChg >= 0;
              return (
                <div key={f.day} style={{ ...styles.forecastRow, background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)' }}>Day +{f.day}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>${f.lstm?.toFixed(2)}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>${f.xgb?.toFixed(2)}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600 }}>${f.ensemble?.toFixed(2)}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: isUp ? 'var(--green)' : 'var(--red)' }}>
                    {isUp ? '+' : ''}{dayPct.toFixed(2)}%
                  </span>
                  <span style={{ ...styles.signalBadge, background: isUp ? 'rgba(5,232,122,0.15)' : 'rgba(255,61,90,0.15)', color: isUp ? 'var(--green)' : 'var(--red)', border: `1px solid ${isUp ? 'rgba(5,232,122,0.35)' : 'rgba(255,61,90,0.35)'}` }}>
                    {isUp ? '▲ UP' : '▼ DOWN'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Right: Stats Sidebar ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Prediction Summary */}
          <div style={{ ...styles.card, borderColor: accentColor + '55' }}>
            <div style={styles.label}>PREDICTION SUMMARY</div>
            <div style={{ marginTop: 12 }}>
              {[
                ['Direction',   stock.direction === 'UP' ? '▲ BULLISH' : '▼ BEARISH', accentColor],
                ['Confidence',  `${stock.confidence}%`,                                 accentColor],
                ['Horizon',     '14 days',                                               'var(--text)'],
                ['Current',     `$${stock.price.toLocaleString()}`,                      'var(--text)'],
                ['Target',      `$${finalPrice.toFixed(2)}`,                             accentColor],
                ['Expected Δ',  `${priceChange >= 0 ? '+' : ''}${changePct.toFixed(2)}%`, accentColor],
              ].map(([k, v, c]) => (
                <div key={k} style={styles.summRow}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: c }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Confidence Bar */}
          <div style={styles.card}>
            <div style={styles.label}>MODEL CONFIDENCE</div>
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 48, fontWeight: 700, color: accentColor, lineHeight: 1 }}>
                {stock.confidence}%
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', marginTop: 6, marginBottom: 16 }}>
                {stock.confidence >= 80 ? 'HIGH CONFIDENCE' : stock.confidence >= 65 ? 'MEDIUM CONFIDENCE' : 'LOW CONFIDENCE'}
              </div>
              <div style={{ height: 10, borderRadius: 5, background: 'var(--bg4)' }}>
                <div style={{ height: '100%', width: `${stock.confidence}%`, background: `linear-gradient(90deg, ${up ? 'var(--greend)' : 'var(--redd)'}, ${accentColor})`, borderRadius: 5, transition: 'width 0.5s ease' }} />
              </div>
            </div>
          </div>

          {/* Model Accuracy */}
          <div style={styles.card}>
            <div style={styles.label}>MODEL PERFORMANCE</div>
            <div style={{ marginTop: 12 }}>
              {[
                ['Accuracy',  '73.4%'],
                ['Precision', '71.2%'],
                ['Recall',    '68.9%'],
                ['F1 Score',  '70.0%'],
              ].map(([k, v]) => (
                <div key={k} style={styles.summRow}>
                  <span style={{ color: 'var(--text3)' }}>{k}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* All stocks quick view */}
          <div style={styles.card}>
            <div style={styles.label}>ALL SIGNALS</div>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ALL.map(s => (
                <div
                  key={s.ticker}
                  onClick={() => setSelectedTicker(s.ticker)}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '6px 8px', borderRadius: 6, background: selectedTicker === s.ticker ? 'var(--bg4)' : 'transparent', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg4)'}
                  onMouseLeave={e => e.currentTarget.style.background = selectedTicker === s.ticker ? 'var(--bg4)' : 'transparent'}
                >
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--accent)', width: 44 }}>{s.ticker}</span>
                  <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'var(--bg5)' }}>
                    <div style={{ height: '100%', width: `${s.confidence}%`, background: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', borderRadius: 3 }} />
                  </div>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: s.direction === 'UP' ? 'var(--green)' : 'var(--red)', width: 60, textAlign: 'right' }}>
                    {s.direction} {s.confidence}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <RiskDisclaimer />
    </div>
  );
}

const styles = {
  page:             { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label:            { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em' },
  h1:               { fontSize: 24, fontWeight: 700, fontFamily: 'var(--display)' },
  selectorRow:      { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  pill:             { padding: '6px 14px', border: '1px solid', borderRadius: 20, fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' },
  mainGrid:         { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 16 },
  card:             { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  heroTicker:       { fontFamily: 'var(--mono)', fontSize: 22, fontWeight: 700, color: 'var(--accent)' },
  heroName:         { fontSize: 15, color: 'var(--text2)' },
  currentPrice:     { fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700 },
  modelBtn:         { padding: '7px 14px', border: '1px solid', borderRadius: 6, fontFamily: 'var(--mono)', fontSize: 11, cursor: 'pointer', transition: 'all 0.15s' },
  forecastTableHead:{ display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 80px 80px', gap: 8, padding: '10px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.07em', marginTop: 12 },
  forecastRow:      { display: 'grid', gridTemplateColumns: '60px 1fr 1fr 1fr 80px 80px', gap: 8, padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' },
  signalBadge:      { borderRadius: 4, padding: '3px 8px', fontFamily: 'var(--mono)', fontSize: 10, fontWeight: 600, textAlign: 'center' },
  summRow:          { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontFamily: 'var(--mono)', fontSize: 12 },
};