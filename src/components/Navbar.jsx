import React, { useEffect, useState } from 'react';
import { pictureUrl } from '../picture';

const links = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'markets', label: 'Markets' },
  { id: 'stockdetail', label: 'Stock' },
  { id: 'news', label: 'News & Sentiment' },
  { id: 'ranking', label: '1-Year Ranking' },
  { id: 'compare', label: 'Compare' },
];

export default function Navbar({ page, setPage, user }) {
  const [picture, setPicture] = useState(null);
  useEffect(() => {
    pictureUrl()
      .then(setPicture)
      .catch(() => setPicture(null)); // no picture uploaded
  }, [page]);

  return (
    <nav style={styles.nav}>
      {/* Logo */}
      <div style={styles.logo}>
        STOCK<span style={{ color: 'var(--text)' }}>VISION</span>
        <span style={styles.dot} />
      </div>

      {/* Nav Links */}
      <div style={styles.links}>
        {links.map((l) => (
          <button
            key={l.id}
            onClick={() => setPage(l.id)}
            style={{
              ...styles.link,
              color:
                page === l.id || (l.id === 'stockdetail' && page === 'predictions') ? 'var(--accent)' : 'var(--text2)',
              fontWeight: page === l.id || (l.id === 'stockdetail' && page === 'predictions') ? 600 : 400,
              borderBottom:
                page === l.id || (l.id === 'stockdetail' && page === 'predictions')
                  ? '2px solid var(--accent)'
                  : '2px solid transparent',
            }}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Time + Avatar */}
      <div style={styles.right}>
        <span style={styles.time}>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone: 'America/New_York' })} NEW
          YORK
        </span>
        {picture ? (
          <img
            src={picture}
            alt=""
            onClick={() => setPage('profile')}
            title="My Profile"
            style={{ ...styles.avatar, objectFit: 'cover' }}
          />
        ) : (
          <div style={styles.avatar} onClick={() => setPage('profile')} title="My Profile">
            {user.name[0].toUpperCase()}
          </div>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: 'var(--bg2)',
    borderBottom: '1px solid var(--border)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontFamily: 'var(--mono)',
    fontWeight: 700,
    fontSize: 16,
    color: 'var(--accent)',
    marginRight: 32,
    letterSpacing: '0.1em',
    padding: '14px 0',
    flexShrink: 0,
  },
  dot: {
    display: 'inline-block',
    width: 6,
    height: 6,
    background: 'var(--green)',
    borderRadius: '50%',
    marginLeft: 6,
    animation: 'pulse 2s infinite',
  },
  links: {
    display: 'flex',
    gap: 0,
    overflowX: 'auto',
    scrollbarWidth: 'none',
  },
  link: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '14px 16px',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    transition: 'all 0.15s',
    whiteSpace: 'nowrap',
  },
  right: {
    marginLeft: 'auto',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flexShrink: 0,
  },
  time: {
    fontFamily: 'var(--mono)',
    fontSize: 11,
    color: 'var(--text3)',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent), var(--purple))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    fontWeight: 700,
    color: '#000',
    cursor: 'pointer',
  },
};
