import { useState } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { votesApi } from './votesApi.js';
import styles from './VoteControls.module.css';

export function VoteControls({ answerId, initialScore, initialUserVote = 0, isOwnAnswer = false, onError }) {
  const [score, setScore] = useState(initialScore);
  const [userVote, setUserVote] = useState(initialUserVote);
  const [busy, setBusy] = useState(false);

  const handleVote = async (value) => {
    if (busy || isOwnAnswer) return;
    setBusy(true);
    try {
      const res =
        userVote === value
          ? await votesApi.removeVote(answerId)
          : await votesApi.vote(answerId, value);
      setScore(res.data.voteScore);
      setUserVote(res.data.userVote);
    } catch (err) {
      onError?.(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.controls}>
      <button
        type="button"
        onClick={() => handleVote(1)}
        disabled={busy || isOwnAnswer}
        className={`${styles.voteBtn} ${userVote === 1 ? styles.upActive : ''}`}
        title={isOwnAnswer ? 'You cannot vote on your own answer' : 'Upvote answer'}
        aria-label="Upvote answer"
      >
        <ChevronUp size={20} />
      </button>
      <span className={`metric-value ${styles.score}`}>{score}</span>
      <button
        type="button"
        onClick={() => handleVote(-1)}
        disabled={busy || isOwnAnswer}
        className={`${styles.voteBtn} ${userVote === -1 ? styles.downActive : ''}`}
        title={isOwnAnswer ? 'You cannot vote on your own answer' : 'Downvote answer'}
        aria-label="Downvote answer"
      >
        <ChevronDown size={20} />
      </button>
    </div>
  );
}
