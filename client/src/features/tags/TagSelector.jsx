import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { tagsApi } from './tagsApi.js';
import styles from './TagSelector.module.css';

export function TagSelector({ selectedTags = [], onChange, maxTags = 5 }) {
  const [input, setInput] = useState('');
  const [availableTags, setAvailableTags] = useState([]);

  useEffect(() => {
    tagsApi
      .list({ popular: true })
      .then((res) => setAvailableTags(res.data || []))
      .catch(() => {});
  }, []);

  const addTag = (rawName) => {
    const clean = rawName.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!clean || selectedTags.includes(clean) || selectedTags.length >= maxTags) return;
    onChange([...selectedTags, clean]);
    setInput('');
  };

  const removeTag = (name) => {
    onChange(selectedTags.filter((t) => t !== name));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(input);
    }
  };

  const suggestions = availableTags
    .filter((t) => !selectedTags.includes(t.name) && t.name.includes(input.trim().toLowerCase()))
    .slice(0, 6);

  return (
    <div className={styles.wrapper}>
      <div className={styles.chipsRow}>
        {selectedTags.map((tag) => (
          <span key={tag} className={styles.chip}>
            #{tag}
            <button
              type="button"
              className={styles.removeBtn}
              onClick={() => removeTag(tag)}
              aria-label={`Remove tag ${tag}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        {selectedTags.length < maxTags && (
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a tag and press Enter (e.g. react, prisma)"
            className={styles.input}
          />
        )}
      </div>
      {suggestions.length > 0 && (
        <div className={styles.suggestions}>
          <span className={styles.suggestLabel}>Popular:</span>
          {suggestions.map((t) => (
            <button
              key={t.id}
              type="button"
              className={styles.suggestBtn}
              onClick={() => addTag(t.name)}
            >
              +{t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
