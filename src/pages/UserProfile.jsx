import React, { useState } from 'react';

// ── Modal wrapper ─────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <span style={{ fontFamily: 'var(--display)', fontSize: 16, fontWeight: 700 }}>{title}</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text3)', fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function UserProfile({ onLogout, user = { name: 'Zainab Shah', email: 'zainab@gmail.com', joined: 'January 2026' } }) {
  const [modal,    setModal]    = useState(null);
  const [username, setUsername] = useState(user.name);
  const [editName, setEditName] = useState(user.name);

  // change password state
  const [current,  setCurrent]  = useState('');
  const [next,     setNext]     = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [pwMsg,    setPwMsg]    = useState('');
  const [pwOk,     setPwOk]     = useState(false);

  const closeModal = () => {
    setModal(null);
    setCurrent(''); setNext(''); setConfirm('');
    setPwMsg(''); setPwOk(false);
    setEditName(username);
  };

  const handlePasswordChange = () => {
    setPwMsg('');
    if (!current || !next || !confirm) { setPwMsg('Please fill in all fields.'); return; }
    if (next.length < 8)               { setPwMsg('New password must be at least 8 characters.'); return; }
    if (next !== confirm)              { setPwMsg('Passwords do not match.'); return; }
    setPwOk(true);
    setTimeout(closeModal, 1500);
  };

  const handleUsernameSave = () => {
    if (!editName.trim()) return;
    setUsername(editName.trim());
    closeModal();
  };

  const initials = username.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={s.page}>

      {/* ── Header ── */}
      <div style={{ marginBottom: 32 }}>
        <div style={s.eyebrow}>ACCOUNT</div>
        <h1 style={s.h1}>My Profile</h1>
      </div>

      {/* ── Avatar + name block ── */}
      <div style={s.profileCard}>
        <div style={s.avatar}>{initials}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 700 }}>{username}</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{user.email}</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>
            Member since {user.joined}
          </div>
        </div>
        <button onClick={() => { setEditName(username); setModal('username'); }} style={s.editNameBtn}>
          Edit Username
        </button>
      </div>

      {/* ── Action list ── */}
      <div style={s.actionList}>

        <button onClick={() => setModal('password')} style={s.actionRow}>
          <div style={s.actionLeft}>
            <div style={s.actionIcon}>🔒</div>
            <div>
              <div style={s.actionTitle}>Change Password</div>
              <div style={s.actionSub}>Update your account password</div>
            </div>
          </div>
          <div style={s.chevron}>›</div>
        </button>

        <div style={s.divider} />

        <button onClick={() => setModal('logout')} style={s.actionRow}>
          <div style={s.actionLeft}>
            <div style={s.actionIcon}>→</div>
            <div>
              <div style={s.actionTitle}>Sign Out</div>
              <div style={s.actionSub}>Log out of your account</div>
            </div>
          </div>
          <div style={s.chevron}>›</div>
        </button>

        <div style={s.divider} />

        <button onClick={() => setModal('delete')} style={s.actionRow}>
          <div style={s.actionLeft}>
            <div style={{ ...s.actionIcon, color: 'var(--red)' }}>🗑</div>
            <div>
              <div style={{ ...s.actionTitle, color: 'var(--red)' }}>Delete Account</div>
              <div style={s.actionSub}>Permanently remove your account and data</div>
            </div>
          </div>
          <div style={{ ...s.chevron, color: 'var(--red)' }}>›</div>
        </button>

      </div>

      {/* ── Modals ── */}

      {modal === 'username' && (
        <Modal title="Edit Username" onClose={closeModal}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={s.inputLabel}>USERNAME</div>
              <input
                value={editName}
                onChange={e => setEditName(e.target.value)}
                placeholder="Enter new username"
                style={s.input}
                onKeyDown={e => e.key === 'Enter' && handleUsernameSave()}
                autoFocus
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={closeModal}         style={{ ...s.btn, background: 'var(--bg4)', color: 'var(--text2)', flex: 1 }}>Cancel</button>
              <button onClick={handleUsernameSave} style={{ ...s.btn, flex: 1 }}>Save</button>
            </div>
          </div>
        </Modal>
      )}

      {modal === 'password' && (
        <Modal title="Change Password" onClose={closeModal}>
          {pwOk
            ? <div style={{ textAlign: 'center', padding: '12px 0', fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--green)' }}>
                Password updated successfully!
              </div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  ['CURRENT PASSWORD', current, setCurrent, 'Current password'],
                  ['NEW PASSWORD',     next,    setNext,    'Min. 8 characters'],
                  ['CONFIRM PASSWORD', confirm, setConfirm, 'Repeat new password'],
                ].map(([label, val, set, ph]) => (
                  <div key={label}>
                    <div style={s.inputLabel}>{label}</div>
                    <input type="password" value={val} onChange={e => set(e.target.value)} placeholder={ph} style={s.input} />
                  </div>
                ))}
                {pwMsg && <div style={s.errMsg}>{pwMsg}</div>}
                <button onClick={handlePasswordChange} style={s.btn}>Update Password</button>
              </div>
          }
        </Modal>
      )}

      {modal === 'logout' && (
        <Modal title="Sign Out" onClose={closeModal}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text2)', marginBottom: 22, lineHeight: 1.7 }}>
            Are you sure you want to sign out?
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={closeModal} style={{ ...s.btn, background: 'var(--bg4)', color: 'var(--text2)', flex: 1 }}>Cancel</button>
            <button onClick={() => { closeModal(); if (onLogout) onLogout(); }}
              style={{ ...s.btn, background: 'rgba(255,61,90,0.15)', color: 'var(--red)', border: '1px solid rgba(255,61,90,0.3)', flex: 1 }}>
              Sign Out
            </button>
          </div>
        </Modal>
      )}

      {modal === 'delete' && (
        <Modal title="Delete Account" onClose={closeModal}>
          <p style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text2)', marginBottom: 22, lineHeight: 1.7 }}>
            This will permanently delete your account and all associated data. This cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={closeModal} style={{ ...s.btn, background: 'var(--bg4)', color: 'var(--text2)', flex: 1 }}>Cancel</button>
            <button onClick={() => { closeModal(); if (onLogout) onLogout(); }}
              style={{ ...s.btn, background: 'rgba(255,61,90,0.15)', color: 'var(--red)', border: '1px solid rgba(255,61,90,0.3)', flex: 1 }}>
              Delete
            </button>
          </div>
        </Modal>
      )}

    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page:        { padding: '28px 24px', maxWidth: 600, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  eyebrow:     { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.12em', marginBottom: 6 },
  h1:          { fontFamily: 'var(--display)', fontSize: 24, fontWeight: 700 },

  profileCard: {
    display: 'flex', alignItems: 'center', gap: 18,
    background: 'var(--bg2)', border: '1px solid var(--border)',
    borderRadius: 10, padding: '20px 24px', marginBottom: 16,
  },
  avatar: {
    width: 60, height: 60, borderRadius: '50%', flexShrink: 0,
    background: 'linear-gradient(135deg, var(--accent), var(--purple))',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: '#000',
  },
  editNameBtn: {
    marginLeft: 'auto', padding: '7px 14px', flexShrink: 0,
    background: 'var(--bg4)', border: '1px solid var(--border2)',
    borderRadius: 6, color: 'var(--accent)', fontFamily: 'var(--mono)',
    fontSize: 11, cursor: 'pointer', letterSpacing: '0.04em',
  },

  actionList:  { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' },
  actionRow:   {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    width: '100%', padding: '18px 24px',
    background: 'none', border: 'none', cursor: 'pointer',
    textAlign: 'left', transition: 'background 0.15s',
  },
  actionLeft:  { display: 'flex', alignItems: 'center', gap: 16 },
  actionIcon:  { fontSize: 18, width: 24, textAlign: 'center', flexShrink: 0 },
  actionTitle: { fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text)', marginBottom: 2 },
  actionSub:   { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' },
  chevron:     { fontFamily: 'var(--mono)', fontSize: 20, color: 'var(--text3)' },
  divider:     { height: 1, background: 'var(--border)', margin: '0 24px' },

  overlay:     { position: 'fixed', inset: 0, background: 'rgba(4,6,15,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' },
  modal:       { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 28, width: '100%', maxWidth: 380, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' },

  inputLabel:  { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.08em', marginBottom: 6 },
  input:       { width: '100%', background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 6, padding: '10px 13px', fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text)', outline: 'none' },
  btn:         { width: '100%', padding: '11px 0', background: 'var(--accent)', border: 'none', borderRadius: 7, color: '#020a12', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, letterSpacing: '0.06em', cursor: 'pointer' },
  errMsg:      { background: 'rgba(255,61,90,0.1)', border: '1px solid rgba(255,61,90,0.3)', borderRadius: 6, padding: '9px 13px', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--red)' },
};