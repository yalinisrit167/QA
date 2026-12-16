export function extractPlainText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (Array.isArray(node.content)) {
    return node.content.map(extractPlainText).join(' ').replace(/\s+/g, ' ').trim();
  }
  return '';
}

export function validateTiptapImages(node) {
  if (!node || typeof node !== 'object') return true;
  if (node.type === 'image') {
    const src = node.attrs?.src;
    if (typeof src !== 'string') return false;
    try {
      const url = new URL(src);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    } catch {
      return false;
    }
  }
  if (Array.isArray(node.content)) {
    return node.content.every(validateTiptapImages);
  }
  return true;
}
