import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { BRAND_NAME } from '../data/legal';
import { BOOK_TITLE } from '../data/book';
import './Certificate.css';

interface CertificateData {
  earned: boolean;
  name: string;
  totalExercises: number;
  completedExercises: number;
  totalPoints: number;
  completedAt: string | null;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

/**
 * Certificate of completion.
 *
 * The server decides whether it was earned, so visiting this URL early shows
 * how far there is left to go rather than a certificate for work not done.
 * Printing is the export route: the print stylesheet drops everything except
 * the certificate itself, so "Save as PDF" produces a clean single page.
 */
const Certificate = () => {
  const [data, setData] = useState<CertificateData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<CertificateData>('/api/progress/certificate')
      .then(setData)
      .catch(() => setError('Could not load your certificate.'));
  }, []);

  if (error) {
    return <div className="certificate-page"><div className="glass-panel"><p>{error}</p></div></div>;
  }
  if (!data) {
    return <div className="certificate-page"><div className="glass-panel"><p>Loading…</p></div></div>;
  }

  if (!data.earned) {
    const remaining = data.totalExercises - data.completedExercises;
    const percent = data.totalExercises
      ? Math.round((data.completedExercises / data.totalExercises) * 100)
      : 0;
    return (
      <div className="certificate-page">
        <div className="glass-panel certificate-locked">
          <h1>Not yet — but you're on your way</h1>
          <p>
            The certificate unlocks when you've completed all {data.totalExercises} exercises.
          </p>
          <div className="certificate-progress">
            <div className="certificate-bar">
              <div className="certificate-bar-fill" style={{ width: `${percent}%` }} />
            </div>
            <p>
              <strong>{data.completedExercises}</strong> of {data.totalExercises} done —{' '}
              {remaining} to go.
            </p>
          </div>
          <Link to="/my-work" className="btn-primary">Continue where you left off</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="certificate-page">
      <div className="certificate-actions">
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          Print or save as PDF
        </button>
        <Link to="/my-work" className="btn-secondary">Back to exercises</Link>
      </div>

      <div className="certificate-sheet">
        <div className="certificate-inner">
          <p className="certificate-eyebrow">Certificate of Completion</p>
          <p className="certificate-awarded">This certifies that</p>
          <p className="certificate-name">{data.name}</p>
          <p className="certificate-body">
            has completed all <strong>{data.totalExercises}</strong> interactive exercises
            accompanying <em>{BOOK_TITLE}</em>, covering variables, loops, nested logic,
            functions, error handling, classes and file handling in Python.
          </p>

          <div className="certificate-meta">
            <div>
              <span className="certificate-meta-value">{data.totalPoints}</span>
              <span className="certificate-meta-label">points earned</span>
            </div>
            <div>
              <span className="certificate-meta-value">
                {data.completedAt ? formatDate(data.completedAt) : '—'}
              </span>
              <span className="certificate-meta-label">completed on</span>
            </div>
          </div>

          <p className="certificate-signature">{BRAND_NAME}</p>
          <p className="certificate-signature-label">Author &amp; coach</p>
        </div>
      </div>

      <p className="certificate-share">
        Proud of this? Share it — it helps other beginners find the book.
      </p>
    </div>
  );
};

export default Certificate;
