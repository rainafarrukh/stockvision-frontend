import React, { useEffect, useState } from 'react';
import { generateClient } from 'aws-amplify/data';

// Banner with the latest admin announcement, shown to every signed-in user
export default function Announcement({ page }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    generateClient()
      .models.Announcement.list()
      .then(({ data }) => {
        const latest = data.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
        setMessage(latest ? latest.message : '');
      })
      .catch(() => setMessage(''));
  }, [page]);

  if (!message) return null;
  return (
    <div
      style={{
        background: 'rgba(0,207,255,0.08)',
        borderBottom: '1px solid var(--border)',
        padding: '10px 24px',
        fontFamily: 'var(--mono)',
        fontSize: 12,
        color: 'var(--accent)',
      }}
    >
      📣 {message}
    </div>
  );
}
