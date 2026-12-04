import { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Clock,
  Info,
  MapPin,
  Minus,
  PawPrint,
  Phone,
  Plus,
  Refrigerator,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const A = '/assets/';

type RoomDetail = {
  title: string;
  wing: 'Garden Wing' | 'Forest Wing';
  gallery: string[];
  price: number;
  originalPrice: number;
  capacity: number;
  baseGuests: number;
  maxAdults: number;
  maxChildren: number;
  extraGuestFee: number;
  size: string;
  bed: string;
  view: string;
  description: string;
};

const roomDetails: Record<string, RoomDetail> = {
  'Superior Room': {
    title: 'Superior Room',
    wing: 'Garden Wing',
    gallery: ['92517.png', 'a9255.png', '36051.png', '2eb22.png', 'b6a9f.png', '5b416.png'],
    price: 4732,
    originalPrice: 9464,
    capacity: 3,
    baseGuests: 2,
    maxAdults: 3,
    maxChildren: 2,
    extraGuestFee: 1200,
    size: '38 sqm',
    bed: 'Queen bed, sofa bed',
    view: 'Garden',
    description: 'Embrace Baguio’s pine-scented air in an elegant Superior Room, blending cozy mountain charm with John Hay Hotels’ timeless hospitality. Available in forest and garden views.',
  },
  'Deluxe Room': {
    title: 'Deluxe Room',
    wing: 'Garden Wing',
    gallery: ['6fb0d.png', 'a9255.png', '36051.png', '2eb22.png', '41f38.png', '597cf.png'],
    price: 5915,
    originalPrice: 11830,
    capacity: 4,
    baseGuests: 2,
    maxAdults: 4,
    maxChildren: 2,
    extraGuestFee: 1500,
    size: '42 sqm',
    bed: 'Two double beds',
    view: 'Garden',
    description: 'Wake to sweeping vistas from your balcony in a Deluxe Room, where refined interiors meet the cool mountain air and the gardens of Camp John Hay.',
  },
  'One-bedroom Suite': {
    title: 'One-bedroom Suite',
    wing: 'Garden Wing',
    gallery: ['b6a9f.png', '92517.png', 'a9255.png', '36051.png', '2eb22.png', '597cf.png'],
    price: 7735,
    originalPrice: 15470,
    capacity: 5,
    baseGuests: 2,
    maxAdults: 4,
    maxChildren: 3,
    extraGuestFee: 1500,
    size: '68 sqm',
    bed: 'King bed, sofa bed',
    view: 'Pine forest',
    description: 'A separate living and dining parlor, fireplace hearth, king master bedroom, and expansive veranda facing the Cordillera pine canopy make this suite a quiet mountain residence.',
  },
  'Deluxe Cabin Room': {
    title: 'Deluxe Cabin Room',
    wing: 'Forest Wing',
    gallery: ['6fb0d.png', '7df4c.png', 'a9af2.png', 'e3c8f.png', 'a9255.png', '41f38.png'],
    price: 5915,
    originalPrice: 11830,
    capacity: 4,
    baseGuests: 2,
    maxAdults: 4,
    maxChildren: 2,
    extraGuestFee: 1200,
    size: '32 sqm',
    bed: 'Two double beds',
    view: 'Pine canopy',
    description: 'A cozy timber-accented sanctuary with two double beds, crisp mountain air, and direct access to The Twist dining at the Forest Wing.',
  },
  'Family Suite': {
    title: 'Family Suite',
    wing: 'Forest Wing',
    gallery: ['a9af2.png', '6fb0d.png', '7df4c.png', 'e3c8f.png', '41f38.png', 'bf640.png'],
    price: 7735,
    originalPrice: 15470,
    capacity: 6,
    baseGuests: 4,
    maxAdults: 6,
    maxChildren: 3,
    extraGuestFee: 1500,
    size: '54 sqm',
    bed: 'Two queen beds, sofa bed',
    view: 'Estate',
    description: 'A spacious multi-bed layout with lounge seating, a kitchenette nook, and pet-friendly estate access for relaxed family getaways among the pines.',
  },
};

const fallbackRoom = roomDetails['Superior Room'];

const amenities: { icon: LucideIcon; label: string }[] = [
  { icon: Wifi, label: 'Free wi-fi' },
  { icon: Wind, label: 'Hairdryer' },
  { icon: Refrigerator, label: 'Minibar' },
  { icon: Phone, label: 'Telephone' },
];

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: ShieldCheck,
    title: 'Clean & safe stay',
    description: 'A well-maintained, hygienic room prepared just for you.',
  },
  {
    icon: Sparkles,
    title: 'Thoughtful housekeeping',
    description: 'Strict cleaning standards across both wings.',
  },
  {
    icon: MapPin,
    title: 'Camp John Hay estate',
    description: 'Pine forests, gardens and trails right outside your door.',
  },
  {
    icon: PawPrint,
    title: 'Pets stay free',
    description: 'Bring your pet along, there is no pet fee.',
  },
];

const money = (value: number) => `₱${value.toLocaleString('en-PH')}`;

type RoomReservation = {
  room: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
};

type RoomDetailsProps = {
  roomTitle?: string;
  onReserve: (booking: RoomReservation) => void;
  onAddRoom: () => void;
};

export default function RoomDetails({ roomTitle = '', onReserve, onAddRoom }: RoomDetailsProps) {
  const room = roomDetails[roomTitle] ?? fallbackRoom;
  const galleryImages = room.gallery.map(file => A + file);
  const [selectedImage, setSelectedImage] = useState(0);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [showAllImages, setShowAllImages] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [bookingNotice, setBookingNotice] = useState('');

  const today = new Date().toLocaleDateString('en-CA');
  const wingHref = room.wing === 'Garden Wing' ? 'garden' : 'forest';
  const discount = Math.round((1 - room.price / room.originalPrice) * 100);
  const thumbnailImages = showAllImages
    ? galleryImages.map((image, index) => ({ image, index }))
    : galleryImages.slice(1, 5).map((image, index) => ({ image, index: index + 1 }));

  const shareRoom = async () => {
    const data = { title: `${room.title} | John Hay Hotels`, text: room.description, url: window.location.href };
    const shareNavigator = navigator as Navigator & { share?: (payload: { title: string; text: string; url: string }) => Promise<void> };
    try {
      if (shareNavigator.share) {
        await shareNavigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setShareNote('Link copied to your clipboard.');
    } catch {
      setShareNote('Copy the address bar to share this room.');
    }
  };

  const reserveRoom = () => {
    if (!checkIn || !checkOut) {
      setBookingNotice('Please select your check-in and check-out dates.');
      return;
    }
    if (checkOut <= checkIn) {
      setBookingNotice('Check-out must be after check-in.');
      return;
    }
    setBookingNotice('');
    onReserve({ room: room.title, checkIn, checkOut, adults, children });
  };

  return (
    <div className="min-h-screen bg-white text-[#303332]">
      <div className="mx-auto max-w-[1280px] px-5 py-8 md:px-10 md:py-10 lg:px-16">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-[11px] text-[#8a8783]">
          <a href="#home" className="transition-colors hover:text-[#36554d]">Rooms</a>
          <span aria-hidden="true">/</span>
          <a href={`#${wingHref}`} className="transition-colors hover:text-[#36554d]">{room.wing}</a>
          <span aria-hidden="true">/</span>
          <span className="text-[#2f2b2c]">{room.title}</span>
        </nav>

        <header className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] tracking-[2px] text-[#9a916b] uppercase">
              <Users size={13} />
              <span>Up to {room.capacity} guests</span>
              <span aria-hidden="true">•</span>
              <span>{room.wing}</span>
            </div>
            <h1 className="break-words font-['Poppins:Light'] text-3xl leading-tight tracking-[3px] uppercase md:text-4xl lg:text-[46px]">{room.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm">
              <span className="mr-2 text-xs text-[#a19d96] line-through">{money(room.originalPrice)}</span>
              <span className="text-lg font-semibold">{money(room.price)}</span>
              <span className="text-xs text-[#717976]"> / night</span>
            </div>
            <button type="button" onClick={shareRoom} aria-label="Share this room" className="border border-[#d5d2cc] p-2.5 text-[#36554d] transition-colors hover:bg-[#f6f6f4]">
              <Share2 size={16} />
            </button>
          </div>
        </header>
        {shareNote && <p role="status" className="mb-5 text-xs text-[#36554d]">{shareNote}</p>}

        <section aria-label="Room gallery" className="mb-12">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <div className="relative col-span-2 h-[260px] overflow-hidden bg-[#efece6] sm:h-[360px] md:col-span-4 lg:h-[500px]">
              <img src={galleryImages[selectedImage]} alt={`${room.title} view ${selectedImage + 1}`} className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.01]" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/55 to-transparent p-4 text-white">
                <span className="text-[10px] tracking-[2px] uppercase">{room.wing}</span>
                <span className="text-[10px] tracking-[1.4px] uppercase">Photo {selectedImage + 1} / {galleryImages.length}</span>
              </div>
            </div>
            {thumbnailImages.map(({ image, index }) => (
              <button
                key={image}
                type="button"
                onClick={() => setSelectedImage(index)}
                aria-label={`View ${room.title} photo ${index + 1}`}
                aria-pressed={selectedImage === index}
                className={`relative h-[95px] overflow-hidden transition sm:h-[130px] ${selectedImage === index ? 'ring-2 ring-[#36554d] ring-offset-2' : 'hover:opacity-85'}`}
              >
                <img src={image} alt="" className="h-full w-full object-cover transition duration-300 hover:scale-105" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAllImages(!showAllImages)}
            aria-expanded={showAllImages}
            className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#36554d] underline decoration-[#cbb17c] underline-offset-4"
          >
            {showAllImages ? 'Show fewer photos' : 'View all photos'}
            <ChevronDown size={14} className={`transition-transform ${showAllImages ? 'rotate-180' : ''}`} />
          </button>
        </section>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
          <div className="min-w-0">
            <section className="mb-9">
              <p className="mb-4 text-[10px] font-semibold tracking-[3px] text-[#a69b6c] uppercase">About this room</p>
              <p className="max-w-2xl text-[13px] leading-7 text-[#5a5556]">{room.description}</p>
              <p className="mt-5 text-[12px] text-[#717976]">Size: {room.size} · Bed: {room.bed} · View: {room.view}</p>
            </section>

            <section className="mb-10 grid grid-cols-1 gap-5 bg-[#fafaf8] p-5 sm:grid-cols-2">
              <InfoItem icon={Users} title={`Up to ${room.capacity} guests`} />
              <InfoItem icon={MapPin} title={`${room.wing} (Formerly ${room.wing === 'Garden Wing' ? 'The Manor' : 'The Forest Lodge'})`} />
              <InfoItem icon={Wifi} title="Free WiFi" />
              <InfoItem icon={Clock} title="Check-in from 2:00 PM" />
            </section>

            <section className="mb-10">
              <p className="mb-3 text-[10px] font-semibold tracking-[3px] text-[#a69b6c] uppercase">In your room</p>
              <h2 className="mb-6 text-2xl font-light tracking-wide uppercase">Amenities</h2>
              <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {amenities.map(item => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-center gap-3 border-b border-[#e6e2da] py-3">
                      <div className="bg-[#f5f6f3] p-2 text-[#36554d]"><Icon size={15} /></div>
                      <span className="text-xs text-[#5a5556]">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mb-12 grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
              {features.map(feature => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="flex gap-3">
                    <Icon size={18} className="mt-1 shrink-0 text-[#9a916b]" />
                    <div>
                      <h3 className="mb-1 text-xs font-semibold">{feature.title}</h3>
                      <p className="text-[11px] leading-5 text-[#717976]">{feature.description}</p>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="mb-10 bg-[#f6f6f3] p-6">
              <p className="mb-6 text-[10px] font-semibold tracking-[3px] text-[#a69b6c] uppercase">Know before you go</p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex gap-3">
                  <Clock size={17} className="shrink-0 text-[#8e947e]" />
                  <div>
                    <h3 className="mb-1 text-xs font-semibold">Check-in &amp; check-out</h3>
                    <p className="text-[11px] leading-5 text-[#717976]">Check-in from 2:00 PM. Check-out by 12:00 NN.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <PawPrint size={17} className="shrink-0 text-[#8e947e]" />
                  <div>
                    <h3 className="mb-1 text-xs font-semibold">Pets</h3>
                    <p className="text-[11px] leading-5 text-[#717976]">There is no pet fee. Bring your companion along for your stay or day tour at no extra cost.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0">
            <div className="border border-[#e3ded4] bg-[#fffdf9] p-6 shadow-[0_12px_35px_rgba(47,43,44,0.08)] lg:sticky lg:top-8">
              <div className="mb-7 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xl font-semibold">{money(room.price)}</span>
                  <span className="text-xs text-[#717976]"> / night</span>
                </div>
                {discount > 0 && <span className="bg-[#cbb17c] px-2 py-1 text-[9px] tracking-[1px] text-[#263f38] uppercase">{discount}% off</span>}
              </div>

              <p className="mb-3 text-[9px] tracking-[2px] text-[#717976] uppercase">Check-in · Check-out</p>
              <div className="mb-5 space-y-2">
                <div className="relative">
                  <CalendarDays size={14} className="pointer-events-none absolute top-3 left-3 text-[#a69b6c]" />
                  <input
                    type="date"
                    value={checkIn}
                    min={today}
                    onChange={event => {
                      setCheckIn(event.target.value);
                      if (checkOut && checkOut <= event.target.value) setCheckOut('');
                      setBookingNotice('');
                    }}
                    className="w-full border border-[#d5d2cc] bg-white py-2.5 pr-3 pl-9 text-xs outline-none focus:border-[#36554d]"
                    aria-label="Check-in date"
                  />
                </div>
                <div className="relative">
                  <CalendarDays size={14} className="pointer-events-none absolute top-3 left-3 text-[#a69b6c]" />
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn || today}
                    onChange={event => {
                      setCheckOut(event.target.value);
                      setBookingNotice('');
                    }}
                    className="w-full border border-[#d5d2cc] bg-white py-2.5 pr-3 pl-9 text-xs outline-none focus:border-[#36554d]"
                    aria-label="Check-out date"
                  />
                </div>
              </div>

              <p className="mb-3 text-[9px] tracking-[2px] text-[#717976] uppercase">Guests</p>
              <div className="mb-5 grid grid-cols-2 gap-3">
                <GuestCounter label="Adults" value={adults} min={1} max={room.maxAdults} onChange={setAdults} />
                <GuestCounter label="Children" value={children} min={0} max={room.maxChildren} onChange={setChildren} />
              </div>

              <p className="mb-5 text-[10px] leading-5 text-[#8a8783]">
                Good for {room.baseGuests} guests, up to {room.capacity}. Each extra guest is {money(room.extraGuestFee)} per night. Up to {room.maxChildren} children (2–11) sharing the beds may stay free.
              </p>

              <div className="mb-5 flex items-center justify-between border-y border-[#e6e2da] py-3">
                <span className="text-xs text-[#717976]">Total guests</span>
                <span className="text-xs font-semibold" aria-live="polite">{adults + children}</span>
              </div>

              {bookingNotice && <p role="alert" className="mb-3 bg-[#f6f6f3] px-3 py-2 text-[10px] leading-4 text-[#7a6332]">{bookingNotice}</p>}

              <button type="button" onClick={reserveRoom} className="mb-3 w-full bg-[#36554d] py-4 text-[10px] font-semibold tracking-[2px] text-white transition-colors hover:bg-[#29473e]">
                Reserve this room
              </button>
              <button type="button" onClick={onAddRoom} className="flex w-full items-center justify-center gap-2 border border-[#36554d] py-3 text-[10px] tracking-[1px] text-[#36554d] transition-colors hover:bg-[#f5f8f6]">
                <Plus size={13} />
                Add &amp; pick another room
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[9px] text-[#8a8783]">
                <Info size={11} />
                You won’t be charged yet · Pets stay free
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <Icon size={17} className="shrink-0 text-[#8f967e]" />
      <span className="text-[11px] text-[#5a5556]">{title}</span>
    </div>
  );
}

type GuestCounterProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

function GuestCounter({ label, value, min, max, onChange }: GuestCounterProps) {
  return (
    <div className="border border-[#d5d2cc] p-3">
      <p className="mb-3 text-[9px] tracking-[1.5px] text-[#717976] uppercase">{label}</p>
      <div className="flex items-center justify-between">
        <button type="button" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="text-[#5a5556] disabled:opacity-30" aria-label={`Decrease ${label}`}>
          <Minus size={13} />
        </button>
        <span className="text-xs font-medium" aria-live="polite">{value}</span>
        <button type="button" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className="text-[#5a5556] disabled:opacity-30" aria-label={`Increase ${label}`}>
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}
