import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { HelpCircle, MessageSquare, CheckCircle2, AlertTriangle } from 'lucide-react';
import { analyticsApi } from './analyticsApi.js';
import { StatCard } from '../../shared/components/StatCard.jsx';
import { Card } from '../../shared/components/Card.jsx';
import { Badge } from '../../shared/components/Badge.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../shared/components/States.jsx';
import styles from './KnowledgeGapRadarPage.module.css';

const SEVERITY_VARIANT = {
  CRITICAL: 'danger',
  MODERATE: 'warning',
  HEALTHY: 'success'
};

export function KnowledgeGapRadarPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGaps = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsApi.getKnowledgeGaps();
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGaps();
  }, []);

  if (loading) return <LoadingState message="Analyzing knowledge gaps..." />;
  if (error) return <ErrorState message={error} onRetry={loadGaps} />;
  if (!data || data.gaps.length === 0) {
    return (
      <EmptyState
        title="No knowledge gap data yet"
        description="Ask questions with topic tags to populate the Knowledge Gap Radar."
      />
    );
  }

  const { summary, gaps } = data;
  const chartData = gaps.slice(0, 8).map((g) => ({
    topic: `#${g.tagName}`,
    Answered: g.totalQuestions - g.unansweredCount,
    Unanswered: g.unansweredCount
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Knowledge Gap Radar</h1>
          <p className="page-subtitle">
            Live database analysis of unanswered discussions and underserved technical topics.
          </p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <StatCard label="Total Questions" value={summary.totalQuestions} icon={HelpCircle} accent="primary" />
        <StatCard
          label="Unanswered Questions"
          value={summary.unansweredQuestions}
          icon={AlertTriangle}
          accent="warning"
        />
        <StatCard label="Total Answers" value={summary.totalAnswers} icon={MessageSquare} />
        <StatCard label="Accepted Solutions" value={summary.acceptedQuestions} icon={CheckCircle2} accent="success" />
      </div>

      <Card padding="lg" className={styles.chartCard}>
        <h2 className={styles.sectionTitle}>Topic Coverage: Answered vs. Unanswered</h2>
        <div className={styles.chartWrap}>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="topic" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Answered" fill="#22C55E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Unanswered" fill="#F97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card padding="none" className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h2 className={styles.sectionTitle}>Topic Gap Breakdown</h2>
        </div>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Topic</th>
                <th className={styles.numCol}>Total Questions</th>
                <th className={styles.numCol}>Unanswered</th>
                <th className={styles.numCol}>Unanswered %</th>
                <th>Status</th>
                <th>Needs Answer</th>
              </tr>
            </thead>
            <tbody>
              {gaps.map((g) => (
                <tr key={g.tagId}>
                  <td>
                    <Link to={`/feed?tag=${encodeURIComponent(g.tagName)}`} className={styles.topicLink}>
                      #{g.tagName}
                    </Link>
                  </td>
                  <td className={`${styles.numCol} metric-value`}>{g.totalQuestions}</td>
                  <td className={`${styles.numCol} metric-value`}>{g.unansweredCount}</td>
                  <td className={`${styles.numCol} metric-value`}>{g.unansweredRate}%</td>
                  <td>
                    <Badge variant={SEVERITY_VARIANT[g.severity] || 'neutral'}>{g.severity}</Badge>
                  </td>
                  <td>
                    {g.sampleUnanswered.length > 0 ? (
                      <Link to={`/questions/${g.sampleUnanswered[0].id}`} className={styles.sampleLink}>
                        {g.sampleUnanswered[0].title}
                      </Link>
                    ) : (
                      <span className={styles.covered}>All questions answered</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
