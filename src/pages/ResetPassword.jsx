import React, { useState } from 'react';
import { isEmail } from '../api';
import { sendResetCode, setNewPassword } from '../auth';

// Step 1: Cognito emails a code. Step 2 (token = true): enter the code and a new password.
export default function ResetPassword({ goToLogin }) {
  const [token, setToken] = useState(false);
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError('');
    if (!token && !isEmail(email)) {
      setError('Please enter a valid email address, like name@example.com.');
      return;
    }
    if (token && !code.trim()) {
      setError('Please enter the code from your email.');
      return;
    }
    if (token && next.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (token && next !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      if (token) {
        await setNewPassword(email.trim(), code.trim(), next);
        setDone('changed');
      } else {
        await sendResetCode(email.trim());
        setToken(true);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (label, value, set, type, placeholder) => (
    <div>
      <label style={s.label}>{label}</label>
      <input
        type={type}
        value={value}
        autoComplete={label.startsWith('CODE') ? 'one-time-code' : undefined} // stops the browser filling in the email here
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        style={s.input}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
      />
    </div>
  );

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={{ fontFamily: 'var(--display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
          {done
            ? token
              ? 'Password Changed'
              : 'Check Your Email'
            : token
              ? 'Choose a New Password'
              : 'Forgot Your Password?'}
        </div>
        {!token && !done && (
          <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20, lineHeight: 1.5 }}>
            Enter your email and we'll send you a code to choose a new password.
          </div>
        )}

        {done ? (
          <div style={{ fontSize: 13, color: 'var(--green)', margin: '16px 0', lineHeight: 1.5 }}>
            {token ? 'Your password has been changed. You can sign in with it now.' : done}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 12 }}>
            {token ? (
              <>
                {field('CODE FROM YOUR EMAIL', code, setCode, 'text', '123456')}
                {field('NEW PASSWORD', next, setNext, 'password', 'Min. 8 characters')}
                {field('CONFIRM PASSWORD', confirm, setConfirm, 'password', 'Repeat new password')}
              </>
            ) : (
              field('EMAIL', email, setEmail, 'email', 'you@example.com')
            )}
            {error && <div style={s.error}>{error}</div>}
            <button onClick={submit} disabled={loading} style={s.button}>
              {loading ? 'PLEASE WAIT...' : token ? 'CHANGE PASSWORD' : 'SEND CODE'}
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 24, fontFamily: 'var(--mono)', fontSize: 12 }}>
          <span onClick={goToLogin} style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'underline' }}>
            Back to sign in
          </span>
        </div>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: 32,
    boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
  },
  label: {
    display: 'block',
    fontFamily: 'var(--mono)',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.1em',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '11px 14px',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    color: 'var(--text)',
    outline: 'none',
  },
  error: {
    background: 'rgba(255,61,90,0.1)',
    border: '1px solid rgba(255,61,90,0.35)',
    borderRadius: 6,
    padding: '10px 14px',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--red)',
  },
  button: {
    width: '100%',
    padding: '12px 0',
    background: 'var(--accent)',
    border: 'none',
    borderRadius: 7,
    color: '#020a12',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: '0.06em',
    cursor: 'pointer',
  },
};
