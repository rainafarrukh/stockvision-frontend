import React, { useState, useEffect, useCallback } from 'react';

const API = 'http://localhost:8000/api';
const GOOGLE_CLIENT_ID = '568272400304-nprjragkaphfinum2j4c9dckcihk3t96.apps.googleusercontent.com';
export default function Login({ onLogin, goToSignup }) {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleGoogleResponse = () => {
  console.log("Google login clicked");
};

  useEffect(() => {
  const scriptId = 'google-gsi';
  if (document.getElementById(scriptId)) return;
  const script = document.createElement('script');
  script.id    = scriptId;
  script.src   = 'https://accounts.google.com/gsi/client';
  script.async = true;
  script.defer = true;
  script.onload = () => {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleResponse,
      ux_mode: 'popup',
      cancel_on_tap_outside: false,
    });
  };
  document.head.appendChild(script);
}, []);

 const handleGoogleClick = () => {
  if (!window.google) {
    setError('Google Sign-In is still loading. Please try again.');
    return;
  }
  window.google.accounts.oauth2.initTokenClient({
    client_id: GOOGLE_CLIENT_ID,
    scope: 'email profile',
    callback: async (tokenResponse) => {
      setLoading(true);
      setError('');
      try {
        // Get user info from Google
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
        });
        const googleUser = await userInfo.json();
        
        // Send to your backend
        const res = await fetch(`${API}/auth/google-token`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            email: googleUser.email,
            name: googleUser.name,
            avatar: googleUser.picture,
            google_id: googleUser.sub
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Google sign-in failed');
        localStorage.setItem('sv_token', data.access_token);
        onLogin({ name: data.user.name, email: data.user.email, avatar: data.user.avatar });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
  }).requestAccessToken();
};

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Login failed');
      localStorage.setItem('sv_token', data.access_token);
      onLogin({ name: data.user.name, email: data.user.email, avatar: data.user.avatar });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', background: 'var(--bg4)',
    border: '1px solid var(--border2)', borderRadius: 6,
    padding: '11px 14px', fontFamily: 'var(--mono)',
    fontSize: 13, color: 'var(--text)', outline: 'none',
  };

  const labelStyle = {
    display: 'block', fontFamily: 'var(--mono)',
    fontSize: 10, color: 'var(--text3)',
    letterSpacing: '0.1em', marginBottom: 6,
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 24,
      animation: 'fadeUp 0.4s ease',
    }}>
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
        backgroundSize: '60px 60px', opacity: 0.18,
      }} />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 6 }}>
            <span style={{ color: 'var(--accent)' }}>Stock</span>
            <span style={{ color: 'var(--text)' }}>Vision</span>
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', letterSpacing: '0.08em' }}>
            AI MARKET INTELLIGENCE
          </div>
        </div>

        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 10, padding: 32, boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
        }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>
            Sign In
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label style={labelStyle}>EMAIL</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" style={inputStyle}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            </div>

            <div>
              <label style={labelStyle}>PASSWORD</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                  style={{ ...inputStyle, paddingRight: 44 }}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
                <button onClick={() => setShowPass(s => !s)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text3)', fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.05em',
                }}>{showPass ? 'HIDE' : 'SHOW'}</button>
              </div>
            </div>

            <div style={{ textAlign: 'right', marginTop: -8 }}>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}>
                Forgot password?
              </span>
            </div>

            {error && (
              <div style={{
                background: 'rgba(255,61,90,0.1)', border: '1px solid rgba(255,61,90,0.35)',
                borderRadius: 6, padding: '10px 14px',
                fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--red)',
              }}>{error}</div>
            )}

            <button onClick={handleSubmit} disabled={loading} style={{
              width: '100%', padding: '12px 0',
              background: loading ? 'var(--bg4)' : 'var(--accent)',
              border: 'none', borderRadius: 7,
              color: loading ? 'var(--text3)' : '#020a12',
              fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700,
              letterSpacing: '0.06em', cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', marginTop: 4,
            }}>
              {loading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)' }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <button onClick={handleGoogleClick} disabled={loading} style={{
            width: '100%', padding: '11px 0',
            background: 'var(--bg4)', border: '1px solid var(--border2)',
            borderRadius: 7, color: 'var(--text2)',
            fontFamily: 'var(--mono)', fontSize: 12, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          }}>
            <svg width="16" height="16" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
              <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z"/>
            </svg>
            Continue with Google
          </button>

          <div style={{ textAlign: 'center', marginTop: 24, fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text3)' }}>
            Don't have an account?{' '}
            <span onClick={goToSignup} style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}>
              Sign up
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}