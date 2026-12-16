import { Link } from 'react-router-dom';
import { MessageSquare, CheckCircle2, Eye } from 'lucide-react';
import { formatRelativeTime } from '../../shared/utils/formatters.js';
import { Card } from '../../shared/components/Card.jsx';
import { TagBadge } from '../tags/TagBadge.jsx';
import styles from './QuestionCard.module.css';

export function QuestionCard({ question }) {
  const snippet =
    question.plainText?.length > 180
      ? `${question.plainText.slice(0, 178)}...`
      : question.plainText;

  return (
    <Card padding="md" hoverable className={styles.card}>
      <div className={styles.layout}>
        <div className={styles.metricsCol}>
          <div className={styles.metricBox}>
            <span className={`metric-value ${styles.metricNum}`}>{question.totalVotes ?? 0}</span>
            <span className={styles.metricLabel}>votes</span>
          </div>
          <div
            className={`${styles.metricBox} ${
              question.hasAcceptedAnswer
                ? styles.acceptedBox
                : question.answerCount === 0
                  ? styles.unansweredBox
                  : ''
            }`}
          >
            <span className={`metric-value ${styles.metricNum}`}>
              {question.hasAcceptedAnswer && <CheckCircle2 size={13} />}
              {question.answerCount ?? 0}
            </span>
            <span className={styles.metricLabel}>answers</span>
          </div>
        </div>

        <div className={styles.contentCol}>
          <Link to={`/questions/${question.id}`} className={styles.title}>
            {question.title}
          </Link>
          {snippet && <p className={styles.snippet}>{snippet}</p>}

          <div className={styles.footer}>
            <div className={styles.tags}>
              {question.tags?.map((tag) => (
                <TagBadge key={tag.id || tag.name} tag={tag} />
              ))}
            </div>

            <div className={styles.meta}>
              <span className={styles.views}>
                <Eye size={13} />
                {question.viewCount ?? 0}
              </span>
              <span className={styles.author}>{question.author?.name || 'Member'}</span>
              <span>•</span>
              <span>{formatRelativeTime(question.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
