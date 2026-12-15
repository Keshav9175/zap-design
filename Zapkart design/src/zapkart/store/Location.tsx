import { useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Briefcase, Check, ChevronRight, Home, LocateFixed, MapPin } from 'lucide-react';
import { cx } from '../core/utils';
import { EmptyState } from '../feedback/EmptyState';
import { Art } from '../illustrations/Art';
import { Alert } from '../feedback/Alert';
import { Field } from '../forms/Field';
import { Input, SearchInput } from '../forms/Input';
import { SegmentedControl } from '../forms/Segmented';
import { Modal } from '../overlays/Modal';
import { Button } from '../primitives/Button';
import { Text } from '../primitives/Text';
import { plural } from './format';
import { DeliveryTime } from './Product';
import type { DeliveryLocation, Product, StoreBranch } from './types';

/* ------------------------------------------------------------ PlaceOption */

export interface PlaceOptionProps {
  place: DeliveryLocation;
  /** Store that delivers here. Leave out when none does. */
  store?: StoreBranch;
  /** We are delivering here now. */
  current?: boolean;
  onPick: () => void;
}

/** One place to deliver to, with how fast we can reach it. One tap picks it. */
export function PlaceOption({ place, store, current, onPick }: PlaceOptionProps) {
  const Icon = place.label === 'Home' ? Home : place.label === 'Work' ? Briefcase : MapPin;
  return (
    <button type="button" className={cx('mn-place', current && 'is-current', !store && 'is-none')} aria-current={current || undefined} data-autofocus={current || undefined} onClick={onPick}>
      <Icon aria-hidden className="mn-place-icon" />
      <span className="mn-place-text">
        <span className="mn-place-name">{place.label}{current && <span className="mn-place-now"><Check aria-hidden />Delivering here</span>}</span>
        <span className="mn-place-line">{place.line}</span>
      </span>
      {!store ? <span className="mn-place-none">Not in our area yet</span>
        : store.open ? <DeliveryTime minutes={store.etaMinutes} />
        : <span className="mn-eta is-closed">Opens {store.opensAt}</span>}
    </button>
  );
}

/* ------------------------------------------------------------ AddressForm */

const PLACE_NAMES = [{ value: 'Home', label: 'Home', icon: Home }, { value: 'Work', label: 'Work', icon: Briefcase }, { value: 'Other', label: 'Other', icon: MapPin }];

export interface AddressFormProps {
  /** The area that was searched for or detected. */
  area: DeliveryLocation;
  store: StoreBranch;
  /** Name chosen at the start: "Home" for a first address. */
  defaultName?: string;
  onBack: () => void;
  onSave: (address: DeliveryLocation) => void;
}

/** The rest of a new address: house, landmark, and what to call it. */
export function AddressForm({ area, store, defaultName = 'Home', onBack, onSave }: AddressFormProps) {
  const [house, setHouse] = useState('');
  const [landmark, setLandmark] = useState('');
  const [kind, setKind] = useState(defaultName);
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<{ house?: string; name?: string }>({});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const label = kind === 'Other' ? name.trim() : kind;
    const next = { house: house.trim() ? undefined : 'Enter your flat or house number', name: label ? undefined : 'Give this address a name' };
    setErrors(next);
    if (next.house || next.name) return;
    const line = [house.trim(), landmark.trim() && `near ${landmark.trim()}`, area.label].filter(Boolean).join(', ');
    onSave({ id: `address-${Date.now()}`, label, line, pincode: area.pincode });
  };

  return (
    <form className="mn-address" onSubmit={submit} onChange={() => setErrors({})} noValidate>
      <div className="mn-address-area">
        <MapPin aria-hidden className="mn-place-icon" />
        <span className="mn-place-text"><span className="mn-place-name">{area.label}</span><span className="mn-place-line">{area.line}</span></span>
        {store.open && <DeliveryTime minutes={store.etaMinutes} />}
        <Button variant="link" onClick={onBack}>Change</Button>
      </div>
      <Field label="Flat or house number, building" error={errors.house}>
        <Input size="lg" autoFocus autoComplete="address-line1" value={house} onChange={(e) => setHouse(e.target.value)} />
      </Field>
      <Field label="Landmark (optional)">
        <Input size="lg" autoComplete="address-line2" value={landmark} onChange={(e) => setLandmark(e.target.value)} />
      </Field>
      <Field group label="Save as">
        <SegmentedControl variant="pills" className="mn-address-kinds" value={kind} onChange={setKind} options={PLACE_NAMES} />
      </Field>
      {kind === 'Other' && (
        <Field label="Address name" error={errors.name}>
          <Input size="lg" placeholder="Parents, gym, hostel" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      )}
      <Button type="submit" variant="primary" size="lg" block>Save and deliver here</Button>
    </form>
  );
}

/* --------------------------------------------------------- LocationPicker */

export interface LocationPickerProps {
  open: boolean;
  onClose: () => void;
  /** Saved addresses of the person who is logged in. Empty for everyone else. */
  addresses: DeliveryLocation[];
  current: DeliveryLocation;
  /** Store that serves a pincode, or undefined when we do not deliver there. */
  storeFor: (pincode: string) => StoreBranch | undefined;
  /** Areas that match what was typed. */
  search: (query: string) => DeliveryLocation[];
  /** Finds where the person is now. */
  detect: () => Promise<DeliveryLocation>;
  /** Cart products the new store does not carry. */
  missingAt: (store: StoreBranch) => Product[];
  onChange: (location: DeliveryLocation, store: StoreBranch) => void;
  /** Logged in: a new place asks for the full address and is saved. */
  onSave?: (address: DeliveryLocation) => void;
  /** Logged out: offers log in to reach saved addresses. */
  onLogIn?: () => void;
}

type Step =
  | { name: 'choose' }
  | { name: 'details'; location: DeliveryLocation; store: StoreBranch }
  | { name: 'not-served'; location: DeliveryLocation }
  | { name: 'missing'; location: DeliveryLocation; store: StoreBranch; products: Product[] };

/**
 * Choose where to deliver: search, use the current location, or tap a saved address. Every place shows its
 * delivery time. Warns before switching to a store that lacks something in the cart, and says so plainly
 * when an area is not served.
 */
export function LocationPicker({ open, onClose, addresses, current, storeFor, search, detect, missingAt, onChange, onSave, onLogIn }: LocationPickerProps) {
  const [step, setStep] = useState<Step>({ name: 'choose' });
  const [query, setQuery] = useState('');
  const [locating, setLocating] = useState(false);
  // Goes up on close, so a late answer from `detect` is ignored.
  const visit = useRef(0);

  const found = search(query);
  const isSaved = (place: DeliveryLocation) => addresses.some((a) => a.id === place.id);

  const reset = () => {
    visit.current += 1;
    setStep({ name: 'choose' });
    setQuery('');
    setLocating(false);
  };
  const close = () => {
    onClose();
    reset();
  };
  const apply = (location: DeliveryLocation, store: StoreBranch) => {
    if (onSave && !isSaved(location)) onSave(location);
    onChange(location, store);
    close();
  };
  const deliverTo = (location: DeliveryLocation, store: StoreBranch) => {
    const products = missingAt(store);
    if (products.length) return setStep({ name: 'missing', location, store, products });
    apply(location, store);
  };
  const pick = (place: DeliveryLocation) => {
    const store = storeFor(place.pincode);
    if (!store) return setStep({ name: 'not-served', location: place });
    if (onSave && !isSaved(place)) return setStep({ name: 'details', location: place, store });
    if (place.id === current.id) return close();
    deliverTo(place, store);
  };
  const useCurrent = async () => {
    const started = visit.current;
    setLocating(true);
    const place = await detect();
    if (visit.current !== started) return;
    setLocating(false);
    pick(place);
  };

  const list = (places: DeliveryLocation[], label: string) => (
    <ul className="mn-places" aria-label={label}>
      {places.map((p) => <li key={p.id}><PlaceOption place={p} store={storeFor(p.pincode)} current={p.id === current.id} onPick={() => pick(p)} /></li>)}
    </ul>
  );
  const back = <Button size="lg" icon={ArrowLeft} autoFocus onClick={reset}>Choose another</Button>;

  return (
    <Modal
      open={open}
      onClose={close}
      title={
        step.name === 'missing' ? `${plural(step.products.length, 'item')} not sold at this store`
          : step.name === 'details' || (onSave && !addresses.length) ? 'Add your delivery address'
          : 'Where should we deliver?'
      }
      footer={
        step.name === 'missing' ? (
          <>
            {back}
            <Button variant="primary" size="lg" onClick={() => apply(step.location, step.store)}>Switch and remove</Button>
          </>
        ) : undefined
      }
    >
      {step.name === 'choose' && (
        <div className="mn-picker">
          <form role="search" onSubmit={(e) => { e.preventDefault(); if (found[0]) pick(found[0]); }}>
            <SearchInput size="lg" aria-label="Search for a location" placeholder="Search area or pincode" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} />
          </form>
          {query.trim() ? (
            <>
              {found.length > 0 && list(found, 'Matching areas')}
              <p className={found.length ? 'u-sr' : 'mn-picker-none'} role="status">{found.length ? `${plural(found.length, 'area')} found` : 'No area found. Check the spelling, or type your 6-digit pincode.'}</p>
            </>
          ) : (
            <>
              <button type="button" className="mn-detect" data-autofocus={isSaved(current) ? undefined : true} aria-disabled={locating} onClick={locating ? undefined : useCurrent}>
                {locating ? <span className="mn-spinner" aria-hidden /> : <LocateFixed aria-hidden />}
                <span aria-live="polite">{locating ? 'Finding your location…' : 'Use my current location'}</span>
                <ChevronRight aria-hidden />
              </button>
              {addresses.length > 0 && (
                <section>
                  <h3 className="mn-picker-title">Saved addresses</h3>
                  {list(addresses, 'Saved addresses')}
                </section>
              )}
              {onLogIn && <p className="mn-account-switch">Have saved addresses? <Button variant="link" onClick={() => { close(); onLogIn(); }}>Log in</Button></p>}
            </>
          )}
        </div>
      )}
      {step.name === 'details' && (
        <AddressForm
          area={step.location}
          store={step.store}
          defaultName={addresses.some((a) => a.label === 'Home') ? 'Other' : 'Home'}
          onBack={reset}
          onSave={(address) => deliverTo(address, step.store)}
        />
      )}
      {step.name === 'not-served' && (
        <EmptyState
          art={<Art name="no-service" />}
          title={`We don’t deliver to ${step.location.pincode} yet`}
          text="There is no ZapKart store close enough to reach you in time. Your current location and cart have not changed."
          actions={back}
        />
      )}
      {step.name === 'missing' && (
        <div className="mn-picker">
          <Text variant="body">
            {step.store.name} delivers to {step.location.label}, but doesn’t carry these. They will be removed from your cart.
          </Text>
          <ul className="mn-picker-missing">
            {step.products.map((p) => <li key={p.id}>{p.name}</li>)}
          </ul>
          {!step.store.open && <Alert tone="warning" title="This store is closed right now" text={`You can order from ${step.store.opensAt}.`} />}
        </div>
      )}
    </Modal>
  );
}
