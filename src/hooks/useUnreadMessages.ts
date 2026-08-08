/**
 * How many messages are waiting — drives the badge on the envelope.
 *
 * "Unread" means different things on the two sides, and the server decides
 * which: for a reader it's messages from the coach, for the coach it's
 * messages from readers. One endpoint, no branching here.
 */
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

/** Long enough not to hammer Railway, short enough to feel live. */
const POLL_MS = 60_000;

export const useUnreadMessages = () => {
  const { isAuthenticated } = useAuth();
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setUnread(0);
      return;
    }
    try {
      const resp = await api.get<{ unread: number }>('/api/messages/unread');
      setUnread(resp.unread);
    } catch {
      // A badge is not worth an error state. Leave the last known count.
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Polling an external system is the textbook case for an effect, and the
    // count lands asynchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    if (!isAuthenticated) return;
    const id = setInterval(refresh, POLL_MS);
    return () => clearInterval(id);
  }, [isAuthenticated, refresh]);

  return { unread, refresh };
};
