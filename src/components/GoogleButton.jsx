import React, { useEffect, useRef } from 'react';
import { api, GOOGLE_CLIENT_ID } from '../api';

// Google's official "Sign in with Google" button. Google gives us a signed ID token,
// and the backend checks it with Google before logging the user in.
export default function GoogleButton({ onLogin, setError }) {
  const box = useRef(null);

  useEffect(() => {
    const show = () => {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          try {
            const data = await api('/auth/google', { method: 'POST', body: { token: credential } });
            localStorage.setItem('sv_token', data.access_token);
            onLogin(data.user);
          } catch (err) {
            setError(err.message);
          }
        },
      });
      window.google.accounts.id.renderButton(box.current, { theme: 'filled_black', size: 'large', width: 356, text: 'continue_with' });
    };
    if (window.google) return show();
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = show;
    document.head.appendChild(script);
  }, [onLogin, setError]);

  return <div ref={box} style={{ display: 'flex', justifyContent: 'center' }} />;
}
