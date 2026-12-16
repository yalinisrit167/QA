import styles from './RichTextRenderer.module.css';

function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return url.startsWith('http://') || url.startsWith('https://');
}

function renderMarks(text, marks = [], keyPrefix = '') {
  return marks.reduce((acc, mark, idx) => {
    const key = `${keyPrefix}-m-${idx}`;
    if (mark.type === 'bold') return <strong key={key}>{acc}</strong>;
    if (mark.type === 'italic') return <em key={key}>{acc}</em>;
    if (mark.type === 'strike') return <s key={key}>{acc}</s>;
    if (mark.type === 'code') return <code key={key} className={styles.inlineCode}>{acc}</code>;
    if (mark.type === 'link' && isSafeUrl(mark.attrs?.href)) {
      return (
        <a key={key} href={mark.attrs.href} target="_blank" rel="noopener noreferrer">
          {acc}
        </a>
      );
    }
    return acc;
  }, text);
}

function renderNode(node, index) {
  if (!node) return null;
  const key = `node-${index}`;

  if (node.type === 'text') {
    return renderMarks(node.text || '', node.marks, key);
  }

  const children = Array.isArray(node.content)
    ? node.content.map((child, i) => renderNode(child, `${index}-${i}`))
    : null;

  switch (node.type) {
    case 'doc':
      return <div key={key} className={styles.doc}>{children}</div>;
    case 'paragraph':
      return <p key={key}>{children}</p>;
    case 'heading': {
      const level = Math.min(Math.max(node.attrs?.level || 2, 1), 4);
      const Tag = `h${level}`;
      return <Tag key={key}>{children}</Tag>;
    }
    case 'bulletList':
      return <ul key={key}>{children}</ul>;
    case 'orderedList':
      return <ol key={key}>{children}</ol>;
    case 'listItem':
      return <li key={key}>{children}</li>;
    case 'blockquote':
      return <blockquote key={key}>{children}</blockquote>;
    case 'codeBlock':
      return (
        <pre key={key} className={styles.codeBlock}>
          <code>{children}</code>
        </pre>
      );
    case 'image':
      if (!isSafeUrl(node.attrs?.src)) return null;
      return (
        <img
          key={key}
          src={node.attrs.src}
          alt={node.attrs?.alt || 'Embedded content'}
          className={styles.image}
          loading="lazy"
        />
      );
    case 'hardBreak':
      return <br key={key} />;
    default:
      return <div key={key}>{children}</div>;
  }
}

export function RichTextRenderer({ content }) {
  if (!content) return null;
  if (typeof content === 'string') {
    return <div className={styles.doc}><p>{content}</p></div>;
  }
  return renderNode(content, 0);
}
