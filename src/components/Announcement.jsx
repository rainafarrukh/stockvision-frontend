import React, { useEffect, useState } from 'react';
import { generateClient } from 'aws-amplify/data';

// Banner with the latest admin announcement, shown to every signed-in user
export default function Announcement() {
  const [message, setMessage] = useState('');

  // observeQuery keeps the list live, so a new or deleted announcement shows up straight away
  useEffect(() => {
    const sub = generateClient()
      .models.Announcement.observeQuery()
      .subscribe({
        next: ({ items }) => {
          const latest = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
          setMessage(latest ? latest.message : '');
        },
        error: () => setMessage(''),
      });
    return () => sub.unsubscribe();
  }, []);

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
