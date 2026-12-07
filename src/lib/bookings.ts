import { db, isFirebaseConfigured } from './firebase';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';

export type BookingKind = 'stay' | 'daytour';
export type BookingStatus = 'pending_payment' | 'awaiting_confirmation' | 'paid' | 'cancelled' | 'expired';
export type PaymentOption = 'full' | 'half';

export type Booking = {
  id: string;
  kind: BookingKind;
  status: BookingStatus;
  reference: string;
  groupId?: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;

  roomId?: string;
  roomTitle?: string;
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  adults?: number;
  children?: number;

  tourDate?: string;
  tourAdults?: number;
  tourKids?: number;

  phpTotal: number;
  paymentOption: PaymentOption;
  amountDuePhp: number;
  balancePhp: number;
  holdMinutes: number;
  expiresAt?: string;
  bankId?: string;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  receiptUrl?: string;
  receiptUploadedAt?: unknown;
  createdAt?: unknown;
  confirmedAt?: unknown;
};

export type BookingDraft = {
  kind: BookingKind;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;
  roomId?: string;
  roomTitle?: string;
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  adults?: number;
  children?: number;
  tourDate?: string;
  tourAdults?: number;
  tourKids?: number;
  phpTotal: number;
};

export type BankOption = {
  id: string;
  name: string;
  accountName: string;
  accountNumber: string;
  instructions?: string;
  enabled: boolean;
};

function requireDb() {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured. Add your Firebase keys to .env.');
  return db;
}

export function php(value: number) {
  return Number.isFinite(value) ? `₱${value.toLocaleString('en-PH')}` : 'On request';
}

export function amountDuePhp(totalPhp: number, option: PaymentOption) {
  const total = Number.isFinite(totalPhp) ? Math.max(0, totalPhp) : 0;
  return option === 'half' ? Math.ceil(total / 2) : total;
}

function makeReference() {
  return `JHH-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function sortBookings(bookings: Booking[]) {
  return [...bookings].sort((a, b) => {
    const toMillis = (value: unknown) => {
      if (!value) return 0;
      if (typeof value === 'string') return Date.parse(value) || 0;
      if (typeof value === 'object' && value && 'seconds' in value) return Number((value as { seconds: number }).seconds) * 1000;
      if (typeof value === 'object' && value && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') return (value as { toDate: () => Date }).toDate().getTime();
      return 0;
    };
    return toMillis(b.createdAt) - toMillis(a.createdAt);
  });
}

function mapDocs(docs: Array<{ id: string; data: () => unknown }>): Booking[] {
  return docs.map(item => ({ ...(item.data() as Omit<Booking, 'id'>), id: item.id }));
}

export async function submitBookingForConfirmation(input: {
  draft: BookingDraft;
  option: PaymentOption;
  bank: BankOption;
  receiptUrl: string;
  holdMinutes?: number;
  reference?: string;
  groupId?: string;
}): Promise<Booking> {
  const totalPhp = input.draft.phpTotal;
  const due = amountDuePhp(totalPhp, input.option);
  const firestore = requireDb();
  const ref = await addDoc(collection(firestore, 'bookings'), {
    ...input.draft,
    status: 'awaiting_confirmation' as BookingStatus,
    reference: input.reference ?? makeReference(),
    groupId: input.groupId ?? null,
    paymentOption: input.option,
    amountDuePhp: due,
    balancePhp: Math.max(0, totalPhp - due),
    holdMinutes: input.holdMinutes ?? 20,
    expiresAt: new Date(Date.now() + (input.holdMinutes ?? 20) * 60_000).toISOString(),
    bankId: input.bank.id,
    bankName: input.bank.name,
    bankAccountName: input.bank.accountName,
    bankAccountNumber: input.bank.accountNumber,
    receiptUrl: input.receiptUrl,
    receiptUploadedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  });
  const saved = await getDoc(ref);
  return { id: ref.id, ...(saved.data() as Omit<Booking, 'id'>) };
}

export async function submitBookingsForConfirmation(input: {
  drafts: BookingDraft[];
  option: PaymentOption;
  bank: BankOption;
  receiptUrl: string;
  holdMinutes?: number;
}): Promise<Booking[]> {
  const reference = makeReference();
  const groupId = reference;
  const out: Booking[] = [];
  for (const draft of input.drafts) {
    out.push(await submitBookingForConfirmation({
      draft,
      option: input.option,
      bank: input.bank,
      receiptUrl: input.receiptUrl,
      holdMinutes: input.holdMinutes,
      reference,
      groupId,
    }));
  }
  return out;
}

export async function getBooking(id: string): Promise<Booking | null> {
  if (!id) return null;
  const firestore = requireDb();
  const snap = await getDoc(doc(firestore, 'bookings', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Booking, 'id'>) };
}

export async function confirmBookingPayment(bookingId: string): Promise<void> {
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'bookings', bookingId), {
    status: 'paid' as BookingStatus,
    confirmedAt: serverTimestamp(),
  });
}

export async function deleteBooking(bookingId: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'bookings', bookingId));
}

export function subscribeAllBookings(next: (bookings: Booking[]) => void, error?: (message: string) => void): Unsubscribe {
  const firestore = requireDb();
  return onSnapshot(
    query(collection(firestore, 'bookings'), limit(200)),
    snapshot => next(sortBookings(mapDocs(snapshot.docs))),
    caught => error?.(caught.message),
  );
}

export function subscribeBooking(bookingId: string, next: (booking: Booking | null) => void, error?: (message: string) => void): Unsubscribe {
  const firestore = requireDb();
  return onSnapshot(
    doc(firestore, 'bookings', bookingId),
    snapshot => next(snapshot.exists() ? { id: snapshot.id, ...(snapshot.data() as Omit<Booking, 'id'>) } : null),
    caught => error?.(caught.message),
  );
}

export function bookingStatusLabel(status: BookingStatus) {
  switch (status) {
    case 'paid': return 'Paid';
    case 'awaiting_confirmation': return 'Receipt received';
    case 'pending_payment': return 'Awaiting payment';
    case 'cancelled': return 'Cancelled';
    case 'expired': return 'Expired';
    default: return status;
  }
}

function toDateValue(value: unknown): Date | null {
  if (!value) return null;
  let date: Date;
  if (typeof value === 'string') date = new Date(value);
  else if (value instanceof Date) date = value;
  else if (typeof value === 'object' && value && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') date = (value as { toDate: () => Date }).toDate();
  else if (typeof value === 'object' && value && 'seconds' in value) date = new Date(Number((value as { seconds: number }).seconds) * 1000);
  else return null;
  return Number.isNaN(date.getTime()) ? null : date;
}

export function bookingDateLabel(value: unknown) {
  const date = toDateValue(value);
  return date ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
}

export function bookingDateTimeLabel(value: unknown) {
  const date = toDateValue(value);
  return date ? date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '—';
}

export function bookingStayDates(booking: Booking) {
  if (booking.kind === 'daytour') return booking.tourDate ? new Date(booking.tourDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
  const start = booking.checkIn ? new Date(booking.checkIn + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—';
  const end = booking.checkOut ? new Date(booking.checkOut + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
  return `${start} – ${end}`;
}

export function bookingGuestLine(booking: Booking) {
  if (booking.kind === 'daytour') {
    return `${booking.tourAdults ?? 0} adults${booking.tourKids ? `, ${booking.tourKids} kids` : ''}`;
  }
  return `${booking.adults ?? 0} adults${booking.children ? `, ${booking.children} children` : ''}${booking.nights ? ` · ${booking.nights} nights` : ''}`;
}

export async function lookupBookingByReference(reference: string): Promise<Booking | null> {
  const clean = reference.trim().toUpperCase();
  if (!clean) return null;
  const firestore = requireDb();
  const result = await getDocs(query(collection(firestore, 'bookings'), where('reference', '==', clean), limit(1)));
  const match = result.docs[0];
  if (!match) return null;
  return { id: match.id, ...(match.data() as Omit<Booking, 'id'>) };
}
