import { Card } from './Card.jsx';
import styles from './StatCard.module.css';

export function StatCard({ label, value, hint, icon: Icon, accent = 'default' }) {
  return (
    <Card padding="md" className={styles.statCard}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {Icon && (
          <span className={`${styles.iconBox} ${styles[accent]}`}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <div className={`metric-value ${styles.value}`}>{value}</div>
      {hint && <div className={styles.hint}>{hint}</div>}
    </Card>
  );
}
