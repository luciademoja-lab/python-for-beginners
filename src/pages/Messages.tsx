/**
 * A reader's conversation with the coach. There is exactly one, and it has
 * exactly one other participant.
 *
 * Readers cannot message each other — see `backend/app/routers/messages.py`.
 * That isn't enforced by hiding a field: `POST /api/messages` has no recipient
 * at all, the thread is the sender's. So there is nothing here to get wrong.
 */
import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../api/client';
import { formatSent } from '../data/messages';
import type { Message } from '../data/messages';
import './Messages.css';

const Messages = () => {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Opening the thread is what marks the coach's messages as read.
    api
      .get<Message[]>('/api/messages')
      .then(setMessages)
      .catch(() => setError('Could not load your messages.'));
  }, []);

  useEffect(() => {
    // Guarded: jsdom has no scrollIntoView, and neither do some older browsers.
    bottomRef.current?.scrollIntoView?.({ block: 'end' });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setSending(true);
    setError('');
    try {
      const sent = await api.post<Message>('/api/messages', { body });
      setMessages((current) => [...(current ?? []), sent]);
      setDraft('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send that message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="messages-page">
      <div className="glass-panel messages-card">
        <h1>Messages</h1>
        <p className="messages-intro">
          A direct line to your coach — questions about an exercise, your book code, or
          anything that isn't working. She'll get an email, and you'll get one back.
        </p>

        {error && <div className="auth-error">{error}</div>}

        <div className="messages-thread">
          {messages === null && !error && <p className="messages-empty">Loading…</p>}
          {messages !== null && messages.length === 0 && (
            <p className="messages-empty">
              No messages yet. Say hello — there's no such thing as a question that's too
              basic here.
            </p>
          )}
          {messages?.map((m) => (
            <div
              key={m.id}
              className={`message-bubble ${m.fromAdmin ? 'from-coach' : 'from-me'}`}
            >
              <span className="message-who">{m.fromAdmin ? 'Your coach' : 'You'}</span>
              <p className="message-body">{m.body}</p>
              <span className="message-time">{formatSent(m.createdAt)}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form className="messages-form" onSubmit={send}>
          <label className="visually-hidden" htmlFor="message-body">
            Your message
          </label>
          <textarea
            id="message-body"
            rows={3}
            maxLength={4000}
            placeholder="Write your message…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={sending || !draft.trim()}>
            {sending ? 'Sending…' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Messages;
