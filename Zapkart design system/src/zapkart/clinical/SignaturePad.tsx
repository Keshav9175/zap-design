import {
  useCallback, useId, useImperativeHandle, useRef, useState, type HTMLAttributes, type PointerEvent, type ReactNode, type Ref,
} from 'react';
import { cx } from '../core/utils';
import { Button } from '../primitives/Button';

export interface SignaturePadHandle {
  /** Wipe the ink. */
  clear(): void;
  /** True while nothing has been drawn. */
  isEmpty(): boolean;
  /** PNG data URL of the signature, or null when empty. */
  toDataURL(type?: string): string | null;
}

export interface SignaturePadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  ref?: Ref<SignaturePadHandle>;
  /** Field label with the Clear button. Pass `false` to render the pad alone. */
  label?: ReactNode | false;
  /** Shown until the first stroke. */
  hint?: ReactNode;
  /** Signed: drawing and Clear are disabled, the ink stays. */
  locked?: boolean;
  /** Fires when the pad goes from empty to signed and back. */
  onChange?: (hasSignature: boolean) => void;
}

/** Draw-to-sign pad with a baseline. Pointer, pen and touch all work. */
export function SignaturePad({
  ref, label = 'Signature', hint = 'Sign above the line', locked, onChange, className, ...rest
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const labelId = useId();

  const inkRef = useRef(false);
  const setInk = useCallback(
    (v: boolean) => {
      if (inkRef.current === v) return;
      inkRef.current = v;
      setHasInk(v);
      onChange?.(v);
    },
    [onChange],
  );

  const fit = () => {
    const c = canvasRef.current;
    if (!c) return null;
    const r = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(r.width * dpr);
    const h = Math.round(r.height * dpr);
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return ctx;
  };

  const clear = useCallback(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.restore();
    }
    setInk(false);
  }, [setInk]);

  useImperativeHandle(
    ref,
    () => ({
      clear,
      isEmpty: () => !hasInk,
      toDataURL: (type = 'image/png') => (hasInk ? canvasRef.current?.toDataURL(type) ?? null : null),
    }),
    [clear, hasInk],
  );

  const point = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (locked) return;
    const ctx = fit();
    if (!ctx) return;
    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.strokeStyle = getComputedStyle(e.currentTarget).color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(...point(e));
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(...point(e));
    ctx.stroke();
    if (!hasInk) setInk(true);
  };

  const onUp = () => {
    drawing.current = false;
  };

  const pad = (
    <div className={cx('mn-signature', locked && 'is-locked', label === false && className)} {...(label === false ? rest : {})}>
      <span className="mn-signature-hint" hidden={hasInk}>
        {hint}
      </span>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={hasInk ? 'Signature captured' : 'Signature pad, empty'}
        aria-describedby={label === false ? undefined : labelId}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
    </div>
  );

  if (label === false) return pad;
  return (
    <div className={cx('mn-field', className)} {...rest}>
      <span className="mn-label" id={labelId}>
        {label}
        {!locked && (
          <Button variant="ghost" size="xs" onClick={clear} disabled={!hasInk}>
            Clear
          </Button>
        )}
      </span>
      {pad}
    </div>
  );
}
