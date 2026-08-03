import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import './Scores.css';

interface LeaderboardEntry {
  rank: number;
  name: string;
  score: number;
  isYou: boolean;
  /** Only present when that learner made their profile public. */
  userId?: number | null;
}

const Scores = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<LeaderboardEntry[]>('/api/leaderboard?limit=20')
      .then(setEntries)
      .catch(() => setError('Could not load the leaderboard. Please try again.'));
  }, []);

  return (
    <div className="scores-container">
      <div className="glass-panel leaderboard-card">
        <h2>Global Leaderboard</h2>
        <p className="subtitle">See how you rank against other Python learners!</p>

        {error && <p>{error}</p>}
        {!error && entries === null && <p>Loading leaderboard…</p>}
        {entries !== null && entries.length === 0 && (
          <p>No scores yet — complete an exercise to be the first on the board!</p>
        )}

        {entries !== null && entries.length > 0 && (
          <div className="table-wrapper">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Name</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.rank} className={entry.rank <= 3 ? 'top-rank' : ''}>
                    <td>
                      {entry.rank === 1 && '🥇 '}
                      {entry.rank === 2 && '🥈 '}
                      {entry.rank === 3 && '🥉 '}
                      {entry.rank > 3 && `${entry.rank}.`}
                    </td>
                    <td>
                      {/* Only public profiles are visitable; everyone else
                          still appears, just not as a link. */}
                      {entry.userId ? (
                        <Link to={`/u/${entry.userId}`} className="leaderboard-name-link">
                          {entry.name}
                        </Link>
                      ) : (
                        entry.name
                      )}
                      {entry.isYou && ' (you)'}
                    </td>
                    <td className="score-cell">{entry.score} pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Scores;
