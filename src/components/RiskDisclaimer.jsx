import React from 'react';

export default function RiskDisclaimer() {
  return (
    <div style={styles.box}>
      <span style={styles.icon}>⚠️</span>
      <div>
        <div style={styles.title}>RISK DISCLAIMER</div>
        <div style={styles.text}>
          AI predictions are for educational and decision-support purposes only. StockVision does not provide financial
          advice. Past model accuracy does not guarantee future results. Always consult a qualified financial advisor
          before making any investment decisions.
        </div>
      </div>
    </div>
  );
}

const styles = {
  box: {
    display: 'flex',
    gap: 14,
    alignItems: 'flex-start',
    padding: 20,
    background: 'rgba(255,194,51,0.06)',
    border: '1px solid rgba(255,194,51,0.3)',
    borderRadius: 8,
    marginTop: 24,
  },
  icon: { fontSize: 20, flexShrink: 0 },
  title: {
    fontFamily: 'var(--mono)',
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--yellow)',
    letterSpacing: '0.1em',
    marginBottom: 6,
  },
  text: {
    fontSize: 13,
    color: 'var(--text2)',
    lineHeight: 1.65,
  },
};
