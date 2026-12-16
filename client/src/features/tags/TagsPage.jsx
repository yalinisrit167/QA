import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Search } from 'lucide-react';
import { tagsApi } from './tagsApi.js';
import { Card } from '../../shared/components/Card.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../shared/components/States.jsx';
import styles from './TagsPage.module.css';

export function TagsPage() {
  const [tags, setTags] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const loadTags = async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await tagsApi.list({ q: search, popular: true });
      setTags(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTags();
  }, []);

  const handleFollowToggle = async (tagId) => {
    setTogglingId(tagId);
    try {
      const res = await tagsApi.toggleFollow(tagId);
      setTags((prev) =>
        prev.map((t) =>
          t.id === tagId
            ? {
                ...t,
                isFollowed: res.data.followed,
                followerCount: t.followerCount + (res.data.followed ? 1 : -1)
              }
            : t
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Topic Tags</h1>
          <p className="page-subtitle">
            Explore technical topics and follow tags to personalize your recommendations.
          </p>
        </div>
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              loadTags(e.target.value);
            }}
            placeholder="Filter tags..."
            className={styles.searchInput}
            aria-label="Filter tags"
          />
        </div>
      </div>

      {loading && <LoadingState message="Loading tags..." />}
      {!loading && error && <ErrorState message={error} onRetry={() => loadTags(query)} />}
      {!loading && !error && tags.length === 0 && (
        <EmptyState title="No matching tags" description="Try another filter or ask a question with a new tag." />
      )}

      {!loading && !error && tags.length > 0 && (
        <div className={styles.grid}>
          {tags.map((tag) => (
            <Card key={tag.id} padding="md" hoverable className={styles.tagCard}>
              <div className={styles.cardTop}>
                <Link to={`/feed?tag=${encodeURIComponent(tag.name)}`} className={styles.tagName}>
                  #{tag.name}
                </Link>
                <Button
                  size="sm"
                  variant={tag.isFollowed ? 'primary' : 'secondary'}
                  loading={togglingId === tag.id}
                  onClick={() => handleFollowToggle(tag.id)}
                >
                  {tag.isFollowed ? <BellOff size={14} /> : <Bell size={14} />}
                  {tag.isFollowed ? 'Following' : 'Follow'}
                </Button>
              </div>
              <p className={styles.description}>
                {tag.description || `Questions and discussions tagged with #${tag.name}.`}
              </p>
              <div className={styles.stats}>
                <span>
                  <strong className="metric-value">{tag.questionCount}</strong> questions
                </span>
                <span>
                  <strong className="metric-value">{tag.followerCount}</strong> followers
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
