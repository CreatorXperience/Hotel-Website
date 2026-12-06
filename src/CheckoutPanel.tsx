import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, Copy, Landmark, Upload, Users } from 'lucide-react';
import { useContent } from './cms/content';
import {
  amountDuePhp,
  bookingStayDates,
  createBooking,
  getBooking,
  php,
  selectBookingPayment,
  submitBookingReceipt,
  type BankOption,
  type Booking,
  type PaymentOption,
} from './lib/bookings';
import { storeImage } from './lib/images';

type CheckoutPanelProps = {
  selectedRoom: string;
  setSelectedRoom: (value: string) => void;
  checkIn: string;
  checkOut: string;
  setCheckIn: (value: string) => void;
  setCheckOut: (value: string) => void;
  guests: number;
  setGuests: (value: number) => void;
  children: number;
  setChildren: (value: number) => void;
  onClose: () => void;
};

const field = 'mt-1.5 min-h-11 w-full min-w-0 border border-[#d5d2cc] bg-white px-3 py-2 text-[14px] text-[#2f2b2c] outline-none placeholder:text-[#a39e97] focus:border-[#36554d] focus:ring-2 focus:ring-[#36554d]/15';
const label = "font-['Poppins:Medium'] block text-[10px] leading-4 tracking-[1px] text-[#5a5556] uppercase";
const primary = "font-['Poppins:Medium'] inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[2px] bg-[#36554d] px-5 py-3 text-[11px] leading-4 tracking-[1.2px] text-white uppercase transition-colors hover:bg-[#2c473f] disabled:cursor-not-allowed disabled:opacity-50";
const secondary = "font-['Poppins:Medium'] inline-flex min-h-11 items-center justify-center gap-2 rounded-[2px] border border-[#36554d] px-4 py-2.5 text-[10px] tracking-[1px] text-[#36554d] uppercase transition-colors hover:bg-[#f4f8f6] disabled:cursor-not-allowed disabled:opacity-50";

function useCountdown(expiresAt?: string) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const remaining = expiresAt ? Math.max(0, new Date(expiresAt).getTime() - now) : 0;
  const totalSeconds = Math.floor(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return { remaining, label: `${minutes}:${seconds}` };
}

export default function CheckoutPanel({
  selectedRoom,
  setSelectedRoom,
  checkIn,
  checkOut,
  setCheckIn,
  setCheckOut,
  guests,
  setGuests,
  children,
  setChildren,
  onClose,
}: CheckoutPanelProps) {
  const { content } = useContent();
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('full');
  const [bankId, setBankId] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [copied, setCopied] = useState('');

  const today = new Date().toLocaleDateString('en-CA');
  const room = content.rooms.find(item => item.title === selectedRoom) ?? content.rooms[0];
  const nights = Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000)) || 0;
  const datesValid = Boolean(checkIn && checkOut && checkOut > checkIn && checkIn >= today);
  const extraGuests = room ? Math.max(0, guests - room.baseGuests) : 0;
  const nightly = room ? room.priceValue + extraGuests * room.extraGuestFee : 0;
  const totalPhp = nights * nightly;
  const payments = content.payments;
  const banks = (payments.banks || []).filter(bank => bank.enabled);
  const selectedBank = banks.find(bank => bank.id === bankId) ?? banks[0];
  const fullEnabled = payments.fullPaymentEnabled !== false;
  const halfEnabled = payments.halfPaymentEnabled !== false;
  const activeOption: PaymentOption = paymentOption === 'half' && halfEnabled ? 'half' : 'full';
  const duePhp = amountDuePhp(totalPhp, activeOption);
  const balancePhp = Math.max(0, totalPhp - duePhp);
  const countdown = useCountdown(booking?.expiresAt);

  useEffect(() => {
    if (!fullEnabled && halfEnabled) setPaymentOption('half');
    if (fullEnabled) setPaymentOption(current => current === 'half' && !halfEnabled ? 'full' : current);
  }, [fullEnabled, halfEnabled]);

  useEffect(() => {
    if (!bankId && banks[0]) setBankId(banks[0].id);
  }, [bankId, banks]);

  useEffect(() => {
    if (!booking) return;
    const id = window.setInterval(async () => {
      const next = await getBooking(booking.id).catch(() => null);
      if (next) setBooking(next);
    }, 8000);
    return () => window.clearInterval(id);
  }, [booking?.id]);

  const canContinue = Boolean(room && datesValid && guestName.trim() && guestEmail.trim() && guestPhone.trim());

  const continueToPayment = async () => {
    setError('');
    if (!room) return setError('Please choose a room.');
    if (!datesValid) return setError('Please choose a valid check-in and check-out date.');
    if (!guestName.trim() || !guestEmail.trim() || !guestPhone.trim()) return setError('Please fill in your name, email address and phone number.');
    if (!banks.length) return setError('No payment bank is available right now. Please contact the hotel.');
    if (!fullEnabled && !halfEnabled) return setError('Payment options are currently unavailable. Please contact the hotel.');

    setBusy(true);
    try {
      const created = await createBooking({
        kind: 'stay',
        roomId: room.id,
        roomTitle: room.title,
        checkIn,
        checkOut,
        nights,
        adults: guests,
        children,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        notes: notes.trim(),
        phpTotal: totalPhp,
      }, payments.holdMinutes || 20);
      const option = !fullEnabled && halfEnabled ? 'half' : 'full';
      await selectBookingPayment(created.id, option, selectedBank ?? banks[0], totalPhp);
      const refreshed = await getBooking(created.id);
      setPaymentOption(option);
      setBooking(refreshed ?? { ...created, paymentOption: option, amountDuePhp: amountDuePhp(totalPhp, option), balancePhp: Math.max(0, totalPhp - amountDuePhp(totalPhp, option)), bankId: (selectedBank ?? banks[0]).id, bankName: (selectedBank ?? banks[0]).name, bankAccountName: (selectedBank ?? banks[0]).accountName, bankAccountNumber: (selectedBank ?? banks[0]).accountNumber });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'We could not start your booking. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const chooseOption = async (option: PaymentOption) => {
    if (!booking || !selectedBank) return;
    setPaymentOption(option);
    setBusy(true);
    setError('');
    try {
      await selectBookingPayment(booking.id, option, selectedBank, booking.phpTotal);
      const refreshed = await getBooking(booking.id);
      if (refreshed) setBooking(refreshed);
      else setBooking({ ...booking, paymentOption: option, amountDuePhp: amountDuePhp(booking.phpTotal, option), balancePhp: Math.max(0, booking.phpTotal - amountDuePhp(booking.phpTotal, option)) });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update the payment option.');
    } finally {
      setBusy(false);
    }
  };

  const chooseBank = async (next: BankOption) => {
    if (!booking) { setBankId(next.id); return; }
    setBankId(next.id);
    setBusy(true);
    setError('');
    try {
      await selectBookingPayment(booking.id, activeOption, next, booking.phpTotal);
      const refreshed = await getBooking(booking.id);
      if (refreshed) setBooking(refreshed);
      else setBooking({ ...booking, bankId: next.id, bankName: next.name, bankAccountName: next.accountName, bankAccountNumber: next.accountNumber });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update the bank.');
    } finally {
      setBusy(false);
    }
  };

  const copyValue = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(current => current === key ? '' : current), 1500);
    } catch {
      setCopied('');
    }
  };

  const uploadReceiptNow = async () => {
    if (!booking) return;
    if (!receiptFile) return setError('Please choose your receipt image first.');
    setBusy(true);
    setError('');
    try {
      const url = await storeImage(receiptFile);
      await submitBookingReceipt(booking.id, url);
      const refreshed = await getBooking(booking.id);
      setBooking(refreshed ?? { ...booking, receiptUrl: url, status: 'awaiting_confirmation' });
      setReceiptFile(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not upload the receipt. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (booking) {
    const bank = selectedBank ?? { id: booking.bankId || '', name: booking.bankName || 'Bank', accountName: booking.bankAccountName || '', accountNumber: booking.bankAccountNumber || '' };
    const due = booking.amountDuePhp || amountDuePhp(booking.phpTotal, booking.paymentOption);
    return (
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-['Poppins:Medium'] text-[10px] tracking-[1.3px] text-[#7a6332] uppercase">Payment instructions</p>
            <h2 id="booking-title" className="text-[24px] leading-8">Complete your payment</h2>
            <p className="text-[13px] leading-5 text-[#5a5556]">Reference <span className="font-['Poppins:Medium'] text-[#2f2b2c]">{booking.reference}</span></p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close booking" className="-mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-[#5a5556] hover:bg-[#f4f3ee]">×</button>
        </div>

        <div className="grid gap-3 border border-[#d5d2cc] bg-[#f6f6f4] p-3 sm:grid-cols-2">
          <p className="flex items-center gap-2 text-[11px] text-[#5a5556]"><CalendarDays size={14} className="text-[#7a6332]" />{bookingStayDates(booking)}</p>
          <p className="flex items-center gap-2 text-[11px] text-[#5a5556]"><Users size={14} className="text-[#7a6332]" />{booking.adults ?? guests} adults{(booking.children ?? children) ? `, ${booking.children ?? children} children` : ''}</p>
        </div>

        <div className="space-y-2 border border-[#d5d2cc] bg-white p-4 text-[12px]">
          <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">Room</span><span className="text-right font-['Poppins:Medium']">{booking.roomTitle || room?.title}</span></div>
          <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">Total stay</span><span>{php(booking.phpTotal)}</span></div>
          <div className="flex items-center justify-between gap-3 border-t border-[#e5e1da] pt-2 font-['Poppins:Medium']"><span>Amount to pay now</span><span className="text-[18px] text-[#36554d]">{php(due)}</span></div>
          {booking.balancePhp > 0 && <div className="flex items-center justify-between gap-3 text-[#5a5556]"><span>Balance to pay at the hotel</span><span>{php(booking.balancePhp)}</span></div>}
        </div>

        <div className="space-y-3">
          <p className={label}>Choose payment option</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" disabled={!fullEnabled || busy} onClick={() => chooseOption('full')} className={`min-h-12 rounded-[3px] border px-4 py-3 text-left transition-colors ${activeOption === 'full' ? 'border-[#36554d] bg-[#eef4f1]' : 'border-[#d5d2cc] bg-white'} disabled:opacity-50`}>
              <span className="block text-[13px] font-['Poppins:Medium']">Full payment</span>
              <span className="block text-[11px] text-[#717976]">{php(booking.phpTotal)}</span>
            </button>
            <button type="button" disabled={!halfEnabled || busy} onClick={() => chooseOption('half')} className={`min-h-12 rounded-[3px] border px-4 py-3 text-left transition-colors ${activeOption === 'half' ? 'border-[#36554d] bg-[#eef4f1]' : 'border-[#d5d2cc] bg-white'} disabled:opacity-50`}>
              <span className="block text-[13px] font-['Poppins:Medium']">Half payment</span>
              <span className="block text-[11px] text-[#717976]">{php(amountDuePhp(booking.phpTotal, 'half'))} now</span>
            </button>
          </div>
          {!fullEnabled && !halfEnabled && <p className="text-[11px] text-[#9a3d33]">Payment options are unavailable. Please contact the hotel.</p>}
        </div>

        <div className="space-y-3">
          <p className={label}>Choose bank</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {banks.map(option => (
              <button key={option.id} type="button" disabled={busy} onClick={() => chooseBank(option)} className={`min-h-12 rounded-[3px] border px-4 py-3 text-left ${bank?.id === option.id ? 'border-[#36554d] bg-[#eef4f1]' : 'border-[#d5d2cc] bg-white'}`}>
                <span className="block text-[13px] font-['Poppins:Medium']">{option.name}</span>
                <span className="block text-[11px] text-[#717976]">{option.accountNumber || 'Account details set in CMS'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3 border border-[#d5d2cc] bg-[#fcfcfa] p-4">
          <div className="flex items-center gap-2 text-[#36554d]"><Landmark size={16} /><p className="font-['Poppins:Medium'] text-[12px] uppercase tracking-[0.8px]">Bank details</p></div>
          <div className="space-y-2 text-[13px]">
            <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">Bank</span><span className="font-['Poppins:Medium']">{bank.name}</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">Account name</span><span className="text-right">{bank.accountName || '—'}</span></div>
            <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">Account number</span><div className="flex items-center gap-2"><span className="font-['Poppins:Medium']">{bank.accountNumber || '—'}</span>{bank.accountNumber && <button type="button" onClick={() => copyValue(bank.accountNumber, 'acct')} className="inline-flex items-center gap-1 text-[10px] text-[#36554d] underline"><Copy size={12} />{copied === 'acct' ? 'Copied' : 'Copy'}</button>}</div></div>
            <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">Amount</span><span className="font-['Poppins:Medium'] text-[#36554d]">{php(due)}</span></div>
            {bank.instructions && <p className="border-t border-[#e5e1da] pt-2 text-[11px] leading-5 text-[#717976]">{bank.instructions}</p>}
          </div>
        </div>

        <div className={`flex items-center gap-3 border px-4 py-3 ${countdown.remaining > 0 ? 'border-[#e7dcc0] bg-[#fbf7ec] text-[#7a6332]' : 'border-[#e5cec9] bg-[#fbf3f2] text-[#9a3d33]'}`}>
          <Clock3 size={18} className="shrink-0" />
          <div>
            <p className="font-['Poppins:Medium'] text-[12px]">Payment time left: {countdown.label}</p>
            <p className="text-[11px] leading-4">{countdown.remaining > 0 ? 'Please send your payment and upload the receipt before the timer ends.' : 'This payment window has ended. You can still upload your receipt or contact the hotel.'}</p>
          </div>
        </div>

        <div className="space-y-3 border border-[#d5d2cc] bg-white p-4">
          <p className={label}>Upload transaction receipt</p>
          <input type="file" accept="image/*" onChange={event => setReceiptFile(event.target.files?.[0] ?? null)} className="block w-full text-[12px] text-[#5a5556] file:mr-3 file:rounded-[3px] file:border-0 file:bg-[#eef4f1] file:px-3 file:py-2 file:text-[11px] file:font-['Poppins:Medium'] file:text-[#36554d]" />
          {receiptFile && <p className="text-[11px] text-[#717976]">Selected: {receiptFile.name}</p>}
          <button type="button" onClick={uploadReceiptNow} disabled={busy || !receiptFile} className={primary}><Upload size={15} />{busy ? 'Uploading…' : booking.receiptUrl ? 'Replace receipt' : 'Submit receipt'}</button>
          {booking.receiptUrl && (
            <div className="flex items-start gap-3 border border-[#c9dccf] bg-[#eef5ef] p-3 text-[#2f5b3f]">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <div className="text-[12px] leading-5">
                <p className="font-['Poppins:Medium']">Receipt received</p>
                <p>Our team will confirm your payment. Keep your reference number: <span className="font-['Poppins:Medium']">{booking.reference}</span></p>
                <a href={booking.receiptUrl} target="_blank" rel="noreferrer" className="underline">View uploaded receipt</a>
              </div>
            </div>
          )}
        </div>

        {error && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-3 py-2.5 text-[12px] leading-4 text-[#9a3d33]">{error}</p>}
        <p className="text-[10px] leading-4 text-[#8a8783]">{payments.paymentNote}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="font-['Poppins:Medium'] text-[10px] tracking-[1.3px] text-[#7a6332] uppercase">Booking details</p>
          <h2 id="booking-title" className="text-[24px] leading-8">Reserve your stay</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close booking" className="-mt-1 flex size-10 shrink-0 items-center justify-center rounded-full text-[#5a5556] hover:bg-[#f4f3ee]">×</button>
      </div>

      <div className="space-y-4">
        <label className="block"><span className={label}>Room</span><select value={room?.title ?? ''} onChange={event => setSelectedRoom(event.target.value)} className={field}>{content.rooms.map(item => <option key={item.id} value={item.title}>{item.title} · {php(item.priceValue)} / night</option>)}</select></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className={label}>Check-in</span><input type="date" min={today} value={checkIn} onChange={event => { setCheckIn(event.target.value); if (checkOut <= event.target.value) setCheckOut(''); }} className={field} /></label>
          <label className="block"><span className={label}>Check-out</span><input type="date" min={checkIn || today} value={checkOut} onChange={event => setCheckOut(event.target.value)} className={field} /></label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <label className="block"><span className={label}>Adults (12+)</span><input type="number" min={1} max={20} value={guests} onChange={event => setGuests(Math.max(1, Math.min(20, Number(event.target.value) || 1)))} className={field} /></label>
          <label className="block"><span className={label}>Children (2–11)</span><input type="number" min={0} max={20} value={children} onChange={event => setChildren(Math.max(0, Math.min(20, Number(event.target.value) || 0)))} className={field} /></label>
        </div>
        <label className="block"><span className={label}>Full name</span><input value={guestName} onChange={event => setGuestName(event.target.value)} autoComplete="name" placeholder="Maria Santos" className={field} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block"><span className={label}>Email</span><input type="email" value={guestEmail} onChange={event => setGuestEmail(event.target.value)} autoComplete="email" className={field} /></label>
          <label className="block"><span className={label}>Phone</span><input type="tel" value={guestPhone} onChange={event => setGuestPhone(event.target.value)} autoComplete="tel" placeholder="+63 900 000 0000" className={field} /></label>
        </div>
        <label className="block"><span className={label}>Special requests (optional)</span><textarea rows={2} value={notes} onChange={event => setNotes(event.target.value)} placeholder="Arrival time, dietary needs, pets…" className={field} /></label>
      </div>

      <div className="space-y-2 border border-[#d5d2cc] bg-white p-4 text-[12px]">
        <div className="flex items-center justify-between gap-3"><span className="text-[#717976]">{nights || 0} nights × {php(nightly)}</span><span>{php(totalPhp)}</span></div>
        {extraGuests > 0 && <p className="text-[10px] leading-4 text-[#8a8783]">Includes {extraGuests} extra {extraGuests === 1 ? 'guest' : 'guests'} at {php(room?.extraGuestFee ?? 0)} per night.</p>}
        <div className="flex items-center justify-between gap-3 border-t border-[#e5e1da] pt-2 font-['Poppins:Medium']"><span>Stay total</span><span>{php(totalPhp)}</span></div>
      </div>

      {error && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-3 py-2.5 text-[12px] leading-4 text-[#9a3d33]">{error}</p>}
      <button type="button" onClick={continueToPayment} disabled={busy || !canContinue} className={primary}>{busy ? 'Preparing payment…' : 'Continue to payment'}</button>
      <p className="text-center text-[10px] leading-4 text-[#8a8783]">Next step: choose full or half payment, see bank details, and upload your receipt.</p>
    </div>
  );
}
