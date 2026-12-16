import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button.jsx';
import styles from './States.module.css';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className={styles.stateBox} role="status">
      <Loader2 size={28} className={styles.spin} />
      <p className={styles.message}>{message}</p>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className={styles.stateBox}>
      <div className={styles.iconWrap}>
        <Inbox size={26} />
      </div>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className={`${styles.stateBox} ${styles.errorBox}`} role="alert">
      <div className={styles.errorIconWrap}>
        <AlertCircle size={26} />
      </div>
      <h3 className={styles.title}>{title}</h3>
      {message && <p className={styles.description}>{message}</p>}
      {onRetry && (
        <div className={styles.action}>
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
