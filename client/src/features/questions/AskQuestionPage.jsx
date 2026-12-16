import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { questionsApi } from './questionsApi.js';
import { Card } from '../../shared/components/Card.jsx';
import { Button } from '../../shared/components/Button.jsx';
import { Alert } from '../../shared/components/Alert.jsx';
import { RichTextEditor } from '../../shared/components/RichTextEditor.jsx';
import { TagSelector } from '../tags/TagSelector.jsx';
import styles from './AskQuestionPage.module.css';

export function AskQuestionPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState(null);
  const [plainText, setPlainText] = useState('');
  const [tags, setTags] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 10) {
      setError('Question title must be at least 10 characters.');
      return;
    }
    if (plainText.trim().length < 15) {
      setError('Please provide at least 15 characters in the description.');
      return;
    }
    if (tags.length === 0) {
      setError('Please add at least 1 topic tag.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await questionsApi.create({
        title: title.trim(),
        content,
        tags
      });
      navigate(`/questions/${res.data.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ask a Question</h1>
          <p className="page-subtitle">
            Share clear context, code snippets, and relevant tags so contributors can help quickly.
          </p>
        </div>
      </div>

      <Card padding="lg">
        {error && (
          <Alert variant="error" className={styles.alert}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="question-title" className={styles.label}>
              Title <span className={styles.required}>*</span>
            </label>
            <input
              id="question-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. How to prevent infinite re-renders in React useEffect?"
              className={styles.input}
              maxLength={200}
              required
            />
            <span className={styles.helper}>Be specific and summarize the problem in one sentence.</span>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              Description <span className={styles.required}>*</span>
            </span>
            <RichTextEditor
              value={content}
              onChange={(json, text) => {
                setContent(json);
                setPlainText(text);
              }}
              placeholder="Describe what you tried, expected behavior, and any error messages..."
            />
          </div>

          <div className={styles.field}>
            <span className={styles.label}>
              Tags (1–5) <span className={styles.required}>*</span>
            </span>
            <TagSelector selectedTags={tags} onChange={setTags} maxTags={5} />
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={() => navigate('/feed')}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Publish Question
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
