import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

initializeApp();
const db = getFirestore();

setGlobalOptions({ region: process.env.FUNCTIONS_REGION || 'us-central1', maxInstances: 20 });

/** Paystack secret key. Set it with: firebase functions:secrets:set PAYSTACK_SECRET_KEY */
const PAYSTACK_SECRET = defineSecret('PAYSTACK_SECRET_KEY');

const PENDING_TTL_MS = 30 * 60 * 1000;
const DAY_TOUR_CAPACITY = Number(process.env.DAY_TOUR_CAPACITY || 60);

type StayDraft = {
  kind: 'stay';
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
};

type DayTourDraft = {
  kind: 'daytour';
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;
  tourDate: string;
  tourAdults: number;
  tourKids: number;
};

type BookingDraft = StayDraft | DayTourDraft;

type ContentRoom = {
  id: string;
  title: string;
  priceValue?: number;
  baseGuests?: number;
  maxAdults?: number;
  maxChildren?: number;
  extraGuestFee?: number;
};

type SiteContent = {
  rooms?: ContentRoom[];
  dayTour?: { adultPrice?: number; childPrice?: number };
  payments?: { phpPerUsd?: number; depositPercent?: number; chargeCurrency?: string };
};

function fail(code: HttpsError['code'], message: string): never {
  throw new HttpsError(code, message);
}

function cleanText(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function numberIn(value: unknown, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return min;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function parseDate(value: unknown, field: string): { iso: string; ms: number } {
  const iso = cleanText(value, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) fail('invalid-argument', `Please choose a valid ${field}.`);
  const ms = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(ms)) fail('invalid-argument', `Please choose a valid ${field}.`);
  return { iso, ms };
}

function todayStartUtc(): number {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

function timestampToMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'string') return Date.parse(value) || 0;
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const toMillis = (value as { toMillis: () => number }).toMillis;
    if (typeof toMillis === 'function') return toMillis.call(value);
  }
  if (typeof value === 'object' && value !== null && 'seconds' in value) {
    return Number((value as { seconds: number }).seconds) * 1000;
  }
  return 0;
}

function isPendingExpired(value: unknown): boolean {
  const created = timestampToMillis(value);
  return created > 0 && Date.now() - created > PENDING_TTL_MS;
}

function money(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

async function readContent(): Promise<SiteContent> {
  const snapshot = await db.doc('site/content').get();
  if (!snapshot.exists) {
    fail('failed-precondition', 'Bookings are not open yet. The hotel still needs to save its website content.');
  }
  return snapshot.data() as SiteContent;
}

async function isAdmin(uid: string): Promise<boolean> {
  const snapshot = await db.doc(`admins/${uid}`).get();
  return snapshot.exists;
}

async function assertStayAvailable(roomId: string, checkIn: string, checkOut: string): Promise<void> {
  const snapshot = await db.collection('bookings').where('roomId', '==', roomId).limit(400).get();
  for (const document of snapshot.docs) {
    const booking = document.data();
    if (booking.status !== 'paid' && booking.status !== 'pending_payment') continue;
    if (booking.status === 'pending_payment' && isPendingExpired(booking.createdAt)) continue;
    if (typeof booking.checkIn === 'string' && typeof booking.checkOut === 'string') {
      if (booking.checkIn < checkOut && booking.checkOut > checkIn) {
        fail('failed-precondition', 'That room is already booked for those dates. Please choose different dates or another room.');
      }
    }
  }
}

async function assertTourAvailable(tourDate: string, partySize: number): Promise<void> {
  const snapshot = await db.collection('bookings').where('tourDate', '==', tourDate).limit(500).get();
  let booked = 0;
  for (const document of snapshot.docs) {
    const booking = document.data();
    if (booking.status !== 'paid' && booking.status !== 'pending_payment') continue;
    if (booking.status === 'pending_payment' && isPendingExpired(booking.createdAt)) continue;
    booked += Number(booking.tourAdults || 0) + Number(booking.tourKids || 0);
  }
  if (booked + partySize > DAY_TOUR_CAPACITY) {
    fail('failed-precondition', 'That day is fully booked. Please choose another date.');
  }
}

function serializeBooking(id: string, data: Record<string, unknown>): Record<string, unknown> & { id: string } {
  return {
    ...data,
    id,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt ?? null,
    paidAt: data.paidAt instanceof Timestamp ? data.paidAt.toDate().toISOString() : data.paidAt ?? null,
  };
}

async function computeStay(draft: StayDraft, content: SiteContent) {
  const rooms = content.rooms ?? [];
  const room = rooms.find(item => item.id === draft.roomId);
  if (!room) fail('invalid-argument', 'Please choose a room from the website.');

  const checkIn = parseDate(draft.checkIn, 'check-in date');
  const checkOut = parseDate(draft.checkOut, 'check-out date');
  if (checkOut.ms <= checkIn.ms) fail('invalid-argument', 'Check-out must be after check-in.');
  if (checkIn.ms < todayStartUtc()) fail('invalid-argument', 'Please choose a check-in date from today onwards.');

  const nights = Math.round((checkOut.ms - checkIn.ms) / 86_400_000);
  if (nights > 60) fail('invalid-argument', 'Please contact the hotel for stays longer than 60 nights.');

  const adults = numberIn(draft.adults, 1, 20);
  const children = numberIn(draft.children, 0, 20);
  const maxAdults = Number(room.maxAdults || 20);
  const maxChildren = Number(room.maxChildren || 20);
  if (adults > maxAdults) fail('invalid-argument', `This room allows up to ${maxAdults} adults.`);
  if (children > maxChildren) fail('invalid-argument', `This room allows up to ${maxChildren} children.`);

  const price = Number(room.priceValue || 0);
  if (!(price > 0)) fail('failed-precondition', 'This room does not have a price yet. Please contact the hotel.');
  const extraGuests = Math.max(0, adults - Number(room.baseGuests || adults));
  const nightly = price + extraGuests * Number(room.extraGuestFee || 0);
  const phpTotal = nightly * nights;

  await assertStayAvailable(room.id, checkIn.iso, checkOut.iso);
  return { room, nights, phpTotal, checkIn: checkIn.iso, checkOut: checkOut.iso, adults, children };
}

async function computeDayTour(draft: DayTourDraft, content: SiteContent) {
  const tourDate = parseDate(draft.tourDate, 'tour date');
  if (tourDate.ms < todayStartUtc()) fail('invalid-argument', 'Please choose a tour date from today onwards.');

  const adults = numberIn(draft.tourAdults, 1, 30);
  const kids = numberIn(draft.tourKids, 0, 30);
  const adultPrice = Number(content.dayTour?.adultPrice || 0);
  const childPrice = Number(content.dayTour?.childPrice || 0);
  const phpTotal = adults * adultPrice + kids * childPrice;
  if (!(phpTotal > 0)) fail('failed-precondition', 'Day tour prices are not set yet. Please contact the hotel.');

  await assertTourAvailable(tourDate.iso, adults + kids);
  return { tourDate: tourDate.iso, adults, kids, phpTotal };
}

function computeCharge(content: SiteContent, phpTotal: number) {
  const rate = Number(content.payments?.phpPerUsd || 58);
  const deposit = Math.min(100, Math.max(0, Number(content.payments?.depositPercent ?? 100)));
  const currency = String(content.payments?.chargeCurrency || 'USD').toUpperCase();
  if (!(rate > 0)) fail('failed-precondition', 'The peso-to-dollar rate is not set. Please contact the hotel.');
  if (!(deposit > 0)) fail('failed-precondition', 'Online payment is switched off. Please contact the hotel.');
  const amount = (phpTotal * (deposit / 100)) / rate;
  const amountSubunits = Math.max(1, Math.round(amount * 100));
  return { rate, deposit, currency, amountSubunits, amountDisplay: money(amountSubunits / 100, currency) };
}

export const createBooking = onCall(async request => {
  const uid = request.auth?.uid;
  if (!uid) fail('unauthenticated', 'Please sign in before booking.');

  const draft = (request.data ?? {}) as BookingDraft;
  if (draft.kind !== 'stay' && draft.kind !== 'daytour') fail('invalid-argument', 'Unknown booking type.');

  const guestName = cleanText(draft.guestName, 120);
  const guestEmail = cleanText(draft.guestEmail, 200).toLowerCase();
  const guestPhone = cleanText(draft.guestPhone, 40);
  const notes = cleanText(draft.notes, 700);
  if (!guestName) fail('invalid-argument', 'Please add the guest name.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(guestEmail)) fail('invalid-argument', 'Please add a valid email address.');
  if (guestPhone.replace(/[^\d]/g, '').length < 7) fail('invalid-argument', 'Please add a valid phone number.');

  const content = await readContent();
  const reference = `JHH-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const bookingRef = db.collection('bookings').doc();
  const base = {
    userId: uid,
    userEmail: request.auth?.token.email ?? guestEmail,
    status: 'pending_payment',
    reference,
    guestName,
    guestEmail,
    guestPhone,
    notes,
    createdAt: FieldValue.serverTimestamp(),
  };

  if (draft.kind === 'stay') {
    const stay = await computeStay(draft, content);
    const charge = computeCharge(content, stay.phpTotal);
    await bookingRef.set({
      ...base,
      kind: 'stay',
      roomId: stay.room.id,
      roomTitle: stay.room.title,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
      nights: stay.nights,
      adults: stay.adults,
      children: stay.children,
      currency: charge.currency,
      amountSubunits: charge.amountSubunits,
      amountDisplay: charge.amountDisplay,
      phpTotal: stay.phpTotal,
      phpPerUsd: charge.rate,
      depositPercent: charge.deposit,
    });
    return {
      bookingId: bookingRef.id,
      reference,
      amountSubunits: charge.amountSubunits,
      currency: charge.currency,
      amountDisplay: charge.amountDisplay,
      email: guestEmail,
      totalPhp: stay.phpTotal,
      phpPerUsd: charge.rate,
      depositPercent: charge.deposit,
      nights: stay.nights,
      roomTitle: stay.room.title,
    };
  }

  const tour = await computeDayTour(draft, content);
  const charge = computeCharge(content, tour.phpTotal);
  await bookingRef.set({
    ...base,
    kind: 'daytour',
    tourDate: tour.tourDate,
    tourAdults: tour.adults,
    tourKids: tour.kids,
    currency: charge.currency,
    amountSubunits: charge.amountSubunits,
    amountDisplay: charge.amountDisplay,
    phpTotal: tour.phpTotal,
    phpPerUsd: charge.rate,
    depositPercent: charge.deposit,
  });
  return {
    bookingId: bookingRef.id,
    reference,
    amountSubunits: charge.amountSubunits,
    currency: charge.currency,
    amountDisplay: charge.amountDisplay,
    email: guestEmail,
    totalPhp: tour.phpTotal,
    phpPerUsd: charge.rate,
    depositPercent: charge.deposit,
  };
});

export const verifyBookingPayment = onCall({ secrets: [PAYSTACK_SECRET] }, async request => {
  const uid = request.auth?.uid;
  if (!uid) fail('unauthenticated', 'Please sign in to confirm this payment.');
  const bookingId = cleanText((request.data as { bookingId?: string } | undefined)?.bookingId, 120);
  if (!bookingId) fail('invalid-argument', 'Missing booking.');

  const bookingRef = db.collection('bookings').doc(bookingId);
  const snapshot = await bookingRef.get();
  if (!snapshot.exists) fail('not-found', 'We could not find that booking.');
  const booking = snapshot.data() as Record<string, unknown>;

  const owner = booking.userId === uid;
  if (!owner && !(await isAdmin(uid))) fail('permission-denied', 'This booking belongs to another account.');

  if (booking.status === 'paid') return serializeBooking(bookingId, booking);
  if (booking.status === 'cancelled') fail('failed-precondition', 'This booking was cancelled.');

  const reference = String(booking.reference || '');
  if (!reference) fail('failed-precondition', 'This booking has no payment reference.');

  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${PAYSTACK_SECRET.value()}` },
  });
  if (!response.ok) {
    console.error('Paystack verify failed', response.status, await response.text());
    fail('unavailable', 'We could not reach Paystack to confirm the payment. Please wait a moment and try again.');
  }

  const payload = (await response.json()) as {
    data?: {
      status?: string;
      amount?: number;
      currency?: string;
      channel?: string;
      reference?: string;
      authorization?: { last4?: string };
    };
  };
  const transaction = payload.data;
  if (!transaction || transaction.status !== 'success') {
    fail('failed-precondition', 'Paystack has not confirmed this payment yet. If you were charged, wait a moment and try again.');
  }
  if (Number(transaction.amount) !== Number(booking.amountSubunits)) {
    console.error('Amount mismatch', { expected: booking.amountSubunits, received: transaction.amount, reference });
    fail('failed-precondition', 'The paid amount did not match this booking. Please contact the hotel before paying again.');
  }
  if (String(transaction.currency || '').toUpperCase() !== String(booking.currency || '').toUpperCase()) {
    console.error('Currency mismatch', { expected: booking.currency, received: transaction.currency, reference });
    fail('failed-precondition', 'The payment currency did not match this booking. Please contact the hotel.');
  }

  await bookingRef.update({
    status: 'paid',
    paidAt: FieldValue.serverTimestamp(),
    paymentChannel: transaction.channel || 'card',
    cardLast4: transaction.authorization?.last4 || null,
    paystackReference: transaction.reference || reference,
  });

  const updated = await bookingRef.get();
  return serializeBooking(bookingId, updated.data() as Record<string, unknown>);
});

export const paystackWebhook = onRequest({ secrets: [PAYSTACK_SECRET] }, async (request, response) => {
  if (request.method !== 'POST') {
    response.status(405).send('Method not allowed');
    return;
  }

  const signature = request.headers['x-paystack-signature'];
  const raw = request.rawBody;
  if (typeof signature !== 'string' || !raw) {
    response.status(400).send('Missing signature');
    return;
  }
  const expected = createHmac('sha512', PAYSTACK_SECRET.value()).update(raw).digest('hex');
  const provided = signature.toLowerCase();
  const valid = expected.length === provided.length && timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
  if (!valid) {
    response.status(401).send('Invalid signature');
    return;
  }

  let event: { event?: string; data?: { reference?: string; status?: string; amount?: number; currency?: string; channel?: string; authorization?: { last4?: string } } };
  try {
    event = JSON.parse(raw.toString('utf8'));
  } catch {
    response.status(400).send('Invalid payload');
    return;
  }

  if (event.event !== 'charge.success' || !event.data?.reference) {
    response.status(200).send('Ignored');
    return;
  }

  const reference = event.data.reference;
  const snapshot = await db.collection('bookings').where('reference', '==', reference).limit(1).get();
  if (snapshot.empty) {
    response.status(200).send('No booking');
    return;
  }

  const document = snapshot.docs[0];
  const booking = document.data();
  if (booking.status === 'paid') {
    response.status(200).send('Already paid');
    return;
  }
  if (Number(event.data.amount) !== Number(booking.amountSubunits)) {
    console.error('Webhook amount mismatch', { reference, expected: booking.amountSubunits, received: event.data.amount });
    response.status(200).send('Amount mismatch');
    return;
  }

  await document.ref.update({
    status: 'paid',
    paidAt: FieldValue.serverTimestamp(),
    paymentChannel: event.data.channel || 'card',
    cardLast4: event.data.authorization?.last4 || null,
    paystackReference: reference,
  });
  response.status(200).send('OK');
});

export const expireBookings = onSchedule('every 30 minutes', async () => {
  const snapshot = await db.collection('bookings').where('status', '==', 'pending_payment').limit(500).get();
  const batch = db.batch();
  let expired = 0;
  for (const document of snapshot.docs) {
    if (isPendingExpired(document.data().createdAt)) {
      batch.update(document.ref, { status: 'expired', expiredAt: FieldValue.serverTimestamp() });
      expired += 1;
    }
  }
  if (expired > 0) await batch.commit();
  console.log(`Expired ${expired} unpaid bookings.`);
});
