// ─── HELPER: generate fake price history ────────────────────────────────────
function genPrices(base, count) {
    let price = base;
    return Array.from({ length: count }, (_, i) => {
      price += (Math.random() - 0.48) * base * 0.02;
      return {
        time: `${String(9 + Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`,
        price: parseFloat(price.toFixed(2)),
        volume: Math.floor(Math.random() * 5000000 + 1000000),
      };
    });
  }
  
  // ─── HELPER: generate prediction forecast ───────────────────────────────────
  export function buildForecast(currentPrice, direction) {
    const up = direction === 'UP';
    let lp = currentPrice;
    let xp = currentPrice;
    const forecast = [];
    for (let i = 1; i <= 14; i++) {
      lp += (Math.random() - (up ? 0.38 : 0.62)) * lp * 0.022;
      xp += (Math.random() - (up ? 0.40 : 0.60)) * xp * 0.019;
      const ensemble = (lp + xp) / 2;
      forecast.push({
        day: i,
        lstm: parseFloat(lp.toFixed(2)),
        xgb: parseFloat(xp.toFixed(2)),
        ensemble: parseFloat(ensemble.toFixed(2)),
        upper: parseFloat((Math.max(lp, xp) * 1.008).toFixed(2)),
        lower: parseFloat((Math.min(lp, xp) * 0.992).toFixed(2)),
      });
    }
    return forecast;
  }
  
  // ─── HELPER: generate historical prices for chart ───────────────────────────
  export function buildHistory(currentPrice, direction) {
    const up = direction === 'UP';
    const history = [];
    let p = currentPrice * 0.94;
    for (let i = -30; i <= 0; i++) {
      p += (Math.random() - (up ? 0.44 : 0.56)) * p * 0.018;
      history.push({ day: i, historical: parseFloat(p.toFixed(2)) });
    }
    history[history.length - 1].historical = currentPrice;
    return history;
  }
  
  // ─── STOCKS ──────────────────────────────────────────────────────────────────
  export const STOCKS = [
    { ticker: 'AAPL', name: 'Apple Inc.',       price: 189.84, change: +1.23,  changePct: +0.65, mktCap: '2.94T', sector: 'Technology',    direction: 'UP',   confidence: 78 },
    { ticker: 'TSLA', name: 'Tesla Inc.',        price: 248.42, change: -4.17,  changePct: -1.65, mktCap: '791B',  sector: 'Automotive',    direction: 'DOWN', confidence: 62 },
    { ticker: 'MSFT', name: 'Microsoft Corp.',   price: 415.32, change: +2.88,  changePct: +0.70, mktCap: '3.08T', sector: 'Technology',    direction: 'UP',   confidence: 84 },
    { ticker: 'NVDA', name: 'NVIDIA Corp.',      price: 875.39, change: +12.45, changePct: +1.44, mktCap: '2.15T', sector: 'Semiconductors',direction: 'UP',   confidence: 91 },
    { ticker: 'AMZN', name: 'Amazon.com Inc.',   price: 193.61, change: -0.74,  changePct: -0.38, mktCap: '2.01T', sector: 'E-Commerce',    direction: 'UP',   confidence: 71 },
    { ticker: 'GOOGL', name: 'Alphabet Inc.',    price: 172.18, change: +0.92,  changePct: +0.54, mktCap: '2.14T', sector: 'Technology',    direction: 'UP',   confidence: 67 },
  ];
  
  export const CRYPTO = [
    { ticker: 'BTC', name: 'Bitcoin',   price: 68420, change: +1240, changePct: +1.84, sector: 'Crypto', direction: 'UP',   confidence: 73 },
    { ticker: 'ETH', name: 'Ethereum',  price: 3512,  change: -87,   changePct: -2.42, sector: 'Crypto', direction: 'DOWN', confidence: 58 },
    { ticker: 'SOL', name: 'Solana',    price: 178.4, change: +4.2,  changePct: +2.41, sector: 'Crypto', direction: 'UP',   confidence: 66 },
  ];
  
  export const ALL_ASSETS = [...STOCKS, ...CRYPTO];
  
  // Add sparkline data to each asset
  ALL_ASSETS.forEach(a => { a.data = genPrices(a.price, 32); });
  
  // ─── NEWS ─────────────────────────────────────────────────────────────────────
  export const NEWS = [
    { id: 1, title: 'Fed signals potential rate cut in Q3 2025 amid cooling inflation',          source: 'Reuters',    time: '2h ago',  sentiment: 'positive', score: 0.74, tickers: ['SPY', 'QQQ'] },
    { id: 2, title: 'Apple unveils next-gen M4 chip with 40% performance boost',                 source: 'Bloomberg',  time: '3h ago',  sentiment: 'positive', score: 0.88, tickers: ['AAPL'] },
    { id: 3, title: 'Tesla misses Q4 delivery targets, shares slide in after-hours',             source: 'CNBC',       time: '5h ago',  sentiment: 'negative', score: 0.21, tickers: ['TSLA'] },
    { id: 4, title: 'NVIDIA data center revenue surges 400% year-over-year on AI demand',       source: 'WSJ',        time: '6h ago',  sentiment: 'positive', score: 0.95, tickers: ['NVDA'] },
    { id: 5, title: 'Microsoft Azure cloud growth slows slightly to 28% in latest quarter',     source: 'FT',         time: '8h ago',  sentiment: 'neutral',  score: 0.51, tickers: ['MSFT'] },
    { id: 6, title: 'Oil prices fall as Middle East tensions ease, OPEC+ extends cuts',         source: 'Reuters',    time: '9h ago',  sentiment: 'neutral',  score: 0.48, tickers: ['XOM'] },
    { id: 7, title: 'Bitcoin ETF inflows hit record $1.2B in single day',                       source: 'CoinDesk',   time: '11h ago', sentiment: 'positive', score: 0.82, tickers: ['BTC'] },
    { id: 8, title: 'Amazon expands AI assistant to all Prime members globally',                source: 'Bloomberg',  time: '12h ago', sentiment: 'positive', score: 0.77, tickers: ['AMZN'] },
  ];
  
  // ─── LEARN TOPICS ─────────────────────────────────────────────────────────────
  export const LEARN_TOPICS = [
    { id: 1, icon: '🧠', title: 'How LSTM Networks Predict Stock Prices',          level: 'Intermediate', duration: '8 min',  category: 'AI/ML',     desc: 'Long Short-Term Memory networks are a type of recurrent neural network that excel at learning patterns in sequential data like stock prices. Unlike simple models, LSTMs have a memory cell that retains information over time, making them great for financial forecasting.' },
    { id: 2, icon: '📰', title: 'Understanding Sentiment Analysis in Finance',     level: 'Beginner',     duration: '5 min',  category: 'Sentiment', desc: 'Sentiment analysis uses natural language processing to classify financial news as positive, negative, or neutral. Research shows that market sentiment from news can predict short-term stock movements up to 3 days in advance.' },
    { id: 3, icon: '📊', title: 'Technical Indicators: RSI, MACD, Bollinger Bands',level: 'Beginner',     duration: '10 min', category: 'Technical', desc: 'Technical indicators are math calculations based on price and volume. RSI measures momentum, MACD shows trend strength, and Bollinger Bands show volatility. These are commonly used as features in ML prediction models.' },
    { id: 4, icon: '⚡', title: 'XGBoost for Financial Market Prediction',         level: 'Advanced',     duration: '12 min', category: 'AI/ML',     desc: 'XGBoost is an ensemble learning method that combines many decision trees. In finance, it can process hundreds of features at once including price data, indicators, and sentiment scores to produce highly accurate predictions.' },
    { id: 5, icon: '📈', title: 'Reading Market Data: OHLCV Explained',            level: 'Beginner',     duration: '4 min',  category: 'Basics',    desc: 'OHLCV stands for Open, High, Low, Close, and Volume — the five core data points recorded every trading period. Understanding candlestick charts built from OHLCV data is the foundation of technical analysis.' },
    { id: 6, icon: '🛡️', title: 'Risk Management: Never Go All In',               level: 'Intermediate', duration: '7 min',  category: 'Strategy',  desc: 'Professional traders follow strict risk rules. The 1% rule means never risking more than 1% of capital on a single trade. Position sizing, stop-losses, and diversification are the three pillars that protect against drawdowns.' },
  ];