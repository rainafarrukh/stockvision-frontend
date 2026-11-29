import React from 'react';
import { googleSignIn } from '../auth';

// Sends the user to Google through Cognito. After Google, Cognito brings them back
// to the app already signed in (App.jsx picks that up).
export default function GoogleButton({ setError }) {
  const go = () => googleSignIn().catch((err) => setError(err.message));
  return (
    <button
      onClick={go}
      style={{
        width: '100%',
        padding: '11px 0',
        background: 'var(--bg4)',
        border: '1px solid var(--border2)',
        borderRadius: 7,
        color: 'var(--text)',
        fontFamily: 'var(--mono)',
        fontSize: 13,
        cursor: 'pointer',
      }}
    >
      Continue with Google
    </button>
  );
}
