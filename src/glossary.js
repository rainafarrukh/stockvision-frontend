import React from 'react';

// Plain-language meanings of the terms used across the app (hover tooltips and the Settings list)
export const GLOSSARY = {
  'Open':            'The price when the market opened that day.',
  'High':            'The highest price that day.',
  'Low':             'The lowest price that day.',
  'Volume':          'How many shares were bought and sold that day.',
  'Mkt Cap':         'Market cap: what the whole company is worth on the stock market (share price × number of shares).',
  'P/E':             'Price to earnings: the share price divided by the profit per share over a year. A high number means investors expect strong growth.',
  '52W High':        'The highest price over the last 52 weeks (one year).',
  '52W Low':         'The lowest price over the last 52 weeks (one year).',
  'RSI (14)':        'Relative Strength Index, from 0 to 100, based on the last 14 days. Above 70 can mean the price rose too fast; below 30 can mean it fell too far.',
  'MACD':            'Compares a short-term and a long-term average price. Above zero means the recent trend is pointing up; below zero, pointing down.',
  'SMA 50':          'The average closing price over the last 50 trading days. A price above it is usually seen as a sign of an upward trend.',
  'SMA 200':         'The average closing price over the last 200 trading days (about 10 months). Shows the long-term trend.',
  'Bollinger':       'Bollinger bands: the range the price usually stays within, based on its last 20 days. Near the top can mean the price is high for now; near the bottom, low for now.',
  'bullish':         'Pointing to a rise.',
  'bearish':         'Pointing to a fall.',
  'neutral':         'Not pointing either way.',
  'Signal':          'Up or Down: the direction we expect. When it is bold, similar predictions got the direction right about 6 times in 10; otherwise the model is less sure.',
  'Confidence':      'How often similar calls turned out right in the past.',
  'Expected change': 'How much we expect the price to change over this time frame. Green means up, red means down. Bold with an arrow means similar predictions got the direction right about 6 times in 10.',
  'Predicted price': 'The price we expect at the end of this time frame.',
  'Likely range':    'The most likely prices at the end of this time frame. In the past the real price landed inside this range about half the time.',
  'Likely range (1 year)': 'The range the stock\'s result over the next year will probably fall in. In past years the real result landed inside it about 8 times in 10.',
  '1-year rank':     'Where the stock stands among all S&P 500 stocks for how likely it is to beat the market over the next year. #1 is the best.',
  'Vs the market':   'How much better (or worse) than the S&P 500 the stock is expected to do over the next year.',
  'If the market falls 10%': 'What we would expect from the stock if the whole S&P 500 fell by 10%.',
  'Moves with the market': 'How strongly the stock moves when the market moves. 2x means it usually moves twice as much as the S&P 500.',
  'How jumpy':       'How much the price usually swings up and down over a year. Higher means riskier.',
  'S&P 500':         'An index of 500 of the biggest US companies. People use it to measure how "the market" is doing.',
  'NASDAQ':          'An index of the companies listed on the Nasdaq exchange, heavy in technology.',
  'News mood':       'Whether recent news about the company was mostly positive, negative or neutral, scored from -1 to +1.',
};

// A label with a small ⓘ: hover over it to read what the term means
export function Term({ name, label }) {
  return (
    <span title={GLOSSARY[name]} style={{ borderBottom: '1px dotted var(--text3)' }}>
      {label || name} <span style={{ fontSize: '0.85em', opacity: 0.7 }}>ⓘ</span>
    </span>
  );
}
