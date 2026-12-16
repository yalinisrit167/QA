import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import styles from './Alert.module.css';

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
  info: Info
};

export function Alert({ variant = 'info', title, children, className = '' }) {
  const Icon = ICONS[variant] || Info;
  return (
    <div className={`${styles.alert} ${styles[variant]} ${className}`} role="alert">
      <Icon size={18} className={styles.icon} />
      <div className={styles.content}>
        {title && <div className={styles.title}>{title}</div>}
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
