import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { changeName, changePassword, deleteAccount } from '../auth';
import { uploadData, remove } from 'aws-amplify/storage';
import { picturePath, pictureUrl } from '../picture';
import { generateClient } from 'aws-amplify/data';
import { GLOSSARY } from '../glossary';
import { direction } from './Markets';

// ── Modal wrapper ─────────────────────────────────────────────────────────────

function Modal({ title, onClose, children }) {
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <span style={{ fontFamily: 'var(--display)', fontSize: 16, fontWeight: 700 }}>{title}</span>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text3)',
              fontSize: 22,
              cursor: 'pointer',
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

function SignalCell({ p }) {
  if (!p)
    return (
      <td style={s.td}>
        <span style={{ color: 'var(--text3)' }}>-</span>
      </td>
    );
  const d = direction(p.change_pct, p.label);
  return (
    <td style={s.td}>
      <div style={{ color: d.color, fontWeight: d.strong ? 700 : 400 }}>{d.text}</div>
      <div style={{ fontSize: 10, color: 'var(--text3)' }}>
        {p.change_pct >= 0 ? '+' : ''}
        {p.change_pct.toFixed(1)}%{p.label !== 'No clear signal' && ` · ${p.confidence_pct}%`}
      </div>
    </td>
  );
}

export default function UserProfile({ onLogout, user, setUser, setPage, setSelectedStock }) {
  const [modal, setModal] = useState(null);
  const [editName, setEditName] = useState(user.name);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);

  const [stocks, setStocks] = useState(null);
  const [note, setNote] = useState('');
  const [ticker, setTicker] = useState('');
  const [listErr, setListErr] = useState('');
  const [picture, setPicture] = useState(null);
  const [picErr, setPicErr] = useState('');

  useEffect(() => {
    pictureUrl()
      .then(setPicture)
      .catch(() => {}); // no picture uploaded yet
  }, []);

  const uploadPicture = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setPicErr('Please choose an image file.');
    setPicErr('');
    try {
      await uploadData({ path: picturePath, data: file, options: { contentType: file.type } }).result;
      setPicture(await pictureUrl());
    } catch (err) {
      setPicErr(err.message);
    }
  };

  // Admins only: post announcements every user sees, or delete them
  const [announcement, setAnnouncement] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  useEffect(() => {
    if (modal !== 'announce') return;
    generateClient()
      .models.Announcement.list()
      .then(({ data }) => setAnnouncements([...data].sort((a, b) => b.createdAt.localeCompare(a.createdAt))))
      .catch((err) => setMsg(err.message));
  }, [modal]);
  const postAnnouncement = () =>
    run(async () => {
      if (!announcement.trim()) return setMsg('Please type a message.');
      const { data, errors } = await generateClient().models.Announcement.create({ message: announcement.trim() });
      if (errors) return setMsg(errors[0].message);
      setAnnouncements((list) => [data, ...list]);
      setAnnouncement('');
      setDone(true);
    });
  const deleteAnnouncement = (id) =>
    run(async () => {
      const { errors } = await generateClient().models.Announcement.delete({ id });
      if (errors) return setMsg(errors[0].message);
      setAnnouncements((list) => list.filter((a) => a.id !== id));
      setDone(false);
    });

  const removePicture = async () => {
    setPicErr('');
    try {
      await remove({ path: picturePath });
      setPicture(null);
    } catch (err) {
      setPicErr(err.message);
    }
  };

  // My Stocks are stored through the GraphQL API (AppSync); only the owner can read or change them
  // The saved tickers come from the GraphQL API (AppSync); each stock's price and signals come from the REST API
  const load = () =>
    generateClient()
      .models.MyStock.list()
      .then(({ data }) =>
        Promise.all(
          data.map((d) =>
            api(`/watchlist-item/${d.ticker}`)
              .catch(() => ({ name: '', signals: {} }))
              .then((item) => ({ ...item, id: d.id, ticker: d.ticker })),
          ),
        ),
      )
      .then((list) => {
        setStocks(list);
        setNote('');
      })
      .catch((err) => setListErr(err.message));
  useEffect(() => {
    load();
  }, []);

  // While typing in the Add box, show the matching stocks (waits 300 ms after the last key)
  const [matches, setMatches] = useState([]);
  useEffect(() => {
    const text = ticker.trim();
    if (!text) return setMatches([]);
    let current = true;
    const timer = setTimeout(
      () =>
        api(`/search?q=${encodeURIComponent(text)}&limit=25`)
          .then((d) => current && setMatches(d.results))
          .catch(() => current && setMatches([])),
      300,
    );
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [ticker]);

  // Search box for filtering the user's own stocks
  const [filter, setFilter] = useState('');
  const shown = (stocks || []).filter((st) =>
    `${st.ticker} ${st.name || ''}`.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  // The My Stocks message (e.g. already in your stocks) hides itself after 4 seconds
  useEffect(() => {
    if (!listErr) return;
    const timer = setTimeout(() => setListErr(''), 4000);
    return () => clearTimeout(timer);
  }, [listErr]);

  const [adding, setAdding] = useState(false);
  const addStock = async (pick) => {
    setListErr('');
    if (!(pick || ticker).trim() || adding) return;
    setAdding(true); // stops a second click from adding the same stock twice
    try {
      const t = (pick || ticker).trim().toUpperCase();
      const client = generateClient();
      const { data } = await client.models.MyStock.list(); // check the saved list, not the one on screen
      if (data.some((x) => x.ticker === t)) {
        setListErr(`${t} is already in your stocks.`);
      } else {
        await client.models.MyStock.create({ ticker: t });
        setTicker('');
        load();
      }
    } catch (err) {
      setListErr(err.message);
    } finally {
      setAdding(false);
    }
  };

  const removeStock = async (t) => {
    try {
      await generateClient().models.MyStock.delete({ id: stocks.find((x) => x.ticker === t).id });
      load();
    } catch (err) {
      setListErr(err.message);
    }
  };

  const closeModal = () => {
    setModal(null);
    setCurrent('');
    setNext('');
    setConfirm('');
    setMsg('');
    setDone(false);
    setEditName(user.name);
  };

  const run = async (call) => {
    setMsg('');
    try {
      await call();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleUsernameSave = () =>
    run(async () => {
      if (editName.trim().length < 2) {
        setMsg('Your username must be at least 2 characters.');
        return;
      }
      setUser(await changeName(editName.trim()));
      setDone(true);
    });

  const handlePasswordChange = () =>
    run(async () => {
      if (!current || !next || !confirm) {
        setMsg('Please fill in all fields.');
        return;
      }
      if (next.length < 8) {
        setMsg('New password must be at least 8 characters.');
        return;
      }
      if (next !== confirm) {
        setMsg('Passwords do not match.');
        return;
      }
      await changePassword(current, next);
      setDone(true);
    });

  const handleDelete = () =>
    run(async () => {
      await deleteAccount();
      onLogout();
    });

  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const google = user.auth_provider === 'google';

  const settings = [
    ['username', '✎', 'Edit Username', 'Change the name shown on your account'],
    ['picture', '◐', 'Profile Picture', 'Add, change or remove your profile picture'],
    ...(user.isAdmin
      ? [['announce', '📣', 'Announcements', 'Admins only: post or delete the message every user sees']]
      : []),
    ...(google ? [] : [['password', '🔒', 'Change Password', 'Update your account password']]),
    ['glossary', '?', 'What the Terms Mean', 'Plain explanations of RSI, P/E, likely range and more'],
    ['logout', '→', 'Sign Out', 'Log out of your account'],
    ['delete', '🗑', 'Delete Account', 'Permanently remove your account and your stocks'],
  ];

  return (
    <div style={s.page}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24 }}>
        <div>
          <div style={s.eyebrow}>ACCOUNT</div>
          <h1 style={s.h1}>My Profile</h1>
        </div>
        <button onClick={() => setModal('settings')} style={s.editNameBtn} title="Settings">
          ⚙ Settings
        </button>
      </div>

      {/* ── Avatar + name block ── */}
      <div style={s.profileCard}>
        {picture || user.avatar ? (
          <img
            src={picture || user.avatar}
            alt=""
            referrerPolicy="no-referrer"
            style={{ ...s.avatar, objectFit: 'cover' }}
          />
        ) : (
          <div style={s.avatar}>{initials}</div>
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--display)', fontSize: 20, fontWeight: 700 }}>{user.name}</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>
            {user.email}
          </div>
        </div>
      </div>

      {/* ── My Stocks ── */}
      <div style={{ ...s.actionList, padding: 20 }}>
        <div
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, gap: 12 }}
        >
          <div>
            <div style={s.eyebrow}>MY STOCKS</div>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>
              Click a stock to see its full page and predictions
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, position: 'relative' }}>
            <input
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              placeholder="Ticker, e.g. AAPL"
              style={{ ...s.input, width: 160 }}
              onKeyDown={(e) => e.key === 'Enter' && addStock()}
            />
            <button onClick={() => addStock()} disabled={adding} style={{ ...s.btn, width: 80 }}>
              {adding ? '...' : 'Add'}
            </button>
            {matches.length > 0 && (
              <div style={s.matches}>
                {matches.map((m) => (
                  <div key={m.ticker} onClick={() => addStock(m.ticker)} style={s.match}>
                    <span style={{ color: 'var(--accent)' }}>{m.ticker}</span>
                    <span style={{ color: 'var(--text2)', fontSize: 11 }}>{m.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {listErr && <div style={{ ...s.errMsg, marginBottom: 12 }}>{listErr}</div>}

        {!stocks ? (
          <div style={s.actionSub}>Loading your stocks...</div>
        ) : !stocks.length ? (
          <div style={s.actionSub}>You haven't added any stocks yet. Type a ticker above and click Add.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search my stocks"
              style={{ ...s.input, width: '100%', marginBottom: 12 }}
            />
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--mono)', fontSize: 12 }}>
              <thead>
                <tr>
                  {['STOCK', 'PRICE', 'NEXT WEEK', '1-YEAR RANK', ''].map((h) => (
                    <th key={h} style={s.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((st) => (
                  <tr
                    key={st.ticker}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedStock(st.ticker);
                      setPage('stockdetail');
                    }}
                  >
                    <td style={s.td}>
                      <div style={{ color: 'var(--accent)', fontWeight: 600 }}>{st.ticker}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)' }}>{st.name}</div>
                    </td>
                    <td style={s.td}>
                      {st.price ? (
                        <>
                          <div>${st.price.close}</div>
                          {st.price.change_pct !== null && (
                            <div
                              style={{ fontSize: 10, color: st.price.change_pct >= 0 ? 'var(--green)' : 'var(--red)' }}
                            >
                              {st.price.change_pct >= 0 ? '+' : ''}
                              {st.price.change_pct}%
                            </div>
                          )}
                        </>
                      ) : (
                        '-'
                      )}
                    </td>
                    <SignalCell p={st.signals['1_week']} />
                    <td style={s.td}>
                      {st.one_year ? (
                        <>
                          <div>
                            #{st.one_year.rank} of {st.one_year.of}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: st.one_year.vs_market_pct >= 0 ? 'var(--green)' : 'var(--red)',
                            }}
                          >
                            {st.one_year.vs_market_pct >= 0 ? '+' : ''}
                            {st.one_year.vs_market_pct}% vs market
                          </div>
                        </>
                      ) : (
                        <span style={{ color: 'var(--text3)' }}>Not ranked</span>
                      )}
                    </td>
                    <td style={s.td}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeStock(st.ticker);
                        }}
                        title="Remove"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text3)',
                          fontSize: 18,
                          cursor: 'pointer',
                        }}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ ...s.actionSub, marginTop: 12, lineHeight: 1.5 }}>
              Next week shows the expected change and, when it leans one way, how confident the model is. Signals as of{' '}
              {stocks.find((x) => x.signals_as_of)?.signals_as_of || 'N/A'}. {note}
            </div>
          </div>
        )}
      </div>

      {/* ── Modals ── */}

      {modal === 'settings' && (
        <Modal title="Settings" onClose={closeModal}>
          <div style={{ ...s.actionList, margin: '0 -8px' }}>
            {settings.map(([id, icon, title, sub], i) => (
              <div key={id}>
                {i > 0 && <div style={s.divider} />}
                <button onClick={() => setModal(id)} style={s.actionRow}>
                  <div style={s.actionLeft}>
                    <div style={{ ...s.actionIcon, color: id === 'delete' ? 'var(--red)' : 'var(--text)' }}>{icon}</div>
                    <div>
                      <div style={{ ...s.actionTitle, color: id === 'delete' ? 'var(--red)' : 'var(--text)' }}>
                        {title}
                      </div>
                      <div style={s.actionSub}>{sub}</div>
                    </div>
                  </div>
                  <div style={s.chevron}>›</div>
                </button>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {modal === 'username' && (
        <Modal title="Edit Username" onClose={closeModal}>
          {done ? (
            <div style={s.okMsg}>Username updated.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={s.inputLabel}>USERNAME</div>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter new username"
                  style={s.input}
                  onKeyDown={(e) => e.key === 'Enter' && handleUsernameSave()}
                  autoFocus
                />
              </div>
              {msg && <div style={s.errMsg}>{msg}</div>}
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={closeModal}
                  style={{ ...s.btn, background: 'var(--bg4)', color: 'var(--text2)', flex: 1 }}
                >
                  Cancel
                </button>
                <button onClick={handleUsernameSave} style={{ ...s.btn, flex: 1 }}>
                  Save
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {modal === 'password' && (
        <Modal title="Change Password" onClose={closeModal}>
          {done ? (
            <div style={s.okMsg}>Password updated.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                ['CURRENT PASSWORD', current, setCurrent, 'Current password'],
                ['NEW PASSWORD', next, setNext, 'Min. 8 characters'],
                ['CONFIRM PASSWORD', confirm, setConfirm, 'Repeat new password'],
              ].map(([label, val, set, ph]) => (
                <div key={label}>
                  <div style={s.inputLabel}>{label}</div>
                  <input
                    type="password"
                    value={val}
                    onChange={(e) => set(e.target.value)}
                    placeholder={ph}
                    style={s.input}
                  />
                </div>
              ))}
              {msg && <div style={s.errMsg}>{msg}</div>}
              <button onClick={handlePasswordChange} style={s.btn}>
                Update Password
              </button>
            </div>
          )}
        </Modal>
      )}

      {modal === 'glossary' && (
        <Modal title="What the Terms Mean" onClose={closeModal}>
          <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: 6 }}>
            {Object.entries(GLOSSARY).map(([term, meaning]) => (
              <div key={term} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)', marginBottom: 4 }}>
                  {term}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5 }}>{meaning}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {modal === 'picture' && (
        <Modal title="Profile Picture" onClose={closeModal}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
            {picture ? (
              <img src={picture} alt="" style={{ ...s.avatar, objectFit: 'cover' }} />
            ) : (
              <div style={s.avatar}>{initials}</div>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <label style={{ ...s.btn, flex: 1, textAlign: 'center', cursor: 'pointer' }}>
              {picture ? 'Change Picture' : 'Add Picture'}
              <input type="file" accept="image/*" onChange={uploadPicture} style={{ display: 'none' }} />
            </label>
            {picture && (
              <button onClick={removePicture} style={{ ...s.btn, ...s.redBtn, flex: 1 }}>
                Remove Picture
              </button>
            )}
          </div>
          {picErr && <div style={{ fontSize: 12, color: 'var(--red)', marginTop: 12 }}>{picErr}</div>}
        </Modal>
      )}

      {modal === 'announce' && (
        <Modal title="Announcements" onClose={closeModal}>
          <textarea
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
            placeholder="For example: Prices were updated late today."
            rows={3}
            style={{ ...s.input, width: '100%', resize: 'vertical', marginBottom: 12 }}
          />
          {msg && <div style={{ fontSize: 12, color: 'var(--red)', marginBottom: 12 }}>{msg}</div>}
          {done && <div style={{ fontSize: 12, color: 'var(--green)', marginBottom: 12 }}>Posted.</div>}
          <button onClick={postAnnouncement} style={{ ...s.btn, width: '100%', marginBottom: 18 }}>
            Post
          </button>
          <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8 }}>
            {announcements.length ? 'POSTED (the newest one is shown to users)' : 'No announcements posted.'}
          </div>
          {announcements.map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                gap: 10,
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 8,
              }}
            >
              <span style={{ flex: 1, fontSize: 13, color: 'var(--text2)', wordBreak: 'break-word' }}>{a.message}</span>
              <button
                onClick={() => deleteAnnouncement(a.id)}
                style={{ ...s.btn, ...s.redBtn, width: 'auto', padding: '8px 14px', flexShrink: 0 }}
              >
                Delete
              </button>
            </div>
          ))}
        </Modal>
      )}

      {modal === 'logout' && (
        <Modal title="Sign Out" onClose={closeModal}>
          <p style={s.confirmText}>Are you sure you want to sign out?</p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={closeModal} style={{ ...s.btn, background: 'var(--bg4)', color: 'var(--text2)', flex: 1 }}>
              Cancel
            </button>
            <button onClick={onLogout} style={{ ...s.btn, ...s.redBtn, flex: 1 }}>
              Sign Out
            </button>
          </div>
        </Modal>
      )}

      {modal === 'delete' && (
        <Modal title="Delete Account" onClose={closeModal}>
          <p style={s.confirmText}>This will permanently delete your account and your stocks. This cannot be undone.</p>
          {msg && <div style={{ ...s.errMsg, marginBottom: 14 }}>{msg}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={closeModal} style={{ ...s.btn, background: 'var(--bg4)', color: 'var(--text2)', flex: 1 }}>
              Cancel
            </button>
            <button onClick={handleDelete} style={{ ...s.btn, ...s.redBtn, flex: 1 }}>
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
  page: { padding: '28px 24px', maxWidth: 1100, margin: '0 auto', animation: 'fadeUp 0.3s ease' },
  eyebrow: { fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', letterSpacing: '0.12em', marginBottom: 6 },
  h1: { fontFamily: 'var(--display)', fontSize: 24, fontWeight: 700 },

  profileCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 18,
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '20px 24px',
    marginBottom: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: '50%',
    flexShrink: 0,
    background: 'linear-gradient(135deg, var(--accent), var(--purple))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--mono)',
    fontSize: 20,
    fontWeight: 700,
    color: '#000',
  },
  editNameBtn: {
    marginLeft: 'auto',
    padding: '7px 14px',
    flexShrink: 0,
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    color: 'var(--accent)',
    fontFamily: 'var(--mono)',
    fontSize: 11,
    cursor: 'pointer',
    letterSpacing: '0.04em',
  },

  actionList: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' },
  actionRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '18px 24px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background 0.15s',
  },
  actionLeft: { display: 'flex', alignItems: 'center', gap: 16 },
  actionIcon: { fontSize: 18, width: 24, textAlign: 'center', flexShrink: 0 },
  actionTitle: { fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text)', marginBottom: 2 },
  actionSub: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text3)' },
  chevron: { fontFamily: 'var(--mono)', fontSize: 20, color: 'var(--text3)' },
  divider: { height: 1, background: 'var(--border)', margin: '0 24px' },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(4,6,15,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: 28,
    width: '100%',
    maxWidth: 380,
    boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
  },

  inputLabel: {
    fontFamily: 'var(--mono)',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.08em',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    background: 'var(--bg4)',
    border: '1px solid var(--border2)',
    borderRadius: 6,
    padding: '10px 13px',
    fontFamily: 'var(--mono)',
    fontSize: 13,
    color: 'var(--text)',
    outline: 'none',
  },
  btn: {
    width: '100%',
    padding: '11px 0',
    background: 'var(--accent)',
    border: 'none',
    borderRadius: 7,
    color: '#020a12',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.06em',
    cursor: 'pointer',
  },
  th: {
    textAlign: 'left',
    padding: '8px 10px',
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: '0.08em',
    borderBottom: '1px solid var(--border)',
  },
  td: { padding: '10px', borderBottom: '1px solid var(--border)', verticalAlign: 'top' },
  okMsg: { textAlign: 'center', padding: '12px 0', fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--green)' },
  confirmText: { fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--text2)', marginBottom: 22, lineHeight: 1.7 },
  matches: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 4,
    maxHeight: 300,
    overflowY: 'auto',
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    zIndex: 10,
  },
  match: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    padding: '8px 12px',
    cursor: 'pointer',
    borderBottom: '1px solid var(--border)',
    fontFamily: 'var(--mono)',
    fontSize: 12,
  },
  redBtn: { background: 'rgba(255,61,90,0.15)', color: 'var(--red)', border: '1px solid rgba(255,61,90,0.3)' },
  errMsg: {
    background: 'rgba(255,61,90,0.1)',
    border: '1px solid rgba(255,61,90,0.3)',
    borderRadius: 6,
    padding: '9px 13px',
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--red)',
  },
};
