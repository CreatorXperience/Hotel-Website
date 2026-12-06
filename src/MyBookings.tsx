import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock3, CreditCard, LogIn, MapPin, Users } from 'lucide-react';
import {
  bookingDateLabel,
  bookingGuestLine,
  bookingStatusLabel,
  bookingStayDates,
  lookupBookingByReference,
  php,
  type Booking,
  type BookingStatus,
} from './lib/bookings';

const container = 'mx-auto w-full max-w-[1000px] px-6';
const statusStyles: Record<BookingStatus, string> = {
  paid: 'border-[#c9dccf] bg-[#eef5ef] text-[#2f5b3f]',
  awaiting_confirmation: 'border-[#dce7ef] bg-[#f2f7fb] text-[#36566d]',
  pending_payment: 'border-[#e7dcc0] bg-[#fbf7ec] text-[#7a6332]',
  cancelled: 'border-[#e5cec9] bg-[#fbf3f2] text-[#9a3d33]',
  expired: 'border-[#e0ddd6] bg-[#f4f3ee] text-[#717976]',
};

export default function MyBookings() {
  const [reference, setReference] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const lookup = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      setBooking(await lookupBookingByReference(reference));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={`${container} py-12 md:py-20`}>
      <div className="mb-8 space-y-3">
        <p className="font-['Poppins:Medium'] text-[11px] tracking-[1.3px] text-[#7a6332] uppercase">Find your booking</p>
        <h1 className="text-[26px] leading-8 uppercase md:text-[34px] md:leading-[42px]">Booking status</h1>
        <p className="max-w-2xl text-[13px] leading-6 text-[#5a5556]">Enter the reference number you received after submitting your payment receipt.</p>
      </div>
      <form onSubmit={lookup} className="mb-8 flex flex-col gap-3 border border-[#d5d2cc] bg-white p-4 sm:flex-row">
        <label className="block flex-1"><span className="font-['Poppins:Medium'] block text-[10px] tracking-[1px] text-[#5a5556] uppercase">Reference number</span><input value={reference} onChange={e => setReference(e.target.value)} placeholder="JHH-..." className="mt-1.5 min-h-11 w-full border border-[#d5d2cc] px-3 py-2 text-[14px]" /></label>
        <button type="submit" className="font-['Poppins:Medium'] mt-auto inline-flex min-h-11 items-center justify-center rounded-[2px] bg-[#36554d] px-5 py-2.5 text-[10px] tracking-[1.1px] text-white uppercase">Find booking</button>
      </form>
      {loading ? (
        <p className="text-[13px] text-[#717976]">Looking up your booking…</p>
      ) : searched && !booking ? (
        <div className="border border-dashed border-[#d5d2cc] bg-[#fafaf8] px-6 py-10 text-center text-[13px] text-[#717976]">No booking found for that reference. Check the reference number or contact the hotel.</div>
      ) : booking ? (
        <div className="space-y-4">
          {[booking].map(booking => (
            <article key={booking.id} className="border border-[#d5d2cc] bg-white">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e5e1da] px-5 py-4">
                <div className="space-y-1">
                  <p className="font-['Poppins:Medium'] text-[10px] tracking-[1.2px] text-[#7a6332] uppercase">{booking.kind === 'stay' ? 'Stay' : 'Day tour'}</p>
                  <h2 className="text-[18px] leading-7">{booking.kind === 'stay' ? booking.roomTitle || 'Room stay' : 'Camp John Hay day tour'}</h2>
                </div>
                <span className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-['Poppins:Medium'] tracking-[0.8px] uppercase ${statusStyles[booking.status]}`}>
                  {booking.status === 'paid' ? <CheckCircle2 size={12} /> : <Clock3 size={12} />}
                  {bookingStatusLabel(booking.status)}
                </span>
              </div>
              <div className="grid gap-4 px-5 py-4 text-[12px] sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-2"><CalendarDays size={14} className="mt-0.5 shrink-0 text-[#7a6332]" /><div><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Dates</p><p>{bookingStayDates(booking)}</p></div></div>
                <div className="flex items-start gap-2"><Users size={14} className="mt-0.5 shrink-0 text-[#7a6332]" /><div><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Guests</p><p>{bookingGuestLine(booking)}</p></div></div>
                <div className="flex items-start gap-2"><CreditCard size={14} className="mt-0.5 shrink-0 text-[#7a6332]" /><div><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Amount due</p><p>{php(booking.amountDuePhp)} <span className="text-[#8a8783]">of {php(booking.phpTotal)}</span></p></div></div>
                <div className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-[#7a6332]" /><div><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Reference</p><p className="break-all">{booking.reference}</p></div></div>
              </div>
              {(booking.guestName || booking.notes) && <div className="border-t border-[#e5e1da] px-5 py-3 text-[11px] text-[#717976]"><p>Booked for <span className="text-[#2f2b2c]">{booking.guestName}</span>{booking.guestEmail ? ` · ${booking.guestEmail}` : ''}</p>{booking.notes && <p className="mt-1">Notes: {booking.notes}</p>}{booking.bankName && <p className="mt-1">Bank: {booking.bankName} {booking.bankAccountNumber ? `· ${booking.bankAccountNumber}` : ''}</p>}{booking.receiptUrl && <p className="mt-1"><a href={booking.receiptUrl} target="_blank" rel="noreferrer" className="underline">View receipt</a></p>}</div>}
              <div className="border-t border-[#e5e1da] px-5 py-2.5 text-[10px] text-[#a39e97]">Created {bookingDateLabel(booking.createdAt)}</div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
