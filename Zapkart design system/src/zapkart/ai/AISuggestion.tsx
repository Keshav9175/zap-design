import { useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { Check, Pencil, Sparkles, X } from 'lucide-react';
import { cx } from '../core/utils';
import type { IconType } from '../core/types';
import { Button } from '../primitives/Button';

export interface AISuggestionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Where it came from, e.g. "From transcript · 04:12" or "Coding suggestion · 91% confidence". */
  source: ReactNode;
  /** Head icon. Default Sparkles; keep it AI-only. */
  icon?: IconType;
  /** Called with the (possibly edited) suggestion text. The card then removes itself. */
  onAccept?: (text: string) => void;
  /** Called when dismissed. The card then removes itself. */
  onDismiss?: () => void;
  /** Show an Edit button that makes the text editable in place before accepting. */
  editable?: boolean;
  acceptLabel?: string;
  dismissLabel?: string;
  /** Replace the default Accept / Edit / Dismiss buttons (e.g. "Use draft" + "Regenerate"). */
  actions?: ReactNode;
}

/**
 * Inline AI proposal with a violet dashed border. Nothing enters the record until a person accepts it.
 * Without handlers or `actions` it renders as a read-only draft preview.
 */
export function AISuggestion({
  source, icon: Icon = Sparkles, onAccept, onDismiss, editable, acceptLabel = 'Accept', dismissLabel = 'Dismiss',
  actions, className, children, ...rest
}: AISuggestionProps) {
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  if (!open) return null;

  const hasDefaultActions = !!onAccept || !!onDismiss || editable;
  const accept = () => {
    onAccept?.(textRef.current?.innerText.trim() ?? '');
    setOpen(false);
  };
  const dismiss = () => {
    onDismiss?.();
    setOpen(false);
  };
  const edit = () => {
    setEditing(true);
    window.setTimeout(() => textRef.current?.focus(), 0);
  };

  return (
    <div className={cx('mn-ai-suggestion', className)} role="group" aria-label="AI suggestion" {...rest}>
      <div className="mn-ai-suggestion-head">
        <Icon aria-hidden />
        {source}
      </div>
      <div
        ref={textRef}
        className={cx('mn-ai-suggestion-text', editing && 'is-editing')}
        contentEditable={editing || undefined}
        suppressContentEditableWarning
        role={editing ? 'textbox' : undefined}
        aria-multiline={editing || undefined}
        aria-label={editing ? 'Edit suggestion' : undefined}
      >
        {children}
      </div>
      {actions ? (
        <div className="mn-ai-suggestion-actions">{actions}</div>
      ) : (
        hasDefaultActions && (
          <div className="mn-ai-suggestion-actions">
            {onAccept && (
              <Button variant="ai" size="xs" icon={Check} onClick={accept}>
                {acceptLabel}
              </Button>
            )}
            {editable && !editing && (
              <Button size="xs" icon={Pencil} onClick={edit}>
                Edit
              </Button>
            )}
            <Button variant="ghost" size="xs" icon={X} onClick={dismiss}>
              {dismissLabel}
            </Button>
          </div>
        )
      )}
    </div>
  );
}

export interface TypingIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Screen-reader text. Default "Typing". */
  label?: string;
}

/** Three bouncing dots while someone (or Copilot) is composing a reply. */
export function TypingIndicator({ label = 'Typing', className, ...rest }: TypingIndicatorProps) {
  return (
    <span className={cx('mn-typing', className)} role="status" aria-label={label} {...rest}>
      <i />
      <i />
      <i />
    </span>
  );
}

/** Sample bar heights (percent) for previews. */
export const sampleWave = [30, 55, 80, 45, 70, 95, 60, 40, 75, 50, 85, 35, 65, 90, 55, 30, 70, 45, 60, 40, 80, 50, 35, 25];

export interface VoiceWaveProps extends HTMLAttributes<HTMLDivElement> {
  /** Bar heights in percent (0–100). Defaults to a sample shape. */
  bars?: number[];
  /** Played portion, 0–100. Played bars turn blue. */
  progress?: number;
  /** Accessible name, e.g. "Voice message, 12 seconds". */
  label?: string;
}

/** Static waveform for voice messages and AI voice steps. Sits inside `.mn-audio` next to a play button. */
export function VoiceWave({ bars = sampleWave, progress = 0, label, className, ...rest }: VoiceWaveProps) {
  const played = Math.round((bars.length * Math.min(Math.max(progress, 0), 100)) / 100);
  return (
    <div
      className={cx('mn-wave', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      {bars.map((h, i) => (
        <i key={i} className={cx(i < played && 'is-played')} style={{ '--h': `${h}%` } as CSSProperties} />
      ))}
    </div>
  );
}
