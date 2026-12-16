import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle, X } from 'lucide-react';
import { questionsApi } from './questionsApi.js';
import { QuestionCard } from './QuestionCard.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { Badge } from '../../shared/components/Badge.jsx';
import { Pagination } from '../../shared/components/Pagination.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../shared/components/States.jsx';
import styles from './FeedPage.module.css';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'votes', label: 'Most Voted' },
  { value: 'unanswered', label: 'Unanswered' },
  { value: 'oldest', label: 'Oldest' }
];

export function FeedPage({ searchMode = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get('sort') || 'newest';
  const tag = searchParams.get('tag') || '';
  const q = searchParams.get('q') || '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [questions, setQuestions] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const apiCall = searchMode ? questionsApi.search : questionsApi.list;
      const res = await apiCall({ sort, tag: tag || undefined, q: q || undefined, page, limit: 10 });
      setQuestions(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [sort, tag, q, page, searchMode]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {searchMode && q ? `Search results for "${q}"` : 'Knowledge Feed'}
          </h1>
          <p className="page-subtitle">
            <span className="metric-value">{meta.total}</span> discussions across the platform
          </p>
        </div>

        <Link to="/ask">
          <Button>
            <PlusCircle size={16} />
            Ask Question
          </Button>
        </Link>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.sortTabs} role="tablist" aria-label="Sort questions">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={sort === opt.value}
              className={`${styles.tabBtn} ${sort === opt.value ? styles.tabActive : ''}`}
              onClick={() => updateParam('sort', opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className={styles.activeFilters}>
          {tag && (
            <Badge variant="primary" className={styles.filterBadge}>
              Tag: #{tag}
              <button
                type="button"
                className={styles.clearFilter}
                onClick={() => updateParam('tag', '')}
                aria-label="Clear tag filter"
              >
                <X size={12} />
              </button>
            </Badge>
          )}
          {q && (
            <Badge variant="info" className={styles.filterBadge}>
              Query: "{q}"
              <button
                type="button"
                className={styles.clearFilter}
                onClick={() => updateParam('q', '')}
                aria-label="Clear search query"
              >
                <X size={12} />
              </button>
            </Badge>
          )}
        </div>
      </div>

      {loading && <LoadingState message="Loading questions..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadQuestions} />}
      {!loading && !error && questions.length === 0 && (
        <EmptyState
          title="No questions found"
          description="Be the first to start a discussion or adjust your filters."
          action={
            <Link to="/ask">
              <Button>Ask a Question</Button>
            </Link>
          }
        />
      )}

      {!loading && !error && questions.length > 0 && (
        <>
          <div className={styles.list}>
            {questions.map((item) => (
              <QuestionCard key={item.id} question={item} />
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={(nextPage) => updateParam('page', String(nextPage))}
          />
        </>
      )}
    </div>
  );
}
