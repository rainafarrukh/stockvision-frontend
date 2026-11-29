import { useState, useEffect, useRef } from 'react';

/* ─── CONSTANTS ─── */
const ROTATE_WORDS = ['Vision', 'Precision', 'Confidence', 'Clarity', 'Insight'];

const FEATURES = [
  {
    icon: '📈',
    title: 'Predictions With Reasons',
    desc: 'XGBoost and LSTM models trained on the S&P 500 predict 1 day to 4 weeks ahead, with a likely range and plain-language SHAP reasons.',
    color: '#12C8FF',
  },
  {
    icon: '📰',
    title: 'News Sentiment',
    desc: 'Daily news for every stock, each article scored as positive, negative or neutral.',
    color: '#53A8FF',
  },
  {
    icon: '🏆',
    title: '1-Year Ranking',
    desc: 'Every S&P 500 stock ranked by how likely it is to beat the market over the next year, tested on 14 past years.',
    color: '#B06AFF',
  },
  {
    icon: '⭐',
    title: 'My Stocks',
    desc: "Keep your own list of stocks with their price, next week's signal and 1-year rank in one place.",
    color: '#53A8FF',
  },
];

/* ─── HOOKS ─── */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setInView(true);
      },
      { threshold },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
}

/* ─── MINI SPARKLINE ─── */
function Sparkline({ color = '#12C8FF', width = 80, height = 32, up = true }) {
  const pts = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      x: i,
      y: 0.5 + (Math.random() - 0.5) * 0.3 + (up ? i * 0.025 : -i * 0.025),
    })),
  ).current;
  const xs = pts.map((p) => (p.x / 11) * width);
  const ys = pts.map((p) => height - p.y * height);
  const d = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={`sg${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${width},${height} L0,${height} Z`} fill={`url(#sg${color.replace('#', '')})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── CANDLESTICK CHART ─── */
function CandleChart({ width = 220, height = 80 }) {
  const candles = useRef(
    Array.from({ length: 14 }, (_, i) => {
      const open = 50 + i * 2 + (Math.random() - 0.5) * 8;
      const close = open + (Math.random() - 0.4) * 10;
      const high = Math.max(open, close) + Math.random() * 5;
      const low = Math.min(open, close) - Math.random() * 5;
      return { open, close, high, low };
    }),
  ).current;
  const allVals = candles.flatMap((c) => [c.high, c.low]);
  const minV = Math.min(...allVals),
    maxV = Math.max(...allVals);
  const toY = (v) => height - ((v - minV) / (maxV - minV)) * height;
  const cw = 10,
    gap = 6,
    total = cw + gap;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {candles.map((c, i) => {
        const x = i * total + gap;
        const up = c.close >= c.open;
        const col = up ? '#12C8FF' : '#FF6B6B';
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyH = Math.max(2, Math.abs(toY(c.open) - toY(c.close)));
        return (
          <g key={i}>
            <line
              x1={x + cw / 2}
              y1={toY(c.high)}
              x2={x + cw / 2}
              y2={toY(c.low)}
              stroke={col}
              strokeWidth="1"
              opacity="0.6"
            />
            <rect x={x} y={bodyTop} width={cw} height={bodyH} fill={col} opacity="0.85" rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

/* ─── DONUT CHART ─── */
function DonutChart({ pct = 73, color = '#12C8FF', size = 80 }) {
  const r = 28,
    cx = size / 2,
    cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1E2630" strokeWidth="8" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`}
        strokeDashoffset={circ * 0.25}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      <text x={cx} y={cy + 5} textAnchor="middle" fill={color} fontSize="13" fontWeight="600" fontFamily="monospace">
        {pct}%
      </text>
    </svg>
  );
}

/* ─── ANIMATED BG GRID ─── */
function BgGrid() {
  return (
    <svg
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.07, pointerEvents: 'none' }}
    >
      <defs>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#12C8FF" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
}

/* ─── HERO DASHBOARD MOCKUP ─── */
function HeroDashboard() {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: 460,
        background: 'rgba(13,17,23,0.85)',
        border: '1px solid #1E2630',
        borderRadius: 16,
        padding: '20px 20px 16px',
        backdropFilter: 'blur(16px)',
        boxShadow: '0 0 60px rgba(18,200,255,0.08), 0 40px 80px rgba(0,0,0,0.6)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 12, color: '#7D8590', fontFamily: 'monospace' }}>STOCKVISION ANALYTICS</span>
        <span
          style={{
            fontSize: 11,
            color: '#12C8FF',
            background: '#12C8FF18',
            padding: '2px 8px',
            borderRadius: 4,
            fontFamily: 'monospace',
          }}
        >
          EXAMPLE
        </span>
      </div>

      {/* Candlestick */}
      <div style={{ background: '#060A10', borderRadius: 8, padding: '12px 10px', marginBottom: 14 }}>
        <div style={{ fontSize: 10, color: '#3D444D', fontFamily: 'monospace', marginBottom: 8 }}>
          AI TREND FORECAST
        </div>
        <CandleChart width={420} height={70} />
      </div>

      {/* Row: sentiment + gainers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12 }}>
        <div style={{ background: '#060A10', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 10, color: '#3D444D', fontFamily: 'monospace', marginBottom: 6 }}>AI CONFIDENCE</div>
          <DonutChart pct={73} color="#12C8FF" size={72} />
          <div style={{ fontSize: 10, color: '#12C8FF', marginTop: 4, fontFamily: 'monospace' }}>82% STRONG</div>
        </div>
        <div style={{ background: '#060A10', borderRadius: 8, padding: '10px 14px' }}>
          <div style={{ fontSize: 10, color: '#3D444D', fontFamily: 'monospace', marginBottom: 8 }}>
            TRENDING STOCKS
          </div>
          {[
            { sym: 'AMD', v: '+5.1%' },
            { sym: 'NVDA', v: '+4.8%' },
            { sym: 'PLTR', v: '+6.2%' },
          ].map((s) => (
            <div key={s.sym} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: '#7D8590', fontFamily: 'monospace' }}>{s.sym}</span>
              <span style={{ fontSize: 12, color: '#12C8FF', fontFamily: 'monospace' }}>{s.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─── */
export default function HomePage({ setPage }) {
  const [wordIdx, setWordIdx] = useState(0);
  const [wordVisible, setWordVisible] = useState(true);
  const [heroVisible, setHeroVisible] = useState(false);
  const [featRef, featInView] = useInView(0.1);

  useEffect(() => {
    setTimeout(() => setHeroVisible(true), 100);
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setWordVisible(false);
      setTimeout(() => {
        setWordIdx((i) => (i + 1) % ROTATE_WORDS.length);
        setWordVisible(true);
      }, 300);
    }, 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      style={{
        background: '#020814',
        minHeight: '100vh',
        color: '#E6EDF3',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        overflowX: 'hidden',
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* ── NAV ── */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 200,
          height: 60,
          borderBottom: '1px solid #1E2630',
          background: 'rgba(1,4,9,0.8)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 48px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: '#12C8FF', fontSize: 22 }}>◈</span>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: '-0.03em' }}>StockVision</span>
        </div>
        <div style={{ display: 'flex', gap: 28, fontSize: 13.5, color: '#7D8590', alignItems: 'center' }}>
          <span style={{ cursor: 'pointer' }} onClick={() => featRef.current?.scrollIntoView({ behavior: 'smooth' })}>
            Features
          </span>
          <span style={{ cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 2500, behavior: 'smooth' })}>
            Workflow
          </span>

          <button
            onClick={() => setPage('login')}
            style={{
              background: 'transparent',
              border: '1px solid #1E2630',
              color: '#E6EDF3',
              padding: '8px 14px',
              borderRadius: 8,
              cursor: 'pointer',
            }}
          >
            Login
          </button>

          <button
            onClick={() => setPage('signup')}
            style={{
              background: '#12C8FF',
              border: 'none',
              color: '#010409',
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* ── SECTION 1: HERO ── */}
      <section
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          paddingTop: 40,
          overflow: 'hidden',
        }}
      >
        <BgGrid />

        {/* Glow orbs */}
        <div
          style={{
            position: 'absolute',
            top: '20%',
            left: '10%',
            width: 320,
            height: 320,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,255,178,0.05) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            right: '5%',
            width: 380,
            height: 380,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,207,255,0.04) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            maxWidth: 1120,
            margin: '0 auto',
            padding: '60px 36px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 56,
            alignItems: 'center',
            width: '100%',
          }}
        >
          {/* Left */}
          <div
            style={{
              transition: 'opacity 0.9s, transform 0.9s',
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'translateY(0)' : 'translateY(40px)',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#12C8FF18',
                border: '1px solid #12C8FF30',
                borderRadius: 20,
                padding: '5px 14px',
                marginBottom: 22,
                fontSize: 10,
                fontWeight: 600,
                letterSpacing: '0.1em',
                color: '#12C8FF',
                fontFamily: 'monospace',
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: '#12C8FF',
                  display: 'inline-block',
                  animation: 'pulse 2s infinite',
                }}
              />
              AI-POWERED MARKET INTELLIGENCE
            </div>

            <h1
              style={{
                fontSize: 'clamp(34px,4.6vw,56px)',
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
                margin: '0 0 6px',
                color: '#E6EDF3',
              }}
            >
              Invest with
            </h1>

            <h1
              style={{
                fontSize: 'clamp(34px,4.6vw,56px)',
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: '-0.04em',
                margin: '0 0 20px',
                color: '#12C8FF',
                transition: 'opacity 0.3s, transform 0.3s',
                opacity: wordVisible ? 1 : 0,
                transform: wordVisible ? 'translateY(0)' : 'translateY(8px)',
              }}
            >
              {ROTATE_WORDS[wordIdx]}.
            </h1>

            <p
              style={{
                fontSize: 15,
                color: '#7D8590',
                lineHeight: 1.65,
                margin: '0 0 30px',
                maxWidth: 430,
              }}
            >
              Decode market trends, predict stock movement, and make smarter investment decisions with daily AI
              analytics.
            </p>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setPage('login')}
                style={{
                  background: '#12C8FF',
                  color: '#010409',
                  border: 'none',
                  borderRadius: 8,
                  padding: '12px 26px',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Get Started
              </button>
            </div>
          </div>

          {/* Right — dashboard mockup */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              transition: 'opacity 1.1s 0.3s, transform 1.1s 0.3s',
              opacity: heroVisible ? 1 : 0,
              transform: heroVisible ? 'translateY(0)' : 'translateY(30px)',
              padding: '20px 10px',
            }}
          >
            <HeroDashboard />
          </div>
        </div>
      </section>

      {/* ── SECTION 3: FEATURES ── */}
      <section ref={featRef} style={{ maxWidth: 980, margin: '0 auto', padding: '70px 36px' }}>
        <div style={{ textAlign: 'center', marginBottom: 42 }}>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: 10,
              color: '#12C8FF',
              letterSpacing: '0.15em',
              marginBottom: 12,
            }}
          >
            CAPABILITIES
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.03em', color: '#E6EDF3', margin: 0 }}>
            Everything You Need to
            <br />
            Read the Market.
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {FEATURES.map((f, i) => (
            <div
              key={i}
              style={{
                background: '#08111F',
                border: '1px solid #1E2630',
                borderRadius: 12,
                padding: '24px 22px',
                cursor: 'default',
                position: 'relative',
                overflow: 'hidden',
                transition: `opacity 0.6s ${i * 100}ms, transform 0.6s ${i * 100}ms, border-color 0.3s, box-shadow 0.3s`,
                opacity: featInView ? 1 : 0,
                transform: featInView ? 'translateY(0)' : 'translateY(28px)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = f.color + '50';
                e.currentTarget.style.boxShadow = `0 0 40px ${f.color}12`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1E2630';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 2,
                  background: `linear-gradient(90deg, transparent, ${f.color}60, transparent)`,
                }}
              />

              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}
              >
                <span style={{ fontSize: 26 }}>{f.icon}</span>
                <Sparkline color={f.color} width={56} height={22} up={true} />
              </div>

              <h3
                style={{ fontSize: 16, fontWeight: 600, color: '#E6EDF3', margin: '0 0 8px', letterSpacing: '-0.02em' }}
              >
                {f.title}
              </h3>

              <p style={{ fontSize: 13, color: '#7D8590', lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 7: HOW IT WORKS ── */}
      {/* ================= HOW STOCKVISION WORKS ================= */}
      <div
        style={{
          padding: '90px 60px',
          background: '#030A16',
          borderTop: '1px solid #0D1A2A',
          borderBottom: '1px solid #0D1A2A',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 60 }}>
          <div
            style={{
              color: '#12C8FF',
              fontSize: 11,
              letterSpacing: 4,
              marginBottom: 14,
              fontFamily: 'monospace',
            }}
          >
            WORKFLOW
          </div>

          <h2
            style={{
              fontSize: 40,
              color: '#E6EDF3',
              fontWeight: 700,
              marginBottom: 12,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            From Data To Decision.
          </h2>

          <p
            style={{
              color: '#7D8590',
              fontSize: 14,
              maxWidth: 580,
              margin: '0 auto',
              lineHeight: 1.7,
            }}
          >
            StockVision transforms complex live market information into fast, actionable AI-driven investment clarity.
          </p>
        </div>

        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 18,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 31,
              left: '8%',
              right: '8%',
              height: 1,
              background: 'linear-gradient(to right, #12324E, #12C8FF40, #12324E)',
              zIndex: 0,
            }}
          ></div>

          {[
            {
              num: '01',
              title: 'Scan The Market',
              desc: 'Track live prices, unusual spikes and movement shifts instantly.',
            },
            {
              num: '02',
              title: 'Read AI Signals',
              desc: 'Our engine analyzes sentiment and historical technical behavior.',
            },
            {
              num: '03',
              title: 'Get Predictions',
              desc: 'Receive bullish or bearish forecasts generated by AI models.',
            },
            {
              num: '04',
              title: 'Compare Winners',
              desc: 'View top movers and strongest opportunities at a glance.',
            },
            {
              num: '05',
              title: 'Make The Move',
              desc: 'Take investment decisions with clearer timing and less guesswork.',
            },
          ].map((step) => (
            <div
              key={step.num}
              style={{
                position: 'relative',
                zIndex: 2,
                flex: 1,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 62,
                  height: 62,
                  margin: '0 auto',
                  borderRadius: '50%',
                  border: '1px solid #12324E',
                  background: 'rgba(7,15,28,0.9)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  color: '#12C8FF',
                  fontSize: 16,
                  boxShadow: '0 0 18px rgba(18,200,255,0.05)',
                  marginBottom: 16,
                }}
              >
                ◇
              </div>

              <div
                style={{
                  color: '#12C8FF',
                  fontSize: 11,
                  marginBottom: 10,
                  fontFamily: 'monospace',
                }}
              >
                {step.num}
              </div>

              <div
                style={{
                  color: '#E6EDF3',
                  fontSize: 18,
                  fontWeight: 600,
                  lineHeight: 1.4,
                  marginBottom: 10,
                }}
              >
                {step.title}
              </div>

              <div
                style={{
                  color: '#7D8590',
                  fontSize: 12,
                  lineHeight: 1.7,
                  maxWidth: 170,
                  margin: '0 auto',
                }}
              >
                {step.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION 8: CTA ── */}
      <section style={{ position: 'relative', padding: '120px 48px', textAlign: 'center', overflow: 'hidden' }}>
        <BgGrid />
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(18,200,255,0.07) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'relative' }}>
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: 11,
              color: '#12C8FF',
              letterSpacing: '0.15em',
              marginBottom: 20,
            }}
          >
            GET STARTED TODAY
          </div>
          <h2
            style={{
              fontSize: 'clamp(36px,5vw,60px)',
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: '#E6EDF3',
              margin: '0 0 20px',
              lineHeight: 1.1,
            }}
          >
            Ready to See What
            <br />
            the Market Misses?
          </h2>
          <p style={{ fontSize: 16, color: '#7D8590', marginBottom: 44, lineHeight: 1.7 }}>
            Create a free account and see today's signals for every S&P 500 stock.
          </p>
          <button
            onClick={() => setPage('signup')}
            style={{
              background: '#12C8FF',
              color: '#010409',
              border: 'none',
              borderRadius: 10,
              padding: '16px 44px',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: '-0.01em',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(18,200,255,0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = '';
              e.currentTarget.style.boxShadow = '';
            }}
          >
            Get Started
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        style={{
          borderTop: '1px solid #1E2630',
          padding: '24px 48px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#12C8FF', fontSize: 16 }}>◈</span>
          <span style={{ fontWeight: 700, fontSize: 14, color: '#7D8590' }}>StockVision</span>
        </div>
        <span style={{ fontSize: 11, color: '#3D444D', fontFamily: 'monospace' }}>
          Not financial advice · Predictions are probabilistic estimates only
        </span>
      </footer>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes scroll { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:#010409}
        ::-webkit-scrollbar-thumb{background:#1E2630;border-radius:3px}
        input::placeholder{color:#3D444D}
      `}</style>
    </div>
  );
}
