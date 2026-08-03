import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';
import { usePricing } from '../hooks/usePricing';
import { ReviewForm } from '../components/ReviewForm';
import './Coaching.css';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const getDaysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

const getFirstDayOfMonth = (year: number, month: number) =>
  new Date(year, month, 1).getDay();

interface Session {
  id: number;
  date: string;
  time: string;
  timezone: string;
  durationMinutes: number;
  isFree: boolean;
  status: string;
  zoomJoinUrl: string;
}

interface SessionsResponse {
  sessions: Session[];
  hasUsedFreeSession: boolean;
}

interface Availability {
  timezone: string;
  availableTimes: string[];
  takenSlots: string[];
  blockedSlots: string[];
  earliestDate: string;
}

interface BookResponse {
  status: 'booked' | 'payment_required';
  session: Session | null;
  checkoutUrl: string | null;
}

const pad = (n: number) => String(n).padStart(2, '0');

// ---- Timezone helpers ----------------------------------------------------

const detectTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
};

/** Offset (ms) of a timezone at a given instant. */
const tzOffsetMs = (tz: string, date: Date): number => {
  const utc = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  const loc = new Date(date.toLocaleString('en-US', { timeZone: tz }));
  return loc.getTime() - utc.getTime();
};

/** Convert a coach-timezone slot ("2026-07-15", "14:00") to the real UTC instant. */
const slotToInstant = (dateStr: string, time: string, coachTz: string): Date => {
  const guess = new Date(`${dateStr}T${time}:00Z`);
  return new Date(guess.getTime() - tzOffsetMs(coachTz, guess));
};

const timeInTz = (instant: Date, tz: string): string =>
  new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(instant);

const dayKeyInTz = (instant: Date, tz: string): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(instant); // YYYY-MM-DD

/** "15:00" in the user's tz, with a day-shift marker when it crosses midnight. */
const slotInUserTz = (dateStr: string, time: string, coachTz: string, userTz: string): string => {
  const instant = slotToInstant(dateStr, time, coachTz);
  let label = timeInTz(instant, userTz);
  const coachDay = dayKeyInTz(instant, coachTz);
  const userDay = dayKeyInTz(instant, userTz);
  if (userDay > coachDay) label += ' (+1 day)';
  else if (userDay < coachDay) label += ' (−1 day)';
  return label;
};

const Coaching = () => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [availability, setAvailability] = useState<Availability | null>(null);
  const [sessionsData, setSessionsData] = useState<SessionsResponse | null>(null);
  const [bookedSession, setBookedSession] = useState<Session | null>(null);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState('');
  const [userTz] = useState(detectTimezone);
  const [topic, setTopic] = useState('');
  const [isProjectHelp, setIsProjectHelp] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');

  // `price` is the real charge (always euro); `approx` is an indicative amount
  // in the reader's own currency, or null when no reliable rate is available.
  const { price, approx, approxNote } = usePricing();

  const hasUsedFreeSession = sessionsData?.hasUsedFreeSession ?? false;
  const coachTz = availability?.timezone ?? 'Europe/Rome';
  const showUserTz = userTz !== '' && userTz !== coachTz;
  const userSlot = (dStr: string, time: string) => slotInUserTz(dStr, time, coachTz, userTz);

  const loadSessions = useCallback(async () => {
    try {
      const data = await api.get<SessionsResponse>('/api/coaching/sessions');
      setSessionsData(data);
    } catch {
      /* non-blocking */
    }
  }, []);

  const loadAvailability = useCallback(async (year: number, month: number) => {
    try {
      const data = await api.get<Availability>(
        `/api/coaching/availability?year=${year}&month=${month + 1}`,
      );
      setAvailability(data);
    } catch {
      /* non-blocking */
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async data fetch on mount
    loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async data fetch on month change
    loadAvailability(currentYear, currentMonth);
  }, [currentYear, currentMonth, loadAvailability]);

  // After returning from Stripe Checkout (?payment=success / cancelled)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    if (payment === 'success') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot notice from URL param
      setPaymentNotice('✅ Payment received! Your session is confirmed — check your email.');
      loadSessions();
    } else if (payment === 'cancelled') {
      setPaymentNotice('Payment cancelled — your slot was not booked.');
    }
    if (payment) {
      window.history.replaceState({}, '', '/coaching');
    }
  }, [loadSessions]);

  const availableTimes = availability?.availableTimes ?? [];
  const takenSlots = new Set(availability?.takenSlots ?? []);
  const blockedSlots = new Set(availability?.blockedSlots ?? []);
  const earliestDate = availability?.earliestDate ?? '';

  const dateStr = (day: number) => `${currentYear}-${pad(currentMonth + 1)}-${pad(day)}`;

  /** Before the coach's preparation window (today + 7 days). */
  const isTooSoon = (day: number) => (earliestDate ? dateStr(day) < earliestDate : false);

  const isWeekend = (day: number) => {
    const dow = new Date(currentYear, currentMonth, day).getDay();
    return dow === 0 || dow === 6;
  };

  const isSlotTaken = (day: number, time: string) => takenSlots.has(`${dateStr(day)} ${time}`);
  const isSlotBlocked = (day: number, time: string) => blockedSlots.has(`${dateStr(day)} ${time}`);

  /** A day with no bookable slot at all is not selectable. */
  const isFullyUnavailable = (day: number) =>
    availableTimes.length > 0 &&
    availableTimes.every(t => isSlotTaken(day, t) || isSlotBlocked(day, t));

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
    setSelectedDate(null);
    setSelectedTime(null);
  };

  const handleBook = async () => {
    if (!selectedDate || !selectedTime) return;
    if (topic.trim().length < 5) {
      setError('Please tell your coach what you would like to discuss.');
      return;
    }
    if (isProjectHelp && !repoUrl.trim()) {
      setError('Please add the link to your repository.');
      return;
    }
    setError('');
    setBooking(true);
    try {
      const resp = await api.post<BookResponse>('/api/coaching/book', {
        date: dateStr(selectedDate),
        time: selectedTime,
        timezone: userTz,
        topic: topic.trim(),
        isProjectHelp,
        repoUrl: repoUrl.trim(),
      });
      if (resp.status === 'payment_required' && resp.checkoutUrl) {
        window.location.href = resp.checkoutUrl; // off to Stripe Checkout
        return;
      }
      if (resp.session) {
        setBookedSession(resp.session);
        setTopic('');
        setIsProjectHelp(false);
        setRepoUrl('');
        await loadSessions();
        await loadAvailability(currentYear, currentMonth);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed. Please try again.');
      await loadAvailability(currentYear, currentMonth);
    } finally {
      setBooking(false);
    }
  };

  const formattedDate = selectedDate
    ? `${MONTH_NAMES[currentMonth]} ${selectedDate}, ${currentYear}`
    : '';

  const emptyCells = Array.from({ length: getFirstDayOfMonth(currentYear, currentMonth) });
  const dayCells = Array.from({ length: getDaysInMonth(currentYear, currentMonth) }, (_, i) => i + 1);

  // eslint-disable-next-line react-hooks/purity -- comparing against the current time is intentional
  const nowCutoff = new Date(Date.now() - 24 * 3600 * 1000);
  const upcoming = (sessionsData?.sessions ?? []).filter(
    s => s.status === 'booked' && new Date(`${s.date}T${s.time}:00`) > nowCutoff,
  );
  // Only people who actually had a session are asked to review it. The email
  // invitation links straight to #review at the bottom of this page.
  const hasPastSession = (sessionsData?.sessions ?? []).some(
    s => s.status !== 'cancelled' && new Date(`${s.date}T${s.time}:00`) < nowCutoff,
  );

  return (
    <div className="coaching-page">
      {paymentNotice && (
        <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1rem' }}>
          <p>{paymentNotice}</p>
        </div>
      )}

      {/* Hero */}
      {!bookedSession && (
        <div className="coaching-hero glass-panel">
          <div className="coaching-hero-badge">
            {hasUsedFreeSession ? '💎 Premium Session' : '🎁 Free for You'}
          </div>
          <h1>
            {hasUsedFreeSession
              ? 'Book Your Next Coaching Session'
              : 'Book Your Free Coaching Session!'}
          </h1>
          <p className="coaching-subtitle">
            {hasUsedFreeSession
              ? `Continue your Python journey with a 1:1 session — just ${price}.`
              : 'As a reader of the book, you get one complimentary 1:1 session with your coach.'}
          </p>
          {hasUsedFreeSession && (
            <>
              <div className="coaching-price-tag">{price} / session</div>
              {approx && (
                <div className="coaching-price-approx">
                  {approx} — {approxNote}
                </div>
              )}
            </>
          )}
          <div className="coaching-meta">
            <span>⏱ 40 minutes</span>
            <span>🖥 Zoom call</span>
            <span>
              🌍 {showUserTz
                ? <>Times shown in <strong>your timezone</strong> ({userTz})</>
                : <>Times shown in {coachTz}</>}
            </span>
          </div>
        </div>
      )}

      {bookedSession ? (
        /* Confirmation */
        <div className="coaching-confirmation glass-panel">
          <div className="confirmation-icon">🎉</div>
          <h2>You're booked!</h2>
          <p className="confirmation-subtitle">A confirmation email has been sent to your inbox.</p>
          <div className="confirmation-details">
            <div className="confirmation-row">
              <span className="conf-label">📅 Date</span>
              <span className="conf-value">{bookedSession.date}</span>
            </div>
            <div className="confirmation-row">
              <span className="conf-label">🕐 Time</span>
              <span className="conf-value">{bookedSession.time} ({bookedSession.timezone})</span>
            </div>
            {showUserTz && (
              <div className="confirmation-row">
                <span className="conf-label">🌍 Your time</span>
                <span className="conf-value">
                  {slotInUserTz(bookedSession.date, bookedSession.time, bookedSession.timezone, userTz)} ({userTz})
                </span>
              </div>
            )}
            <div className="confirmation-row">
              <span className="conf-label">🖥 Platform</span>
              <span className="conf-value">Zoom</span>
            </div>
            {bookedSession.zoomJoinUrl && (
              <div className="confirmation-row">
                <span className="conf-label">🔗 Link</span>
                <span className="conf-value">
                  <a href={bookedSession.zoomJoinUrl} target="_blank" rel="noreferrer">Join Zoom</a>
                </span>
              </div>
            )}
          </div>
          <div className="zoom-notice">
            <span>🔗</span>
            <p>
              {bookedSession.zoomJoinUrl
                ? <>Your Zoom link is in your confirmation email, and we'll remind you <strong>1 hour before</strong> the session.</>
                : <>Your Zoom link will be sent to your email <strong>1 hour before</strong> the session. Check your inbox (and spam folder)!</>}
            </p>
          </div>
          <button className="btn-secondary" onClick={() => { setBookedSession(null); setSelectedDate(null); setSelectedTime(null); }}>
            Book Another Session
          </button>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1rem' }}>
              <h3>Your upcoming sessions</h3>
              {upcoming.map(s => (
                <p key={s.id} style={{ margin: '0.4rem 0' }}>
                  📅 {s.date} at {s.time} ({s.timezone})
                  {showUserTz && <> · {slotInUserTz(s.date, s.time, s.timezone, userTz)} your time</>}
                  {s.zoomJoinUrl && <> — <a href={s.zoomJoinUrl} target="_blank" rel="noreferrer">Zoom link</a></>}
                </p>
              ))}
            </div>
          )}

          <div className="coaching-scheduler">
            {/* Calendar */}
            <div className="calendar-panel glass-panel">
              <div className="calendar-header">
                <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
                <h3>{MONTH_NAMES[currentMonth]} {currentYear}</h3>
                <button className="cal-nav-btn" onClick={nextMonth}>›</button>
              </div>

              <div className="calendar-grid">
                {DAY_NAMES.map(d => (
                  <div key={d} className="cal-day-name">{d}</div>
                ))}
                {emptyCells.map((_, i) => <div key={`e-${i}`} />)}
                {dayCells.map(day => {
                  const tooSoon = isTooSoon(day);
                  const weekend = isWeekend(day);
                  const disabled = tooSoon || weekend || isFullyUnavailable(day);
                  const selected = selectedDate === day;
                  return (
                    <button
                      key={day}
                      className={`cal-day ${disabled ? 'disabled' : 'available'} ${selected ? 'selected' : ''}`}
                      onClick={() => { if (!disabled) { setSelectedDate(day); setSelectedTime(null); } }}
                      disabled={disabled}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              <p className="calendar-hint">
                Weekends are not available, and sessions must be booked at least a week
                ahead so your coach can prepare
                {earliestDate && <> — first available day: <strong>{earliestDate}</strong></>}.
              </p>
            </div>

            {/* Time Slots */}
            <div className="timeslots-panel glass-panel">
              <h3>
                {selectedDate
                  ? `Available times — ${MONTH_NAMES[currentMonth]} ${selectedDate}`
                  : 'Select a date to see available times'}
              </h3>

              {selectedDate ? (
                <>
                  <div className="timeslots-grid">
                    {availableTimes.map(time => {
                      const blocked = isSlotBlocked(selectedDate, time);
                      const taken = isSlotTaken(selectedDate, time) || blocked;
                      return (
                        <button
                          key={time}
                          className={`timeslot-btn ${selectedTime === time ? 'selected' : ''}`}
                          onClick={() => { if (!taken) setSelectedTime(time); }}
                          disabled={taken}
                          title={blocked ? 'Your coach is not available at this time' : undefined}
                          style={taken ? { opacity: 0.4, textDecoration: 'line-through', cursor: 'not-allowed' } : undefined}
                        >
                          {showUserTz ? userSlot(dateStr(selectedDate), time) : time}
                          {showUserTz && !taken && (
                            <span style={{ display: 'block', fontSize: '0.68em', opacity: 0.65, marginTop: '2px' }}>
                              {time} {coachTz.split('/')[1] ?? coachTz}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {selectedTime && (
                    <div className="booking-summary">
                      {error && (
                        <div style={{ color: '#ff4d4d', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{error}</div>
                      )}
                      <div className="summary-row">
                        <span>📅</span><span>{formattedDate}</span>
                      </div>
                      <div className="summary-row">
                        <span>🕐</span>
                        <span>
                          {showUserTz
                            ? <><strong>{userSlot(dateStr(selectedDate), selectedTime)}</strong> your time ({userTz})</>
                            : <>{selectedTime} ({coachTz})</>}
                        </span>
                      </div>
                      {showUserTz && (
                        <div className="summary-row">
                          <span>🌍</span>
                          <span>{selectedTime} ({coachTz})</span>
                        </div>
                      )}
                      <div className="summary-row">
                        <span>💰</span>
                        <span>
                          {hasUsedFreeSession
                            ? <>{price}{approx && <span className="price-approx-inline"> ({approx})</span>}</>
                            : <strong style={{ color: '#2ecc71' }}>Free (your reader bonus)</strong>}
                        </span>
                      </div>

                      <div className="booking-form">
                        <label htmlFor="topic" className="booking-label">
                          📝 Topic to discuss <span aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id="topic"
                          className="booking-input"
                          rows={3}
                          placeholder="What would you like to cover? e.g. 'I get confused by for-loops and lists'"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          required
                        />
                        <p className="booking-hint">
                          Your coach reads this before the call, so she can prepare for you.
                        </p>

                        <label className="booking-checkbox">
                          <input
                            type="checkbox"
                            checked={isProjectHelp}
                            onChange={(e) => setIsProjectHelp(e.target.checked)}
                          />
                          <span>💻 Request for help regarding personal project</span>
                        </label>

                        {isProjectHelp && (
                          <>
                            <label htmlFor="repo" className="booking-label">
                              🔗 Link to your repository <span aria-hidden="true">*</span>
                            </label>
                            <input
                              id="repo"
                              type="url"
                              className="booking-input"
                              placeholder="https://github.com/yourname/your-project"
                              value={repoUrl}
                              onChange={(e) => setRepoUrl(e.target.value)}
                              required
                            />
                            <p className="booking-hint">
                              GitHub, GitLab or Bitbucket — so your coach can study your code beforehand.
                            </p>
                          </>
                        )}
                      </div>

                      <button
                        className="btn-primary book-btn"
                        onClick={handleBook}
                        disabled={booking || topic.trim().length < 5 || (isProjectHelp && !repoUrl.trim())}
                      >
                        {booking
                          ? 'Booking…'
                          : hasUsedFreeSession ? `Pay & Confirm — ${price}` : 'Confirm Free Session'}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="no-date-placeholder">
                  <span>📆</span>
                  <p>Pick a day from the calendar on the left to see available time slots.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {hasPastSession && <ReviewForm />}
    </div>
  );
};

export default Coaching;
