import React, { useState } from 'react';
import { isEmail } from '../api';
import { register, confirmRegister } from '../auth';
import GoogleButton from '../components/GoogleButton';

export default function Signup({ onSignup, goToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [codeSent, setCodeSent] = useState(false); // Cognito has emailed a confirmation code
  const [code, setCode] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (codeSent) {
      if (!code.trim()) {
        setError('Please enter the code from your email.');
        return;
      }
      setLoading(true);
      try {
        onSignup(await confirmRegister(email.trim(), code.trim()));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }
    if (!name || !email || !password || !confirm) {
      setError('Please fill in all fields.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Your name must be at least 2 characters.');
      return;
    }
    if (!isEmail(email)) {
      setError('Please enter a valid email address, like name@example.com.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      setCodeSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '11px 14px',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    color: 'var(--text)',
    outline: 'none',
  };

  const labelStyle = {
    display: 'block',
    fontFamily: 'var(--mono)',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.1em',
    marginBottom: 6,
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        animation: 'fadeUp 0.4s ease',
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage:
            'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          opacity: 0.18,
        }}
      />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div
            style={{
              fontFamily: 'var(--display)',
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              marginBottom: 6,
            }}
          >
            <span style={{ color: 'var(--accent)' }}>Stock</span>
            <span style={{ color: 'var(--text)' }}>Vision</span>
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', letterSpacing: '0.08em' }}>
            AI MARKET INTELLIGENCE
          </div>
        </div>

        {/* Card */}
        <div
          style={{
            background: 'var(--bg2)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: 32,
            boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ fontFamily: 'var(--display)', fontSize: 18, fontWeight: 700, marginBottom: 24 }}>
            Create Account
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {!codeSent ? (
              <>
                <div>
                  <label style={labelStyle}>FULL NAME</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    style={inputStyle}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  />
                </div>

                <div>
                  <label style={labelStyle}>EMAIL</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    style={inputStyle}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  />
                </div>

                <div>
                  <label style={labelStyle}>PASSWORD</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      style={{ ...inputStyle, paddingRight: 44 }}
                      onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                    />
                    <button
                      onClick={() => setShowPass((s) => !s)}
                      style={{
                        position: 'absolute',
                        right: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--text3)',
                        fontFamily: 'var(--mono)',
                        fontSize: 10,
                        letterSpacing: '0.05em',
                      }}
                    >
                      {showPass ? 'HIDE' : 'SHOW'}
                    </button>
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>CONFIRM PASSWORD</label>
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat password"
                    style={inputStyle}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  />
                </div>
              </>
            ) : (
              <div>
                <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.5 }}>
                  We sent a 6-digit code to {email.trim()}. Enter it below to finish creating your account.
                </div>
                <label style={labelStyle}>CONFIRMATION CODE</label>
                <input
                  value={code}
                  autoComplete="one-time-code"
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  style={inputStyle}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                />
              </div>
            )}

            {error && (
              <div
                style={{
                  background: 'rgba(255,61,90,0.1)',
                  border: '1px solid rgba(255,61,90,0.35)',
                  borderRadius: 6,
                  padding: '10px 14px',
                  fontFamily: 'var(--mono)',
                  fontSize: 12,
                  color: 'var(--red)',
                }}
              >
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px 0',
                background: loading ? 'var(--bg4)' : 'var(--accent)',
                border: 'none',
                borderRadius: 7,
                color: loading ? 'var(--text3)' : '#020a12',
                fontFamily: 'var(--mono)',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.06em',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                marginTop: 4,
              }}
            >
              {loading ? 'PLEASE WAIT...' : codeSent ? 'CONFIRM' : 'CREATE ACCOUNT'}
            </button>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)' }}>OR</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <GoogleButton setError={setError} />

          {/* Switch to login */}
          <div
            style={{
              textAlign: 'center',
              marginTop: 24,
              fontFamily: 'var(--mono)',
              fontSize: 12,
              color: 'var(--text3)',
            }}
          >
            Already have an account?{' '}
            <span
              onClick={goToLogin}
              style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Sign in
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
