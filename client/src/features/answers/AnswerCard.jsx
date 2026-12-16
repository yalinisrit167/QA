import { useState } from 'react';
import { Check, Edit3, Trash2, ExternalLink } from 'lucide-react';
import { useAuth } from '../../shared/auth/AuthContext.jsx';
import { formatRelativeTime } from '../../shared/utils/formatters.js';
import { Card } from '../../shared/components/Card.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { ConfirmModal } from '../../shared/components/Modal.jsx';
import { RichTextRenderer } from '../../shared/components/RichTextRenderer.jsx';
import { RichTextEditor } from '../../shared/components/RichTextEditor.jsx';
import { VoteControls } from '../votes/VoteControls.jsx';
import { TrustIndicators } from './TrustIndicators.jsx';
import styles from './AnswerCard.module.css';

export function AnswerCard({
  answer,
  isQuestionAuthor,
  onAccept,
  onUpdate,
  onDelete,
  onError
}) {
  const { user } = useAuth();
  const isOwner = user?.id === answer.author?.id || user?.role === 'ADMIN';
  const isOwnAnswer = user?.id === answer.author?.id;

  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(answer.content);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate(answer.id, { content: editContent });
      setEditing(false);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      padding="md"
      className={`${styles.answerCard} ${answer.isAccepted ? styles.acceptedCard : ''}`}
    >
      <div className={styles.layout}>
        <div className={styles.voteCol}>
          <VoteControls
            answerId={answer.id}
            initialScore={answer.voteScore}
            initialUserVote={answer.userVote}
            isOwnAnswer={isOwnAnswer}
            onError={onError}
          />
          {isQuestionAuthor && !answer.isAccepted && (
            <button
              type="button"
              className={styles.acceptBtn}
              onClick={() => onAccept(answer.id)}
              title="Accept as best answer"
              aria-label="Accept as best answer"
            >
              <Check size={16} />
            </button>
          )}
        </div>

        <div className={styles.bodyCol}>
          <TrustIndicators answer={answer} />

          {editing ? (
            <div className={styles.editBox}>
              <RichTextEditor value={editContent} onChange={(json) => setEditContent(json)} />
              <div className={styles.editActions}>
                <Button size="sm" variant="secondary" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button size="sm" loading={saving} onClick={handleSave}>
                  Save Changes
                </Button>
              </div>
            </div>
          ) : (
            <RichTextRenderer content={answer.content} />
          )}

          {answer.references?.length > 0 && (
            <div className={styles.references}>
              <span className={styles.refLabel}>Supporting references:</span>
              <ul className={styles.refList}>
                {answer.references.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className={styles.refLink}>
                      <ExternalLink size={12} />
                      <span>{url}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.footer}>
            <div className={styles.authorMeta}>
              <span className={styles.authorName}>{answer.author?.name}</span>
              <span className="metric-value">({answer.author?.reputation ?? 0} rep)</span>
              <span>•</span>
              <span>{formatRelativeTime(answer.createdAt)}</span>
            </div>

            {isOwner && !editing && (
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
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await onDelete(answer.id);
          setConfirmDelete(false);
        }}
        title="Delete Answer"
        message="Are you sure you want to delete this answer? This action cannot be undone."
        confirmLabel="Delete Answer"
      />
    </Card>
  );
}
