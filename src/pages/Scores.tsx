import './Scores.css';

const MOCK_USERS = [
  { id: 1, name: 'Alice Smith', score: 1250, rank: 1 },
  { id: 2, name: 'Bob Johnson', score: 1100, rank: 2 },
  { id: 3, name: 'Charlie Davis', score: 950, rank: 3 },
  { id: 4, name: 'Diana Prince', score: 820, rank: 4 },
  { id: 5, name: 'Evan Wright', score: 780, rank: 5 },
];

const Scores = () => {
  return (
    <div className="scores-container">
      <div className="glass-panel leaderboard-card">
        <h2>Global Leaderboard</h2>
        <p className="subtitle">See how you rank against other Python learners!</p>
        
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
              {MOCK_USERS.map((user) => (
                <tr key={user.id} className={user.rank <= 3 ? 'top-rank' : ''}>
                  <td>
                    {user.rank === 1 && '🥇 '}
                    {user.rank === 2 && '🥈 '}
                    {user.rank === 3 && '🥉 '}
                    {user.rank > 3 && `${user.rank}.`}
                  </td>
                  <td>{user.name}</td>
                  <td className="score-cell">{user.score} pts</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Scores;
