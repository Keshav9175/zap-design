import { useRef, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cx, useControllable } from '../core/utils';

export interface SplitPaneProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Exactly two panes. */
  children: [ReactNode, ReactNode];
  /** Size of the first pane, in percent. */
  size?: number;
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
  min?: number;
  max?: number;
  /** horizontal: side by side · vertical: stacked. */
  direction?: 'horizontal' | 'vertical';
  /** Height of the whole split (vertical splits need one). */
  height?: number | string;
}

/** Two resizable panes with a draggable, keyboard-operable divider (arrows ±2%, Home/End). */
export function SplitPane({
  children, size, defaultSize = 40, onSizeChange, min = 20, max = 80, direction = 'horizontal', height, className, style, ...rest
}: SplitPaneProps) {
  const [pct, setPct] = useControllable(size, defaultSize, onSizeChange);
  const box = useRef<HTMLDivElement>(null);
  const clamp = (n: number) => Math.round(Math.min(max, Math.max(min, n)));
  const horiz = direction === 'horizontal';

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const move = (ev: globalThis.PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return;
      setPct(clamp(horiz ? ((ev.clientX - r.left) / r.width) * 100 : ((ev.clientY - r.top) / r.height) * 100));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -2, ArrowUp: -2, ArrowRight: 2, ArrowDown: 2 }[e.key];
    if (step) setPct(clamp(pct + step));
    else if (e.key === 'Home') setPct(min);
    else if (e.key === 'End') setPct(max);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={box} className={cx('mn-split', `mn-split--${direction}`, className)} style={{ height, ...style }} {...rest}>
      <div className="mn-split-pane" style={{ flexBasis: `${pct}%` }}>{children[0]}</div>
      <div
        className="mn-split-handle"
        role="separator"
        tabIndex={0}
        aria-orientation={horiz ? 'vertical' : 'horizontal'}
        aria-valuenow={pct}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label="Resize panes"
        onPointerDown={onDown}
        onKeyDown={onKey}
      />
      <div className="mn-split-pane is-rest">{children[1]}</div>
    </div>
  );
}
