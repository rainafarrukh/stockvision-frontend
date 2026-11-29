import React, { useEffect, useState } from 'react';
import { ComposedChart, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { api } from '../api';
import { HORIZONS, direction } from './Markets';
import RiskDisclaimer from '../components/RiskDisclaimer';
import { Term } from '../glossary';

const MODEL_NAMES = { xgb: 'Prediction 1', lstm: 'Prediction 2', ensemble: 'Prediction 3', stack: 'Prediction 4' };
const SHORT = { '1_day': '1D', '1_week': '1W', '2_weeks': '2W', '3_weeks': '3W', '4_weeks': '4W' };
const sign = (v, d = 2) => `${v >= 0 ? '+' : ''}${Number(v).toFixed(d)}%`;
const money = (v) => `$${Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const optional = (p) => p.catch(() => null); // a missing part (no track record yet, not ranked) isn't an error

export default function Predictions({ stock, setPage }) {
  const [tab, setTab] = useState('1_week');
  const [pred, setPred] = useState(null);
  const [why, setWhy] = useState(null);
  const [rank, setRank] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setPred(null);
    setWhy(null);
    setRank(null);
    setError('');
    api(`/predict/${stock}?compare=true`)
      .then(setPred)
      .catch((err) => setError(err.message));
    optional(api(`/explain/${stock}`)).then((d) => setWhy(d || {}));
    optional(api(`/ranking/${stock}`)).then(setRank);
  }, [stock]);

  if (error) return <div style={{ color: 'var(--red)' }}>{error}</div>;
  if (!pred || pred.ticker !== stock)
    return <div style={styles.label}>LOADING PREDICTIONS FOR {stock}... THIS CAN TAKE 10 TO 20 SECONDS.</div>;

  const h = pred.horizons[tab];
  const w = why?.horizons?.[tab];
  const noTrust = h && h.change_pct === 0 && h.signal.label === 'No clear signal';

  // Forecast path: today, then each horizon's predicted price and likely range
  const path = [
    { name: 'Today', price: pred.current_close, range: [pred.current_close, pred.current_close] },
    ...HORIZONS.map(([k]) => ({
      name: SHORT[k],
      price: pred.horizons[k].predicted_close,
      range: [pred.horizons[k].likely_range.low, pred.horizons[k].likely_range.high],
    })),
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
        <div>
          <div style={styles.label}>PREDICTIONS · BASED ON THE CLOSE ON {pred.as_of_date?.slice(0, 10)}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span style={styles.ticker}>{pred.ticker}</span>
            <span style={styles.price}>{money(pred.current_close)}</span>
          </div>
        </div>
        <div style={{ ...styles.label, textAlign: 'right' }}>
          NEWS TODAY: {pred.news_today.article_count} ARTICLES
          {pred.news_today.article_count > 0 &&
            `, MOSTLY ${pred.news_today.sentiment_score > 0.05 ? 'POSITIVE' : pred.news_today.sentiment_score < -0.05 ? 'NEGATIVE' : 'NEUTRAL'}`}
        </div>
      </div>

      {/* Horizon tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {[...HORIZONS, ['1_year', '1 year']].map(([k, name]) => (
          <button key={k} onClick={() => setTab(k)} style={styles.btn(tab === k)}>
            {name}
          </button>
        ))}
      </div>

      {tab === '1_year' ? (
        <OneYear rank={rank} setPage={setPage} />
      ) : (
        <>
          <div style={styles.grid}>
            {/* Forecast card */}
            <div style={styles.card}>
              <div style={styles.label}>FORECAST</div>
              <div style={{ fontSize: 15, margin: '8px 0 14px', lineHeight: 1.5 }}>{w?.summary || '...'}</div>
              {[
                ['Predicted price', `${money(h.predicted_close)} (${sign(h.change_pct)})`],
                ['Likely range', `${money(h.likely_range.low)} to ${money(h.likely_range.high)}`],
                [
                  'Signal',
                  ((d) => (
                    <span style={{ color: d.color, fontWeight: d.strong ? 700 : 400 }}>
                      {d.text}
                      {d.strong && ` · ${h.signal.confidence_pct}% confidence`}
                    </span>
                  ))(direction(h.change_pct, h.signal.label)),
                ],
              ].map(([k, v]) => (
                <div key={k} style={styles.row}>
                  <span style={{ color: 'var(--text3)' }}>
                    <Term name={k} />
                  </span>
                  <span>{v}</span>
                </div>
              ))}
            </div>

            {/* Forecast path chart */}
            <div style={styles.card}>
              <div style={styles.label}>PREDICTED PRICE AND LIKELY RANGE, 1 DAY TO 4 WEEKS</div>
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={path} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} />
                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }}
                  />
                  <Tooltip
                    contentStyle={styles.tip}
                    formatter={(v) => (Array.isArray(v) ? `${money(v[0])} to ${money(v[1])}` : money(v))}
                  />
                  <Area dataKey="range" name="Likely range" stroke="none" fill="var(--accent)" fillOpacity={0.15} />
                  <Line dataKey="price" name="Predicted price" stroke="var(--accent)" strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Why (SHAP) */}
          <div style={{ ...styles.card, marginTop: 16 }}>
            <div style={styles.label}>WHY</div>
            {!why ? (
              <div style={styles.note}>Working out the reasons...</div>
            ) : !w ? (
              <div style={styles.note}>Explanations aren't available for this stock.</div>
            ) : (
              <>
                <ul style={{ margin: '10px 0 16px 18px', lineHeight: 1.7, fontSize: 13, color: 'var(--text2)' }}>
                  {w.explanation
                    .filter((line) => !line.startsWith('Forecasts like this'))
                    .map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                </ul>
                {!noTrust && <div style={styles.label}>WHAT PUSHED THE PRICE UP OR DOWN</div>}
                {!noTrust &&
                  (() => {
                    const key = 'effect_pct';
                    const max = Math.max(...w.reasons.map((r) => Math.abs(r[key])), 0.0001);
                    return w.reasons.map((r) => (
                      <div key={r.feature} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
                        <span style={{ width: 260, fontSize: 12 }}>{r.label}</span>
                        <div style={{ flex: 1, display: 'flex' }}>
                          <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                            {r[key] < 0 && (
                              <div
                                style={{
                                  ...styles.bar,
                                  width: `${(Math.abs(r[key]) / max) * 100}%`,
                                  background: 'var(--red)',
                                }}
                              />
                            )}
                          </div>
                          <div style={{ width: 1, background: 'var(--border2)' }} />
                          <div style={{ flex: 1 }}>
                            {r[key] > 0 && (
                              <div
                                style={{ ...styles.bar, width: `${(r[key] / max) * 100}%`, background: 'var(--green)' }}
                              />
                            )}
                          </div>
                        </div>
                        <span
                          style={{
                            width: 80,
                            textAlign: 'right',
                            fontFamily: 'var(--mono)',
                            fontSize: 11,
                            color: r[key] >= 0 ? 'var(--green)' : 'var(--red)',
                          }}
                        >
                          {sign(r[key], 3)}
                        </span>
                      </div>
                    ));
                  })()}
                {!noTrust && <div style={styles.note}>Green bars push the price up, red bars pull it down.</div>}
              </>
            )}
          </div>

          {/* Compare models (tucked away) */}
          <details style={{ ...styles.card, marginTop: 16 }}>
            <summary style={{ ...styles.label, cursor: 'pointer' }}>OUR PREDICTIONS</summary>
            <table style={styles.table}>
              <thead>
                <tr>
                  {['', 'EXPECTED CHANGE', ''].map((c, i) => (
                    <th key={i} style={styles.th}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {h.compare_models.map((c) => (
                  <tr key={c.model}>
                    <td style={styles.td}>{MODEL_NAMES[c.model]}</td>
                    <td style={styles.td}>{sign(c.change_pct, 3)}</td>
                    <td style={{ ...styles.td, color: 'var(--accent)' }}>{c.used_by_app && 'Used by the app'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>

          <Simulator stock={stock} horizon={tab} />
        </>
      )}

      <RiskDisclaimer />
    </div>
  );
}

// Profit simulator: what following this stock's predictions would have done over the last 2 years
function Simulator({ stock, horizon }) {
  const [cash, setCash] = useState(10000);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');

  const run = (amount) => {
    setRes(null);
    setError('');
    api(`/simulator/${stock}?horizon=${horizon}&initial_cash=${amount}`)
      .then(setRes)
      .catch((err) => setError(err.message));
  };
  useEffect(() => {
    run(10000);
    setCash(10000);
  }, [stock, horizon]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = HORIZONS.find(([h]) => h === horizon)[1];
  return (
    <div style={{ ...styles.card, marginTop: 16 }}>
      <div style={styles.label}>PROFIT SIMULATOR</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0' }}>
        <span style={{ fontSize: 13, color: 'var(--text2)' }}>Starting amount $</span>
        <input
          type="number"
          min="1"
          value={cash}
          onChange={(e) => setCash(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && cash > 0 && run(cash)}
          style={{ ...styles.input, flex: 'none', width: 120 }}
        />
        <button onClick={() => cash > 0 && run(cash)} style={styles.btn(true)}>
          Run
        </button>
      </div>
      {error ? (
        <div style={styles.note}>{error}</div>
      ) : !res ? (
        <div style={styles.note}>Running the simulation...</div>
      ) : (
        <>
          <div style={{ fontSize: 14, lineHeight: 1.7 }}>
            If you had followed our {name} predictions for {stock} from {res.methodology.test_period[0]} to{' '}
            {res.methodology.test_period[1]} (buying when we expected a rise, otherwise keeping the cash),{' '}
            {money(res.strategy.initial_cash)} would have become{' '}
            <b style={{ color: res.strategy.roi_pct >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {money(res.strategy.final_value)}
            </b>{' '}
            ({sign(res.strategy.roi_pct)}). Simply buying and holding the stock would have given{' '}
            <b style={{ color: res.buy_and_hold_benchmark.roi_pct >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {money(res.buy_and_hold_benchmark.final_value)}
            </b>{' '}
            ({sign(res.buy_and_hold_benchmark.roi_pct)}).
          </div>
          <div style={styles.note}>
            {res.strategy.number_of_trades} trades, {res.strategy.winning_trades} made a profit. Includes a 0.1% fee on
            every buy and sell. The predictions came from models that never saw these 2 years. Past results don't
            guarantee future ones.
          </div>
        </>
      )}
    </div>
  );
}

function OneYear({ rank, setPage }) {
  if (!rank)
    return (
      <div style={styles.card}>
        <div style={styles.note}>
          This stock isn't in the 1-year ranking. Only current S&P 500 stocks with at least 2 years of prices are
          ranked.
        </div>
      </div>
    );
  return (
    <div style={styles.grid}>
      <div style={styles.card}>
        <div style={styles.label}>1-YEAR RANKING · AS OF {rank.as_of}</div>
        <div style={{ fontSize: 15, margin: '8px 0 14px' }}>
          #{rank.rank} of {rank.stocks_ranked}: <span style={{ color: 'var(--accent)' }}>{rank.group}</span>
        </div>
        {[
          [
            <Term name="Vs the market" label="Expected vs the market" />,
            <span style={{ color: rank.vs_market_pct >= 0 ? 'var(--green)' : 'var(--red)' }}>
              {sign(rank.vs_market_pct, 1)}
            </span>,
          ],
          ['Expected return if the market has a usual year', sign(rank.if_market_usual_pct, 1)],
          [
            <Term name="Likely range (1 year)" label="Likely range (about 8 times in 10)" />,
            `${sign(rank.likely_range.low_pct, 1)} to ${sign(rank.likely_range.high_pct, 1)}`,
          ],
          [
            'Narrower range (about half the time)',
            `${sign(rank.half_range.low_pct, 1)} to ${sign(rank.half_range.high_pct, 1)}`,
          ],
          [<Term name="If the market falls 10%" />, sign(rank.if_market_falls_10_pct, 1)],
          [<Term name="Moves with the market" label="Moves compared with the market" />, `${rank.moves_vs_market}x`],
        ].map(([k, v], i) => (
          <div key={i} style={styles.row}>
            <span style={{ color: 'var(--text3)' }}>{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div style={styles.card}>
        <div style={styles.label}>WHY</div>
        <ul style={{ margin: '10px 0 0 18px', lineHeight: 1.7, fontSize: 13, color: 'var(--text2)' }}>
          {rank.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
        {rank.notes.map((n, i) => (
          <div key={i} style={styles.note}>
            {n}
          </div>
        ))}
        <button onClick={() => setPage('ranking')} style={{ ...styles.btn(true), marginTop: 14 }}>
          See the full ranking →
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  label: { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.1em' },
  ticker: { fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700, color: 'var(--accent)' },
  price: { fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 700 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  card: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8, padding: 20 },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    padding: '8px 0',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--mono)',
    fontSize: 12,
  },
  note: { fontSize: 12, color: 'var(--text3)', marginTop: 12, lineHeight: 1.5 },
  bar: { height: 10, borderRadius: 2 },
  input: {
    flex: 1,
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '8px 12px',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--text)',
    outline: 'none',
  },
  btn: (on) => ({
    padding: '7px 14px',
    border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 6,
    fontFamily: 'var(--mono)',
    fontSize: 11,
    cursor: 'pointer',
    background: on ? 'rgba(0,207,255,0.12)' : 'none',
    color: on ? 'var(--accent)' : 'var(--text2)',
  }),
  table: { width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: 12, marginTop: 12 },
  th: {
    textAlign: 'left',
    padding: '8px 10px',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.08em',
    borderBottom: '1px solid var(--border)',
  },
  td: { padding: '8px 10px', borderBottom: '1px solid var(--border)' },
  tip: {
    background: 'var(--bg3)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    fontFamily: 'var(--mono)',
    fontSize: 11,
  },
};
