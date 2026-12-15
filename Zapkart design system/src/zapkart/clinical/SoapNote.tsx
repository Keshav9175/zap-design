import type { FormEvent, HTMLAttributes, ReactNode, Ref } from 'react';
import { NotebookPen, Sparkles } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { Badge } from '../data/Badge';

export interface SoapNoteProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Card title. */
  title?: ReactNode;
  /** Title icon. Pass `null` to drop it. */
  icon?: IconType | null;
  /**
   * Marks AI-drafted content with a violet badge. `true` shows "Drafted by AI scribe";
   * pass a string to change the wording.
   */
  aiDrafted?: boolean | string;
  /** Header actions (e.g. a SOAP / APSO segmented control). */
  actions?: ReactNode;
  /** Footer line (autosave state). */
  footer?: ReactNode;
}

/** A progress note: header, lettered sections, optional footer. */
export function SoapNote({
  title = 'Progress note', icon: Icon = NotebookPen, aiDrafted, actions, footer, className, children, ...rest
}: SoapNoteProps) {
  return (
    <article className={cx('mn-note', className)} aria-label={typeof title === 'string' ? title : undefined} {...rest}>
      <div className="mn-card-header">
        <h2 className="mn-card-title">
          {Icon && <Icon aria-hidden />}
          {title}
        </h2>
        {aiDrafted && (
          <Badge tone="ai" icon={Sparkles}>
            {typeof aiDrafted === 'string' ? aiDrafted : 'Drafted by AI scribe'}
          </Badge>
        )}
        {actions && <div className="mn-card-actions">{actions}</div>}
      </div>
      {children}
      {footer && <div className="mn-card-footer">{footer}</div>}
    </article>
  );
}

const LETTER_LABEL: Record<string, string> = { S: 'Subjective', O: 'Objective', A: 'Assessment', P: 'Plan' };

export interface NoteSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The anchoring letter: S, O, A, P (or any short key). */
  letter: string;
  /** Section label. Defaults from the letter (S → Subjective …). */
  label?: string;
}

/** One lettered block of a note. Put <NoteText>, vitals, problems or AI suggestions inside. */
export function NoteSection({ letter, label, className, children, ...rest }: NoteSectionProps) {
  const l = label ?? LETTER_LABEL[letter.toUpperCase()] ?? letter;
  return (
    <section className={cx('mn-note-section', className)} aria-label={l} {...rest}>
      <span className="mn-note-key" aria-hidden>
        {letter}
      </span>
      <div>
        <div className="mn-note-label">{l}</div>
        {children}
      </div>
    </section>
  );
}

export interface NoteTextProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onInput'> {
  ref?: Ref<HTMLDivElement>;
  /** Accessible name, usually the section label. */
  label: string;
  /** Editable in place (default). Set false once the note is signed. */
  editable?: boolean;
  /** Fires with the plain text after every edit. */
  onTextChange?: (text: string) => void;
  /** Initial content. It is not re-rendered while the user edits. */
  children?: ReactNode;
}

/** Note body text, editable in place. */
export function NoteText({ ref, label, editable = true, onTextChange, className, children, ...rest }: NoteTextProps) {
  return (
    <div
      ref={ref}
      className={cx('mn-note-text', className)}
      contentEditable={editable}
      suppressContentEditableWarning
      role="textbox"
      aria-multiline
      aria-readonly={!editable || undefined}
      aria-label={label}
      onInput={onTextChange ? (e: FormEvent<HTMLDivElement>) => onTextChange(e.currentTarget.innerText) : undefined}
      {...rest}
    >
      {children}
    </div>
  );
}
