import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PasswordField } from '../components/PasswordField';
import { AGE_RANGES, COUNTRIES } from '../data/profile';
import './Profile.css';

interface MyProfile {
  id: number;
  name: string;
  email: string;
  country: string | null;
  ageRange: string | null;
  githubUsername: string | null;
  bio: string | null;
  totalPoints: number;
  exercisesCompleted: number;
  joinedAt: string;
  isPublic: boolean;
  showCountry: boolean;
  showGithub: boolean;
  showJoinedAt: boolean;
  showBio: boolean;
}

const BIO_MAX = 200;

const countryName = (code: string | null) =>
  COUNTRIES.find((c) => c.code === code)?.name ?? code ?? '—';

const ageLabel = (value: string | null) =>
  AGE_RANGES.find((a) => a.value === value)?.label ?? '—';

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

/**
 * The reader's own profile: what we know about them, and precise control over
 * what anyone else can see. Every visibility switch starts off, and the page
 * says plainly what each one exposes.
 */
const Profile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MyProfile | null>(null);

  // Email verification
  const [verifyMsg, setVerifyMsg] = useState('');
  const [verifySending, setVerifySending] = useState(false);

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwDone, setPwDone] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [github, setGithub] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<MyProfile>('/api/profile/me')
      .then((resp) => {
        setProfile(resp);
        setGithub(resp.githubUsername ?? '');
        setBio(resp.bio ?? '');
      })
      .catch(() => setError('Could not load your profile.'));
  }, []);

  const patch = async (changes: Partial<Record<string, unknown>>) => {
    setError('');
    setSaved('');
    setSaving(true);
    try {
      const updated = await api.put<MyProfile>('/api/profile/me', changes);
      setProfile(updated);
      setGithub(updated.githubUsername ?? '');
      setSaved('Saved.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save your changes.');
    } finally {
      setSaving(false);
    }
  };

  if (error && !profile) {
    return (
      <div className="profile-page">
        <div className="glass-panel"><p>{error}</p></div>
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="profile-page">
        <div className="glass-panel"><p>Loading your profile…</p></div>
      </div>
    );
  }

  const toggle = (key: string, value: boolean) => patch({ [key]: value });

  const resendVerification = async () => {
    setVerifySending(true);
    try {
      const resp = await api.post<{ message: string }>('/api/auth/resend-verification');
      setVerifyMsg(resp.message);
    } catch {
      setVerifyMsg('Could not send it right now. Please try again later.');
    } finally {
      setVerifySending(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwDone('');
    if (newPassword.length < 8) {
      setPwError('The new password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('The two new passwords do not match.');
      return;
    }
    setPwSaving(true);
    try {
      await api.post('/api/auth/change-password', { currentPassword, newPassword });
      setPwDone('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : 'Could not change your password.');
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="profile-page">
      {/* Nothing is blocked while unverified — but a typo'd address means the
          Zoom link for a session never arrives, so say so early. */}
      {user && !user.emailVerified && (
        <div className="glass-panel verify-banner">
          <p>
            <strong>Confirm your email address.</strong> Until you do, booking confirmations
            and the Zoom link for your coaching sessions may not reach you.
          </p>
          {verifyMsg ? (
            <p className="verify-banner-msg">{verifyMsg}</p>
          ) : (
            <button
              type="button"
              className="btn-secondary"
              onClick={resendVerification}
              disabled={verifySending}
            >
              {verifySending ? 'Sending…' : 'Send me the link again'}
            </button>
          )}
        </div>
      )}

      <div className="glass-panel profile-card">
        <h1>{profile.name}</h1>
        <p className="profile-email">
          {profile.email}
          {user?.emailVerified && <span className="verified-badge"> ✓ confirmed</span>}
        </p>

        <div className="profile-stats">
          <div>
            <span className="profile-stat-value">{profile.totalPoints}</span>
            <span className="profile-stat-label">points</span>
          </div>
          <div>
            <span className="profile-stat-value">{profile.exercisesCompleted}</span>
            <span className="profile-stat-label">exercises done</span>
          </div>
          <div>
            <span className="profile-stat-value">{formatDate(profile.joinedAt)}</span>
            <span className="profile-stat-label">joined</span>
          </div>
        </div>

        <dl className="profile-facts">
          <dt>Country</dt>
          <dd>{countryName(profile.country)}</dd>
          <dt>Age range</dt>
          <dd>{ageLabel(profile.ageRange)}</dd>
        </dl>
      </div>

      <div className="glass-panel profile-card">
        <h2>About you</h2>

        {error && <div className="auth-error">{error}</div>}
        {saved && <div className="auth-success">{saved}</div>}

        <div className="form-group">
          <label htmlFor="github">GitHub username</label>
          <input
            id="github"
            type="text"
            value={github}
            placeholder="e.g. ada-lovelace"
            onChange={(e) => setGithub(e.target.value)}
            onBlur={() => {
              if (github.trim() !== (profile.githubUsername ?? '')) {
                patch({ githubUsername: github.trim() });
              }
            }}
          />
          <p className="field-hint">You can paste the full profile link — we'll tidy it up.</p>
        </div>

        <div className="form-group">
          <label htmlFor="bio">Short bio</label>
          <textarea
            id="bio"
            className="profile-textarea"
            value={bio}
            maxLength={BIO_MAX}
            placeholder="What are you learning Python for?"
            onChange={(e) => setBio(e.target.value)}
            onBlur={() => {
              if (bio.trim() !== (profile.bio ?? '')) patch({ bio: bio.trim() });
            }}
          />
          <p className="field-hint">{BIO_MAX - bio.length} characters left</p>
        </div>
      </div>

      <div className="glass-panel profile-card">
        <h2>Who can see this</h2>
        <p className="profile-privacy-intro">
          Your profile is hidden from everyone unless you turn it on here. Nothing is shared
          by default.
        </p>

        <label className="switch-row switch-row-main">
          <input
            type="checkbox"
            checked={profile.isPublic}
            disabled={saving}
            onChange={(e) => toggle('isPublic', e.target.checked)}
          />
          <span>
            <strong>Make my profile public</strong>
            <span className="switch-note">
              Other learners can open it from the leaderboard. Your name, points and number
              of exercises become visible.
            </span>
          </span>
        </label>

        <fieldset className="switch-group" disabled={!profile.isPublic || saving}>
          <legend className="sr-only">Optional details</legend>
          {[
            { key: 'showCountry', on: profile.showCountry, label: 'Show my country' },
            { key: 'showGithub', on: profile.showGithub, label: 'Show my GitHub' },
            { key: 'showBio', on: profile.showBio, label: 'Show my bio' },
            { key: 'showJoinedAt', on: profile.showJoinedAt, label: 'Show when I joined' },
          ].map((row) => (
            <label className="switch-row" key={row.key}>
              <input
                type="checkbox"
                checked={row.on}
                onChange={(e) => toggle(row.key, e.target.checked)}
              />
              <span>{row.label}</span>
            </label>
          ))}
        </fieldset>

        <p className="profile-never-shared">
          Your email address and age range are <strong>never</strong> shown to anyone.
        </p>

        {profile.isPublic && (
          <p className="profile-preview-link">
            <Link to={`/u/${profile.id}`}>See your profile as others see it →</Link>
          </p>
        )}
      </div>

      <div className="glass-panel profile-card">
        <h2>Change your password</h2>
        <form onSubmit={changePassword}>
          {pwError && <div className="auth-error">{pwError}</div>}
          {pwDone && <div className="auth-success">{pwDone}</div>}
          <PasswordField
            id="current-password"
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
          />
          <PasswordField
            id="new-password-profile"
            label="New password"
            value={newPassword}
            onChange={setNewPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <PasswordField
            id="confirm-new-password-profile"
            label="Confirm new password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
          />
          <button type="submit" className="btn-primary full-width" disabled={pwSaving}>
            {pwSaving ? 'Saving…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
