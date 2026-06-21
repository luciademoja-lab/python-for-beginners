import { useState, useEffect } from 'react';
import './Coaching.css';

const AVAILABLE_TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];

const getDaysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

const getFirstDayOfMonth = (year: number, month: number) =>
  new Date(year, month, 1).getDay();

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Coaching = () => {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);
  const [hasUsedFreeSession, setHasUsedFreeSession] = useState(() =>
    localStorage.getItem('freeSessionUsed') === 'true'
  );

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const isPast = (day: number) => {
    const date = new Date(currentYear, currentMonth, day);
    return date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };

  const isWeekend = (day: number) => {
    const dow = new Date(currentYear, currentMonth, day).getDay();
    return dow === 0 || dow === 6;
  };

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

  const handleBook = () => {
    if (!selectedDate || !selectedTime) return;
    localStorage.setItem('freeSessionUsed', 'true');
    setHasUsedFreeSession(true);
    setBooked(true);
  };

  const formattedDate = selectedDate
    ? `${MONTH_NAMES[currentMonth]} ${selectedDate}, ${currentYear}`
    : '';

  const emptyCells = Array.from({ length: firstDay });
  const dayCells = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="coaching-page">
      {/* Hero */}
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
            ? 'Continue your Python journey with a 1:1 session — just €39.99.'
            : 'As a reader of the book, you get one complimentary 1:1 session with your coach.'}
        </p>
        {hasUsedFreeSession && (
          <div className="coaching-price-tag">€39.99 / session</div>
        )}
        <div className="coaching-meta">
          <span>⏱ 20 minutes</span>
          <span>🖥 Zoom call</span>
          <span>🌍 Any timezone</span>
        </div>
      </div>

      {booked ? (
        /* Confirmation */
        <div className="coaching-confirmation glass-panel">
          <div className="confirmation-icon">🎉</div>
          <h2>You're booked!</h2>
          <p className="confirmation-subtitle">A confirmation email has been sent to your inbox.</p>
          <div className="confirmation-details">
            <div className="confirmation-row">
              <span className="conf-label">📅 Date</span>
              <span className="conf-value">{formattedDate}</span>
            </div>
            <div className="confirmation-row">
              <span className="conf-label">🕐 Time</span>
              <span className="conf-value">{selectedTime}</span>
            </div>
            <div className="confirmation-row">
              <span className="conf-label">🖥 Platform</span>
              <span className="conf-value">Zoom</span>
            </div>
          </div>
          <div className="zoom-notice">
            <span>🔗</span>
            <p>Your Zoom link will be sent to your email <strong>1 hour before the session</strong>. Check your inbox (and spam folder)!</p>
          </div>
          <button className="btn-secondary" onClick={() => { setBooked(false); setSelectedDate(null); setSelectedTime(null); }}>
            Book Another Session
          </button>
        </div>
      ) : (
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
                const past = isPast(day);
                const weekend = isWeekend(day);
                const disabled = past || weekend;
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
            <p className="calendar-hint">Weekends and past dates are not available.</p>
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
                  {AVAILABLE_TIMES.map(time => (
                    <button
                      key={time}
                      className={`timeslot-btn ${selectedTime === time ? 'selected' : ''}`}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>

                {selectedTime && (
                  <div className="booking-summary">
                    <div className="summary-row">
                      <span>📅</span><span>{formattedDate}</span>
                    </div>
                    <div className="summary-row">
                      <span>🕐</span><span>{selectedTime}</span>
                    </div>
                    <div className="summary-row">
                      <span>💰</span>
                      <span>
                        {hasUsedFreeSession
                          ? '€39.99'
                          : <strong style={{ color: '#2ecc71' }}>Free (your reader bonus)</strong>}
                      </span>
                    </div>
                    <button className="btn-primary book-btn" onClick={handleBook}>
                      {hasUsedFreeSession ? 'Pay & Confirm — €39.99' : 'Confirm Free Session'}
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
      )}
    </div>
  );
};

export default Coaching;
