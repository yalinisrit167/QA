import { CheckCircle2, Award, ExternalLink, ThumbsUp } from 'lucide-react';
import { Badge } from '../../shared/components/Badge.jsx';
import styles from './TrustIndicators.module.css';

export function TrustIndicators({ answer }) {
  return (
    <div className={styles.signals} aria-label="Trust-aware evaluation signals">
      {answer.isAccepted && (
        <Badge variant="success">
          <CheckCircle2 size={12} />
          Accepted Solution
        </Badge>
      )}
      {answer.voteScore >= 3 && (
        <Badge variant="primary">
          <ThumbsUp size={12} />
          Community Endorsed (+{answer.voteScore})
        </Badge>
      )}
      {answer.authorTopicContributions > 0 && (
        <Badge variant="info">
          <Award size={12} />
          {answer.authorTopicContributions} topic {answer.authorTopicContributions === 1 ? 'answer' : 'answers'}
        </Badge>
      )}
      {answer.references?.length > 0 && (
        <Badge variant="neutral">
          <ExternalLink size={12} />
          {answer.references.length} {answer.references.length === 1 ? 'reference' : 'references'}
        </Badge>
      )}
    </div>
  );
}
