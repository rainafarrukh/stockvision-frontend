import React, { useEffect, useState } from 'react';
import { generateClient } from 'aws-amplify/data';

// Banner with the admin announcements, shown to every signed-in user. Arrows move between them, newest first.
export default function Announcement() {
  const [items, setItems] = useState([]);
  const [index, setIndex] = useState(0);

  // observeQuery keeps the list live, so a new or deleted announcement shows up straight away
  useEffect(() => {
    const sub = generateClient()
      .models.Announcement.observeQuery()
      .subscribe({
        next: ({ items }) => setItems([...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
        error: () => setItems([]),
      });
    return () => sub.unsubscribe();
  }, []);

  if (!items.length) return null;
  const i = Math.min(index, items.length - 1);
  const arrow = (step, label) =>
    items.length > 1 && (
      <button onClick={() => setIndex((i + step + items.length) % items.length)} style={styles.arrow}>
        {label}
      </button>
    );
  return (
    <div style={styles.banner}>
      {arrow(-1, '‹')}
      <span style={{ flex: 1, textAlign: 'center' }}>
        {items[i].message}
        {items.length > 1 && <span style={{ color: 'var(--text3)' }}>{`  (${i + 1}/${items.length})`}</span>}
      </span>
      {arrow(1, '›')}
    </div>
  );
}

const styles = {
  banner: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    background: 'rgba(0,207,255,0.08)',
    borderBottom: '1px solid var(--border)',
    padding: '10px 24px',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--accent)',
  },
  arrow: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontSize: 20,
    lineHeight: 1,
    cursor: 'pointer',
    padding: '0 6px',
  },
};
