import { createContext, useContext } from 'react';
import type { Account, AccountOrder } from '@/data/account';
import type { SupportRequest } from '@/data/support';
import type { AccountMode, AccountUser, Contact, DeliveryLocation } from '@/zapkart';

export interface AccountState {
  /** Undefined for a guest. */
  account?: Account;
  /** Logging out right now: account pages stay quiet until Home shows. */
  leaving: boolean;
  /** Which log in form is open. */
  mode?: AccountMode;
  setMode: (mode: AccountMode | undefined) => void;
  /** Opens log in. Afterwards the shopper goes to this page. */
  logInFor: (path: string) => void;
  enter: (user: AccountUser, mode: AccountMode) => void;
  /** Older account without a name that was not asked yet. */
  needsName: (contact: Contact) => boolean;
  logOut: () => void;
  updateUser: (next: Partial<AccountUser>) => void;
  setOffers: (on: boolean) => void;
  /** Puts a new order first. */
  addOrder: (order: AccountOrder) => void;
  /** Money paid online goes back by itself. */
  cancelOrder: (id: string, reason: string) => void;
  /** Sends a new support request. Gives back its number. */
  sendRequest: (request: Pick<SupportRequest, 'orderId' | 'problem' | 'lines' | 'wants' | 'upi'> & { text: string; photos?: string[] }) => string;
  /** Writing to a solved request opens it again. */
  replyTo: (id: string, text: string, photos?: string[]) => void;
  /** A pending payment ended. Paid: the order is placed now. */
  endPayment: (id: string, paid: boolean) => void;
  /** Adds the address, or changes the one with the same id. */
  saveAddress: (address: DeliveryLocation) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

export const AccountContext = createContext<AccountState | null>(null);

export function useAccount(): AccountState {
  const state = useContext(AccountContext);
  if (!state) throw new Error('useAccount must be used inside <AccountProvider>');
  return state;
}
