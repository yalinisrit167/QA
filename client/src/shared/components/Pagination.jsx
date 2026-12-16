import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button.jsx';
import styles from './Pagination.module.css';

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={15} />
        Previous
      </Button>
      <span className={styles.info}>
        Page <strong className="metric-value">{page}</strong> of{' '}
        <strong className="metric-value">{totalPages}</strong>
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight size={15} />
      </Button>
    </nav>
  );
}
