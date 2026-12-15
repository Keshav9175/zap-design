import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { cx, useControllable, useEscape } from '../core/utils';
import { Portal } from '../core/Portal';
import { Button } from '../primitives/Button';

/* ---------------------------------------------------------------- Hover card */

export interface HoverCardProps {
  /** The element people hover or focus. */
  trigger: ReactElement;
  children: ReactNode;
  /** ms before opening. Default 400. */
  openDelay?: number;
  align?: 'start' | 'center' | 'end';
  className?: string;
}

/** Rich preview on hover or focus (a person, a record, a link). Never holds the only copy of information. */
export function HoverCard({ trigger, children, openDelay = 400, align = 'start', className }: HoverCardProps) {
  const [open, setOpen] = useState(false);
  const t = useRef<number | undefined>(undefined);
  const show = () => {
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setOpen(true), openDelay);
  };
  const hide = () => {
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setOpen(false), 120);
  };
  useEffect(() => () => window.clearTimeout(t.current), []);
  useEscape(() => setOpen(false), open);
  return (
    <span className="mn-hovercard-anchor" onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide}>
      {trigger}
      {open && (
        <div className={cx('mn-hovercard', `is-${align}`, className)} role="dialog" onPointerEnter={show} onPointerLeave={hide}>
          {children}
        </div>
      )}
    </span>
  );
}

/* ---------------------------------------------------------------------- Tour */

export interface TourStep {
  /** CSS selector of the element to spotlight. */
  target: string;
  title: ReactNode;
  body: ReactNode;
}

export interface TourProps {
  steps: TourStep[];
  open: boolean;
  onClose: () => void;
  step?: number;
  defaultStep?: number;
  onStepChange?: (i: number) => void;
}

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Product tour: dims the page, spotlights one element and explains it, step by step. */
export function Tour({ steps, open, onClose, step, defaultStep = 0, onStepChange }: TourProps) {
  const [i, setI] = useControllable(step, defaultStep, onStepChange);
  const [box, setBox] = useState<Box | null>(null);
  const s = steps[i];
  useEscape(onClose, open);

  useLayoutEffect(() => {
    if (!open || !s) return;
    const el = document.querySelector<HTMLElement>(s.target);
    if (!el) return setBox(null);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const measure = () => {
      const r = el.getBoundingClientRect();
      setBox({ top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 });
    };
    measure();
    const id = window.setTimeout(measure, 320);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, s]);

  if (!open || !s) return null;
  const below = box ? box.top + box.height + 220 < window.innerHeight : true;
  const cardStyle = box
    ? { top: below ? box.top + box.height + 12 : Math.max(12, box.top - 12), left: Math.min(Math.max(12, box.left), window.innerWidth - 340), transform: below ? undefined : 'translateY(-100%)' }
    : { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' };
  const last = i === steps.length - 1;

  return (
    <Portal>
      <div className="mn-tour" role="dialog" aria-modal="true" aria-label="Product tour">
        {box ? <div className="mn-tour-spot" style={box} /> : <div className="mn-tour-dim" />}
        <div className="mn-tour-card" style={cardStyle}>
          <span className="mn-tour-count">{i + 1} of {steps.length}</span>
          <strong>{s.title}</strong>
          <p>{s.body}</p>
          <div className="mn-tour-foot">
            <Button variant="ghost" size="sm" onClick={onClose}>Skip tour</Button>
            <span className="mn-spacer" />
            {i > 0 && <Button size="sm" onClick={() => setI(i - 1)}>Back</Button>}
            <Button size="sm" variant="primary" autoFocus onClick={() => (last ? onClose() : setI(i + 1))}>{last ? 'Done' : 'Next'}</Button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
