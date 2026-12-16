import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Edit3, Eye, Trash2 } from 'lucide-react';
import { useAuth } from '../../shared/auth/AuthContext.jsx';
import { formatRelativeTime } from '../../shared/utils/formatters.js';
import { questionsApi } from './questionsApi.js';
import { answersApi } from '../answers/answersApi.js';
import { Card } from '../../shared/components/Card.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { Badge } from '../../shared/components/Badge.jsx';
import { Alert } from '../../shared/components/Alert.jsx';
import { ConfirmModal } from '../../shared/components/Modal.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../shared/components/States.jsx';
import { RichTextRenderer } from '../../shared/components/RichTextRenderer.jsx';
import { RichTextEditor } from '../../shared/components/RichTextEditor.jsx';
import { TagBadge } from '../tags/TagBadge.jsx';
import { TagSelector } from '../tags/TagSelector.jsx';
import { AnswerCard } from '../answers/AnswerCard.jsx';
import { AnswerEditor } from '../answers/AnswerEditor.jsx';
import styles from './QuestionDetailPage.module.css';

export function QuestionDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [answerSort, setAnswerSort] = useState('votes');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState(null);
  const [editTags, setEditTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadData = async (sort = answerSort) => {
    setLoading(true);
    setError('');
    try {
      const [qRes, aRes] = await Promise.all([
        questionsApi.getById(id),
        answersApi.listByQuestion(id, { sort })
      ]);
      setQuestion(qRes.data);
      setAnswers(aRes.data || []);
      setEditTitle(qRes.data.title);
      setEditContent(qRes.data.content);
      setEditTags((qRes.data.tags || []).map((t) => t.name));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(answerSort);
  }, [id, answerSort]);

  const isQuestionOwner = user?.id === question?.author?.id || user?.role === 'ADMIN';
  const isStrictQuestionAuthor = user?.id === question?.author?.id;

  const handleSaveQuestion = async () => {
    setActionError('');
    setSaving(true);
    try {
      const res = await questionsApi.update(id, {
        title: editTitle,
        content: editContent,
        tags: editTags
      });
      setQuestion((prev) => ({ ...res.data, relatedQuestions: prev.relatedQuestions }));
      setEditing(false);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async () => {
    try {
      await questionsApi.remove(id);
      navigate('/feed');
    } catch (err) {
      setActionError(err.message);
      setConfirmDelete(false);
    }
  };

  const handleCreateAnswer = async (payload) => {
    setActionError('');
    await answersApi.create(id, payload);
    await loadData(answerSort);
  };

  const handleUpdateAnswer = async (answerId, payload) => {
    await answersApi.update(answerId, payload);
    await loadData(answerSort);
  };

  const handleDeleteAnswer = async (answerId) => {
    await answersApi.remove(answerId);
    await loadData(answerSort);
  };

  const handleAcceptAnswer = async (answerId) => {
    setActionError('');
    try {
      await answersApi.accept(answerId);
      await loadData(answerSort);
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) return <LoadingState message="Loading discussion..." />;
  if (error) return <ErrorState message={error} onRetry={() => loadData(answerSort)} />;
  if (!question) return null;

  return (
    <div>
      <Link to="/feed" className={styles.backLink}>
        <ArrowLeft size={15} />
        Back to Feed
      </Link>

      {actionError && (
        <Alert variant="error" className={styles.alert}>
          {actionError}
        </Alert>
      )}

      <div className={styles.grid}>
        <div className={styles.mainCol}>
          <Card padding="lg">
            {editing ? (
              <div className={styles.editForm}>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={styles.editInput}
                />
                <RichTextEditor value={editContent} onChange={(json) => setEditContent(json)} />
                <TagSelector selectedTags={editTags} onChange={setEditTags} />
                <div className={styles.editActions}>
                  <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" loading={saving} onClick={handleSaveQuestion}>
                    Save Question
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.qHeader}>
                  <h1 className={styles.qTitle}>{question.title}</h1>
                  {question.hasAcceptedAnswer && (
                    <Badge variant="success">
                      <CheckCircle2 size={12} />
                      Solved
                    </Badge>
                  )}
                </div>

                <div className={styles.qMeta}>
                  <span>
                    Asked by <strong>{question.author?.name}</strong>
                  </span>
                  <span>•</span>
                  <span>{formatRelativeTime(question.createdAt)}</span>
                  <span>•</span>
                  <span className={styles.metaIcon}>
                    <Eye size={14} /> {question.viewCount} views
                  </span>
                </div>

                <div className={styles.qBody}>
                  <RichTextRenderer content={question.content} />
                </div>

                <div className={styles.qFooter}>
                  <div className={styles.tags}>
                    {question.tags?.map((tag) => (
                      <TagBadge key={tag.id} tag={tag} />
                    ))}
                  </div>

                  {isQuestionOwner && (
                    <div className={styles.ownerActions}>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                        <Edit3 size={14} />
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(true)}>
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </>
            )}
          </Card>

          <div className={styles.answersSection}>
            <div className={styles.answersHeader}>
              <h2 className={styles.answersTitle}>
                <span className="metric-value">{answers.length}</span>{' '}
                {answers.length === 1 ? 'Answer' : 'Answers'}
              </h2>
              <div className={styles.sortBox}>
                <label htmlFor="answer-sort" className={styles.sortLabel}>
                  Sort by:
                </label>
                <select
                  id="answer-sort"
                  value={answerSort}
                  onChange={(e) => setAnswerSort(e.target.value)}
                  className={styles.sortSelect}
                >
                  <option value="votes">Highest Votes</option>
                  <option value="newest">Newest</option>
                </select>
              </div>
            </div>

            {answers.length === 0 ? (
              <EmptyState
                title="No answers yet"
                description="Share your expertise below to help resolve this question."
              />
            ) : (
              <div className={styles.answersList}>
                {answers.map((ans) => (
                  <AnswerCard
                    key={ans.id}
                    answer={ans}
                    isQuestionAuthor={isStrictQuestionAuthor}
                    onAccept={handleAcceptAnswer}
                    onUpdate={handleUpdateAnswer}
                    onDelete={handleDeleteAnswer}
                    onError={setActionError}
                  />
                ))}
              </div>
            )}

            <AnswerEditor onSubmit={handleCreateAnswer} />
          </div>
        </div>

        <aside className={styles.sideCol}>
          <Card padding="md">
            <h3 className={styles.sideTitle}>Related Discussions</h3>
            {question.relatedQuestions?.length > 0 ? (
              <ul className={styles.relatedList}>
                {question.relatedQuestions.map((rq) => (
                  <li key={rq.id} className={styles.relatedItem}>
                    <Link to={`/questions/${rq.id}`} className={styles.relatedLink}>
                      {rq.title}
                    </Link>
                    <span className={styles.relatedMeta}>
                      {rq.answerCount} {rq.answerCount === 1 ? 'answer' : 'answers'}
                      {rq.hasAcceptedAnswer ? ' • Solved' : ''}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.emptyRelated}>No related questions found yet.</p>
            )}
          </Card>
        </aside>
      </div>

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteQuestion}
        title="Delete Question"
        message="Are you sure you want to delete this question and all its answers?"
        confirmLabel="Delete Question"
      />
    </div>
  );
}
