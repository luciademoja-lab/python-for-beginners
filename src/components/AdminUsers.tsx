/**
 * Everyone who signed up, and the one button that matters: Activate.
 *
 * The BoD edition prints no access code, so those readers hand over an order
 * number and wait for a human to check it. That human is Lumira, and this is
 * where she does it — activating clears the trial clock, unlocks all 97
 * exercises and the free session, and emails them to say so.
 *
 * Loaded in its own effect rather than with the rest of the back office: if
 * this list fails, the stats and the calendar should still be there.
 */
import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface AdminUser {
  id: number;
  name: string;
  email: string;
  accessSource: string;
  isActive: boolean;
  bodOrderNumber: string | null;
  emailVerified: boolean;
  country: string | null;
  joinedAt: string;
  trialEndsAt: string | null;
  sessionsCount: number;
  totalPoints: number;
}

const SOURCE_LABEL: Record<string, string> = {
  amazon: 'Amazon',
  bod: 'BoD',
  trial: 'Trial',
};

const shortDate = (iso: string | null): string => {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
};

const AdminUsers = () => {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api
      .get<AdminUser[]>('/api/admin/users')
      .then(setUsers)
      .catch(() => setError('Could not load the user list.'));
  }, []);

  const setActive = async (user: AdminUser, isActive: boolean) => {
    if (!isActive && !window.confirm(`Deactivate ${user.name}? They'll lose access.`)) return;
    setBusyId(user.id);
    setError('');
    try {
      const updated = await api.post<AdminUser>(`/api/admin/users/${user.id}/active`, { isActive });
      setUsers((current) => current?.map((u) => (u.id === user.id ? updated : u)) ?? null);
    } catch {
      setError('Could not update that account.');
    } finally {
      setBusyId(null);
    }
  };

  const waiting = users?.filter((u) => u.accessSource === 'bod' && !u.isActive) ?? [];
  const term = query.trim().toLowerCase();
  const shown =
    users?.filter(
      (u) =>
        !term ||
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        (u.bodOrderNumber ?? '').toLowerCase().includes(term),
    ) ?? [];

  return (
    <div className="glass-panel admin-card" id="users">
      <h2>Learners</h2>

      {error && <div className="auth-error">{error}</div>}

      {waiting.length > 0 && (
        <p className="admin-waiting-note">
          ⏳ <strong>{waiting.length}</strong> BoD {waiting.length === 1 ? 'reader is' : 'readers are'}{' '}
          waiting for you to check an order number. They're at the top of the list — they've
          paid, and the wait is ours.
        </p>
      )}

      {users === null && !error && <p>Loading…</p>}
      {users !== null && users.length === 0 && <p>No sign-ups yet.</p>}

      {users !== null && users.length > 0 && (
        <>
          <input
            className="admin-search"
            type="search"
            placeholder="Search by name, email or order number…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search learners"
          />
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Learner</th>
                  <th>Access</th>
                  <th>Joined</th>
                  <th>Points</th>
                  <th>Sessions</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((u) => {
                  const awaiting = u.accessSource === 'bod' && !u.isActive;
                  return (
                    <tr key={u.id} className={awaiting ? 'row-awaiting' : undefined}>
                      <td>
                        {u.name}
                        <br />
                        <span className="admin-email">{u.email}</span>
                        {!u.emailVerified && (
                          <>
                            <br />
                            <span className="admin-email">email not confirmed</span>
                          </>
                        )}
                      </td>
                      <td>
                        <span className={`source-badge source-${u.accessSource}`}>
                          {SOURCE_LABEL[u.accessSource] ?? u.accessSource}
                        </span>
                        {awaiting && (
                          <>
                            <br />
                            <span className="admin-email">order {u.bodOrderNumber || '—'}</span>
                          </>
                        )}
                        {!u.isActive && u.accessSource !== 'bod' && (
                          <>
                            <br />
                            <span className="admin-email">deactivated</span>
                          </>
                        )}
                        {u.isActive && u.accessSource === 'trial' && (
                          <>
                            <br />
                            <span className="admin-email">until {shortDate(u.trialEndsAt)}</span>
                          </>
                        )}
                      </td>
                      <td>{shortDate(u.joinedAt)}</td>
                      <td>{u.totalPoints}</td>
                      <td>{u.sessionsCount}</td>
                      <td>
                        {u.isActive ? (
                          <button
                            className="btn-secondary"
                            disabled={busyId === u.id}
                            onClick={() => setActive(u, false)}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            className="btn-activate"
                            disabled={busyId === u.id}
                            onClick={() => setActive(u, true)}
                          >
                            {busyId === u.id ? 'Activating…' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="admin-hint">
            Activating unlocks everything and sends them an email. Trial readers don't need
            it — they'll upgrade themselves with a book code.
          </p>
        </>
      )}
    </div>
  );
};

export default AdminUsers;
