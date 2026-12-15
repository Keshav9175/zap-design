import { useCallback, useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { Bold, Check, Italic, Link2, List, ListOrdered, Underline, X } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { Button } from '../primitives/Button';

export type RteTool = 'bold' | 'italic' | 'underline' | 'bullets' | 'numbers' | 'link';

const TOOLS: Record<RteTool, { label: string; icon: IconType; command: string; shortcut?: string }> = {
  bold: { label: 'Bold', icon: Bold, command: 'bold', shortcut: 'b' },
  italic: { label: 'Italic', icon: Italic, command: 'italic', shortcut: 'i' },
  underline: { label: 'Underline', icon: Underline, command: 'underline', shortcut: 'u' },
  bullets: { label: 'Bulleted list', icon: List, command: 'insertUnorderedList' },
  numbers: { label: 'Numbered list', icon: ListOrdered, command: 'insertOrderedList' },
  link: { label: 'Link', icon: Link2, command: 'createLink' },
};

const GROUPS: RteTool[][] = [['bold', 'italic', 'underline'], ['bullets', 'numbers'], ['link']];

export interface RichTextEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Initial HTML. The editor is uncontrolled; read changes through onChange. */
  defaultValue?: string;
  /** Called with the body's HTML after every edit. */
  onChange?: (html: string) => void;
  placeholder?: string;
  /** Accessible name for the editable body. */
  label?: string;
  /** Which formatting buttons to show. Default: all. */
  tools?: RteTool[];
  /** Extra buttons after the formatting tools (templates, checklists). */
  extraTools?: ReactNode;
  /** Right end of the bar, e.g. an AI "Improve" button. */
  actions?: ReactNode;
}

/**
 * Rich text for messages and letters: bold, italic, underline, lists and links.
 * Built on contentEditable; toolbar buttons show the formatting under the caret.
 */
export function RichTextEditor({
  defaultValue = '', onChange, placeholder, label = 'Message body', tools, extraTools, actions, className, ...rest
}: RichTextEditorProps) {
  const body = useRef<HTMLDivElement>(null);
  const linkInput = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [initial] = useState(() => ({ __html: defaultValue }));
  const [active, setActive] = useState<Partial<Record<RteTool, boolean>>>({});
  const [linking, setLinking] = useState(false);
  const [url, setUrl] = useState('https://');
  const [empty, setEmpty] = useState(!defaultValue);

  const shown = tools ?? (Object.keys(TOOLS) as RteTool[]);

  const refresh = useCallback(() => {
    const el = body.current;
    const sel = document.getSelection();
    if (!el || !sel || !sel.anchorNode || !el.contains(sel.anchorNode)) return;
    const node = sel.anchorNode.nodeType === 1 ? (sel.anchorNode as Element) : sel.anchorNode.parentElement;
    setActive({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      bullets: document.queryCommandState('insertUnorderedList'),
      numbers: document.queryCommandState('insertOrderedList'),
      link: !!node?.closest('a'),
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refresh);
    return () => document.removeEventListener('selectionchange', refresh);
  }, [refresh]);

  const emit = () => {
    const el = body.current;
    if (!el) return;
    setEmpty(!el.textContent?.trim() && !el.querySelector('img, li'));
    onChange?.(el.innerHTML);
  };

  const run = (tool: RteTool) => {
    body.current?.focus();
    if (tool === 'link') {
      if (active.link) {
        document.execCommand('unlink');
        emit();
        refresh();
        return;
      }
      const sel = document.getSelection();
      savedRange.current = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      setLinking(true);
      window.setTimeout(() => linkInput.current?.select(), 0);
      return;
    }
    document.execCommand(TOOLS[tool].command);
    emit();
    refresh();
  };

  const closeLink = (apply: boolean) => {
    setLinking(false);
    body.current?.focus();
    const sel = document.getSelection();
    if (savedRange.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
    const href = url.trim();
    if (apply && href && href !== 'https://') {
      if (sel && sel.isCollapsed) document.execCommand('insertHTML', false, `<a href="${encodeURI(href)}">${escapeHtml(href)}</a>`);
      else document.execCommand('createLink', false, href);
      emit();
    }
    setUrl('https://');
    refresh();
  };

  const onBodyKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const hit = (Object.keys(TOOLS) as RteTool[]).find((t) => TOOLS[t].shortcut === e.key.toLowerCase() && shown.includes(t));
    if (hit) {
      e.preventDefault();
      run(hit);
    }
  };

  const groups = GROUPS.map((g) => g.filter((t) => shown.includes(t))).filter((g) => g.length);

  return (
    <div className={cx('mn-rte', className)} {...rest}>
      <div className="mn-rte-bar" role="toolbar" aria-label="Formatting">
        {linking ? (
          <div className="mn-rte-link">
            <input
              ref={linkInput}
              className="mn-input mn-input--sm"
              type="url"
              value={url}
              aria-label="Link address"
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  closeLink(true);
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  closeLink(false);
                }
              }}
            />
            <Button variant="primary" size="sm" iconOnly icon={Check} aria-label="Apply link" onClick={() => closeLink(true)} />
            <Button variant="ghost" size="sm" iconOnly icon={X} aria-label="Cancel" onClick={() => closeLink(false)} />
          </div>
        ) : (
          <>
            {groups.map((g, gi) => (
              <span key={gi} className="mn-rte-group">
                {gi > 0 && <span className="mn-divider mn-divider--v" aria-hidden />}
                {g.map((t) => (
                  <Button
                    key={t}
                    variant="ghost"
                    size="sm"
                    iconOnly
                    icon={TOOLS[t].icon}
                    className={cx(active[t] && 'is-on')}
                    aria-label={t === 'link' && active.link ? 'Remove link' : TOOLS[t].label}
                    aria-pressed={!!active[t]}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => run(t)}
                  />
                ))}
              </span>
            ))}
            {extraTools}
            {actions && (
              <>
                <span className="mn-spacer" />
                {actions}
              </>
            )}
          </>
        )}
      </div>
      <div
        ref={body}
        className={cx('mn-rte-body', empty && 'is-empty')}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        data-placeholder={placeholder}
        dangerouslySetInnerHTML={initial}
        onInput={emit}
        onKeyDown={onBodyKey}
        onKeyUp={refresh}
        onMouseUp={refresh}
      />
    </div>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}
