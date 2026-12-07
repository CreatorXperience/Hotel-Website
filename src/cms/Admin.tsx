import { useEffect, useRef, useState, type ChangeEvent, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronDown,
  CreditCard,
  DoorOpen,
  Download,
  FileText,
  Image as ImageIcon,
  Images,
  Link2,
  LogIn,
  LogOut,
  MapPin,
  Megaphone,
  Navigation,
  PanelTop,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  Upload,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import AuthDialog from '../AuthDialog';
import { useAuth } from '../lib/auth';
import { storeImage } from '../lib/images';
import {
  bookingDateLabel,
  bookingDateTimeLabel,
  bookingGuestLine,
  bookingStatusLabel,
  bookingStayDates,
  confirmBookingPayment,
  deleteBooking,
  subscribeAllBookings,
  type Booking,
} from '../lib/bookings';
import {
  assetImages,
  assetUrl,
  defaultContent,
  galleryCategories,
  mergeContent,
  newId,
  useContent,
  type RoomRecord,
  type SiteContent,
  type SiteCopy,
} from './content';
import {
  materialIconOptions,
  roomAmenityIconMap,
  roomAmenityIconOptions,
  roomFeatureIconMap,
  roomFeatureIconOptions,
  type IconChoice,
} from './iconData';

const container = 'mx-auto w-full max-w-[1180px] px-5 sm:px-6';
const medium = "font-['Poppins:Medium']";
const button = `${medium} inline-flex min-h-10 items-center justify-center gap-2 rounded-[3px] px-3.5 py-2 text-[11px] leading-4 tracking-[0.6px] uppercase transition-colors`;
const primaryButton = `${button} bg-[#36554d] text-white hover:bg-[#2c473f] disabled:cursor-not-allowed disabled:opacity-50`;
const outlineButton = `${button} border border-[#cfcbc2] bg-white text-[#36554d] hover:bg-[#f4f3ee]`;
const dangerButton = `${button} border border-[#e5cec9] bg-white text-[#9a3d33] hover:bg-[#fbf3f2]`;
const labelStyle = `${medium} block text-[11px] leading-[15px] tracking-[0.6px] text-[#4b4748]`;
const hintStyle = 'mt-1 block text-[11px] leading-4 text-[#8a8783]';
const fieldClass = 'mt-1.5 block w-full min-h-[42px] rounded-[3px] border border-[#d8d4cc] bg-white px-3 py-2 text-[13px] text-[#2f2b2c] outline-none placeholder:text-[#aaa49b] focus:border-[#36554d] focus:ring-2 focus:ring-[#36554d]/15';

const peso = (value: number) => `₱${value.toLocaleString('en-PH')}`;

type SectionKey =
  | 'site'
  | 'nav'
  | 'homeHero'
  | 'pageHeroes'
  | 'wings'
  | 'rooms'
  | 'roomPage'
  | 'dining'
  | 'facilities'
  | 'attractions'
  | 'dayTour'
  | 'events'
  | 'gallery'
  | 'offers'
  | 'promo'
  | 'payments'
  | 'bookings'
  | 'paymentRecords'
  | 'copy';

type SectionDef = { key: SectionKey; label: string; description: string; icon: LucideIcon };
type SectionGroup = { title: string; items: SectionDef[] };

const sectionGroups: SectionGroup[] = [
  {
    title: 'Start here',
    items: [
      { key: 'site', label: 'Hotel details', description: 'Your contact details, check-in times and footer wording.', icon: Building2 },
      { key: 'nav', label: 'Menu links', description: 'The links visitors use to move around the website.', icon: Navigation },
    ],
  },
  {
    title: 'Home page',
    items: [
      { key: 'homeHero', label: 'Home page slides', description: 'The large photos and messages at the top of the home page.', icon: Images },
      { key: 'pageHeroes', label: 'Page banners', description: 'The large photo and title at the top of each other page.', icon: PanelTop },
      { key: 'copy', label: 'Website wording', description: 'Headings, introductions and button text used across the site.', icon: FileText },
    ],
  },
  {
    title: 'Rooms & wings',
    items: [
      { key: 'wings', label: 'The two wings', description: 'The Garden Wing and Forest Wing introductions.', icon: DoorOpen },
      { key: 'rooms', label: 'Rooms & suites', description: 'Room photos, prices, amenities and details.', icon: BedDouble },
      { key: 'roomPage', label: 'Room details page', description: 'Amenities and information shown on every room page.', icon: BedDouble },
    ],
  },
  {
    title: 'Dining & things to do',
    items: [
      { key: 'dining', label: 'Restaurants & bars', description: 'Where guests can eat and drink at both wings.', icon: UtensilsCrossed },
      { key: 'facilities', label: 'Hotel facilities', description: 'Playground, pets, shop, parking and other services.', icon: Sparkles },
      { key: 'attractions', label: 'Places nearby', description: 'Golf, trails and things to do around Camp John Hay.', icon: MapPin },
      { key: 'dayTour', label: 'Day tour', description: 'Day tour prices, steps and pet note.', icon: Sun },
    ],
  },
  {
    title: 'Events & promotions',
    items: [
      { key: 'events', label: 'Meetings & events', description: 'Event photos and your planning steps.', icon: CalendarDays },
      { key: 'gallery', label: 'Photo gallery', description: 'Upload photos or add them from a link.', icon: Images },
      { key: 'offers', label: 'Special offers', description: 'Create offer cards and the direct-booking benefits list.', icon: Tag },
      { key: 'promo', label: 'Welcome popup', description: 'The small offer popup shown when visitors scroll.', icon: Megaphone },
    ],
  },
  {
    title: 'Bookings & payments',
    items: [
      { key: 'bookings', label: 'Bookings', description: 'See paid and pending stays and day tours from your guests.', icon: CalendarCheck },
      { key: 'paymentRecords', label: 'Payments', description: 'See who paid, receipt uploads, payment dates, and confirm payments.', icon: CreditCard },
      { key: 'payments', label: 'Payment settings', description: 'Choose full/half payment, bank accounts, and the payment countdown.', icon: CreditCard },
    ],
  },
];

const allSections = sectionGroups.flatMap(group => group.items);

const pageHeroLabels: Record<string, string> = {
  allrooms: 'Room and suites page',
  dining: 'Dining page',
  events: 'Meetings & events page',
  contact: 'Contact page',
  garden: 'Garden Wing page',
  forest: 'Forest Wing page',
  facilities: 'Facilities page',
  attractions: 'Attractions page',
  gallery: 'Gallery page',
  offers: 'Offers page',
};

function Brand({ dark = false }: { dark?: boolean }) {
  return <span className={`${medium} leading-5 tracking-[1.6px] transition-colors duration-300 ${dark ? 'text-[#2f2b2c]' : 'text-white'}`}><span className="block text-[16px]">JOHN HAY</span><span className={`block text-[11px] leading-[14px] tracking-[1px] transition-colors duration-300 ${dark ? 'text-[#7a6332]' : 'text-[#f0dfb8]'}`}>HOTELS</span></span>;
}

function MaterialIcon({ name, size = 24 }: { name: string; size?: number }) {
  return <span aria-hidden="true" className="leading-none" style={{ fontFamily: "'Material Symbols Outlined'", fontSize: `${size}px` }}>{name}</span>;
}

type IconKind = 'amenity' | 'feature' | 'material';

function ChoiceIcon({ name, kind, size = 24 }: { name: string; kind: IconKind; size?: number }) {
  const Comp = kind === 'amenity'
    ? roomAmenityIconMap[name] ?? Wifi
    : kind === 'feature'
      ? roomFeatureIconMap[name] ?? Sparkles
      : null;
  if (Comp) return <Comp aria-hidden="true" size={size} strokeWidth={1.6} />;
  const known = materialIconOptions.some(option => option.value === name);
  return <MaterialIcon name={known ? name : 'check'} size={size} />;
}

function FieldControl({ value, onChange, placeholder, rows, type = 'text' }: { value: string; onChange: (value: string) => void; placeholder?: string; rows?: number; type?: string }) {
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value);
  if (rows) return <textarea value={value} onChange={handleChange} placeholder={placeholder} rows={rows} className={fieldClass} />;
  return <input type={type} value={value} onChange={handleChange} placeholder={placeholder} className={fieldClass} />;
}

function SelectControl({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: { label: string; value: string }[] }) {
  return <select value={value} onChange={event => onChange(event.target.value)} className={fieldClass}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select>;
}

function BoolControl({ value, onChange, label, description }: { value: boolean; onChange: (value: boolean) => void; label: string; description?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[3px] border border-[#e4e0d9] bg-white p-3">
      <input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[#36554d]" />
      <span className="min-w-0"><span className="block text-[13px] leading-5 text-[#2f2b2c]">{label}</span>{description && <span className="block text-[11px] leading-4 text-[#8a8783]">{description}</span>}</span>
    </label>
  );
}

function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return <div className={className}><span className={labelStyle}>{label}</span>{children}{hint && <span className={hintStyle}>{hint}</span>}</div>;
}

function EditorCard({ title, description, children, actions }: { title: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eeebe5] px-5 py-4">
        <div className="min-w-0"><h2 className={`${medium} text-[14px] leading-5 text-[#2f2b2c]`}>{title}</h2>{description && <p className="mt-0.5 text-[12px] leading-5 text-[#8a8783]">{description}</p>}</div>
        {actions}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

function ItemCard({ title, onRemove, children }: { title: string; onRemove: () => void; children: ReactNode }) {
  return (
    <article className="overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-[#fbfaf7]">
      <header className="flex items-center justify-between gap-3 border-b border-[#eeebe5] px-4 py-2.5">
        <span className={`${medium} truncate text-[10px] tracking-[0.8px] text-[#7a6332] uppercase`}>{title}</span>
        <button type="button" onClick={onRemove} aria-label="Remove this item" title="Remove" className="flex size-8 shrink-0 items-center justify-center rounded text-[#b6b0a6] transition-colors hover:bg-[#f5e9e7] hover:text-[#9a3d33]"><Trash2 size={15} /></button>
      </header>
      <div className="space-y-4 p-4">{children}</div>
    </article>
  );
}

function SubHeading({ children }: { children: ReactNode }) {
  return <p className={`${medium} mb-3 text-[10px] tracking-[1px] text-[#a08a55] uppercase`}>{children}</p>;
}

function Modal({ title, description, onClose, children, footer }: { title: string; description?: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = previous; };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[10px] bg-white shadow-2xl sm:rounded-[8px]">
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[#eeebe5] px-5 py-4">
          <div className="min-w-0"><h2 className={`${medium} text-[16px] leading-6 text-[#2f2b2c]`}>{title}</h2>{description && <p className="mt-1 text-[12px] leading-5 text-[#8a8783]">{description}</p>}</div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex size-9 shrink-0 items-center justify-center rounded text-[#8a8783] transition-colors hover:bg-[#f4f3ee] hover:text-[#2f2b2c]"><X size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <footer className="shrink-0 border-t border-[#eeebe5] bg-[#fbfaf7] px-5 py-4">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

function IconPicker({ value, onChange, options, kind, title = 'Choose an icon' }: { value: string; onChange: (value: string) => void; options: IconChoice[]; kind: IconKind; title?: string }) {
  const [open, setOpen] = useState(false);
  const current = options.find(option => option.value === value);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mt-1.5 flex min-h-[52px] w-full items-center gap-3 rounded-[3px] border border-[#d8d4cc] bg-white px-3 py-2 text-left transition-colors hover:border-[#36554d]">
        <span className="flex size-9 shrink-0 items-center justify-center rounded bg-[#f4f3ee] text-[#36554d]"><ChoiceIcon name={value} kind={kind} size={19} /></span>
        <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-[#2f2b2c]">{current?.label ?? 'Choose an icon'}</span><span className="block text-[11px] text-[#8a8783]">Click to change</span></span>
        <ChevronDown size={16} className="shrink-0 text-[#8a8783]" />
      </button>
      {open && (
        <Modal title={title} description="Pick the picture that best matches this item." onClose={() => setOpen(false)}>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {options.map(option => {
              const active = option.value === value;
              return (
                <button key={option.value} type="button" onClick={() => { onChange(option.value); setOpen(false); }} className={`flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-lg border px-2 py-3 text-center transition-colors ${active ? 'border-[#36554d] bg-[#eef2ee] text-[#36554d]' : 'border-[#e3e0d9] bg-white text-[#4b4748] hover:border-[#36554d] hover:bg-[#f7f7f4]'}`}>
                  <span className="flex size-10 items-center justify-center"><ChoiceIcon name={option.value} kind={kind} size={24} /></span>
                  <span className="text-[11px] leading-4">{option.label}</span>
                </button>
              );
            })}
          </div>
        </Modal>
      )}
    </>
  );
}

function PhotoLibrary({ onClose, onSelect, multiple = false }: { onClose: () => void; onSelect: (file: string) => void; multiple?: boolean }) {
  return (
    <Modal
      title="Choose a photo from the library"
      description="These photos are already included with the website."
      onClose={onClose}
      footer={multiple ? <div className="flex justify-end"><button type="button" onClick={onClose} className={primaryButton}>Done</button></div> : undefined}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {assetImages.map((file, index) => (
          <button key={file} type="button" onClick={() => onSelect(file)} className="group overflow-hidden rounded-md border border-[#e3e0d9] bg-white text-left transition-colors hover:border-[#36554d]">
            <img src={assetUrl(file)} alt="" className="aspect-[4/3] w-full object-cover" />
            <span className="block px-2 py-2 text-[11px] text-[#5a5556]">Website photo {index + 1}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

function ImageField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      onChange(await storeImage(file));
    } catch {
      setError('That photo could not be read. Please choose a JPG, PNG or WebP image.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  const useLink = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    onChange(trimmed);
    setUrl('');
  };

  return (
    <div className="mt-1.5 space-y-3">
      <div className="flex flex-wrap items-start gap-3">
        <div className="relative h-[92px] w-[124px] shrink-0 overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-[#f7f5f0]">
          {value ? <img src={assetUrl(value)} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full flex-col items-center justify-center gap-1 text-[#a39e97]"><ImageIcon size={20} /><span className="text-[10px]">No photo</span></span>}
        </div>
        <div className="flex min-w-[160px] flex-1 flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={outlineButton}><Upload size={14} />{busy ? 'Adding…' : 'Upload photo'}</button>
          <button type="button" onClick={() => setLibraryOpen(true)} className={outlineButton}><Images size={14} />Choose from library</button>
          {value && <button type="button" onClick={() => onChange('')} className={dangerButton}>Remove</button>}
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={url} onChange={event => setUrl(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); useLink(); } }} placeholder="Or paste an image link (https://…)" className={fieldClass} />
        <button type="button" onClick={useLink} disabled={!url.trim()} className={`${outlineButton} shrink-0`}><Link2 size={14} />Use link</button>
      </div>
      {error && <p role="alert" className="text-[11px] leading-4 text-[#9a3d33]">{error}</p>}
      <input ref={fileRef} type="file" accept="image/*" onChange={upload} className="hidden" aria-label="Upload a photo" />
      {libraryOpen && <PhotoLibrary onClose={() => setLibraryOpen(false)} onSelect={file => { onChange(file); setLibraryOpen(false); }} />}
    </div>
  );
}

function MultiImageField({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      const photos = await Promise.all(files.map(file => storeImage(file)));
      onChange([...value, ...photos]);
    } catch {
      setError('One of those photos could not be read. Please choose JPG, PNG or WebP images.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  const addLink = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    onChange([...value, trimmed]);
    setUrl('');
  };

  return (
    <div className="mt-1.5 space-y-3">
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          {value.map((photo, index) => (
            <div key={`${photo}-${index}`} className="group relative h-[92px] w-[116px] overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-[#f7f5f0]">
              <img src={assetUrl(photo)} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove photo ${index + 1}`} className="absolute top-1.5 right-1.5 flex size-7 items-center justify-center rounded-full bg-black/60 text-white opacity-90 transition-colors hover:bg-[#9a3d33]"><X size={13} /></button>
            </div>
          ))}
        </div>
      ) : <p className="text-[12px] leading-5 text-[#8a8783]">No photos added yet.</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={outlineButton}><Upload size={14} />{busy ? 'Adding…' : 'Upload photos'}</button>
        <button type="button" onClick={() => setLibraryOpen(true)} className={outlineButton}><Images size={14} />Add from library</button>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input value={url} onChange={event => setUrl(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addLink(); } }} placeholder="Or paste an image link (https://…)" className={fieldClass} />
        <button type="button" onClick={addLink} disabled={!url.trim()} className={`${outlineButton} shrink-0`}><Link2 size={14} />Add link</button>
      </div>
      {error && <p role="alert" className="text-[11px] leading-4 text-[#9a3d33]">{error}</p>}
      <input ref={fileRef} type="file" accept="image/*" multiple onChange={upload} className="hidden" aria-label="Upload photos" />
      {libraryOpen && <PhotoLibrary multiple onClose={() => setLibraryOpen(false)} onSelect={file => onChange([...value, file])} />}
    </div>
  );
}

function ArrayEditor<T extends { id: string }>({ items, onItemsChange, renderItem, emptyLabel, addLabel, createItem }: { items: T[]; onItemsChange: (items: T[]) => void; renderItem: (item: T, index: number) => ReactElement; emptyLabel: string; addLabel: string; createItem: () => T }) {
  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-[#d8d4cc] bg-[#fbfaf7] px-5 py-8 text-center"><p className="text-[12px] text-[#8a8783]">{emptyLabel}</p></div>
      ) : items.map((item, index) => renderItem(item, index))}
      <button type="button" onClick={() => onItemsChange([...items, createItem()])} className={outlineButton}><Plus size={14} />{addLabel}</button>
    </div>
  );
}

function AdminPanel() {
  const { content, update, saveState, saveError } = useContent();
  const { user, signOutUser } = useAuth();
  const [section, setSection] = useState<SectionKey>('site');

  const saveLabel = saveState === 'saving'
    ? 'Saving changes…'
    : saveState === 'error'
      ? 'Changes not saved'
      : saveState === 'locked'
        ? 'Admin sign-in required'
        : 'Saved to Firestore';

  const currentSection = allSections.find(item => item.key === section) ?? allSections[0];
  const currentGroup = sectionGroups.find(group => group.items.some(item => item.key === section))?.title ?? '';

  const setSite = (key: keyof SiteContent['site'], value: string) => {
    update(draft => { draft.site[key] = value; });
  };

  const setCopy = <K extends keyof SiteCopy>(key: K, value: SiteCopy[K]) => {
    update(draft => { draft.copy[key] = value; });
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-[#f5f5f3] text-[#2f2b2c]">
      <header className="sticky top-0 z-20 border-b border-[#e0ddd6] bg-white/95 backdrop-blur">
        <div className={`${container} flex flex-wrap items-center justify-between gap-3 py-3.5`}>
          <div className="flex items-center gap-3"><Brand dark /><span className={`${medium} text-[12px] tracking-[0.8px] text-[#7a6332] uppercase`}>Website manager</span></div>
          <div className="flex flex-wrap items-center gap-2">
            <span title={saveError} className={`hidden items-center gap-1.5 text-[11px] sm:flex ${saveState === 'error' ? 'text-[#9a3d33]' : 'text-[#5a5556]'}`}>
              {saveState === 'error' ? <ShieldAlert size={14} /> : <Check size={14} className={saveState === 'saving' ? 'text-[#a08a55]' : 'text-[#36554d]'} />}
              {saveLabel}
            </span>
            {user?.email && <span className="hidden max-w-[180px] truncate text-[11px] text-[#8a8783] lg:block">{user.email}</span>}
            <a href="#home" className={outlineButton}>View website</a>
            <button type="button" onClick={() => { void signOutUser(); }} className={outlineButton}><LogOut size={14} /><span className="hidden sm:inline">Sign out</span></button>
          </div>
        </div>
      </header>

      <div className={`${container} py-6 md:py-9`}>
        <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-9">
          <aside className="min-w-0">
            <div className="lg:hidden">
              <label htmlFor="admin-section" className={labelStyle}>Choose what to edit</label>
              <select id="admin-section" value={section} onChange={event => setSection(event.target.value as SectionKey)} className={fieldClass}>
                {sectionGroups.map(group => <optgroup key={group.title} label={group.title}>{group.items.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</optgroup>)}
              </select>
            </div>
            <nav aria-label="Sections" className="hidden lg:sticky lg:top-24 lg:block lg:space-y-5">
              {sectionGroups.map(group => (
                <div key={group.title}>
                  <p className={`${medium} mb-2 px-2 text-[9px] tracking-[1.2px] text-[#a39e97] uppercase`}>{group.title}</p>
                  <div className="space-y-1">
                    {group.items.map(item => {
                      const ItemIcon = item.icon;
                      const active = section === item.key;
                      return <button key={item.key} type="button" onClick={() => setSection(item.key)} className={`flex w-full items-center gap-2.5 rounded-[3px] px-2.5 py-2 text-left text-[12px] transition-colors ${active ? 'bg-[#36554d] text-white' : 'text-[#4b4748] hover:bg-[#ecebe6]'}`}><ItemIcon size={15} className={active ? 'text-[#f0dfb8]' : 'text-[#8f8a81]'} /><span className="min-w-0 truncate">{item.label}</span></button>;
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>

          <main className="min-w-0 space-y-5">
            <div className="space-y-1">
              <p className={`${medium} text-[10px] tracking-[1px] text-[#a08a55] uppercase`}>{currentGroup}</p>
              <h1 className="text-[24px] leading-8 tracking-[0.3px] md:text-[28px] md:leading-9">{currentSection.label}</h1>
              <p className="max-w-2xl text-[12px] leading-5 text-[#8a8783]">{currentSection.description} Changes appear on the website immediately.</p>
            </div>
            {section === 'site' && <SiteEditor content={content.site} setSite={setSite} />}
            {section === 'nav' && <NavEditor content={content} update={update} />}
            {section === 'homeHero' && <HeroEditor slides={content.homeHero} setSlides={slides => update(draft => { draft.homeHero = slides; })} />}
            {section === 'pageHeroes' && <PageHeroEditor heroes={content.pageHeroes} setHeroes={heroes => update(draft => { draft.pageHeroes = heroes; })} />}
            {section === 'wings' && <WingsEditor wings={content.wings} setWings={wings => update(draft => { draft.wings = wings; })} />}
            {section === 'rooms' && <RoomsEditor rooms={content.rooms} setRooms={rooms => update(draft => { draft.rooms = rooms; })} />}
            {section === 'dining' && <DiningEditor dining={content.dining} setDining={dining => update(draft => { draft.dining = dining; })} />}
            {section === 'facilities' && <FacilitiesEditor facilities={content.facilities} setFacilities={facilities => update(draft => { draft.facilities = facilities; })} />}
            {section === 'attractions' && <AttractionsEditor attractions={content.attractions} setAttractions={attractions => update(draft => { draft.attractions = attractions; })} />}
            {section === 'events' && <EventsEditor events={content.events} setEvents={events => update(draft => { draft.events = events; })} />}
            {section === 'gallery' && <GalleryEditor photos={content.gallery} setPhotos={photos => update(draft => { draft.gallery = photos; })} />}
            {section === 'offers' && <OffersEditor offers={content.offers} setOffers={offers => update(draft => { draft.offers = offers; })} />}
            {section === 'promo' && <PromoEditor promo={content.promo} setPromo={promo => update(draft => { draft.promo = promo; })} />}
            {section === 'payments' && <PaymentsEditor payments={content.payments} setPayments={payments => update(draft => { draft.payments = payments; })} />}
            {section === 'bookings' && <BookingsManager />}
            {section === 'paymentRecords' && <PaymentsManager />}
            {section === 'roomPage' && <RoomPageEditor roomPage={content.roomPage} setRoomPage={roomPage => update(draft => { draft.roomPage = roomPage; })} />}
            {section === 'dayTour' && <DayTourEditor dayTour={content.dayTour} setDayTour={dayTour => update(draft => { draft.dayTour = dayTour; })} />}
            {section === 'copy' && <CopyEditor copy={content.copy} setCopy={setCopy} wings={content.wings} setWings={wings => update(draft => { draft.wings = wings; })} dining={content.dining} setDining={dining => update(draft => { draft.dining = dining; })} />}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const { user, loading, isAdmin, adminLoading, signOutUser } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  const shell = (children: ReactNode) => (
    <div className="min-h-dvh bg-[#f5f5f3] text-[#2f2b2c]">
      <header className="border-b border-[#e0ddd6] bg-white">
        <div className={`${container} flex flex-wrap items-center justify-between gap-3 py-4`}>
          <div className="flex items-center gap-3"><Brand dark /><span className={`${medium} text-[12px] tracking-[0.8px] text-[#7a6332] uppercase`}>Website manager</span></div>
          <a href="#home" className={outlineButton}>View website</a>
        </div>
      </header>
      <div className={`${container} flex min-h-[70dvh] items-center justify-center py-10`}>{children}</div>
    </div>
  );

  if (loading || (user && adminLoading)) {
    return shell(<p className="text-[13px] text-[#5a5556]">Checking your access…</p>);
  }

  if (!user) {
    return (
      <>
        {shell(
          <div className="w-full max-w-md space-y-5 border border-[#d8d4cc] bg-white p-6 text-center md:p-8">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#eef2ee] text-[#36554d]"><LogIn size={20} /></span>
            <div className="space-y-2">
              <p className={`${medium} text-[10px] tracking-[1.3px] text-[#7a6332] uppercase`}>Content editor</p>
              <h1 className="text-[24px] leading-8">Sign in to manage the website</h1>
              <p className="text-[12px] leading-5 text-[#8a8783]">Only the hotel’s seeded admin account can edit content, manage photos or see bookings. Account creation is disabled here.</p>
            </div>
            <button type="button" onClick={() => setAuthOpen(true)} className={`${primaryButton} w-full`}><LogIn size={15} />Admin sign in</button>
            <p className="text-[11px] leading-4 text-[#a39e97]">Use the admin account created by the seed script. While Firebase is disconnected, use the preview admin account in FIREBASE_SETUP.md.</p>
          </div>,
        )}
        <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} adminSignIn title="Content editor sign-in" message="Sign in with the hotel’s seeded admin account. Account creation is disabled here." />
      </>
    );
  }

  if (!isAdmin) {
    return shell(
      <div className="w-full max-w-md space-y-5 border border-[#d8d4cc] bg-white p-6 text-center md:p-8">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#fbf3f2] text-[#9a3d33]"><ShieldAlert size={20} /></span>
        <div className="space-y-2">
          <p className={`${medium} text-[10px] tracking-[1.3px] text-[#7a6332] uppercase`}>Account signed in</p>
          <h1 className="text-[24px] leading-8">This account does not have editor access</h1>
          <p className="text-[12px] leading-5 text-[#8a8783]">You are signed in as <span className="break-all text-[#2f2b2c]">{user.email}</span>. This account is not on the editor list, so it cannot change the website. Sign out and use the seeded admin account, or ask the owner to add this ID.</p>
          <div className="mt-1 rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-3 text-left">
            <p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Editor setup: account ID</p>
            <code className="mt-1 block break-all text-[11px] leading-4 text-[#2f2b2c]">{user.uid}</code>
            <p className="mt-2 text-[10px] leading-4 text-[#8a8783]">In Firebase, open Firestore → <strong>admins</strong> → add a document with this ID, then reload this page.</p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={() => { void signOutUser(); }} className={`${primaryButton} w-full`}><LogOut size={15} />Sign out</button>
          <a href="#home" className={`${outlineButton} w-full`}>Back to the website</a>
        </div>
      </div>,
    );
  }

  return <AdminPanel />;
}

// ----- editors -----

function SiteEditor({ content: site, setSite }: { content: SiteContent['site']; setSite: (key: keyof SiteContent['site'], value: string) => void }) {
  return (
    <div className="space-y-5">
      <EditorCard title="Contact details" description="Used on the contact page, in the footer and in booking emails.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Reservations email" hint="Booking and contact buttons use this address."><FieldControl value={site.email} onChange={value => setSite('email', value)} placeholder="reservations@johnhay-hotels.com" /></Field>
          <Field label="Check-in time"><FieldControl value={site.checkIn} onChange={value => setSite('checkIn', value)} /></Field>
          <Field label="Check-out time"><FieldControl value={site.checkOut} onChange={value => setSite('checkOut', value)} /></Field>
          <Field label="Full address" className="md:col-span-2"><FieldControl value={site.address} onChange={value => setSite('address', value)} rows={2} /></Field>
          <Field label="Short address (for phones)" hint="A shorter version for small screens."><FieldControl value={site.addressShort} onChange={value => setSite('addressShort', value)} /></Field>
        </div>
      </EditorCard>
      <EditorCard title="Footer wording" description="The small print and link labels at the bottom of every page.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Footer tagline"><FieldControl value={site.footerSubtitle} onChange={value => setSite('footerSubtitle', value)} /></Field>
          <Field label="Social media heading"><FieldControl value={site.footerSocialHeading} onChange={value => setSite('footerSocialHeading', value)} /></Field>
          <Field label="Social media note"><FieldControl value={site.socialNote} onChange={value => setSite('socialNote', value)} rows={2} /></Field>
          <Field label="Explore heading"><FieldControl value={site.footerExploreHeading} onChange={value => setSite('footerExploreHeading', value)} /></Field>
          <Field label="Contact heading"><FieldControl value={site.footerContactHeading} onChange={value => setSite('footerContactHeading', value)} /></Field>
          <Field label="Find booking link text"><FieldControl value={site.findBookingLabel} onChange={value => setSite('findBookingLabel', value)} /></Field>
        </div>
      </EditorCard>
    </div>
  );
}

function NavEditor({ content, update }: { content: SiteContent; update: (mutate: (draft: SiteContent) => void) => void }) {
  return (
    <EditorCard title="Menu links" description="These appear in the top navigation and in the footer.">
      <ArrayEditor
        items={content.nav}
        createItem={() => ({ id: newId('nav'), label: 'New link', href: '#home' })}
        onItemsChange={items => update(draft => { draft.nav = items; })}
        renderItem={(item, index) => (
          <ItemCard key={item.id} title={`Link ${index + 1}`} onRemove={() => update(draft => { draft.nav = draft.nav.filter((_, itemIndex) => itemIndex !== index); })}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Link text"><FieldControl value={item.label} onChange={value => { const next = [...content.nav]; next[index].label = value; update(draft => { draft.nav = next; }); }} /></Field>
              <Field label="Link address" hint="Use #garden for a page on this website, or a full web address."><FieldControl value={item.href} onChange={value => { const next = [...content.nav]; next[index].href = value; update(draft => { draft.nav = next; }); }} /></Field>
            </div>
          </ItemCard>
        )}
        emptyLabel="No menu links yet."
        addLabel="Add menu link"
      />
    </EditorCard>
  );
}

function HeroEditor({ slides, setSlides }: { slides: SiteContent['homeHero']; setSlides: (slides: SiteContent['homeHero']) => void }) {
  return (
    <EditorCard title="Home page slides" description="These photos rotate at the top of the home page. The first slide is shown first.">
      <div className="space-y-4">
        {slides.map((slide, index) => (
          <ItemCard key={slide.id} title={`Slide ${index + 1}`} onRemove={() => setSlides(slides.filter((_, itemIndex) => itemIndex !== index))}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Background photo" className="md:row-span-2"><ImageField value={slide.image} onChange={value => { const next = [...slides]; next[index].image = value; setSlides(next); }} /></Field>
              <Field label="Small heading"><FieldControl value={slide.eyebrow} onChange={value => { const next = [...slides]; next[index].eyebrow = value; setSlides(next); }} /></Field>
              <Field label="Headline"><FieldControl value={slide.title} onChange={value => { const next = [...slides]; next[index].title = value; setSlides(next); }} /></Field>
              <Field label="Short message" className="md:col-span-2"><FieldControl value={slide.description} onChange={value => { const next = [...slides]; next[index].description = value; setSlides(next); }} rows={3} /></Field>
              <Field label="Button text"><FieldControl value={slide.ctaLabel} onChange={value => { const next = [...slides]; next[index].ctaLabel = value; setSlides(next); }} /></Field>
              <Field label="Button link" hint="For example #garden or #reservations."><FieldControl value={slide.ctaHref} onChange={value => { const next = [...slides]; next[index].ctaHref = value; setSlides(next); }} /></Field>
            </div>
          </ItemCard>
        ))}
        <button type="button" onClick={() => setSlides([...slides, { id: newId('slide'), image: '36051.png', eyebrow: '', title: 'New slide', description: '', ctaLabel: '', ctaHref: '#home' }])} className={outlineButton}><Plus size={14} />Add slide</button>
      </div>
    </EditorCard>
  );
}

function PageHeroEditor({ heroes, setHeroes }: { heroes: SiteContent['pageHeroes']; setHeroes: (heroes: SiteContent['pageHeroes']) => void }) {
  return (
    <EditorCard title="Page banners" description="The large photo and title at the top of each page.">
      <div className="grid gap-4 md:grid-cols-2">
        {Object.entries(heroes).map(([page, hero]) => (
          <ItemCard key={page} title={pageHeroLabels[page] ?? page} onRemove={() => {}}>
            <Field label="Banner photo"><ImageField value={hero.image} onChange={value => { const next = { ...heroes }; next[page] = { ...hero, image: value }; setHeroes(next); }} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Small heading"><FieldControl value={hero.eyebrow} onChange={value => { const next = { ...heroes }; next[page] = { ...hero, eyebrow: value }; setHeroes(next); }} /></Field>
              <Field label="Page title"><FieldControl value={hero.title} onChange={value => { const next = { ...heroes }; next[page] = { ...hero, title: value }; setHeroes(next); }} /></Field>
            </div>
            <Field label="Intro text"><FieldControl value={hero.subtitle} onChange={value => { const next = { ...heroes }; next[page] = { ...hero, subtitle: value }; setHeroes(next); }} rows={3} /></Field>
          </ItemCard>
        ))}
      </div>
    </EditorCard>
  );
}

function WingsEditor({ wings, setWings }: { wings: SiteContent['wings']; setWings: (wings: SiteContent['wings']) => void }) {
  return (
    <div className="space-y-5">
      {(['garden', 'forest'] as const).map(wing => (
        <EditorCard key={wing} title={wings[wing].label} description="Used on the home page and on this wing's own page.">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Main photo"><ImageField value={wings[wing].image} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], image: value }; setWings(next); }} /></Field>
            <div className="space-y-4">
              <Field label="Small heading"><FieldControl value={wings[wing].eyebrow} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], eyebrow: value }; setWings(next); }} /></Field>
              <Field label="Home page title"><FieldControl value={wings[wing].homeHeading} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], homeHeading: value }; setWings(next); }} /></Field>
            </div>
            <Field label="Description for the home page"><FieldControl value={wings[wing].description} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], description: value }; setWings(next); }} rows={4} /></Field>
            <Field label="Shorter description for phones"><FieldControl value={wings[wing].shortDescription} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], shortDescription: value }; setWings(next); }} rows={4} /></Field>
          </div>
          <div className="mt-5 border-t border-[#eeebe5] pt-5">
            <SubHeading>This wing's page introduction</SubHeading>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Small heading"><FieldControl value={wings[wing].introEyebrow} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], introEyebrow: value }; setWings(next); }} /></Field>
              <Field label="Introduction title"><FieldControl value={wings[wing].introTitle} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], introTitle: value }; setWings(next); }} /></Field>
              <Field label="Introduction text"><FieldControl value={wings[wing].introBody} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], introBody: value }; setWings(next); }} rows={4} /></Field>
              <Field label="Introduction text for phones"><FieldControl value={wings[wing].introBodyMobile} onChange={value => { const next = { ...wings }; next[wing] = { ...wings[wing], introBodyMobile: value }; setWings(next); }} rows={4} /></Field>
            </div>
          </div>
        </EditorCard>
      ))}
    </div>
  );
}

function createRoom(): RoomRecord {
  return {
    id: newId('room'),
    title: 'New room',
    wing: 'garden',
    file: '36051.png',
    meta: '',
    text: '',
    mobile: '',
    guests: 2,
    originalPrice: '₱0',
    price: '₱0',
    discount: '',
    amenities: [],
    gallery: [],
    priceValue: 0,
    originalPriceValue: 0,
    capacity: 2,
    baseGuests: 2,
    maxAdults: 2,
    maxChildren: 0,
    extraGuestFee: 0,
    size: '',
    bed: '',
    view: '',
    detailDescription: '',
  };
}

function AmenityPickerModal({ existing, onClose, onAdd }: { existing: string[]; onClose: () => void; onAdd: (items: { name: string; icon: string }[]) => void }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState('');
  const visible = roomAmenityIconOptions.filter(option => option.label.toLowerCase().includes(query.trim().toLowerCase()));
  const selectedCount = selected.length + (custom.trim() ? 1 : 0);
  const toggle = (value: string) => setSelected(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]);

  const add = () => {
    const items = roomAmenityIconOptions.filter(option => selected.includes(option.value)).map(option => ({ name: option.label, icon: option.value }));
    if (custom.trim()) items.push({ name: custom.trim(), icon: 'sparkles' });
    onAdd(items);
  };

  return (
    <Modal
      title="Which amenities should we add?"
      description="Tick everything that applies to this room, then add them below."
      onClose={onClose}
      footer={<div className="flex flex-wrap items-center justify-between gap-3"><span className="text-[12px] text-[#8a8783]">{selectedCount} selected</span><div className="flex gap-2"><button type="button" onClick={onClose} className={outlineButton}>Cancel</button><button type="button" onClick={add} disabled={selectedCount === 0} className={primaryButton}><Check size={14} />Add amenities</button></div></div>}
    >
      <div className="space-y-4">
        <div className="relative">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#a39e97]" />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search amenities, for example Wi-Fi, shower or parking" className={`${fieldClass} pr-3 pl-9`} />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {visible.map(option => {
            const active = selected.includes(option.value);
            const already = existing.some(name => name.toLowerCase() === option.label.toLowerCase());
            return (
              <button key={option.value} type="button" onClick={() => toggle(option.value)} className={`flex min-h-[68px] items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${active ? 'border-[#36554d] bg-[#eef2ee]' : 'border-[#e3e0d9] bg-white hover:border-[#36554d]'}`}>
                <span className={`flex size-9 shrink-0 items-center justify-center rounded ${active ? 'bg-[#36554d] text-white' : 'bg-[#f4f3ee] text-[#36554d]'}`}><ChoiceIcon name={option.value} kind="amenity" size={18} /></span>
                <span className="min-w-0 flex-1"><span className="block text-[12px] leading-4 text-[#2f2b2c]">{option.label}</span>{already && <span className="block text-[10px] text-[#8a8783]">Already added</span>}</span>
                {active && <Check size={16} className="shrink-0 text-[#36554d]" />}
              </button>
            );
          })}
          {visible.length === 0 && <p className="col-span-full rounded border border-dashed border-[#d8d4cc] p-6 text-center text-[12px] text-[#8a8783]">No amenities match that search.</p>}
        </div>
        <Field label="Something else?" hint="Use this for an amenity that is not in the list above.">
          <FieldControl value={custom} onChange={setCustom} placeholder="For example: Balcony with a mountain view" />
        </Field>
      </div>
    </Modal>
  );
}

function RoomsEditor({ rooms, setRooms }: { rooms: SiteContent['rooms']; setRooms: (rooms: SiteContent['rooms']) => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [amenityOpen, setAmenityOpen] = useState(false);
  const amenityRef = useRef<HTMLDivElement>(null);
  const draft = editing ? rooms.find(room => room.id === editing) ?? null : null;

  const updateRoom = (id: string, patch: Partial<RoomRecord>) => setRooms(rooms.map(room => room.id === id ? { ...room, ...patch } : room));

  const addRoom = () => {
    const room = createRoom();
    setRooms([...rooms, room]);
    setEditing(room.id);
  };

  const addAmenities = (items: { name: string; icon: string }[]) => {
    if (!draft) return;
    const fresh = items
      .filter(item => !draft.amenities.some(amenity => amenity.name.toLowerCase() === item.name.toLowerCase()))
      .map(item => ({ id: newId('am'), name: item.name, icon: item.icon }));
    if (fresh.length) updateRoom(draft.id, { amenities: [...draft.amenities, ...fresh] });
    setAmenityOpen(false);
    window.setTimeout(() => amenityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
  };

  if (draft) {
    return (
      <div className="space-y-5">
        <EditorCard
          title={`Editing: ${draft.title || 'Room'}`}
          description="Everything here is shown on the room card and on the room's own page."
          actions={<button type="button" onClick={() => setEditing(null)} className={outlineButton}><Check size={14} />Done</button>}
        >
          <div className="space-y-6">
            <div>
              <SubHeading>The basics</SubHeading>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Room name"><FieldControl value={draft.title} onChange={value => updateRoom(draft.id, { title: value })} /></Field>
                <Field label="Which wing?"><SelectControl value={draft.wing} onChange={value => updateRoom(draft.id, { wing: value as RoomRecord['wing'] })} options={[{ label: 'Garden Wing', value: 'garden' }, { label: 'Forest Wing', value: 'forest' }]} /></Field>
                <Field label="Main photo"><ImageField value={draft.file} onChange={value => updateRoom(draft.id, { file: value })} /></Field>
                <Field label="Quick details" hint="A short line shown under the room name, for example Garden view · 36 sqm."><FieldControl value={draft.meta} onChange={value => updateRoom(draft.id, { meta: value })} /></Field>
              </div>
            </div>

            <div className="border-t border-[#eeebe5] pt-5">
              <SubHeading>Price per night</SubHeading>
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Sale price (₱)" hint="The price guests pay."><FieldControl type="number" value={String(draft.priceValue)} onChange={value => { const amount = Number(value) || 0; updateRoom(draft.id, { priceValue: amount, price: peso(amount) }); }} /></Field>
                <Field label="Regular price (₱)" hint="The crossed-out price, if there is one."><FieldControl type="number" value={String(draft.originalPriceValue)} onChange={value => { const amount = Number(value) || 0; updateRoom(draft.id, { originalPriceValue: amount, originalPrice: peso(amount) }); }} /></Field>
                <Field label="Discount badge" hint="Optional, for example 50% OFF."><FieldControl value={draft.discount} onChange={value => updateRoom(draft.id, { discount: value })} /></Field>
              </div>
            </div>

            <div className="border-t border-[#eeebe5] pt-5">
              <SubHeading>Room description</SubHeading>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Short description for the room card"><FieldControl value={draft.text} onChange={value => updateRoom(draft.id, { text: value })} rows={3} /></Field>
                <Field label="Short version for phones"><FieldControl value={draft.mobile} onChange={value => updateRoom(draft.id, { mobile: value })} rows={3} /></Field>
                <Field label="Full description for the room page" className="md:col-span-2"><FieldControl value={draft.detailDescription} onChange={value => updateRoom(draft.id, { detailDescription: value })} rows={4} /></Field>
                <Field label="Room size"><FieldControl value={draft.size} onChange={value => updateRoom(draft.id, { size: value })} /></Field>
                <Field label="Bed"><FieldControl value={draft.bed} onChange={value => updateRoom(draft.id, { bed: value })} /></Field>
                <Field label="View"><FieldControl value={draft.view} onChange={value => updateRoom(draft.id, { view: value })} /></Field>
              </div>
            </div>

            <div className="border-t border-[#eeebe5] pt-5">
              <SubHeading>Guests</SubHeading>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <Field label="Guests shown on the card"><FieldControl type="number" value={String(draft.guests)} onChange={value => updateRoom(draft.id, { guests: Number(value) || 0 })} /></Field>
                <Field label="Maximum guests"><FieldControl type="number" value={String(draft.capacity)} onChange={value => updateRoom(draft.id, { capacity: Number(value) || 0 })} /></Field>
                <Field label="Guests included in the price"><FieldControl type="number" value={String(draft.baseGuests)} onChange={value => updateRoom(draft.id, { baseGuests: Number(value) || 0 })} /></Field>
                <Field label="Maximum adults"><FieldControl type="number" value={String(draft.maxAdults)} onChange={value => updateRoom(draft.id, { maxAdults: Number(value) || 0 })} /></Field>
                <Field label="Maximum children"><FieldControl type="number" value={String(draft.maxChildren)} onChange={value => updateRoom(draft.id, { maxChildren: Number(value) || 0 })} /></Field>
                <Field label="Extra guest fee (₱)" hint="Charged per extra guest, per night."><FieldControl type="number" value={String(draft.extraGuestFee)} onChange={value => updateRoom(draft.id, { extraGuestFee: Number(value) || 0 })} /></Field>
              </div>
            </div>

            <div className="border-t border-[#eeebe5] pt-5">
              <SubHeading>Room photos</SubHeading>
              <MultiImageField value={draft.gallery} onChange={value => updateRoom(draft.id, { gallery: value })} />
            </div>

            <div ref={amenityRef} className="border-t border-[#eeebe5] pt-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div><SubHeading>Amenities in this room</SubHeading><p className="text-[12px] leading-5 text-[#8a8783]">These appear on the room card and help guests compare rooms.</p></div>
                <button type="button" onClick={() => setAmenityOpen(true)} className={outlineButton}><Plus size={14} />Add amenities</button>
              </div>
              {draft.amenities.length === 0 ? (
                <p className="rounded-[4px] border border-dashed border-[#d8d4cc] bg-[#fbfaf7] px-4 py-6 text-center text-[12px] text-[#8a8783]">No amenities yet. Click Add amenities to choose from the list.</p>
              ) : (
                <div className="space-y-3">
                  {draft.amenities.map((amenity, index) => (
                    <div key={amenity.id} className="grid gap-3 rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-3 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end">
                      <Field label="Amenity name"><FieldControl value={amenity.name} onChange={value => updateRoom(draft.id, { amenities: draft.amenities.map((item, itemIndex) => itemIndex === index ? { ...item, name: value } : item) })} /></Field>
                      <Field label="Icon"><IconPicker value={amenity.icon} onChange={value => updateRoom(draft.id, { amenities: draft.amenities.map((item, itemIndex) => itemIndex === index ? { ...item, icon: value } : item) })} options={roomAmenityIconOptions} kind="amenity" title="Choose an amenity icon" /></Field>
                      <button type="button" onClick={() => updateRoom(draft.id, { amenities: draft.amenities.filter((_, itemIndex) => itemIndex !== index) })} className="mb-0.5 flex size-10 items-center justify-center rounded border border-[#e5cec9] text-[#9a3d33] hover:bg-[#fbf3f2]" aria-label={`Remove ${amenity.name || 'amenity'}`}><Trash2 size={15} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </EditorCard>
        {amenityOpen && <AmenityPickerModal existing={draft.amenities.map(amenity => amenity.name)} onClose={() => setAmenityOpen(false)} onAdd={addAmenities} />}
      </div>
    );
  }

  return (
    <EditorCard title={`Rooms & suites (${rooms.length})`} description="Choose a room to edit it, or add a new room.">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rooms.map(room => (
          <article key={room.id} className="overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-[#fbfaf7]">
            <div className="relative h-[140px] bg-[#efece6]"><img src={assetUrl(room.file)} alt="" className="h-full w-full object-cover" /><span className="absolute top-2 left-2 rounded bg-white/90 px-2 py-1 text-[9px] tracking-[0.8px] text-[#7a6332] uppercase">{room.wing === 'garden' ? 'Garden Wing' : 'Forest Wing'}</span></div>
            <div className="space-y-1 p-4">
              <h3 className={`${medium} text-[14px] leading-5`}>{room.title}</h3>
              <p className="truncate text-[11px] text-[#8a8783]">{room.meta || 'No quick details yet'}</p>
              <p className="text-[12px] text-[#4b4748]">{room.price} <span className="text-[11px] text-[#8a8783]">/ night</span></p>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#eeebe5] px-4 py-2.5">
              <button type="button" onClick={() => setEditing(room.id)} className={`${outlineButton} flex-1`}>Edit room</button>
              <button type="button" onClick={() => { if (window.confirm(`Delete “${room.title}”?`)) setRooms(rooms.filter(item => item.id !== room.id)); }} aria-label={`Delete ${room.title}`} className="flex size-10 shrink-0 items-center justify-center rounded border border-[#e5cec9] text-[#9a3d33] hover:bg-[#fbf3f2]"><Trash2 size={15} /></button>
            </div>
          </article>
        ))}
      </div>
      <button type="button" onClick={addRoom} className={`${outlineButton} mt-4`}><Plus size={14} />Add a room</button>
    </EditorCard>
  );
}

function DiningEditor({ dining, setDining }: { dining: SiteContent['dining']; setDining: (dining: SiteContent['dining']) => void }) {
  return (
    <EditorCard title="Restaurants & bars" description="Shown on the home page and on the dining page.">
      <ArrayEditor
        items={dining}
        createItem={() => ({ id: newId('dining'), title: 'New restaurant', file: '36051.png', wing: 'Garden Wing', text: '', mobile: '' })}
        onItemsChange={items => setDining(items)}
        renderItem={(item, index) => (
          <ItemCard key={item.id} title={item.title || `Venue ${index + 1}`} onRemove={() => setDining(dining.filter((_, itemIndex) => itemIndex !== index))}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Photo"><ImageField value={item.file} onChange={value => { const next = [...dining]; next[index].file = value; setDining(next); }} /></Field>
              <div className="space-y-4">
                <Field label="Name"><FieldControl value={item.title} onChange={value => { const next = [...dining]; next[index].title = value; setDining(next); }} /></Field>
                <Field label="Wing"><SelectControl value={item.wing} onChange={value => { const next = [...dining]; next[index].wing = value; setDining(next); }} options={[{ label: 'Garden Wing', value: 'Garden Wing' }, { label: 'Forest Wing', value: 'Forest Wing' }]} /></Field>
              </div>
              <Field label="Description"><FieldControl value={item.text} onChange={value => { const next = [...dining]; next[index].text = value; setDining(next); }} rows={3} /></Field>
              <Field label="Shorter description for phones"><FieldControl value={item.mobile} onChange={value => { const next = [...dining]; next[index].mobile = value; setDining(next); }} rows={3} /></Field>
            </div>
          </ItemCard>
        )}
        emptyLabel="No restaurants or bars yet."
        addLabel="Add a restaurant or bar"
      />
    </EditorCard>
  );
}

function FacilitiesEditor({ facilities, setFacilities }: { facilities: SiteContent['facilities']; setFacilities: (facilities: SiteContent['facilities']) => void }) {
  return (
    <EditorCard title="Hotel facilities" description="The services and spaces available to guests on the estate.">
      <ArrayEditor
        items={facilities}
        createItem={() => ({ id: newId('facility'), icon: 'park', title: 'New facility', text: '', image: '36051.png' })}
        onItemsChange={items => setFacilities(items)}
        renderItem={(item, index) => (
          <ItemCard key={item.id} title={item.title || `Facility ${index + 1}`} onRemove={() => setFacilities(facilities.filter((_, itemIndex) => itemIndex !== index))}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Photo"><ImageField value={item.image} onChange={value => { const next = [...facilities]; next[index].image = value; setFacilities(next); }} /></Field>
              <div className="space-y-4">
                <Field label="Name"><FieldControl value={item.title} onChange={value => { const next = [...facilities]; next[index].title = value; setFacilities(next); }} /></Field>
                <Field label="Icon"><IconPicker value={item.icon} onChange={value => { const next = [...facilities]; next[index].icon = value; setFacilities(next); }} options={materialIconOptions} kind="material" /></Field>
              </div>
              <Field label="Description" className="md:col-span-2"><FieldControl value={item.text} onChange={value => { const next = [...facilities]; next[index].text = value; setFacilities(next); }} rows={3} /></Field>
            </div>
          </ItemCard>
        )}
        emptyLabel="No facilities yet."
        addLabel="Add a facility"
      />
    </EditorCard>
  );
}

function AttractionsEditor({ attractions, setAttractions }: { attractions: SiteContent['attractions']; setAttractions: (attractions: SiteContent['attractions']) => void }) {
  return (
    <EditorCard title="Places nearby" description="Things to do around Camp John Hay, shown on the facilities page.">
      <ArrayEditor
        items={attractions}
        createItem={() => ({ id: newId('attraction'), title: 'New place', text: '', image: '36051.png' })}
        onItemsChange={items => setAttractions(items)}
        renderItem={(item, index) => (
          <ItemCard key={item.id} title={item.title || `Place ${index + 1}`} onRemove={() => setAttractions(attractions.filter((_, itemIndex) => itemIndex !== index))}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Photo"><ImageField value={item.image} onChange={value => { const next = [...attractions]; next[index].image = value; setAttractions(next); }} /></Field>
              <Field label="Name"><FieldControl value={item.title} onChange={value => { const next = [...attractions]; next[index].title = value; setAttractions(next); }} /></Field>
              <Field label="Description" className="md:col-span-2"><FieldControl value={item.text} onChange={value => { const next = [...attractions]; next[index].text = value; setAttractions(next); }} rows={3} /></Field>
            </div>
          </ItemCard>
        )}
        emptyLabel="No places nearby yet."
        addLabel="Add a place"
      />
    </EditorCard>
  );
}

function EventsEditor({ events, setEvents }: { events: SiteContent['events']; setEvents: (events: SiteContent['events']) => void }) {
  return (
    <div className="space-y-5">
      <EditorCard title="Event photos" description="Photos of the kind of gatherings you host.">
        <ArrayEditor
          items={events.gatherings}
          createItem={() => ({ id: newId('gathering'), title: 'New event photo', image: '36051.png' })}
          onItemsChange={items => setEvents({ ...events, gatherings: items })}
          renderItem={(item, index) => (
            <ItemCard key={item.id} title={item.title || `Photo ${index + 1}`} onRemove={() => setEvents({ ...events, gatherings: events.gatherings.filter((_, itemIndex) => itemIndex !== index) })}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Photo"><ImageField value={item.image} onChange={value => { const next = [...events.gatherings]; next[index].image = value; setEvents({ ...events, gatherings: next }); }} /></Field>
                <Field label="Title"><FieldControl value={item.title} onChange={value => { const next = [...events.gatherings]; next[index].title = value; setEvents({ ...events, gatherings: next }); }} /></Field>
              </div>
            </ItemCard>
          )}
          emptyLabel="No event photos yet."
          addLabel="Add an event photo"
        />
      </EditorCard>
      <EditorCard title="How planning works" description="The three simple steps shown on the events page.">
        <ArrayEditor
          items={events.steps}
          createItem={() => ({ id: newId('step'), icon: 'check', title: 'New step', text: '' })}
          onItemsChange={items => setEvents({ ...events, steps: items })}
          renderItem={(item, index) => (
            <ItemCard key={item.id} title={`Step ${index + 1}`} onRemove={() => setEvents({ ...events, steps: events.steps.filter((_, itemIndex) => itemIndex !== index) })}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Icon"><IconPicker value={item.icon ?? 'check'} onChange={value => { const next = [...events.steps]; next[index].icon = value; setEvents({ ...events, steps: next }); }} options={materialIconOptions} kind="material" /></Field>
                <Field label="Step title"><FieldControl value={item.title} onChange={value => { const next = [...events.steps]; next[index].title = value; setEvents({ ...events, steps: next }); }} /></Field>
                <Field label="Explanation" className="md:col-span-2"><FieldControl value={item.text} onChange={value => { const next = [...events.steps]; next[index].text = value; setEvents({ ...events, steps: next }); }} rows={3} /></Field>
              </div>
            </ItemCard>
          )}
          emptyLabel="No steps yet."
          addLabel="Add a step"
        />
      </EditorCard>
    </div>
  );
}

function GalleryEditor({ photos, setPhotos }: { photos: SiteContent['gallery']; setPhotos: (photos: SiteContent['gallery']) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const addPhotos = (files: string[]) => setPhotos([...photos, ...files.map(file => ({ id: newId('gallery'), file, title: 'New photo', category: 'Estate', mobile: true }))]);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      addPhotos(await Promise.all(files.map(storeImage)));
    } catch {
      setError('One of those photos could not be read. Please choose JPG, PNG or WebP images.');
    } finally {
      setBusy(false);
      event.target.value = '';
    }
  };

  const addLink = () => {
    const trimmed = url.trim();
    if (!trimmed) return;
    addPhotos([trimmed]);
    setUrl('');
  };

  return (
    <div className="space-y-5">
      <EditorCard title="Add photos" description="Upload photos from your computer, add them from a link, or choose a photo already on the website.">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={outlineButton}><Upload size={14} />{busy ? 'Adding…' : 'Upload photos'}</button>
          <button type="button" onClick={() => setLibraryOpen(true)} className={outlineButton}><Images size={14} />Add from library</button>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input value={url} onChange={event => setUrl(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addLink(); } }} placeholder="Paste a photo link (https://…)" className={fieldClass} />
          <button type="button" onClick={addLink} disabled={!url.trim()} className={`${outlineButton} shrink-0`}><Link2 size={14} />Add from link</button>
        </div>
        {error && <p role="alert" className="mt-2 text-[11px] leading-4 text-[#9a3d33]">{error}</p>}
        <input ref={fileRef} type="file" accept="image/*" multiple onChange={upload} className="hidden" aria-label="Upload gallery photos" />
        {libraryOpen && <PhotoLibrary multiple onClose={() => setLibraryOpen(false)} onSelect={file => addPhotos([file])} />}
      </EditorCard>

      <EditorCard title={`Photos (${photos.length})`} description="Edit the caption, category and whether each photo appears on phones.">
        <div className="grid gap-4 md:grid-cols-2">
          {photos.map((photo, index) => (
            <ItemCard key={photo.id} title={photo.title || `Photo ${index + 1}`} onRemove={() => setPhotos(photos.filter((_, itemIndex) => itemIndex !== index))}>
              <Field label="Photo"><ImageField value={photo.file} onChange={value => { const next = [...photos]; next[index].file = value; setPhotos(next); }} /></Field>
              <Field label="Caption"><FieldControl value={photo.title} onChange={value => { const next = [...photos]; next[index].title = value; setPhotos(next); }} /></Field>
              <Field label="Category"><SelectControl value={photo.category} onChange={value => { const next = [...photos]; next[index].category = value; setPhotos(next); }} options={galleryCategories.map(category => ({ label: category, value: category }))} /></Field>
              <BoolControl value={photo.mobile} onChange={value => { const next = [...photos]; next[index].mobile = value; setPhotos(next); }} label="Show this photo on phones" description="Turn this off to show it only in the full desktop gallery." />
            </ItemCard>
          ))}
        </div>
        <button type="button" onClick={() => setPhotos([...photos, { id: newId('gallery'), file: '36051.png', title: 'New photo', category: 'Estate', mobile: true }])} className={`${outlineButton} mt-4`}><Plus size={14} />Add a blank photo</button>
      </EditorCard>
    </div>
  );
}

function OffersEditor({ offers, setOffers }: { offers: SiteContent['offers']; setOffers: (offers: SiteContent['offers']) => void }) {
  const list = offers.list ?? [];
  return (
    <div className="space-y-5">
      <EditorCard title="Why book directly with us" description="The photo and benefits list at the top of the offers page.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Photo"><ImageField value={offers.image} onChange={value => setOffers({ ...offers, image: value })} /></Field>
          <Field label="Small heading"><FieldControl value={offers.eyebrow} onChange={value => setOffers({ ...offers, eyebrow: value })} /></Field>
        </div>
        <div className="mt-5">
          <SubHeading>Benefits</SubHeading>
          <div className="space-y-2">
            {offers.perks.map((text, index) => <div key={index} className="flex gap-2"><input value={text} onChange={event => { const next = [...offers.perks]; next[index] = event.target.value; setOffers({ ...offers, perks: next }); }} className={fieldClass} /><button type="button" onClick={() => setOffers({ ...offers, perks: offers.perks.filter((_, itemIndex) => itemIndex !== index) })} aria-label="Remove this benefit" className="flex size-10 shrink-0 items-center justify-center rounded border border-[#e5cec9] text-[#9a3d33] hover:bg-[#fbf3f2]"><Trash2 size={15} /></button></div>)}
          </div>
          <button type="button" onClick={() => setOffers({ ...offers, perks: [...offers.perks, ''] })} className={`${outlineButton} mt-2`}><Plus size={14} />Add a benefit</button>
        </div>
      </EditorCard>

      <EditorCard title="Offer cards" description="Create special offers that appear on the offers page. Each card has its own photo, message and button.">
        <div className="space-y-4">
          {list.map((offer, index) => (
            <ItemCard key={offer.id} title={offer.title || `Offer ${index + 1}`} onRemove={() => setOffers({ ...offers, list: list.filter((_, itemIndex) => itemIndex !== index) })}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Photo"><ImageField value={offer.image} onChange={value => { const next = [...list]; next[index].image = value; setOffers({ ...offers, list: next }); }} /></Field>
                <div className="space-y-4">
                  <Field label="Small badge"><FieldControl value={offer.badge} onChange={value => { const next = [...list]; next[index].badge = value; setOffers({ ...offers, list: next }); }} /></Field>
                  <Field label="Offer title"><FieldControl value={offer.title} onChange={value => { const next = [...list]; next[index].title = value; setOffers({ ...offers, list: next }); }} /></Field>
                </div>
                <Field label="Description" className="md:col-span-2"><FieldControl value={offer.description} onChange={value => { const next = [...list]; next[index].description = value; setOffers({ ...offers, list: next }); }} rows={3} /></Field>
                <Field label="Button text"><FieldControl value={offer.ctaLabel} onChange={value => { const next = [...list]; next[index].ctaLabel = value; setOffers({ ...offers, list: next }); }} /></Field>
                <Field label="Button link" hint="For example #reservations or #daytour."><FieldControl value={offer.ctaHref} onChange={value => { const next = [...list]; next[index].ctaHref = value; setOffers({ ...offers, list: next }); }} /></Field>
                <div className="md:col-span-2"><BoolControl value={offer.active} onChange={value => { const next = [...list]; next[index].active = value; setOffers({ ...offers, list: next }); }} label="Show this offer on the website" /></div>
              </div>
            </ItemCard>
          ))}
          <button type="button" onClick={() => setOffers({ ...offers, list: [...list, { id: newId('offer'), badge: 'SPECIAL OFFER', title: 'New offer', description: '', image: '36051.png', ctaLabel: 'Reserve now', ctaHref: '#reservations', active: true }] })} className={outlineButton}><Plus size={14} />Create an offer</button>
        </div>
      </EditorCard>
    </div>
  );
}

function PromoEditor({ promo, setPromo }: { promo: SiteContent['promo']; setPromo: (promo: SiteContent['promo']) => void }) {
  return (
    <EditorCard title="Welcome popup" description="A small offer window that appears after a visitor scrolls down the page.">
      <div className="space-y-4">
        <BoolControl value={promo.enabled} onChange={value => setPromo({ ...promo, enabled: value })} label="Show the welcome popup" description="Turn this off to hide the popup everywhere." />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Photo"><ImageField value={promo.image} onChange={value => setPromo({ ...promo, image: value })} /></Field>
          <div className="space-y-4">
            <Field label="Small heading"><FieldControl value={promo.eyebrow} onChange={value => setPromo({ ...promo, eyebrow: value })} /></Field>
            <Field label="Main message"><FieldControl value={promo.title} onChange={value => setPromo({ ...promo, title: value })} /></Field>
            <Field label="Emphasised words" hint="Shown in a larger style, for example get 1 free."><FieldControl value={promo.emphasis} onChange={value => setPromo({ ...promo, emphasis: value })} /></Field>
          </div>
          <Field label="Short description"><FieldControl value={promo.description} onChange={value => setPromo({ ...promo, description: value })} rows={3} /></Field>
          <Field label="Button text"><FieldControl value={promo.ctaLabel} onChange={value => setPromo({ ...promo, ctaLabel: value })} /></Field>
        </div>
      </div>
    </EditorCard>
  );
}

function RoomPageEditor({ roomPage, setRoomPage }: { roomPage: SiteContent['roomPage']; setRoomPage: (roomPage: SiteContent['roomPage']) => void }) {
  const [amenityOpen, setAmenityOpen] = useState(false);
  const amenityRef = useRef<HTMLDivElement>(null);

  const addAmenities = (items: { name: string; icon: string }[]) => {
    const fresh = items
      .filter(item => !roomPage.amenities.some(amenity => amenity.label.toLowerCase() === item.name.toLowerCase()))
      .map(item => ({ id: newId('amenity'), label: item.name, icon: item.icon }));
    if (fresh.length) setRoomPage({ ...roomPage, amenities: [...roomPage.amenities, ...fresh] });
    setAmenityOpen(false);
    window.setTimeout(() => amenityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
  };

  return (
    <div className="space-y-5">
      <EditorCard title="Amenities on every room page" description="These are the shared amenities shown on all room pages.">
        <div ref={amenityRef}>
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <p className="max-w-md text-[12px] leading-5 text-[#8a8783]">Add the amenities guests can expect in every room.</p>
            <button type="button" onClick={() => setAmenityOpen(true)} className={outlineButton}><Plus size={14} />Add amenities</button>
          </div>
          {roomPage.amenities.length === 0 ? <p className="rounded-[4px] border border-dashed border-[#d8d4cc] bg-[#fbfaf7] px-4 py-6 text-center text-[12px] text-[#8a8783]">No amenities yet.</p> : (
            <div className="space-y-3">
              {roomPage.amenities.map((item, index) => (
                <div key={item.id} className="grid gap-3 rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-3 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end">
                  <Field label="Amenity name"><FieldControl value={item.label} onChange={value => { const next = [...roomPage.amenities]; next[index].label = value; setRoomPage({ ...roomPage, amenities: next }); }} /></Field>
                  <Field label="Icon"><IconPicker value={item.icon} onChange={value => { const next = [...roomPage.amenities]; next[index].icon = value; setRoomPage({ ...roomPage, amenities: next }); }} options={roomAmenityIconOptions} kind="amenity" title="Choose an amenity icon" /></Field>
                  <button type="button" onClick={() => setRoomPage({ ...roomPage, amenities: roomPage.amenities.filter((_, itemIndex) => itemIndex !== index) })} aria-label={`Remove ${item.label || 'amenity'}`} className="mb-0.5 flex size-10 items-center justify-center rounded border border-[#e5cec9] text-[#9a3d33] hover:bg-[#fbf3f2]"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </EditorCard>

      <EditorCard title="Extra reasons to stay" description="The short highlighted points shown below the amenities.">
        <div className="space-y-4">
          {roomPage.features.map((feature, index) => (
            <ItemCard key={feature.id} title={feature.title || `Point ${index + 1}`} onRemove={() => setRoomPage({ ...roomPage, features: roomPage.features.filter((_, itemIndex) => itemIndex !== index) })}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Title"><FieldControl value={feature.title} onChange={value => { const next = [...roomPage.features]; next[index].title = value; setRoomPage({ ...roomPage, features: next }); }} /></Field>
                <Field label="Icon"><IconPicker value={feature.icon} onChange={value => { const next = [...roomPage.features]; next[index].icon = value; setRoomPage({ ...roomPage, features: next }); }} options={roomFeatureIconOptions} kind="feature" title="Choose a highlight icon" /></Field>
                <Field label="Description" className="md:col-span-2"><FieldControl value={feature.description} onChange={value => { const next = [...roomPage.features]; next[index].description = value; setRoomPage({ ...roomPage, features: next }); }} rows={2} /></Field>
              </div>
            </ItemCard>
          ))}
          <button type="button" onClick={() => setRoomPage({ ...roomPage, features: [...roomPage.features, { id: newId('feature'), title: 'New point', description: '', icon: 'shield' }] })} className={outlineButton}><Plus size={14} />Add a point</button>
        </div>
      </EditorCard>

      <EditorCard title="Check-in notes" description="Practical notes shown near the bottom of every room page.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Check-in note"><FieldControl value={roomPage.checkInNote} onChange={value => setRoomPage({ ...roomPage, checkInNote: value })} rows={2} /></Field>
          <Field label="Check-out note"><FieldControl value={roomPage.checkOutNote} onChange={value => setRoomPage({ ...roomPage, checkOutNote: value })} rows={2} /></Field>
        </div>
      </EditorCard>

      {amenityOpen && <AmenityPickerModal existing={roomPage.amenities.map(amenity => amenity.label)} onClose={() => setAmenityOpen(false)} onAdd={addAmenities} />}
    </div>
  );
}

function DayTourEditor({ dayTour, setDayTour }: { dayTour: SiteContent['dayTour']; setDayTour: (dayTour: SiteContent['dayTour']) => void }) {
  return (
    <div className="space-y-5">
      <EditorCard title="Prices and notes" description="Shown on the day tour page and booking form.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Adult price (₱)"><FieldControl type="number" value={String(dayTour.adultPrice)} onChange={value => setDayTour({ ...dayTour, adultPrice: Number(value) || 0 })} /></Field>
          <Field label="Child price (₱)"><FieldControl type="number" value={String(dayTour.childPrice)} onChange={value => setDayTour({ ...dayTour, childPrice: Number(value) || 0 })} /></Field>
          <Field label="Pet note" className="md:col-span-2"><FieldControl value={dayTour.petNote} onChange={value => setDayTour({ ...dayTour, petNote: value })} rows={2} /></Field>
        </div>
      </EditorCard>
      <EditorCard title="How a day tour works" description="The steps guests follow to book a day visit.">
        <div className="space-y-4">
          {dayTour.steps.map((step, index) => (
            <ItemCard key={step.id} title={`Step ${index + 1}`} onRemove={() => setDayTour({ ...dayTour, steps: dayTour.steps.filter((_, itemIndex) => itemIndex !== index) })}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Icon"><IconPicker value={step.icon} onChange={value => { const next = [...dayTour.steps]; next[index].icon = value; setDayTour({ ...dayTour, steps: next }); }} options={materialIconOptions} kind="material" /></Field>
                <Field label="Step title"><FieldControl value={step.title} onChange={value => { const next = [...dayTour.steps]; next[index].title = value; setDayTour({ ...dayTour, steps: next }); }} /></Field>
                <Field label="Explanation" className="md:col-span-2"><FieldControl value={step.text} onChange={value => { const next = [...dayTour.steps]; next[index].text = value; setDayTour({ ...dayTour, steps: next }); }} rows={3} /></Field>
              </div>
            </ItemCard>
          ))}
          <button type="button" onClick={() => setDayTour({ ...dayTour, steps: [...dayTour.steps, { id: newId('step'), icon: 'check', title: 'New step', text: '' }] })} className={outlineButton}><Plus size={14} />Add a step</button>
        </div>
      </EditorCard>
    </div>
  );
}

function CopyEditor({ copy, setCopy, wings, setWings, dining, setDining }: { copy: SiteCopy; setCopy: <K extends keyof SiteCopy>(key: K, value: SiteCopy[K]) => void; wings: SiteContent['wings']; setWings: (wings: SiteContent['wings']) => void; dining: SiteContent['dining']; setDining: (dining: SiteContent['dining']) => void }) {
  const field = (label: string, value: string, onChange: (value: string) => void, rows?: number, hint?: string) => <Field label={label} hint={hint}><FieldControl value={value} onChange={onChange} rows={rows} /></Field>;
  const setWing = (key: 'garden' | 'forest', patch: Partial<SiteContent['wings']['garden']>) => {
    setWings({ ...wings, [key]: { ...wings[key], ...patch } });
  };

  return (
    <div className="space-y-5">
      <EditorCard title="Home page wing sections" description="Edit the two wing sections on the home page, including the heading and image.">
        <div className="space-y-5">
          {(['garden', 'forest'] as const).map(key => {
            const item = wings[key];
            return (
              <div key={key} className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4">
                <p className={`${medium} mb-4 text-[12px] text-[#2f2b2c]`}>{key === 'garden' ? 'Garden Wing section' : 'Forest Wing section'}</p>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-4">
                    {field('Section heading', item.homeHeading, value => setWing(key, { homeHeading: value }), 2, 'Shown on the home page.')}
                    {field('Small label', item.eyebrow, value => setWing(key, { eyebrow: value }))}
                    {field('Description (wide screens)', item.description, value => setWing(key, { description: value }), 4)}
                    {field('Description (phones)', item.shortDescription, value => setWing(key, { shortDescription: value }), 3)}
                  </div>
                  <Field label="Section image"><ImageField value={item.image} onChange={(value: string) => setWing(key, { image: value })} /></Field>
                </div>
              </div>
            );
          })}
        </div>
      </EditorCard>

      <EditorCard title="Welcome section" description="The introduction on the home page, just below the large slides.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Photo" className="md:row-span-2"><ImageField value={copy.welcome.image} onChange={value => setCopy('welcome', { ...copy.welcome, image: value })} /></Field>
          {field('Small heading', copy.welcome.eyebrow, value => setCopy('welcome', { ...copy.welcome, eyebrow: value }))}
          {field('Headline (wide screens)', copy.welcome.headingDesktop, value => setCopy('welcome', { ...copy.welcome, headingDesktop: value }), 2)}
          {field('Headline (phones)', copy.welcome.headingMobile, value => setCopy('welcome', { ...copy.welcome, headingMobile: value }))}
          {field('Introduction (wide screens)', copy.welcome.bodyDesktop, value => setCopy('welcome', { ...copy.welcome, bodyDesktop: value }), 3)}
          {field('Introduction (phones)', copy.welcome.bodyMobile, value => setCopy('welcome', { ...copy.welcome, bodyMobile: value }), 3)}
          <div className="md:col-span-2">{field('Extra paragraph (wide screens only)', copy.welcome.extraBody, value => setCopy('welcome', { ...copy.welcome, extraBody: value }), 3)}</div>
          {field('First button text', copy.welcome.primaryLabel, value => setCopy('welcome', { ...copy.welcome, primaryLabel: value }))}
          {field('First button link', copy.welcome.primaryHref, value => setCopy('welcome', { ...copy.welcome, primaryHref: value }))}
          {field('Second button text', copy.welcome.secondaryLabel, value => setCopy('welcome', { ...copy.welcome, secondaryLabel: value }))}
          {field('Second button link', copy.welcome.secondaryHref, value => setCopy('welcome', { ...copy.welcome, secondaryHref: value }))}
        </div>
      </EditorCard>

      <EditorCard title="Section headings" description="The small headings and titles above photo lists.">
        <div className="grid gap-4 md:grid-cols-2">
          {field('Rooms small heading (home)', copy.homeRooms.eyebrow, value => setCopy('homeRooms', { ...copy.homeRooms, eyebrow: value }))}
          {field('Rooms title (home)', copy.homeRooms.heading, value => setCopy('homeRooms', { ...copy.homeRooms, heading: value }))}
          {field('Gallery small heading', copy.gallery.eyebrow, value => setCopy('gallery', { ...copy.gallery, eyebrow: value }))}
          {field('Gallery title', copy.gallery.heading, value => setCopy('gallery', { ...copy.gallery, heading: value }))}
        </div>
      </EditorCard>

      <EditorCard title="Room and suites page" description="The combined rooms page that shows both wings in separate sections.">
        <div className="grid gap-4 md:grid-cols-2">
          {field('Page small heading', copy.roomsPage.eyebrow, value => setCopy('roomsPage', { ...copy.roomsPage, eyebrow: value }))}
          {field('Page title', copy.roomsPage.heading, value => setCopy('roomsPage', { ...copy.roomsPage, heading: value }))}
          {field('Garden section label', copy.roomsPage.gardenLabel, value => setCopy('roomsPage', { ...copy.roomsPage, gardenLabel: value }))}
          {field('Forest section label', copy.roomsPage.forestLabel, value => setCopy('roomsPage', { ...copy.roomsPage, forestLabel: value }))}
          <Field label="Page description" className="md:col-span-2"><FieldControl value={copy.roomsPage.description} onChange={value => setCopy('roomsPage', { ...copy.roomsPage, description: value })} rows={3} /></Field>
        </div>
        <p className="mt-4 text-[11px] leading-5 text-[#8a8783]">Room photos, names, prices, and details are edited in the <strong>Room and suites</strong> section.</p>
      </EditorCard>

      <EditorCard title="Food & beverage section" description="The dining section shown on the home page. Update the heading and the images/text for each card here.">
        <div className="grid gap-4 md:grid-cols-2">
          {field('Home page small heading', copy.homeDining.eyebrow, value => setCopy('homeDining', { ...copy.homeDining, eyebrow: value }), undefined, 'Example: Food & beverage')}
          {field('Home page title', copy.homeDining.heading, value => setCopy('homeDining', { ...copy.homeDining, heading: value }), undefined, 'Example: Dine at John Hay')}
          {field('Dining page small heading', copy.diningPage.eyebrow, value => setCopy('diningPage', { ...copy.diningPage, eyebrow: value }))}
          {field('Dining page title', copy.diningPage.heading, value => setCopy('diningPage', { ...copy.diningPage, heading: value }))}
        </div>
        <div className="mt-5 space-y-4 border-t border-[#ece9e2] pt-5">
          <p className={`${medium} text-[12px] text-[#2f2b2c]`}>Food &amp; beverage cards (images)</p>
          {dining.map((item, index) => (
            <ItemCard key={item.id} title={item.title || `Venue ${index + 1}`} onRemove={() => setDining(dining.filter((_, itemIndex) => itemIndex !== index))}>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Photo"><ImageField value={item.file} onChange={value => { const next = [...dining]; next[index] = { ...next[index], file: value }; setDining(next); }} /></Field>
                <div className="space-y-4">
                  <Field label="Name"><FieldControl value={item.title} onChange={value => { const next = [...dining]; next[index] = { ...next[index], title: value }; setDining(next); }} /></Field>
                  <Field label="Wing"><SelectControl value={item.wing} onChange={value => { const next = [...dining]; next[index] = { ...next[index], wing: value }; setDining(next); }} options={[{ label: 'Garden Wing', value: 'Garden Wing' }, { label: 'Forest Wing', value: 'Forest Wing' }]} /></Field>
                </div>
                <Field label="Description"><FieldControl value={item.text} onChange={value => { const next = [...dining]; next[index] = { ...next[index], text: value }; setDining(next); }} rows={3} /></Field>
                <Field label="Shorter description for phones"><FieldControl value={item.mobile} onChange={value => { const next = [...dining]; next[index] = { ...next[index], mobile: value }; setDining(next); }} rows={3} /></Field>
              </div>
            </ItemCard>
          ))}
          <button type="button" onClick={() => setDining([...dining, { id: newId('dining'), title: 'New restaurant', file: '36051.png', wing: 'Garden Wing', text: '', mobile: '' }])} className={outlineButton}><Plus size={14} />Add a restaurant or bar</button>
        </div>
      </EditorCard>

      <EditorCard title="Facilities and nearby places" description="The wording on the facilities and attractions pages.">
        <div className="grid gap-4 md:grid-cols-2">
          {field('Facilities small heading', copy.facilities.eyebrow, value => setCopy('facilities', { ...copy.facilities, eyebrow: value }))}
          {field('Facilities title (wide screens)', copy.facilities.headingDesktop, value => setCopy('facilities', { ...copy.facilities, headingDesktop: value }))}
          {field('Facilities title (phones)', copy.facilities.headingMobile, value => setCopy('facilities', { ...copy.facilities, headingMobile: value }))}
          <div className="md:col-span-2">{field('Facilities introduction', copy.facilities.description, value => setCopy('facilities', { ...copy.facilities, description: value }), 3)}</div>
          {field('Nearby small heading', copy.facilities.attractionsEyebrow, value => setCopy('facilities', { ...copy.facilities, attractionsEyebrow: value }))}
          {field('Nearby title (wide screens)', copy.facilities.attractionsHeadingDesktop, value => setCopy('facilities', { ...copy.facilities, attractionsHeadingDesktop: value }))}
          {field('Nearby title (phones)', copy.facilities.attractionsHeadingMobile, value => setCopy('facilities', { ...copy.facilities, attractionsHeadingMobile: value }))}
          <div className="md:col-span-2">{field('Nearby introduction', copy.facilities.attractionsDescription, value => setCopy('facilities', { ...copy.facilities, attractionsDescription: value }), 3)}</div>
        </div>
      </EditorCard>

      <EditorCard title="Meetings and events" description="The wording at the top of the events page.">
        <div className="grid gap-4 md:grid-cols-2">
          {field('Small heading (wide screens)', copy.events.eyebrowDesktop, value => setCopy('events', { ...copy.events, eyebrowDesktop: value }))}
          {field('Small heading (phones)', copy.events.eyebrowMobile, value => setCopy('events', { ...copy.events, eyebrowMobile: value }))}
          {field('Title', copy.events.heading, value => setCopy('events', { ...copy.events, heading: value }))}
          {field('Steps small heading', copy.events.stepsEyebrow, value => setCopy('events', { ...copy.events, stepsEyebrow: value }))}
          {field('Steps title', copy.events.stepsHeading, value => setCopy('events', { ...copy.events, stepsHeading: value }))}
        </div>
      </EditorCard>

      <EditorCard title="Large call-to-action banners" description="The coloured banners near the bottom of the home, dining and events pages.">
        <div className="grid gap-4 md:grid-cols-2">
          {field('Home banner small heading', copy.homeCta.eyebrow, value => setCopy('homeCta', { ...copy.homeCta, eyebrow: value }))}
          {field('Home banner title', copy.homeCta.heading, value => setCopy('homeCta', { ...copy.homeCta, heading: value }))}
          {field('Home banner first button', copy.homeCta.primaryLabel, value => setCopy('homeCta', { ...copy.homeCta, primaryLabel: value }))}
          {field('Home banner second button', copy.homeCta.secondaryLabel, value => setCopy('homeCta', { ...copy.homeCta, secondaryLabel: value }))}
          {field('Home banner second button link', copy.homeCta.secondaryHref, value => setCopy('homeCta', { ...copy.homeCta, secondaryHref: value }))}
          {field('Dining banner small heading', copy.diningCta.eyebrow, value => setCopy('diningCta', { ...copy.diningCta, eyebrow: value }))}
          {field('Dining banner title', copy.diningCta.heading, value => setCopy('diningCta', { ...copy.diningCta, heading: value }))}
          {field('Dining banner description', copy.diningCta.description, value => setCopy('diningCta', { ...copy.diningCta, description: value }), 2)}
          {field('Dining banner button', copy.diningCta.primaryLabel, value => setCopy('diningCta', { ...copy.diningCta, primaryLabel: value }))}
          {field('Dining email subject', copy.diningCta.primarySubject, value => setCopy('diningCta', { ...copy.diningCta, primarySubject: value }))}
          {field('Dining banner second button', copy.diningCta.secondaryLabel, value => setCopy('diningCta', { ...copy.diningCta, secondaryLabel: value }))}
          {field('Events banner small heading', copy.eventsCta.eyebrow, value => setCopy('eventsCta', { ...copy.eventsCta, eyebrow: value }))}
          {field('Events banner title', copy.eventsCta.heading, value => setCopy('eventsCta', { ...copy.eventsCta, heading: value }))}
          {field('Events banner button', copy.eventsCta.primaryLabel, value => setCopy('eventsCta', { ...copy.eventsCta, primaryLabel: value }))}
          {field('Events banner second button', copy.eventsCta.secondaryLabel, value => setCopy('eventsCta', { ...copy.eventsCta, secondaryLabel: value }))}
        </div>
      </EditorCard>
    </div>
  );
}

function PaymentsEditor({ payments, setPayments }: { payments: SiteContent['payments']; setPayments: (payments: SiteContent['payments']) => void }) {
  const banks = payments.banks || [];
  const setBank = (index: number, patch: Partial<SiteContent['payments']['banks'][number]>) => {
    const next = banks.map((bank, i) => i === index ? { ...bank, ...patch } : bank);
    setPayments({ ...payments, banks: next });
  };
  return (
    <div className="space-y-5">
      <EditorCard title="Payment options" description="Choose which payment options visitors can use on the payment page.">
        <div className="grid gap-3 md:grid-cols-2">
          <BoolControl value={payments.fullPaymentEnabled} onChange={value => setPayments({ ...payments, fullPaymentEnabled: value })} label="Allow full payment" description="Show the Full payment button." />
          <BoolControl value={payments.halfPaymentEnabled} onChange={value => setPayments({ ...payments, halfPaymentEnabled: value })} label="Allow half payment" description="Show the Half payment button." />
        </div>
        <div className="mt-4 max-w-xs">
          <Field label="Payment countdown (minutes)" hint="Visitors see this timer on the payment page.">
            <input type="number" min={5} max={120} value={payments.holdMinutes} onChange={event => setPayments({ ...payments, holdMinutes: Math.min(120, Math.max(5, Number(event.target.value) || 20)) })} className={fieldClass} />
          </Field>
        </div>
      </EditorCard>

      <EditorCard title="Bank accounts" description="Visitors can choose one of these banks and will see the account details.">
        <div className="space-y-4">
          {banks.map((bank, index) => (
            <div key={bank.id} className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className={`${medium} text-[12px] text-[#2f2b2c]`}>Bank {index + 1}</p>
                <BoolControl value={bank.enabled} onChange={value => setBank(index, { enabled: value })} label="Enabled" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Bank name"><FieldControl value={bank.name} onChange={value => setBank(index, { name: value })} /></Field>
                <Field label="Account name"><FieldControl value={bank.accountName} onChange={value => setBank(index, { accountName: value })} /></Field>
                <Field label="Account number"><FieldControl value={bank.accountNumber} onChange={value => setBank(index, { accountNumber: value })} /></Field>
                <Field label="Instructions (optional)"><FieldControl value={bank.instructions || ''} onChange={value => setBank(index, { instructions: value })} /></Field>
              </div>
            </div>
          ))}
        </div>
      </EditorCard>

      <EditorCard title="Payment note" description="Shown on the payment page.">
        <Field label="Note for guests" hint="Explain where to send payment and that a receipt is required.">
          <FieldControl value={payments.paymentNote} onChange={value => setPayments({ ...payments, paymentNote: value })} rows={3} />
        </Field>
      </EditorCard>
    </div>
  );
}

const bookingStatusStyles: Record<Booking['status'], string> = {
  paid: 'border-[#c9dccf] bg-[#eef5ef] text-[#2f5b3f]',
  awaiting_confirmation: 'border-[#dce7ef] bg-[#f2f7fb] text-[#36566d]',
  pending_payment: 'border-[#e7dcc0] bg-[#fbf7ec] text-[#7a6332]',
  cancelled: 'border-[#e5cec9] bg-[#fbf3f2] text-[#9a3d33]',
  expired: 'border-[#e0ddd6] bg-[#f4f3ee] text-[#717976]',
};

function BookingsManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeAllBookings(
      next => { setBookings(next); setError(''); setLoading(false); },
      message => { setError(message); setLoading(false); },
    );
    return unsubscribe;
  }, []);

  const paid = bookings.filter(booking => booking.status === 'paid');
  const pending = bookings.filter(booking => booking.status === 'pending_payment' || booking.status === 'awaiting_confirmation');
  const bookedValue = paid.reduce((total, booking) => total + (booking.phpTotal || 0), 0);

  return (
    <div className="space-y-5">
      <EditorCard title="Bookings at a glance" description="Guests choose a bank, pay within the countdown, and upload a receipt. Confirm payments after checking the receipt. Bookings with the same reference were paid together in one submission.">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4"><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Confirmed bookings</p><p className="mt-1 text-[24px] leading-8">{paid.length}</p></div>
          <div className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4"><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Needs attention</p><p className="mt-1 text-[24px] leading-8">{pending.length}</p></div>
          <div className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4"><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Confirmed value</p><p className="mt-1 text-[24px] leading-8">{peso(bookedValue)}</p></div>
        </div>
      </EditorCard>

      {error && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-4 py-3 text-[12px] leading-5 text-[#9a3d33]">{error}</p>}

      {loading ? (
        <p className="text-[12px] text-[#8a8783]">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-[#d8d4cc] bg-[#fbfaf7] px-5 py-10 text-center">
          <p className={medium}>No bookings yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[12px] leading-5 text-[#8a8783]">When a guest submits a booking and receipt, it will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map(booking => (
            <article key={booking.id} className="overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-white">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ece9e2] bg-[#fbfaf7] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[1px] text-[#8a8783] uppercase">{booking.kind === 'stay' ? 'Stay' : 'Day tour'} · {booking.reference}</p>
                  <h2 className={`${medium} mt-0.5 truncate text-[15px]`}>{booking.kind === 'stay' ? booking.roomTitle || 'Room stay' : 'Camp John Hay day tour'}</h2>
                </div>
                <span className={`inline-flex items-center border px-2 py-1 text-[10px] font-['Poppins:Medium'] tracking-[0.7px] uppercase ${bookingStatusStyles[booking.status]}`}>{bookingStatusLabel(booking.status)}</span>
              </div>
              <div className="grid gap-3 px-4 py-3 text-[12px] sm:grid-cols-2 lg:grid-cols-4">
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Guest</p><p className="break-words">{booking.guestName}</p><p className="break-all text-[11px] text-[#8a8783]">{booking.guestEmail}</p><p className="text-[11px] text-[#8a8783]">{booking.guestPhone}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Dates</p><p>{bookingStayDates(booking)}</p><p className="text-[11px] text-[#8a8783]">{bookingGuestLine(booking)}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Payment</p><p>{peso(booking.amountDuePhp)} due now</p><p className="text-[11px] text-[#8a8783]">of {peso(booking.phpTotal)} · {booking.paymentOption === 'half' ? 'Half' : 'Full'}</p><p className="text-[11px] text-[#8a8783]">{booking.bankName || 'No bank selected'}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Receipt</p>{booking.receiptUrl ? <a href={booking.receiptUrl} target="_blank" rel="noreferrer" className="text-[#36554d] underline">View receipt</a> : <p className="text-[11px] text-[#8a8783]">No receipt yet</p>}<p className="mt-1 text-[11px] text-[#8a8783]">Created {bookingDateTimeLabel(booking.createdAt)}</p></div>
              </div>
              {booking.notes && <p className="border-t border-[#ece9e2] px-4 py-2.5 text-[11px] leading-5 text-[#717976]">Notes: {booking.notes}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function PaymentsManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeAllBookings(
      next => { setBookings(next); setError(''); setLoading(false); },
      message => { setError(message); setLoading(false); },
    );
    return unsubscribe;
  }, []);

  const paid = bookings.filter(booking => booking.status === 'paid');
  const recent = [...bookings].sort((a, b) => {
    const toMillis = (value: unknown) => {
      const d = value && typeof value === 'object' && 'toDate' in (value as object) && typeof (value as { toDate?: unknown }).toDate === 'function'
        ? (value as { toDate: () => Date }).toDate() : new Date(value as string);
      return d instanceof Date && !Number.isNaN(d.getTime()) ? d.getTime() : 0;
    };
    return toMillis(b.receiptUploadedAt || b.createdAt) - toMillis(a.receiptUploadedAt || a.createdAt);
  });

  const confirm = async (bookingId: string) => {
    setBusyId(bookingId);
    setError('');
    try {
      await confirmBookingPayment(bookingId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not confirm payment.');
    } finally {
      setBusyId('');
    }
  };

  const remove = async (booking: Booking) => {
    const label = booking.reference || booking.guestName || 'this payment';
    if (!window.confirm(`Delete payment record ${label}? This cannot be undone.`)) return;
    setBusyId(booking.id);
    setError('');
    try {
      await deleteBooking(booking.id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete the payment record.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-5">
      <EditorCard title="Recent payments" description="Check the receipt date before confirming. This helps avoid accepting an old receipt reused for a new booking.">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4"><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Confirmed payments</p><p className="mt-1 text-[24px] leading-8">{paid.length}</p></div>
          <div className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4"><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">Needs review</p><p className="mt-1 text-[24px] leading-8">{bookings.filter(b => b.status === 'awaiting_confirmation').length}</p></div>
          <div className="rounded-[4px] border border-[#e5e1da] bg-[#fbfaf7] p-4"><p className="text-[10px] tracking-[0.8px] text-[#8a8783] uppercase">All records</p><p className="mt-1 text-[24px] leading-8">{bookings.length}</p></div>
        </div>
      </EditorCard>

      {error && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-4 py-3 text-[12px] leading-5 text-[#9a3d33]">{error}</p>}

      {loading ? (
        <p className="text-[12px] text-[#8a8783]">Loading payments…</p>
      ) : recent.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-[#d8d4cc] bg-[#fbfaf7] px-5 py-10 text-center">
          <p className={medium}>No payment records yet</p>
          <p className="mx-auto mt-2 max-w-sm text-[12px] leading-5 text-[#8a8783]">When a guest submits a receipt, it will appear here with the date and confirmation status.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recent.map(booking => (
            <article key={booking.id} className="overflow-hidden rounded-[4px] border border-[#e0ddd6] bg-white">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ece9e2] bg-[#fbfaf7] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[1px] text-[#8a8783] uppercase">{booking.kind === 'stay' ? 'Stay' : 'Day tour'} · {booking.reference}</p>
                  <h2 className={`${medium} mt-0.5 truncate text-[15px]`}>{booking.guestName || 'Guest'} · {booking.kind === 'stay' ? booking.roomTitle || 'Room stay' : 'Day tour'}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center border px-2 py-1 text-[10px] font-['Poppins:Medium'] tracking-[0.7px] uppercase ${bookingStatusStyles[booking.status]}`}>{bookingStatusLabel(booking.status)}</span>
                  {booking.status !== 'paid' && booking.receiptUrl && (
                    <button type="button" disabled={busyId === booking.id} onClick={() => confirm(booking.id)} className={primaryButton}>{busyId === booking.id ? 'Confirming…' : 'Confirm payment'}</button>
                  )}
                  <button type="button" disabled={busyId === booking.id} onClick={() => remove(booking)} aria-label={`Delete payment ${booking.reference}`} title="Delete payment" className="inline-flex size-9 items-center justify-center rounded-[3px] border border-[#e3cfc9] text-[#9a4f45] transition-colors hover:bg-[#fbf3f2] disabled:opacity-50"><Trash2 size={15} /></button>
                </div>
              </div>
              <div className="grid gap-3 px-4 py-3 text-[12px] sm:grid-cols-2 lg:grid-cols-5">
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Guest</p><p className="break-words">{booking.guestName}</p><p className="break-all text-[11px] text-[#8a8783]">{booking.guestEmail}</p><p className="text-[11px] text-[#8a8783]">{booking.guestPhone}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Reservation</p><p>{bookingStayDates(booking)}</p><p className="text-[11px] text-[#8a8783]">{bookingGuestLine(booking)}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Payment</p><p>{peso(booking.amountDuePhp)} {booking.paymentOption === 'half' ? '(Half)' : '(Full)'}</p><p className="text-[11px] text-[#8a8783]">of {peso(booking.phpTotal)} · {booking.bankName || 'No bank selected'}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Receipt / dates</p>{booking.receiptUrl ? <a href={booking.receiptUrl} target="_blank" rel="noreferrer" className="text-[#36554d] underline">View receipt</a> : <p className="text-[11px] text-[#8a8783]">No receipt yet</p>}<p className="mt-1 text-[11px] text-[#8a8783]">Receipt uploaded: {bookingDateTimeLabel(booking.receiptUploadedAt)}</p><p className="text-[11px] text-[#8a8783]">Booking created: {bookingDateTimeLabel(booking.createdAt)}</p></div>
                <div><p className="text-[10px] tracking-[0.7px] text-[#a39e97] uppercase">Confirmation</p><p>{booking.status === 'paid' ? 'Confirmed' : 'Not confirmed'}</p><p className="text-[11px] text-[#8a8783]">Confirmed at: {bookingDateTimeLabel(booking.confirmedAt)}</p></div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
