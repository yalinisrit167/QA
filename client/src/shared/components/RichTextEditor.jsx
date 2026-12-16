import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import {
  Bold,
  Italic,
  Strikethrough,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Code,
  FileCode2,
  Link as LinkIcon,
  Image as ImageIcon
} from 'lucide-react';
import styles from './RichTextEditor.module.css';

function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function RichTextEditor({ value, onChange, placeholder = 'Write details here...' }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        validate: (href) => isValidHttpUrl(href)
      }),
      Image.configure({
        allowBase64: false
      })
    ],
    content: value || { type: 'doc', content: [{ type: 'paragraph' }] },
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getJSON(), ed.getText());
    }
  });

  if (!editor) return null;

  const handleAddLink = () => {
    const url = window.prompt('Enter URL (https://...)');
    if (!url) return;
    if (!isValidHttpUrl(url)) {
      window.alert('Please enter a valid http:// or https:// URL.');
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleAddImage = () => {
    const url = window.prompt('Enter image URL (https://...)');
    if (!url) return;
    if (!isValidHttpUrl(url)) {
      window.alert('Please enter a valid http:// or https:// image URL.');
      return;
    }
    editor.chain().focus().setImage({ src: url }).run();
  };

  const tools = [
    { icon: Bold, label: 'Bold', active: editor.isActive('bold'), action: () => editor.chain().focus().toggleBold().run() },
    { icon: Italic, label: 'Italic', active: editor.isActive('italic'), action: () => editor.chain().focus().toggleItalic().run() },
    { icon: Strikethrough, label: 'Strikethrough', active: editor.isActive('strike'), action: () => editor.chain().focus().toggleStrike().run() },
    { icon: Heading2, label: 'Heading', active: editor.isActive('heading', { level: 2 }), action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { icon: List, label: 'Bullet List', active: editor.isActive('bulletList'), action: () => editor.chain().focus().toggleBulletList().run() },
    { icon: ListOrdered, label: 'Numbered List', active: editor.isActive('orderedList'), action: () => editor.chain().focus().toggleOrderedList().run() },
    { icon: Quote, label: 'Blockquote', active: editor.isActive('blockquote'), action: () => editor.chain().focus().toggleBlockquote().run() },
    { icon: Code, label: 'Inline Code', active: editor.isActive('code'), action: () => editor.chain().focus().toggleCode().run() },
    { icon: FileCode2, label: 'Code Block', active: editor.isActive('codeBlock'), action: () => editor.chain().focus().toggleCodeBlock().run() },
    { icon: LinkIcon, label: 'Insert Link', active: editor.isActive('link'), action: handleAddLink },
    { icon: ImageIcon, label: 'Insert Image', active: false, action: handleAddImage }
  ];

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar} role="toolbar" aria-label="Rich text formatting">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.label}
              type="button"
              onClick={tool.action}
              className={`${styles.toolBtn} ${tool.active ? styles.active : ''}`}
              title={tool.label}
              aria-label={tool.label}
              aria-pressed={tool.active}
            >
              <Icon size={15} />
            </button>
          );
        })}
      </div>
      <div className={styles.editorArea} data-placeholder={placeholder}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
