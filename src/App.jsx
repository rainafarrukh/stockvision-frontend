import React, { useState, useEffect } from 'react';
import Navbar      from './components/Navbar';
import TickerTape  from './components/TickerTape';
import Dashboard   from './pages/Dashboard';
import Markets     from './pages/Markets';
import Stock       from './pages/Stock';
import NewsFeed    from './pages/NewsFeed';
import UserProfile from './pages/UserProfile';
import Login       from './pages/Login';
import HomePage    from './pages/HomePage';
import Signup      from './pages/Signup';
import ResetPassword from './pages/ResetPassword';
import Ranking     from './pages/Ranking';
import Compare     from './pages/Compare';
import { api }     from './api';

// ── Global CSS Variables + Animations ────────────────────────────────────────
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600;700&family=Syne:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:      #04060f;
    --bg2:     #080d1c;
    --bg3:     #0d1428;
    --bg4:     #131e36;
    --bg5:     #1a2844;
    --border:  #1e3052;
    --border2: #274069;
    --text:    #e8edf5;
    --text2:   #8fa4c2;
    --text3:   #4d6585;
    --accent:  #00cfff;
    --accentd: #0099cc;
    --green:   #05e87a;
    --greend:  #03a857;
    --red:     #ff3d5a;
    --redd:    #cc1a35;
    --yellow:  #ffc233;
    --purple:  #9d6bff;
    --mono:    'IBM Plex Mono', monospace;
    --display: 'Syne', sans-serif;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--mono);
    overflow-x: hidden;
    min-height: 100vh;
  }

  ::-webkit-scrollbar       { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg2); }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1;   }
    50%       { opacity: 0.3; }
  }
`;

export default function App() {
  const [page,          setPage]          = useState('home');
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [user,          setUser]          = useState(null); // { id, name, email, avatar, auth_provider }
  const [resetToken,    setResetToken]    = useState(() => new URLSearchParams(window.location.search).get('reset'));
  const [checking,      setChecking]      = useState(!!localStorage.getItem('sv_token'));

  // Inject global styles once
  useEffect(() => {
    if (!document.getElementById('sv-global')) {
      const tag = document.createElement('style');
      tag.id = 'sv-global';
      tag.textContent = GLOBAL_STYLES;
      document.head.appendChild(tag);
    }
  }, []);

  // Stay logged in after a page refresh if the saved token still works
  useEffect(() => {
    if (!localStorage.getItem('sv_token')) return;
    api('/auth/me')
      .then(me => { setUser(me); setPage('dashboard'); })
      .catch(() => localStorage.removeItem('sv_token'))
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('sv_token');
    setUser(null);
    setPage('login');
  };

  if (checking) return null;

  // Opened from a password reset email (http://localhost:3000/?reset=...)
  if (resetToken) {
    return <ResetPassword token={resetToken} goToLogin={() => { window.history.replaceState(null, '', '/'); setResetToken(null); setPage('login'); }} />;
  }

  // If not logged in, only show auth pages
  if (!user) {
  if (page === 'signup') {
    return <Signup onSignup={handleLogin} goToLogin={() => setPage('login')} />;
  }

  if (page === 'login') {
    return <Login onLogin={handleLogin} goToSignup={() => setPage('signup')} goToForgot={() => setPage('forgot')} />;
  }

  if (page === 'forgot') {
    return <ResetPassword goToLogin={() => setPage('login')} />;
  }

  if (page === 'home') {
    return <HomePage setPage={setPage} />;
  }
}

  // Render the correct page
  const renderPage = () => {
    switch (page) {
      case 'dashboard':   return <Dashboard   setPage={setPage} setSelectedStock={setSelectedStock} />;
      case 'markets':     return <Markets     setPage={setPage} setSelectedStock={setSelectedStock} />;
      case 'news':        return <NewsFeed />;
      case 'stockdetail':
      case 'predictions': return <Stock       stock={selectedStock} setStock={setSelectedStock} page={page} setPage={setPage} />;
      case 'compare':     return <Compare />;
      case 'ranking':     return <Ranking     setPage={setPage} setSelectedStock={setSelectedStock} />;
      case 'profile':     return <UserProfile onLogout={handleLogout} user={user} setUser={setUser} setPage={setPage} setSelectedStock={setSelectedStock} />;
      case 'home': return <HomePage setPage={setPage} />;
      default:            return <Dashboard   setPage={setPage} setSelectedStock={setSelectedStock} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <TickerTape />
      <Navbar page={page} setPage={setPage} user={user} />
      <main>{renderPage()}</main>
    </div>
  );
}