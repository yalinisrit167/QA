import { useState } from 'react';
import { Card } from '../../shared/components/Card.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { Alert } from '../../shared/components/Alert.jsx';
import { RichTextEditor } from '../../shared/components/RichTextEditor.jsx';
import styles from './AnswerEditor.module.css';

export function AnswerEditor({ onSubmit }) {
  const [content, setContent] = useState(null);
  const [plainText, setPlainText] = useState('');
  const [referencesInput, setReferencesInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [editorKey, setEditorKey] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (plainText.trim().length < 10) {
      setError('Please write at least 10 characters in your answer.');
      return;
    }

    const references = referencesInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await onSubmit({ content, references });
      setContent(null);
      setPlainText('');
      setReferencesInput('');
      setEditorKey((k) => k + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card padding="lg" className={styles.card}>
      <h3 className={styles.heading}>Your Answer</h3>
      {error && (
        <Alert variant="error" className={styles.alert}>
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit} className={styles.form}>
        <RichTextEditor
          key={editorKey}
          value={content}
          onChange={(json, text) => {
            setContent(json);
            setPlainText(text);
          }}
          placeholder="Provide a clear, well-structured solution..."
        />

        <div className={styles.field}>
          <label htmlFor="answer-refs" className={styles.label}>
            Supporting References (optional, one URL per line)
          </label>
          <textarea
            id="answer-refs"
            rows={2}
            value={referencesInput}
            onChange={(e) => setReferencesInput(e.target.value)}
            placeholder="https://react.dev/reference/react/useEffect"
            className={styles.textarea}
          />
        </div>

        <div className={styles.actions}>
          <Button type="submit" loading={submitting}>
            Post Answer
          </Button>
        </div>
      </form>
    </Card>
  );
}
