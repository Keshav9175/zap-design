import { useState, type FormEvent } from 'react';
import { ChevronRight, TicketPercent } from 'lucide-react';
import { Field } from '../forms/Field';
import { Input } from '../forms/Input';
import { Modal } from '../overlays/Modal';
import { Button } from '../primitives/Button';
import { rupees } from './format';
import type { Coupon } from './types';

export interface CouponRowProps {
  coupons: Coupon[];
  /** The one in use. */
  applied?: Coupon;
  itemTotal: number;
  /** What the applied coupon takes off. */
  off: number;
  onChange: (code: string | null) => void;
}

/** One line in the cart. Opens the list of coupons, with a field for a code. Keeps its height when a coupon is on. */
export function CouponRow({ coupons, applied, itemTotal, off, onChange }: CouponRowProps) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const short = (c: Coupon) => Math.max(0, c.minOrder - itemTotal);
  const close = () => { setOpen(false); setCode(''); setError(undefined); };
  const use = (c: Coupon) => { onChange(c.code); close(); };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = coupons.find((c) => c.code === code.trim());
    if (!code.trim()) setError('Write a coupon code.');
    else if (!found) setError('This code doesn’t work. Check the spelling.');
    else if (short(found)) setError(`Add ${rupees(short(found))} more to use this code.`);
    else use(found);
  };
  return (
    <>
      <div className="mn-coupon">
        <TicketPercent aria-hidden />
        {applied ? (
          <>
            <span aria-live="polite">{off ? <><b>{applied.code}</b> applied</> : <>Add {rupees(short(applied))} more to use <b>{applied.code}</b></>}</span>
            <Button size="sm" variant="ghost" aria-label={`Remove ${applied.code}`} onClick={() => onChange(null)}>Remove</Button>
          </>
        ) : <button type="button" onClick={() => setOpen(true)}>Use a coupon<ChevronRight aria-hidden /></button>}
      </div>
      <Modal open={open} onClose={close} title="Coupons">
        <form className="mn-coupon-form" onSubmit={submit} noValidate>
          <Field label="Coupon code" error={error}>
            <Input value={code} autoComplete="off" placeholder="Type a code" onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(undefined); }} />
          </Field>
          <Button type="submit">Apply</Button>
        </form>
        <ul className="mn-coupon-list">
          {coupons.map((c) => (
            <li key={c.code}>
              <div><b>{c.code}</b><span>{c.title}</span><small>{short(c) ? `Add ${rupees(short(c))} more to use it` : `On orders from ${rupees(c.minOrder)}`}</small></div>
              <Button size="sm" disabled={short(c) > 0} aria-label={`Apply ${c.code}`} onClick={() => use(c)}>Apply</Button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
