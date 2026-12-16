import { Link } from 'react-router-dom';
import styles from './TagBadge.module.css';

export function TagBadge({ tag, clickable = true }) {
  const label = typeof tag === 'string' ? tag : tag.name;
  if (!clickable) {
    return <span className={styles.tag}>#{label}</span>;
  }
  return (
    <Link to={`/feed?tag=${encodeURIComponent(label)}`} className={styles.tag}>
      #{label}
    </Link>
  );
}
