/**
 * The coach's side of the inbox: one thread per reader.
 *
 * Selecting a thread marks that reader's messages as read on the server, which
 * is what clears the badge on the envelope. Replying emails them.
 */
import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { formatSent } from '../data/messages';
import type { Message } from '../data/messages';
// Bubbles and composer are the reader's styles, reused verbatim.
import '../pages/Messages.css';

interface Thread {
  userId: number;
  userName: string;
  userEmail: string;
  lastMessageAt: string;
  totalMessages: number;
  unreadFromUser: number;
}

const AdminMessages = () => {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [selected, setSelected] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api
      .get<Thread[]>('/api/admin/messages')
      .then(setThreads)
      .catch(() => setError('Could not load the message threads.'));
  }, []);

  const open = async (thread: Thread) => {
    setSelected(thread);
    setMessages(null);
    setError('');
    try {
      setMessages(await api.get<Message[]>(`/api/admin/messages/${thread.userId}`));
      // Reading them is what clears the count, here and on the envelope.
      setThreads(
        (current) =>
          current?.map((t) => (t.userId === thread.userId ? { ...t, unreadFromUser: 0 } : t)) ??
          null,
      );
    } catch {
      setError('Could not open that conversation.');
    }
  };

  const reply = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !selected) return;
    setSending(true);
    setError('');
    try {
      const sent = await api.post<Message>(`/api/admin/messages/${selected.userId}`, { body });
      setMessages((current) => [...(current ?? []), sent]);
      setDraft('');
    } catch {
      setError('Could not send that reply.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="glass-panel admin-card" id="messages">
      <h2>Messages</h2>

      {error && <div className="auth-error">{error}</div>}
      {threads === null && !error && <p>Loading…</p>}
      {threads !== null && threads.length === 0 && <p>No conversations yet.</p>}

      {threads !== null && threads.length > 0 && (
        <div className="admin-inbox">
          <ul className="admin-thread-list">
            {threads.map((t) => (
              <li key={t.userId}>
                <button
                  className={`admin-thread${selected?.userId === t.userId ? ' selected' : ''}`}
                  onClick={() => open(t)}
                >
                  <span className="admin-thread-name">
                    {t.userName}
                    {t.unreadFromUser > 0 && (
                      <span className="admin-thread-badge">{t.unreadFromUser}</span>
                    )}
                  </span>
                  <span className="admin-email">{t.userEmail}</span>
                  <span className="admin-email">{formatSent(t.lastMessageAt)}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="admin-thread-panel">
            {!selected && <p className="messages-empty">Pick a conversation to read it.</p>}
            {selected && (
              <>
                <h3>{selected.userName}</h3>
                <div className="messages-thread">
                  {messages === null && <p className="messages-empty">Loading…</p>}
                  {messages?.map((m) => (
                    <div
                      key={m.id}
                      className={`message-bubble ${m.fromAdmin ? 'from-me' : 'from-coach'}`}
                    >
                      <span className="message-who">
                        {m.fromAdmin ? 'You' : selected.userName}
                      </span>
                      <p className="message-body">{m.body}</p>
                      <span className="message-time">{formatSent(m.createdAt)}</span>
                    </div>
                  ))}
                </div>
                <form className="messages-form" onSubmit={reply}>
                  <label className="visually-hidden" htmlFor="admin-reply">
                    Your reply
                  </label>
                  <textarea
                    id="admin-reply"
                    rows={3}
                    maxLength={4000}
                    placeholder={`Write to ${selected.userName}…`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={sending || !draft.trim()}
                  >
                    {sending ? 'Sending…' : 'Send'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMessages;
