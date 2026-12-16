import styles from './Card.module.css';

export function Card({ children, padding = 'md', hoverable = false, className = '', ...props }) {
  return (
    <div
      className={`${styles.card} ${styles[`pad_${padding}`]} ${hoverable ? styles.hoverable : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
