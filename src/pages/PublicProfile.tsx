import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { COUNTRIES } from '../data/profile';
import './Profile.css';

interface PublicProfile {
  id: number;
  name: string;
  totalPoints: number;
  exercisesCompleted: number;
  country: string | null;
  githubUsername: string | null;
  bio: string | null;
  joinedAt: string | null;
}

const countryName = (code: string) =>
  COUNTRIES.find((c) => c.code === code)?.name ?? code;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long' });

/**
 * Another learner's profile, reached from the leaderboard.
 *
 * The API returns 404 for a profile that is private, so "hidden" and "does not
 * exist" look identical here — on purpose.
 */
const PublicProfile = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<PublicProfile>(`/api/profile/${userId}`)
      .then((resp) => {
        if (!cancelled) setProfile(resp);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (notFound) {
    return (
      <div className="profile-page">
        <div className="glass-panel profile-card text-center">
          <h1>Profile not available</h1>
          <p className="profile-privacy-intro">
            This learner keeps their profile private, or it doesn't exist.
          </p>
          <Link to="/scores" className="btn-secondary">Back to the leaderboard</Link>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <div className="glass-panel"><p>Loading…</p></div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="glass-panel profile-card">
        <h1>{profile.name}</h1>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}

        <div className="profile-stats">
          <div>
            <span className="profile-stat-value">{profile.totalPoints}</span>
            <span className="profile-stat-label">points</span>
          </div>
          <div>
            <span className="profile-stat-value">{profile.exercisesCompleted}</span>
            <span className="profile-stat-label">exercises done</span>
          </div>
          {profile.joinedAt && (
            <div>
              <span className="profile-stat-value">{formatDate(profile.joinedAt)}</span>
              <span className="profile-stat-label">joined</span>
            </div>
          )}
        </div>

        {(profile.country || profile.githubUsername) && (
          <dl className="profile-facts">
            {profile.country && (
              <>
                <dt>Country</dt>
                <dd>{countryName(profile.country)}</dd>
              </>
            )}
            {profile.githubUsername && (
              <>
                <dt>GitHub</dt>
                <dd>
                  <a
                    href={`https://github.com/${profile.githubUsername}`}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    @{profile.githubUsername}
                  </a>
                </dd>
              </>
            )}
          </dl>
        )}

        <p className="profile-preview-link">
          <Link to="/scores">← Back to the leaderboard</Link>
        </p>
      </div>
    </div>
  );
};

export default PublicProfile;
