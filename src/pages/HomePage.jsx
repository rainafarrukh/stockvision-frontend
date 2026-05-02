import { useState, useEffect, useRef, useCallback } from "react";

/* ─── CONSTANTS ─── */
const ROTATE_WORDS = ["Vision", "Precision", "Confidence", "Clarity", "Insight"];

const TICKER_DATA = [
  { sym: "AAPL", val: "+2.3%", up: true }, { sym: "NVDA", val: "+4.8%", up: true },
  { sym: "TSLA", val: "-1.2%", up: false }, { sym: "META", val: "+0.9%", up: true },
  { sym: "BTC",  val: "+3.4%", up: true }, { sym: "AMZN", val: "+1.7%", up: true },
  { sym: "MSFT", val: "+0.6%", up: true }, { sym: "GOOG", val: "-0.4%", up: false },
  { sym: "AMD",  val: "+5.1%", up: true }, { sym: "NFLX", val: "-2.0%", up: false },
  { sym: "SPY",  val: "+0.8%", up: true }, { sym: "QQQ",  val: "+1.1%", up: true },
];

const FEATURES = [
  { icon: "📈", title: "AI Price Prediction", desc: "Forecast short-term market movement using transformer-based ML models trained on 10+ years of market data.", color: "#12C8FF" },
  { icon: "📰", title: "News Sentiment Scanner", desc: "Analyze bullish and bearish impact of financial news, earnings calls, and SEC filings — instantly.", color: "#53A8FF" },
  { icon: "💼", title: "Smart Portfolio Tracking", desc: "Monitor holdings, gains, losses, and get AI-driven optimization recommendations in real time.", color: "#B06AFF" },
  { icon: "⚡", title: "Real-Time Trading Signals", desc: "Get breakout alerts, unusual volume spikes, momentum indicators, and options flow analysis.", color: "#53A8FF" },
];

const GAINERS = [
  { sym: "NVDA", pct: "+4.8%", price: "891.20" },
  { sym: "AMD",  pct: "+5.1%", price: "172.44" },
  { sym: "AAPL", pct: "+2.3%", price: "189.30" },
  { sym: "META", pct: "+0.9%", price: "512.60" },
];
const LOSERS = [
  { sym: "TSLA", pct: "-1.2%", price: "248.50" },
  { sym: "NFLX", pct: "-2.0%", price: "621.10" },
  { sym: "GOOG", pct: "-0.4%", price: "174.20" },
  { sym: "INTC", pct: "-3.1%", price: "31.80" },
];
const TRENDING = [
  { sym: "BTC",  pct: "+3.4%", price: "68,420" },
  { sym: "PLTR", pct: "+6.2%", price: "24.40" },
  { sym: "RIVN", pct: "+4.0%", price: "14.20" },
  { sym: "SOFI", pct: "+2.8%", price: "8.90" },
];

const STATS = [
  { end: 500, suffix: "+", label: "Stocks Monitored" },
  { end: 95,  suffix: "%", label: "Sentiment Accuracy" },
  { end: 24,  suffix: "/7", label: "Live Data Processing" },
  { end: 10,  suffix: "K+", label: "Predictions Generated" },
];

const MOCK_PREDICTIONS = {
  TSLA: { trend: "Bullish ↑", confidence: 82, sentiment: "Positive", rec: "Buy", color: "#12C8FF" },
  AAPL: { trend: "Bullish ↑", confidence: 78, sentiment: "Positive", rec: "Hold", color: "12C8FF" },
  NVDA: { trend: "Bullish ↑", confidence: 91, sentiment: "Very Positive", rec: "Buy", color: "12C8FF" },
  META: { trend: "Neutral →", confidence: 61, sentiment: "Mixed", rec: "Hold", color: "#53A8FF" },
  GOOG: { trend: "Bearish ↓", confidence: 67, sentiment: "Negative", rec: "Sell", color: "#FF6B6B" },
  NFLX: { trend: "Bearish ↓", confidence: 72, sentiment: "Negative", rec: "Sell", color: "#FF6B6B" },
  AMD:  { trend: "Bullish ↑", confidence: 85, sentiment: "Positive", rec: "Buy", color: "#12C8FF" },
  BTC:  { trend: "Bullish ↑", confidence: 76, sentiment: "Positive", rec: "Buy", color: "#12C8FF" },
};

/* ─── HOOKS ─── */
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

function useCounter(end, active, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      setCount(Math.floor(prog * end));
      if (prog < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [active, end, duration]);
  return count;
}

/* ─── MINI SPARKLINE ─── */
function Sparkline({ color = "#12C8FF", width = 80, height = 32, up = true }) {
  const pts = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      x: i,
      y: 0.5 + (Math.random() - 0.5) * 0.3 + (up ? i * 0.025 : -i * 0.025),
    }))
  ).current;
  const xs = pts.map((p) => (p.x / 11) * width);
  const ys = pts.map((p) => height - p.y * height);
  const d = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={`sg${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${width},${height} L0,${height} Z`} fill={`url(#sg${color.replace("#","")})`} />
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
    })
  ).current;
  const allVals = candles.flatMap((c) => [c.high, c.low]);
  const minV = Math.min(...allVals), maxV = Math.max(...allVals);
  const toY = (v) => height - ((v - minV) / (maxV - minV)) * height;
  const cw = 10, gap = 6, total = cw + gap;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {candles.map((c, i) => {
        const x = i * total + gap;
        const up = c.close >= c.open;
        const col = up ? "#12C8FF" : "#FF6B6B";
        const bodyTop = toY(Math.max(c.open, c.close));
        const bodyH = Math.max(2, Math.abs(toY(c.open) - toY(c.close)));
        return (
          <g key={i}>
            <line x1={x + cw / 2} y1={toY(c.high)} x2={x + cw / 2} y2={toY(c.low)} stroke={col} strokeWidth="1" opacity="0.6" />
            <rect x={x} y={bodyTop} width={cw} height={bodyH} fill={col} opacity="0.85" rx="1" />
          </g>
        );
      })}
    </svg>
  );
}

/* ─── DONUT CHART ─── */
function DonutChart({ pct = 73, color = "#12C8FF", size = 80 }) {
  const r = 28, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1E2630" strokeWidth="8" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`} strokeDashoffset={circ * 0.25}
        strokeLinecap="round" style={{ transition: "stroke-dasharray 1s ease" }} />
      <text x={cx} y={cy + 5} textAnchor="middle" fill={color} fontSize="13" fontWeight="600" fontFamily="monospace">{pct}%</text>
    </svg>
  );
}

/* ─── ANIMATED BG GRID ─── */
function BgGrid() {
  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.07, pointerEvents: "none" }}>
      <defs>
        <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#12C8FF" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
  );
}

/* ─── STAT COUNTER ─── */
function StatCard({ end, suffix, label, active }) {
  const count = useCounter(end, active);
  return (
    <div style={{ textAlign: "center", padding: "32px 16px" }}>
      <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: "-0.04em", color: "#E6EDF3", fontFamily: "monospace", lineHeight: 1 }}>
        {count}{suffix}
      </div>
      <div style={{ fontSize: 13, color: "#7D8590", marginTop: 10, letterSpacing: "0.05em" }}>{label}</div>
    </div>
  );
}

/* ─── MARKET PANEL ─── */
function MarketPanel({ title, items, accentColor }) {
  return (
    <div style={{
      background: "#08111F", border: `1px solid ${accentColor}30`,
      borderRadius: 12, padding: "20px 20px 16px", flex: 1,
      boxShadow: `0 0 30px ${accentColor}08`,
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", color: accentColor, marginBottom: 16, fontFamily: "monospace" }}>
        {title}
      </div>
      {items.map((it) => (
        <div key={it.sym} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E6EDF3", fontFamily: "monospace" }}>{it.sym}</div>
            <div style={{ fontSize: 11, color: "#3D444D", marginTop: 1 }}>${it.price}</div>
          </div>
          <Sparkline color={accentColor} width={60} height={24} up={it.pct.startsWith("+")} />
          <div style={{ fontSize: 13, fontWeight: 600, color: accentColor, fontFamily: "monospace", minWidth: 54, textAlign: "right" }}>{it.pct}</div>
        </div>
      ))}
    </div>
  );
}

/* ─── HERO DASHBOARD MOCKUP ─── */
function HeroDashboard() {
  return (
    <div style={{
      position: "relative", width: "100%", maxWidth: 460,
      background: "rgba(13,17,23,0.85)",
      border: "1px solid #1E2630",
      borderRadius: 16,
      padding: "20px 20px 16px",
      backdropFilter: "blur(16px)",
      boxShadow: "0 0 60px rgba(18,200,255,0.08), 0 40px 80px rgba(0,0,0,0.6)",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ fontSize: 12, color: "#7D8590", fontFamily: "monospace" }}>STOCKVISION ANALYTICS</span>
        <span style={{ fontSize: 11, color: "#12C8FF", background: "#12C8FF18", padding: "2px 8px", borderRadius: 4, fontFamily: "monospace" }}>● LIVE</span>
      </div>

      {/* Candlestick */}
      <div style={{ background: "#060A10", borderRadius: 8, padding: "12px 10px", marginBottom: 14 }}>
        <div style={{ fontSize: 10, color: "#3D444D", fontFamily: "monospace", marginBottom: 8 }}>AI TREND FORECAST</div>
        <CandleChart width={420} height={70} />
      </div>

      {/* Row: sentiment + gainers */}
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 12 }}>
        <div style={{ background: "#060A10", borderRadius: 8, padding: "10px 14px", textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "#3D444D", fontFamily: "monospace", marginBottom: 6 }}>AI CONFIDENCE</div>
          <DonutChart pct={73} color="#12C8FF" size={72} />
          <div style={{ fontSize: 10, color: "#12C8FF", marginTop: 4, fontFamily: "monospace" }}>82% STRONG</div>
        </div>
        <div style={{ background: "#060A10", borderRadius: 8, padding: "10px 14px" }}>
          <div style={{ fontSize: 10, color: "#3D444D", fontFamily: "monospace", marginBottom: 8 }}>TRENDING STOCKS</div>
          {[{ sym: "AMD", v: "+5.1%" }, { sym: "NVDA", v: "+4.8%" }, { sym: "PLTR", v: "+6.2%" }].map((s) => (
            <div key={s.sym} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: "#7D8590", fontFamily: "monospace" }}>{s.sym}</span>
              <span style={{ fontSize: 12, color: "#12C8FF", fontFamily: "monospace" }}>{s.v}</span>
            </div>
          ))}
        </div>
      </div>

      
    </div>
  );
}

/* ─── ANALYTICS SHOWCASE ─── */
function AnalyticsShowcase() {
  return (
    <div style={{
      background: "#08111F", border: "1px solid #1E2630", borderRadius: 16,
      padding: 24, display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gridTemplateRows: "auto auto",
      gap: 16,
    }}>
      {/* Candlestick large */}
      <div style={{ background: "#060A10", borderRadius: 10, padding: "16px", gridColumn: "1 / -1" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontSize: 11, color: "#7D8590", fontFamily: "monospace" }}>TSLA · AI FORECAST OVERLAY · 30D</span>
          <span style={{ fontSize: 11, color: "#12C8FF", fontFamily: "monospace" }}>+4.2% predicted</span>
        </div>
        <CandleChart width={560} height={100} />
      </div>
      {/* Sentiment donut */}
      <div style={{ background: "#060A10", borderRadius: 10, padding: 16, display: "flex", alignItems: "center", gap: 20 }}>
        <DonutChart pct={82} color="#12C8FF" size={90} />
        <div>
          <div style={{ fontSize: 11, color: "#7D8590", fontFamily: "monospace", marginBottom: 6 }}>MARKET SENTIMENT</div>
          <div style={{ fontSize: 14, color: "#E6EDF3", fontWeight: 600 }}>Strongly Bullish</div>
          <div style={{ fontSize: 12, color: "#3D444D", marginTop: 4 }}>Based on 12,400 signals</div>
        </div>
      </div>
      {/* AI confidence meter */}
      <div style={{ background: "#060A10", borderRadius: 10, padding: 16 }}>
        <div style={{ fontSize: 11, color: "#7D8590", fontFamily: "monospace", marginBottom: 12 }}>AI CONFIDENCE METER</div>
        {[{ label: "TSLA", pct: 82, col: "#12C8FF" }, { label: "NVDA", pct: 91, col: "#53A8FF" }, { label: "META", pct: 61, col: "#53A8FF" }].map((item) => (
          <div key={item.label} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: "#7D8590", fontFamily: "monospace" }}>{item.label}</span>
              <span style={{ fontSize: 11, color: item.col, fontFamily: "monospace" }}>{item.pct}%</span>
            </div>
            <div style={{ height: 4, background: "#1E2630", borderRadius: 2 }}>
              <div style={{ height: "100%", width: `${item.pct}%`, background: item.col, borderRadius: 2, transition: "width 1s ease" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─── */
export default function HomePage({ setPage }) {
  const [wordIdx, setWordIdx] = useState(0);
  const [wordVisible, setWordVisible] = useState(true);
  const [heroVisible, setHeroVisible] = useState(false);
  const [demoTicker, setDemoTicker] = useState("");
  const [demoPred, setDemoPred] = useState(null);
  const [demoSearched, setDemoSearched] = useState(false);

  const [statsRef, statsInView] = useInView(0.3);
  const [featRef, featInView] = useInView(0.1);
  const [howRef, howInView] = useInView(0.1);
  const [mktRef, mktInView] = useInView(0.1);
  const [analyticsRef, analyticsInView] = useInView(0.1);

  useEffect(() => { setTimeout(() => setHeroVisible(true), 100); }, []);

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

  const handleDemo = useCallback(() => {
    const key = demoTicker.toUpperCase().trim();
    if (!key) return;
    const pred = MOCK_PREDICTIONS[key] || {
      trend: "Neutral →", confidence: Math.floor(55 + Math.random() * 30),
      sentiment: "Mixed", rec: "Hold", color: "#53A8FF",
    };
    setDemoPred(pred);
    setDemoSearched(true);
  }, [demoTicker]);

  return (
    <div style={{ background: "#020814", minHeight: "100vh", color: "#E6EDF3", fontFamily: "'Plus Jakarta Sans', sans-serif", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* ── NAV ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        height: 60, borderBottom: "1px solid #1E2630",
        background: "rgba(1,4,9,0.8)", backdropFilter: "blur(16px)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 48px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#12C8FF", fontSize: 22 }}>◈</span>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.03em" }}>StockVision</span>
        </div>
        <div style={{ display: "flex", gap: 32, fontSize: 13.5, color: "#7D8590" }}>
          {["Dashboard", "Predictions", "Markets", "Portfolio", "Alerts"].map((n) => (
            <span key={n} style={{ cursor: "pointer", transition: "color 0.2s" }}
              onMouseEnter={(e) => (e.target.style.color = "#E6EDF3")}
              onMouseLeave={(e) => (e.target.style.color = "#7D8590")}>{n}</span>
          ))}
        </div>
      </nav>

      {/* ── SECTION 1: HERO ── */}
      <section style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", paddingTop: 60, overflow: "hidden" }}>
        <BgGrid />
        {/* Glow orbs */}
        <div style={{ position: "absolute", top: "20%", left: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,255,178,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "5%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(0,207,255,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 48px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "center", width: "100%" }}>
          {/* Left */}
          <div style={{ transition: "opacity 0.9s, transform 0.9s", opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(40px)" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "#12C8FF18", border: "1px solid #12C8FF30",
              borderRadius: 20, padding: "6px 16px", marginBottom: 28,
              fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", color: "#12C8FF", fontFamily: "monospace",
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#12C8FF", display: "inline-block", animation: "pulse 2s infinite" }} />
              AI-POWERED MARKET INTELLIGENCE
            </div>

            <h1 style={{ fontSize: "clamp(44px,5.5vw,72px)", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.04em", margin: "0 0 12px" }}>
              Invest with
            </h1>
            <h1 style={{
              fontSize: "clamp(44px,5.5vw,72px)", fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.04em",
              margin: "0 0 28px", color: "#12C8FF",
              transition: "opacity 0.3s, transform 0.3s",
              opacity: wordVisible ? 1 : 0,
              transform: wordVisible ? "translateY(0)" : "translateY(8px)",
            }}>
              {ROTATE_WORDS[wordIdx]}.
            </h1>

            <p style={{ fontSize: 17, color: "#7D8590", lineHeight: 1.75, margin: "0 0 40px", maxWidth: 480 }}>
              Decode market trends, predict stock movement, and make smarter investment decisions with real-time AI analytics.
            </p>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={() => setPage("login")}
                style={{
                    background: "#12C8FF",
                    color: "#010409",
                    border: "none",
                    borderRadius: 8,
                    padding: "14px 32px",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer"
                }}
             >
                Get Started
             </button>
            </div>
          </div>

          {/* Right — dashboard mockup */}
          <div style={{
            display: "flex", justifyContent: "center", alignItems: "center",
            transition: "opacity 1.1s 0.3s, transform 1.1s 0.3s",
            opacity: heroVisible ? 1 : 0,
            transform: heroVisible ? "translateY(0)" : "translateY(30px)",
            padding: "40px 30px",
          }}>
            <HeroDashboard />
          </div>
        </div>
      </section>

      {/* ── SECTION 2: TICKER BAR ── */}
      <div style={{ background: "#060A10", borderTop: "1px solid #1E2630", borderBottom: "1px solid #1E2630", overflow: "hidden", whiteSpace: "nowrap", padding: "12px 0" }}>
        <div style={{ display: "inline-flex", animation: "scroll 28s linear infinite", gap: 0 }}>
          {[...TICKER_DATA, ...TICKER_DATA].map((t, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "0 28px", borderRight: "1px solid #1E2630", fontFamily: "monospace", fontSize: 12 }}>
              <span style={{ color: "#7D8590" }}>{t.sym}</span>
              <span style={{ color: t.up ? "#12C8FF" : "#FF6B6B", fontWeight: 600 }}>{t.val}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── SECTION 3: FEATURES ── */}
      <section ref={featRef} style={{ maxWidth: 1080, margin: "0 auto", padding: "100px 48px" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#12C8FF", letterSpacing: "0.15em", marginBottom: 16 }}>CAPABILITIES</div>
          <h2 style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em", color: "#E6EDF3", margin: 0 }}>
            Everything You Need to<br />Read the Market.
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20 }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{
              background: "#08111F", border: "1px solid #1E2630", borderRadius: 14,
              padding: "32px 28px", cursor: "default", position: "relative", overflow: "hidden",
              transition: `opacity 0.6s ${i * 100}ms, transform 0.6s ${i * 100}ms, border-color 0.3s, box-shadow 0.3s`,
              opacity: featInView ? 1 : 0,
              transform: featInView ? "translateY(0)" : "translateY(28px)",
            }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = f.color + "50"; e.currentTarget.style.boxShadow = `0 0 40px ${f.color}12`; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#1E2630"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${f.color}60, transparent)` }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
                <span style={{ fontSize: 32 }}>{f.icon}</span>
                <Sparkline color={f.color} width={70} height={28} up={true} />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: "#E6EDF3", margin: "0 0 10px", letterSpacing: "-0.02em" }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "#7D8590", lineHeight: 1.75, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 4: DEMO ── */}
      <section style={{ background: "#060A10", borderTop: "1px solid #1E2630", borderBottom: "1px solid #1E2630", padding: "100px 48px" }}>
        <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#12C8FF", letterSpacing: "0.15em", marginBottom: 16 }}>LIVE DEMO</div>
          <h2 style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em", color: "#E6EDF3", margin: "0 0 12px" }}>Test the Vision.</h2>
          <p style={{ fontSize: 14, color: "#7D8590", marginBottom: 40 }}>Type any ticker symbol and see AI predictions instantly.</p>

          <div style={{ display: "flex", gap: 10, marginBottom: 32 }}>
            <input
              value={demoTicker}
              onChange={(e) => { setDemoTicker(e.target.value.toUpperCase()); setDemoSearched(false); setDemoPred(null); }}
              onKeyDown={(e) => e.key === "Enter" && handleDemo()}
              placeholder="Search ticker symbol... (TSLA, AAPL, NVDA)"
              style={{
                flex: 1, background: "#0D1117", border: "1px solid #1E2630",
                borderRadius: 8, padding: "14px 18px", color: "#E6EDF3",
                fontSize: 14, fontFamily: "monospace", outline: "none",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#00FFB250")}
              onBlur={(e) => (e.target.style.borderColor = "#1E2630")}
            />
            <button onClick={handleDemo} style={{
              background: "#12C8FF", color: "#010409", border: "none",
              borderRadius: 8, padding: "14px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer",
              transition: "opacity 0.2s",
            }}>Predict</button>
          </div>

          {demoPred && (
            <div style={{
              background: "#08111F", border: `1px solid ${demoPred.color}30`,
              borderRadius: 14, padding: "28px 32px",
              animation: "fadeUp 0.4s ease",
              boxShadow: `0 0 40px ${demoPred.color}0A`,
            }}>
              <div style={{ fontFamily: "monospace", fontSize: 11, color: "#7D8590", marginBottom: 20 }}>
                AI PREDICTION FOR {demoTicker}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
                {[
                  ["TREND", demoPred.trend],
                  ["CONFIDENCE", `${demoPred.confidence}%`],
                  ["SENTIMENT", demoPred.sentiment],
                  ["RECOMMENDATION", demoPred.rec],
                ].map(([label, val]) => (
                  <div key={label} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: "#3D444D", fontFamily: "monospace", marginBottom: 8 }}>{label}</div>
                    <div style={{ fontSize: 16, fontWeight: 600, color: demoPred.color, fontFamily: "monospace" }}>{val}</div>
                  </div>
                ))}
              </div>
              <div style={{ height: 4, background: "#1E2630", borderRadius: 2, marginTop: 24 }}>
                <div style={{ height: "100%", width: `${demoPred.confidence}%`, background: demoPred.color, borderRadius: 2, transition: "width 1s ease" }} />
              </div>
            </div>
          )}
          {!demoPred && demoSearched && (
            <div style={{ color: "#7D8590", fontSize: 13, fontFamily: "monospace" }}>No data for that ticker. Try TSLA, AAPL, or NVDA.</div>
          )}
        </div>
      </section>

      {/* ── SECTION 5: MARKET OVERVIEW ── */}
      <section ref={mktRef} style={{ maxWidth: 1080, margin: "0 auto", padding: "100px 48px" }}>
        <div style={{ marginBottom: 48 }}>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#12C8FF", letterSpacing: "0.15em", marginBottom: 12 }}>MARKET OVERVIEW</div>
          <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-0.03em", color: "#E6EDF3", margin: 0 }}>Live Market Pulse.</h2>
        </div>
        <div style={{
          display: "flex", gap: 16,
          transition: "opacity 0.7s, transform 0.7s",
          opacity: mktInView ? 1 : 0,
          transform: mktInView ? "translateY(0)" : "translateY(32px)",
        }}>
          <MarketPanel title="TOP GAINERS" items={GAINERS} accentColor="#12C8FF" />
          <MarketPanel title="TOP LOSERS" items={LOSERS} accentColor="#FF6B6B" />
          <MarketPanel title="TRENDING" items={TRENDING} accentColor="#53A8FF" />
        </div>
      </section>

      {/* ── SECTION 6: ANALYTICS SHOWCASE ── */}
      <section ref={analyticsRef} style={{ background: "#060A10", borderTop: "1px solid #1E2630", borderBottom: "1px solid #1E2630", padding: "100px 48px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{ fontFamily: "monospace", fontSize: 11, color: "#12C8FF", letterSpacing: "0.15em", marginBottom: 16 }}>ANALYTICS ENGINE</div>
            <h2 style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em", color: "#E6EDF3", margin: 0 }}>See Beyond the Charts.</h2>
          </div>
          <div style={{
            transition: "opacity 0.8s, transform 0.8s",
            opacity: analyticsInView ? 1 : 0,
            transform: analyticsInView ? "scale(1)" : "scale(0.97)",
          }}>
            <AnalyticsShowcase />
          </div>
        </div>
      </section>

      {/* ── SECTION 7: HOW IT WORKS ── */}
     {/* ================= HOW STOCKVISION WORKS ================= */}
<div style={{
  padding: "90px 60px",
  background: "#030A16",
  borderTop: "1px solid #0D1A2A",
  borderBottom: "1px solid #0D1A2A"
}}>

  <div style={{ textAlign: "center", marginBottom: 60 }}>
    <div style={{
      color: "#12C8FF",
      fontSize: 11,
      letterSpacing: 4,
      marginBottom: 14,
      fontFamily: "monospace"
    }}>
      WORKFLOW
    </div>

    <h2 style={{
      fontSize: 40,
      color: "#E6EDF3",
      fontWeight: 700,
      marginBottom: 12,
      fontFamily: "Inter, sans-serif"
    }}>
      From Data To Decision.
    </h2>

    <p style={{
      color: "#7D8590",
      fontSize: 14,
      maxWidth: 580,
      margin: "0 auto",
      lineHeight: 1.7
    }}>
      StockVision transforms complex live market information into fast, actionable AI-driven investment clarity.
    </p>
  </div>

  <div style={{
    position: "relative",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 18
  }}>

    <div style={{
      position: "absolute",
      top: 31,
      left: "8%",
      right: "8%",
      height: 1,
      background: "linear-gradient(to right, #12324E, #12C8FF40, #12324E)",
      zIndex: 0
    }}></div>

    {[
      {
        num: "01",
        title: "Scan The Market",
        desc: "Track live prices, unusual spikes and movement shifts instantly."
      },
      {
        num: "02",
        title: "Read AI Signals",
        desc: "Our engine analyzes sentiment and historical technical behavior."
      },
      {
        num: "03",
        title: "Get Predictions",
        desc: "Receive bullish or bearish forecasts generated by AI models."
      },
      {
        num: "04",
        title: "Compare Winners",
        desc: "View top movers and strongest opportunities at a glance."
      },
      {
        num: "05",
        title: "Make The Move",
        desc: "Take investment decisions with clearer timing and less guesswork."
      }
    ].map((step) => (
      <div
        key={step.num}
        style={{
          position: "relative",
          zIndex: 2,
          flex: 1,
          textAlign: "center"
        }}
      >
        <div
          style={{
            width: 62,
            height: 62,
            margin: "0 auto",
            borderRadius: "50%",
            border: "1px solid #12324E",
            background: "rgba(7,15,28,0.9)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "#12C8FF",
            fontSize: 16,
            boxShadow: "0 0 18px rgba(18,200,255,0.05)",
            marginBottom: 16
          }}
        >
          ◇
        </div>

        <div style={{
          color: "#12C8FF",
          fontSize: 11,
          marginBottom: 10,
          fontFamily: "monospace"
        }}>
          {step.num}
        </div>

        <div style={{
          color: "#E6EDF3",
          fontSize: 18,
          fontWeight: 600,
          lineHeight: 1.4,
          marginBottom: 10
        }}>
          {step.title}
        </div>

        <div style={{
          color: "#7D8590",
          fontSize: 12,
          lineHeight: 1.7,
          maxWidth: 170,
          margin: "0 auto"
        }}>
          {step.desc}
        </div>
      </div>
    ))}
  </div>
</div>

      {/* ── SECTION 8: CTA ── */}
      <section style={{ position: "relative", padding: "120px 48px", textAlign: "center", overflow: "hidden" }}>
        <BgGrid />
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(18,200,255,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#12C8FF", letterSpacing: "0.15em", marginBottom: 20 }}>GET STARTED TODAY</div>
          <h2 style={{ fontSize: "clamp(36px,5vw,60px)", fontWeight: 700, letterSpacing: "-0.04em", color: "#E6EDF3", margin: "0 0 20px", lineHeight: 1.1 }}>
            Ready to See What<br />the Market Misses?
          </h2>
          <p style={{ fontSize: 16, color: "#7D8590", marginBottom: 44, lineHeight: 1.7 }}>
            Join thousands of traders who see the signal, not the noise.
          </p>
          <button style={{
            background: "#12C8FF", color: "#010409", border: "none",
            borderRadius: 10, padding: "16px 44px", fontSize: 16, fontWeight: 700,
            cursor: "pointer", letterSpacing: "-0.01em",
            transition: "transform 0.15s, box-shadow 0.15s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(18,200,255,0.4)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            Launch StockVision →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid #1E2630", padding: "24px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: "#12C8FF", fontSize: 16 }}>◈</span>
          <span style={{ fontWeight: 700, fontSize: 14, color: "#7D8590" }}>StockVision</span>
        </div>
        <span style={{ fontSize: 11, color: "#3D444D", fontFamily: "monospace" }}>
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
