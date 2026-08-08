import { useEffect, useState } from 'react';
import { api } from '../api/client';
import AdminUsers from '../components/AdminUsers';
import AdminMessages from '../components/AdminMessages';
import './Admin.css';

interface AdminReview {
  id: number;
  rating: number;
  body: string;
  authorName: string;
  authorEmail: string;
  authorCountry: string | null;
  hadCoachingSession: boolean;
  status: string;
  createdAt: string;
}

interface PeriodCounts {
  day: number;
  week: number;
  month: number;
  year: number;
}

interface AdminStats {
  totalUsers: number;
  newUsers: PeriodCounts;
  bookings: PeriodCounts;
  upcomingBookings: number;
  paidSessions: number;
  revenueEur: number;
  uniqueLogins: PeriodCounts;
}

interface AdminSession {
  id: number;
  date: string;
  time: string;
  timezone: string;
  userName: string;
  userEmail: string;
  isFree: boolean;
  status: string;
  topic: string;
  isProjectHelp: boolean;
  repoUrl: string;
  zoomJoinUrl: string;
  startsAtUtc: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const pad = (n: number) => String(n).padStart(2, '0');

const Admin = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [moderating, setModerating] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  useEffect(() => {
    Promise.all([
      api.get<AdminStats>('/api/admin/stats'),
      api.get<AdminSession[]>('/api/admin/sessions?limit=500'),
      api.get<AdminReview[]>('/api/admin/reviews'),
    ])
      .then(([s, list, revs]) => {
        setStats(s);
        setSessions(list);
        setReviews(revs);
      })
      .catch(() => setError('Could not load the back office.'));
  }, []);

  const moderate = async (id: number, status: 'approved' | 'rejected' | 'pending') => {
    setModerating(id);
    try {
      const updated = await api.post<AdminReview>(`/api/admin/reviews/${id}`, { status });
      setReviews(current => current.map(r => (r.id === id ? updated : r)));
    } catch {
      setError('Could not update that review.');
    } finally {
      setModerating(null);
    }
  };

  if (error) {
    return <div className="admin-page"><div className="glass-panel admin-card"><p>{error}</p></div></div>;
  }
  if (!stats) {
    return <div className="admin-page"><div className="glass-panel admin-card"><p>Loading…</p></div></div>;
  }

  const active = sessions.filter(s => s.status !== 'cancelled');
  const byDay = new Map<string, AdminSession[]>();
  active.forEach(s => {
    const list = byDay.get(s.date) ?? [];
    list.push(s);
    byDay.set(s.date, list);
  });

  // Calendar grid starting on Monday
  const firstOfMonth = new Date(calYear, calMonth, 1);
  const leading = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const dayCells = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const dayKey = (d: number) => `${calYear}-${pad(calMonth + 1)}-${pad(d)}`;

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
    setSelectedDay(null);
  };

  const selectedSessions = selectedDay ? (byDay.get(selectedDay) ?? []) : [];

  const kpi = (label: string, value: string | number, sub?: string) => (
    <div className="admin-kpi glass-panel">
      <span className="kpi-label">{label}</span>
      <span className="kpi-value">{value}</span>
      {sub && <span className="kpi-sub">{sub}</span>}
    </div>
  );

  const periodRow = (label: string, counts: PeriodCounts) => (
    <tr>
      <td>{label}</td>
      <td>{counts.day}</td>
      <td>{counts.week}</td>
      <td>{counts.month}</td>
      <td>{counts.year}</td>
    </tr>
  );

  return (
    <div className="admin-page">
      <h1 className="admin-title">📊 Back office</h1>

      <div className="admin-kpis">
        {kpi('Registered learners', stats.totalUsers, `+${stats.newUsers.month} this month`)}
        {kpi('Upcoming sessions', stats.upcomingBookings, `${stats.bookings.month} booked this month`)}
        {kpi('Paid sessions', stats.paidSessions, 'beyond the free one')}
        {kpi('Total revenue', `€${stats.revenueEur.toFixed(2)}`, 'from paid sessions')}
      </div>

      <div className="glass-panel admin-card">
        <h2>Activity</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th></th><th>Today</th><th>This week</th><th>This month</th><th>This year</th>
            </tr>
          </thead>
          <tbody>
            {periodRow('Bookings', stats.bookings)}
            {periodRow('New sign-ups', stats.newUsers)}
            {periodRow('Unique logins', stats.uniqueLogins)}
          </tbody>
        </table>
        <p className="admin-hint">Unique logins count each learner once per period, admins excluded.</p>
      </div>

      <div className="glass-panel admin-card">
        <div className="admin-cal-header">
          <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
          <h2>{MONTH_NAMES[calMonth]} {calYear}</h2>
          <button className="cal-nav-btn" onClick={nextMonth}>›</button>
        </div>

        <div className="admin-cal-grid">
          {DAY_NAMES.map(d => <div key={d} className="admin-cal-dayname">{d}</div>)}
          {Array.from({ length: leading }).map((_, i) => <div key={`e-${i}`} />)}
          {dayCells.map(d => {
            const key = dayKey(d);
            const items = byDay.get(key) ?? [];
            const isToday = key === `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
            return (
              <button
                key={d}
                className={`admin-cal-day ${items.length ? 'has-sessions' : ''} ${selectedDay === key ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                onClick={() => setSelectedDay(items.length ? key : null)}
              >
                <span className="admin-cal-num">{d}</span>
                {items.length > 0 && (
                  <span className="admin-cal-badge">{items.length}</span>
                )}
              </button>
            );
          })}
        </div>

        {selectedDay && (
          <div className="admin-day-detail">
            <h3>{selectedDay}</h3>
            {selectedSessions.map(s => (
              <div key={s.id} className="admin-session">
                <div className="admin-session-head">
                  <strong>{s.time} ({s.timezone})</strong>
                  <span className={s.isFree ? 'tag tag-free' : 'tag tag-paid'}>
                    {s.isFree ? 'Free' : '€39.99'}
                  </span>
                </div>
                <div>👤 {s.userName} — {s.userEmail}</div>
                {s.topic && <div className="admin-topic">📝 {s.topic}</div>}
                {s.isProjectHelp && (
                  <div>
                    💻 Personal project:{' '}
                    {s.repoUrl
                      ? <a href={s.repoUrl} target="_blank" rel="noreferrer">{s.repoUrl}</a>
                      : '(no link)'}
                  </div>
                )}
                {s.zoomJoinUrl && (
                  <div>🔗 <a href={s.zoomJoinUrl} target="_blank" rel="noreferrer">Zoom link</a></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Both load themselves: a failure in either must not take the stats,
          the calendar and the bookings down with it. */}
      <AdminMessages />
      <AdminUsers />

      <div className="glass-panel admin-card">
        <h2>All bookings</h2>
        {active.length === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th><th>Time</th><th>Learner</th><th>Type</th><th>Topic</th><th>Project</th>
                </tr>
              </thead>
              <tbody>
                {active.map(s => (
                  <tr key={s.id}>
                    <td>{s.date}</td>
                    <td>{s.time}</td>
                    <td>{s.userName}<br /><span className="admin-email">{s.userEmail}</span></td>
                    <td>{s.isFree ? 'Free' : 'Paid'}</td>
                    <td className="admin-topic-cell">{s.topic || '—'}</td>
                    <td>
                      {s.isProjectHelp && s.repoUrl
                        ? <a href={s.repoUrl} target="_blank" rel="noreferrer">repo</a>
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="glass-panel admin-card">
        <h2>Reviews</h2>
        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          <>
            <p className="admin-hint">
              Nothing appears on the home page until you approve it, and the section
              stays hidden until there are at least 3 approved reviews.
            </p>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Rating</th>
                    <th>Review</th>
                    <th>Author</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map(r => (
                    <tr key={r.id}>
                      <td><span className={`review-badge review-badge-${r.status}`}>{r.status}</span></td>
                      <td>{'\u2605'.repeat(r.rating)}</td>
                      <td className="admin-topic-cell">{r.body}</td>
                      <td>
                        {r.authorName}
                        <br />
                        <span className="admin-email">{r.authorEmail}</span>
                        {r.hadCoachingSession && <><br /><span className="admin-email">had a session</span></>}
                      </td>
                      <td className="review-actions">
                        {r.status !== 'approved' && (
                          <button className="btn-secondary" disabled={moderating === r.id} onClick={() => moderate(r.id, 'approved')}>Approve</button>
                        )}
                        {r.status !== 'rejected' && (
                          <button className="btn-secondary" disabled={moderating === r.id} onClick={() => moderate(r.id, 'rejected')}>Reject</button>
                        )}
                        {r.status !== 'pending' && (
                          <button className="btn-secondary" disabled={moderating === r.id} onClick={() => moderate(r.id, 'pending')}>Undo</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Admin;
