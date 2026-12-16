import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Award } from 'lucide-react';
import { analyticsApi } from './analyticsApi.js';
import { Card } from '../../shared/components/Card.jsx';
import { Badge } from '../../shared/components/Badge.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../shared/components/States.jsx';
import { QuestionCard } from '../questions/QuestionCard.jsx';
import styles from './RecommendationsPage.module.css';

export function RecommendationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecommendations = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsApi.getRecommendations();
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  if (loading) return <LoadingState message="Personalizing recommendations..." />;
  if (error) return <ErrorState message={error} onRetry={loadRecommendations} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Recommended For You</h1>
          <p className="page-subtitle">
            Curated from your <strong className="metric-value">{data?.followedTagCount ?? 0}</strong>{' '}
            followed tags, unanswered priorities, and active discussions.
          </p>
        </div>
        <Link to="/tags">
          <Button variant="secondary">Manage Followed Tags</Button>
        </Link>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainCol}>
          <h2 className={styles.sectionTitle}>
            <Sparkles size={17} />
            Recommended Discussions
          </h2>

          {!data?.recommendedQuestions?.length ? (
            <EmptyState
              title="No personalized recommendations yet"
              description="Follow a few tags or browse the feed to get tailored recommendations."
              action={
                <Link to="/tags">
                  <Button>Browse Tags</Button>
                </Link>
              }
            />
          ) : (
            <div className={styles.list}>
              {data.recommendedQuestions.map((q) => (
                <div key={q.id} className={styles.recItem}>
                  <Badge variant="info" className={styles.reasonBadge}>
                    {q.reason}
                  </Badge>
                  <QuestionCard question={q} />
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className={styles.sideCol}>
          <Card padding="md">
            <h3 className={styles.sideTitle}>
              <Award size={16} />
              Active Contributors
            </h3>
            {data?.topContributors?.length ? (
              <ul className={styles.contributorList}>
                {data.topContributors.map((c) => (
                  <li key={c.id} className={styles.contributorItem}>
                    <div>
                      <div className={styles.contributorName}>{c.name}</div>
                      <div className={styles.contributorStats}>
                        {c.answerCount} answers • {c.questionCount} questions
                      </div>
                    </div>
                    <Badge variant="primary">
                      <span className="metric-value">{c.reputation}</span> rep
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.emptyText}>No contributors yet.</p>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
