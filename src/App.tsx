import { useEffect, useRef, useState, useLayoutEffect, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Users, ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Wifi, type LucideIcon } from 'lucide-react';
import RoomDetails from './RoomDetails';
import OfferModal from './OfferModal';
import Admin from './cms/Admin';
import CheckoutPanel from './CheckoutPanel';
import MyBookings from './MyBookings';
import { useContent, assetUrl } from './cms/content';
import { storeImage } from './lib/images';
import { roomAmenityIconMap } from './cms/iconData';
import {
  amountDuePhp,
  submitBookingForConfirmation,
  type BankOption,
  type Booking,
  type PaymentOption,
} from './lib/bookings';

type Page = 'home' | 'dining' | 'garden' | 'forest' | 'allrooms' | 'events' | 'daytour' | 'facilities' | 'attractions' | 'gallery' | 'offers' | 'contact' | 'reservations' | 'roomdetails' | 'sitemap' | 'bookings' | 'admin';
const pages: Page[] = ['home', 'dining', 'garden', 'forest', 'allrooms', 'events', 'daytour', 'facilities', 'attractions', 'gallery', 'offers', 'contact', 'reservations', 'roomdetails', 'sitemap', 'bookings', 'admin'];
const A = '/assets/';
const green = 'bg-[#36554d] text-white';
const container = 'mx-auto w-full max-w-[1152px] px-6';
const medium = "font-['Poppins:Medium']";
const button = `${medium} inline-flex min-h-11 items-center justify-center rounded-[2px] px-6 py-3 text-[12px] leading-4 tracking-[1.2px] uppercase transition-colors hover:brightness-110`;


function Icon({ children, className = '' }: { children: string; className?: string }) {
  return <span aria-hidden="true" className={`inline-block leading-none ${className}`} style={{ fontFamily: "'Material Symbols Outlined'", fontSize: 'inherit' }}>{children}</span>;
}
type GlyphName = 'menu' | 'close' | 'arrow-left' | 'arrow-right' | 'pause' | 'play' | 'calendar';
const glyphs: Record<GlyphName, string> = {
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  close: 'M6 6l12 12 M18 6L6 18',
  'arrow-left': 'M19 12H5 M11 6l-6 6 6 6',
  'arrow-right': 'M5 12h14 M13 6l6 6-6 6',
  pause: 'M9 6v12 M15 6v12',
  play: 'M8 5.5v13l11-6.5-11-6.5Z',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M8 3v4 M16 3v4 M3 10h18',
};
function Glyph({ name, className = 'size-4' }: { name: GlyphName; className?: string }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[name]!} strokeWidth="1.5" /></svg>;
}
function Photo({ file, alt, className = '', eager = false }: { file: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? <div role="img" aria-label={alt} className={`flex items-center justify-center bg-[#efece6] p-6 text-center ${className}`}>{alt}</div> : <img src={assetUrl(file)} alt={alt} loading={eager ? 'eager' : undefined} className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <p className={`${medium} text-[12px] leading-4 tracking-[1.2px] uppercase ${light ? 'text-[#f0dfb8]' : 'text-[#7a6332]'}`}>{children}</p>;
}
function Heading({ children }: { children: ReactNode }) {
  return <h2 className="text-[26px] leading-[34px] tracking-[.25px] uppercase md:text-[34px] md:leading-[42px]">{children}</h2>;
}
function Brand({ footer = false, dark = false }: { footer?: boolean; dark?: boolean }) {
  return <a href="#home" aria-label="Camp John Hay Hotels home" className="inline-flex shrink-0"><span className="flex shrink-0 items-center gap-3">
    <img src="/johnhaylogo.png" alt="" width="52" height="52" className="hidden h-[52px] w-[52px] object-contain md:block" />
    <img src="/johnhaylogo.png" alt="" width="40" height="40" className="h-10 w-10 object-contain md:hidden" />
    <span className={`${medium} leading-5 tracking-[1.6px] transition-colors duration-300 ${dark ? 'text-[#2f2b2c]' : 'text-white'}`}><span className="block text-[16px]">{footer ? 'CAMP JOHN HAY HOTELS' : 'CAMP JOHN HAY'}</span><span className={`block text-[11px] leading-[14px] tracking-[1px] transition-colors duration-300 ${dark ? 'text-[#7a6332]' : 'text-[#f0dfb8]'}`}>{footer ? 'THE MANOR & FOREST LODGE' : 'HOTELS'}</span></span>
  </span></a>;
}
type HeroSlide = { image: string; eyebrow: string; title: string; description?: string; cta?: { label: string; href: string } };

function BookingBar({ page, variant = 'page', checkIn, checkOut, setCheckIn, setCheckOut, guests, setGuests, datesOpen, setDatesOpen, onBook, today }: any) {
  const hero = variant === 'hero';
  return <div id="booking" className={`relative mx-auto w-full min-w-0 max-w-full text-left text-[#2f2b2c] ${hero ? 'max-w-none' : 'max-w-[848px]'}`}>
    <div className={`grid w-full min-w-0 max-w-full border border-[#d5d2cc] bg-white ${hero ? 'shadow-[0_18px_45px_rgba(20,32,27,0.22)] md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]' : page === 'home' ? 'md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]' : 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}`}>
      <button type="button" onClick={() => setDatesOpen(!datesOpen)} aria-expanded={datesOpen} className="min-h-[64px] min-w-0 px-4 py-3 text-left md:min-h-[72px] md:border-r md:border-[#d5d2cc]">
        <span className={`${medium} mb-1 block text-[11px] leading-[14px] tracking-[1px] text-[#5a5556]`}>CHECK-IN & CHECK-OUT*</span>
        <span className="flex min-w-0 items-center gap-2 text-[#717976]"><Glyph name="calendar" className="size-[15px] shrink-0" />{checkIn && checkOut ? checkIn + ' — ' + checkOut : 'Select dates'}</span>
      </button>
      {page === 'home' && <div className="min-w-0 border-t border-[#d5d2cc] px-4 py-1 md:border-t-0 md:border-r md:py-2">
        <p className={`${medium} text-[11px] leading-4 tracking-[1px] text-[#5a5556]`}>GUESTS</p>
        <div className="flex min-w-0 items-center justify-between">
          <button type="button" aria-label="Decrease guests" className="flex size-10 shrink-0 items-center justify-center md:size-11" onClick={() => setGuests(Math.max(1, guests - 1))}><img src={A + '0d889.svg'} alt="" width="14" height="14" /></button>
          <span className="whitespace-nowrap">{guests} {guests === 1 ? 'guest' : 'guests'}</span>
          <button type="button" aria-label="Increase guests" className="flex size-10 shrink-0 items-center justify-center md:size-11" onClick={() => setGuests(Math.min(12, guests + 1))}><img src={A + 'db673.svg'} alt="" width="14" height="14" /></button>
        </div>
      </div>}
      <button type="button" onClick={() => { if (checkIn && checkOut) { setDatesOpen(false); onBook(); } else { setDatesOpen(true); } }} className={`${button} ${green} min-h-[52px] min-w-0 max-w-full px-3 md:min-h-[56px] md:px-4 xl:px-6`}>Check availability</button>
    </div>
    {datesOpen && <div className={`absolute left-0 z-[60] grid w-full gap-4 border border-[#d5d2cc] bg-white p-5 text-[#2f2b2c] shadow-xl sm:grid-cols-2 ${hero ? 'bottom-full mb-2 md:bottom-full md:mb-2' : 'top-full mt-2'}`}>
      <label className="block"><span className={`${medium} block text-[11px] leading-[14px] tracking-[1px] text-[#5a5556]`}>Check-in</span><input autoFocus type="date" min={today} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut(''); }} className="mt-2 min-h-11 w-full border border-[#d5d2cc] px-3" /></label>
      <label className="block"><span className={`${medium} block text-[11px] leading-[14px] tracking-[1px] text-[#5a5556]`}>Check-out</span><input type="date" min={checkIn || today} value={checkOut} onChange={e => setCheckOut(e.target.value)} className="mt-2 min-h-11 w-full border border-[#d5d2cc] px-3" /></label>
      <button type="button" disabled={!checkIn || !checkOut || checkOut <= checkIn} onClick={() => setDatesOpen(false)} className={`${button} ${green} disabled:opacity-50 sm:col-span-2`}>Apply dates</button>
    </div>}
  </div>;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  return reduced;
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const change = () => setDesktop(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  return desktop;
}

let homeIntroPlayed = false;
const arrivedOnHome = !location.hash || location.hash === '#home';
type HeroPhase = 'intro' | 'morph' | 'done';

type HomeHeroProps = {
  slides: HeroSlide[];
  active: number;
  setActive: Dispatch<SetStateAction<number>>;
  bookingBar: ReactNode;
  onBook: () => void;
  onIntroActiveChange?: (active: boolean) => void;
};

function HomeHero({ slides, active, setActive, bookingBar, onBook, onIntroActiveChange }: HomeHeroProps) {
  const { content } = useContent();
  const nav = content.nav;
  const reduced = usePrefersReducedMotion();
  const isDesktop = useIsDesktop();
  const [phase, setPhase] = useState<HeroPhase>(() => homeIntroPlayed || reduced || !arrivedOnHome ? 'done' : 'intro');
  const [menuOpen, setMenuOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoShift, setLogoShift] = useState({ x: 0, y: 0 });
  const introLogoRef = useRef<HTMLDivElement>(null);
  const finalBrandRef = useRef<HTMLDivElement>(null);
  const count = Math.max(slides.length, 1);
  const current = active % count;
  const slide = slides[current] ?? { image: '36051.png', eyebrow: 'John Hay Hotels', title: 'CAMP JOHN HAY HOTELS', description: 'Quiet luxury among the pines of Camp John Hay.' };
  const intro = phase === 'intro';
  const revealed = phase !== 'intro';
  const introScale = isDesktop ? 2.15 : 1.55;
  const introActive = phase !== 'done';

  useEffect(() => {
    if (reduced) { setPhase('done'); return; }
    if (phase !== 'intro') return;
    homeIntroPlayed = true;
    const morphTimer = window.setTimeout(() => setPhase('morph'), 1150);
    const doneTimer = window.setTimeout(() => setPhase('done'), 2350);
    return () => { window.clearTimeout(morphTimer); window.clearTimeout(doneTimer); };
  }, [reduced]);

  useEffect(() => {
    if (!introActive) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [introActive]);

  useEffect(() => {
    onIntroActiveChange?.(introActive);
    return () => onIntroActiveChange?.(false);
  }, [introActive, onIntroActiveChange]);

  useLayoutEffect(() => {
    if (phase === 'done') return;
    let mounted = true;
    const measure = () => {
      if (!mounted) return;
      const introEl = introLogoRef.current;
      const finalEl = finalBrandRef.current;
      if (!introEl || !finalEl) return;
      const a = introEl.getBoundingClientRect();
      const b = finalEl.getBoundingClientRect();
      if (!a.width || !b.width) return;
      const targetX = Math.min(Math.max(b.left + b.width / 2, b.width / 2), window.innerWidth - b.width / 2);
      setLogoShift({ x: Math.round(targetX - (a.left + a.width / 2)), y: Math.round(b.top + b.height / 2 - (a.top + a.height / 2)) });
    };
    const frame = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => { mounted = false; cancelAnimationFrame(frame); window.removeEventListener('resize', measure); };
  }, [phase]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || reduced || paused) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [active, paused, reduced, setActive, slides.length]);

  const go = (direction: number) => setActive((current + direction + count) % count);
  const logoTransform = intro ? `translate(-50%, -50%) scale(${introScale})` : `translate(calc(-50% + ${logoShift.x}px), calc(-50% + ${logoShift.y}px)) scale(1)`;

  return <section aria-label="John Hay Hotels" data-phase={phase} className="relative flex min-h-dvh w-full max-w-full min-w-0 flex-col overflow-hidden bg-[#0b1511] pt-[72px] text-white md:pt-[84px]">
    <div aria-hidden="true" className="absolute inset-0">
      {slides.map((item, index) => <Photo key={item.image} file={item.image} alt="" eager={index === 0} className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1600ms] ease-out ${index === current ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`} />)}
      <div className={`absolute inset-0 bg-[#0a1410] transition-opacity duration-[1200ms] ${intro ? 'opacity-75' : 'opacity-55'}`} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/55" />
    </div>

    {!reduced && phase !== 'done' && <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <div ref={introLogoRef} className="absolute top-1/2 left-1/2" style={{ transform: logoTransform, transition: 'transform 1100ms cubic-bezier(0.76, 0, 0.24, 1)', willChange: 'transform' }}>
        <div className="animate-hero-logo-in"><Brand /></div>
      </div>
      <div className="absolute top-[calc(50%+64px)] left-1/2 -translate-x-1/2 animate-hero-fade-in text-center md:top-[calc(50%+92px)]" style={{ animationDelay: '250ms' }}>
        <div className={`transition-opacity duration-500 ${phase === 'intro' ? 'opacity-100' : 'opacity-0'}`}>
          <span className="mx-auto mb-3 block h-px w-10 bg-[#cbb17c]/80" />
          <p className={`${medium} text-[9px] tracking-[3px] text-white/75 uppercase md:text-[10px]`}>Camp John Hay · Baguio City</p>
        </div>
      </div>
    </div>}

    <header className={`fixed inset-x-0 top-0 z-50 w-full max-w-full flex-none px-4 pt-2 pb-1 transition-[background-color,box-shadow,backdrop-filter] duration-300 md:px-8 md:pt-3 md:pb-2 ${scrolled || menuOpen ? 'bg-[#0f1d18]/92 shadow-[0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md' : 'bg-transparent'}`}>
      <div className="mx-auto flex w-full max-w-[1440px] min-w-0 items-center justify-between gap-4">
        <div ref={finalBrandRef} className="min-w-0 shrink-0"><Brand /></div>
        <nav aria-label="Primary" className={`${medium} hidden min-w-0 flex-1 flex-wrap items-center justify-center gap-x-4 gap-y-1 px-2 text-[10px] leading-[13px] tracking-[1px] uppercase md:flex`}>{nav.map(n => <a key={n.label} href={n.href} aria-current={n.href === '#home' ? 'page' : undefined} className={`py-0.5 transition-colors ${n.href === '#home' ? 'text-[#cbb17c]' : 'text-white/75 hover:text-white'}`}>{n.label}</a>)}</nav>
        <div className="flex shrink-0 items-center gap-3">
          <button type="button" onClick={onBook} style={{ transitionDelay: revealed ? '450ms' : '0ms' }} className={`${medium} inline-flex items-center gap-2 border-b border-[#cbb17c] pb-1 text-[10px] tracking-[1.4px] text-white uppercase transition-opacity duration-500 ${revealed ? 'opacity-100' : 'opacity-0'}`}><span className="hidden md:inline">Book your stay</span><span className="md:hidden">Book</span><Glyph name="arrow-right" className="size-[15px] text-[#cbb17c]" /></button>
          <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="flex size-11 items-center justify-center border border-white/30 text-[22px] text-white md:hidden">{menuOpen ? <Glyph name="close" className="size-5" /> : <Glyph name="menu" className="size-5" />}</button>
        </div>
      </div>
      {menuOpen && <nav aria-label="Homepage navigation" className="mt-4 grid grid-cols-2 gap-x-4 border border-[#e3ded4] bg-[#f6f6f4] p-4 md:hidden">{nav.map(n => <a key={n.label} href={n.href} aria-current={n.href === '#home' ? 'page' : undefined} onClick={() => setMenuOpen(false)} className={`flex min-h-9 items-center text-[10px] tracking-[1px] uppercase ${n.href === '#home' ? 'text-[#36554d]' : 'text-[#5a5556]'}`}>{n.label}</a>)}<button type="button" onClick={() => { setMenuOpen(false); onBook(); }} className={`${medium} col-span-2 mt-2 flex min-h-10 items-center justify-center bg-[#36554d] text-[10px] tracking-[1.2px] text-white uppercase`}>Book your stay</button></nav>}
    </header>

    <div className="relative z-10 flex w-full max-w-full min-w-0 flex-1 items-start justify-center px-3 py-3 md:items-center md:py-0">
      <div className="relative w-full max-w-full min-w-0 md:h-[86vh] md:min-h-[600px] md:w-[min(94vw,100%)]" style={{ filter: 'drop-shadow(0 30px 55px rgba(0,0,0,0.38))' }}>
        <div className="relative min-w-0 w-full transition-[clip-path,opacity] duration-[1300ms] ease-out motion-reduce:transition-none md:h-full" style={{ clipPath: intro ? 'inset(38% 34% 38% 34%)' : 'inset(0% 0% 0% 0%)', opacity: intro ? 0 : 1, transition: 'clip-path 1300ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease-out', willChange: 'clip-path' }} aria-hidden={intro || undefined} inert={intro || undefined}>
          <div className="grid w-full max-w-full min-w-0 border border-[#d5d2cc]/70 md:h-full md:grid-cols-[minmax(0,56%)_minmax(0,44%)] lg:grid-cols-[minmax(0,48%)_minmax(0,52%)]">
            <div className="relative flex w-full max-w-full min-w-0 flex-col overflow-visible bg-[#fffdf9] px-6 pt-5 pb-4 text-[#2f2b2c] md:min-h-0 md:px-7 md:pt-[clamp(20px,3vh,32px)] md:pb-[clamp(128px,16.5vh,148px)] lg:px-8 xl:px-10">
              <div className="flex flex-1 flex-col justify-center py-4 md:py-[clamp(12px,2.5vh,24px)]">
                <div key={current} className="animate-hero-copy-in">
                  <div className="mb-3 flex items-center gap-3 md:mb-[clamp(8px,1.2vh,12px)]">
                    <span className="h-px w-8 bg-[#cbb17c]" />
                    <p className={`${medium} text-[10px] tracking-[2.4px] text-[#7a6332] uppercase`}>{slide.eyebrow}</p>
                  </div>
                  <h1 id="hero-title" className="whitespace-pre-line font-['Poppins:Light'] text-[30px] leading-[36px] tracking-[1px] uppercase md:text-[32px] md:leading-[38px] lg:text-[clamp(32px,3.1vw,38px)] lg:leading-[clamp(38px,3.9vw,44px)]">{slide.title}</h1>
                  <p className="mt-4 max-w-[420px] text-[12px] leading-5 text-[#5a5556] md:mt-[clamp(10px,1.6vh,16px)] lg:text-[13px] lg:leading-6">{slide.description}</p>
                  {slide.cta && <a href={slide.cta.href} className="group mt-5 inline-flex items-center gap-3 border-b border-[#cbb17c] pb-1 text-[10px] tracking-[1.4px] text-[#36554d] uppercase md:mt-[clamp(12px,2vh,20px)]">{slide.cta.label}<Glyph name="arrow-right" className="size-[15px] text-[#7a6332] transition-transform group-hover:translate-x-1" /></a>}
                </div>
                <div className="pt-4 md:pt-[clamp(12px,2.5vh,24px)]">
                  <div className="flex items-center gap-2">
                    <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className="flex size-9 items-center justify-center border border-[#d5d2cc] text-[#36554d] transition-colors hover:border-[#36554d] hover:bg-[#36554d] hover:text-white"><Glyph name="arrow-left" className="size-4" /></button>
                    <button type="button" aria-label="Next slide" onClick={() => go(1)} className="flex size-9 items-center justify-center border border-[#d5d2cc] text-[#36554d] transition-colors hover:border-[#36554d] hover:bg-[#36554d] hover:text-white"><Glyph name="arrow-right" className="size-4" /></button>
                    {reduced && <button type="button" aria-label="Pause slideshow" onClick={() => setPaused(p => !p)} className="flex size-9 items-center justify-center border border-[#d5d2cc] text-[#36554d] transition-colors hover:border-[#36554d] hover:bg-[#36554d] hover:text-white"><Glyph name="pause" className="size-4" /></button>}
                    {!reduced && <button type="button" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused(p => !p)} className="flex size-9 items-center justify-center border border-[#d5d2cc] text-[#36554d] transition-colors hover:border-[#36554d] hover:bg-[#36554d] hover:text-white"><Glyph name={paused ? 'play' : 'pause'} className="size-4" /></button>}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden items-center gap-1 min-[380px]:flex">{slides.map((item, index) => <button key={item.image} type="button" aria-label={'Show slide ' + (index + 1) + ' of ' + slides.length} aria-current={index === current} className="flex size-6 items-center justify-center"><span className={'h-1.5 rounded-full transition-all ' + (index === current ? 'w-4 bg-[#cbb17c]' : 'w-1.5 bg-[#c9c5bd]')} /></button>)}</div>
                    <span className={`${medium} whitespace-nowrap text-[10px] tracking-[1.5px] text-[#7a6332]`}>{String(current + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative h-[200px] w-full min-w-0 overflow-hidden bg-[#e9e4db] md:h-full">
              {slides.map((item, index) => <Photo key={item.image} file={item.image} alt="" className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[1400ms] ease-out ${index === current ? 'scale-100 opacity-100' : 'scale-105 opacity-0'}`} />)}
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/5" />
              <div className="absolute top-4 right-4 border border-white/30 bg-black/25 px-3 py-2 text-[9px] tracking-[2px] text-white uppercase backdrop-blur-sm">{slide.eyebrow}</div>
            </div>

            <div className="relative z-20 col-span-full mt-2 min-w-0 max-w-full px-3 pb-2 md:absolute md:inset-x-8 md:bottom-[clamp(20px,3.5vh,32px)] md:col-auto md:mt-0 md:px-0 md:pb-0"><div className="min-w-0 max-w-full">{bookingBar}</div></div>
          </div>
        </div>
      </div>
    </div>
  </section>
}
function ResponsiveCopy({ desktop, mobile }: { desktop: string; mobile: string }) {
  return <><span className="hidden md:inline">{desktop}</span><span className="md:hidden">{mobile}</span></>;
}
type RoomCardRoom = {
  id: number;
  name: string;
  guests: number;
  wing: string;
  image: string;
  originalPrice: string;
  price: string;
  discount: string;
  description: string;
  amenities: { name: string; icon: LucideIcon }[];
};

function RoomCard({ room, onViewRoom }: { room: RoomCardRoom; onViewRoom: (room: RoomCardRoom) => void }) {
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const amenities = room.amenities ?? [];
  const displayedAmenities = showAllAmenities ? amenities : amenities.slice(0, 3);
  const remainingAmenities = amenities.length - 3;
  return (
    <article
      className="group mx-auto w-full min-w-0 max-w-[340px] cursor-pointer"
      role="link"
      tabIndex={0}
      onClick={() => onViewRoom(room)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onViewRoom(room); } }}
    >
      {/* Image Card */}
      <div className="relative h-[300px] md:h-[340px] lg:h-[380px] overflow-hidden bg-stone-200">
        <img src={room.image} alt={room.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/75" />
        {room.discount && (
          <div className="absolute top-5 left-5 bg-[#d5bd80]/90 px-4 py-2">
            <span className="text-[11px] tracking-[2px] font-semibold text-[#393329]">{room.discount}</span>
          </div>
        )}
        <div className="absolute bottom-5 left-5 right-5 text-white">
          {room.guests > 0 && (
            <div className="flex items-center gap-2 text-sm mb-1">
              <Users size={17} />
              <span>Up to {room.guests} guests</span>
            </div>
          )}
          <p className="text-[#e4d3a3] text-sm mb-3 pl-0">{room.wing}</p>
          <h3 className="text-2xl md:text-3xl font-medium mb-4 tracking-tight">{room.name}</h3>
          {(room.originalPrice || room.price) && (
            <div className="flex flex-wrap items-center gap-1 text-sm md:text-base mb-6">
              <span className="text-white/80">from</span>
              {room.originalPrice && <span className="line-through text-white/50">{room.originalPrice}</span>}
              <span className="font-semibold">{room.price}</span>
              <span className="text-white/80">/ night</span>
            </div>
          )}
          <button type="button" onClick={(e) => { e.stopPropagation(); onViewRoom(room); }} className="flex items-center gap-4 border border-white/60 px-6 py-3 text-[11px] tracking-[3px] font-medium hover:bg-white hover:text-[#303b34] transition-all duration-300">
            VIEW ROOM
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
      {/* Description */}
      <div className="pt-4">
        <p className="text-[14px] md:text-[15px] text-gray-600 leading-6 line-clamp-2 font-['Poppins:Light'] tracking-[.02em]">{room.description}</p>
      </div>
      {/* Amenities */}
      {amenities.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-5">
          {displayedAmenities.map((amenity) => {
            const Icon = amenity.icon;
            return (
              <div key={amenity.name} className="flex items-center gap-2 bg-[#f5f5f3] px-3 py-2">
                <Icon size={15} className="text-[#a59765]" />
                <span className="text-xs text-gray-600 whitespace-nowrap">{amenity.name}</span>
              </div>
            );
          })}
        </div>
      )}
      {remainingAmenities > 0 && (
        <button type="button" onClick={(e) => { e.stopPropagation(); setShowAllAmenities(!showAllAmenities); }} className="flex items-center gap-2 mt-2 border border-gray-200 px-4 py-2 text-xs text-gray-600 hover:bg-gray-50 transition">
          {showAllAmenities ? 'Show less' : `+${remainingAmenities} more`}
          <ChevronDown size={13} className={`transition-transform ${showAllAmenities ? 'rotate-180' : ''}`} />
        </button>
      )}
    </article>
  );
}

type RoomCardListProps = {
  id?: string;
  rooms?: RoomCardRoom[];
  onViewRoom?: (room: RoomCardRoom) => void;
};

function RoomCardList({ id, rooms: roomList = [], onViewRoom }: RoomCardListProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const handleViewRoom = (room: RoomCardRoom) => {
    if (onViewRoom) onViewRoom(room);
  };
  const scrollByCard = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-room-card]');
    const gap = 24;
    const amount = (card?.offsetWidth ?? Math.round(el.clientWidth * 0.8)) + gap;
    el.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };
  return <section id={id} className="w-full bg-white py-8">
    <div className="mx-auto max-w-[1120px] px-5 md:px-8 lg:px-10">
      <div className="mb-4 flex items-center justify-end gap-2">
        <button type="button" aria-label="Scroll rooms left" onClick={() => scrollByCard(-1)} className="flex size-11 items-center justify-center rounded-full border border-[#d5d2cc] bg-white text-[#36554d] transition hover:bg-[#f6f6f4]">
          <ChevronLeft size={18} />
        </button>
        <button type="button" aria-label="Scroll rooms right" onClick={() => scrollByCard(1)} className="flex size-11 items-center justify-center rounded-full border border-[#d5d2cc] bg-white text-[#36554d] transition hover:bg-[#f6f6f4]">
          <ChevronRight size={18} />
        </button>
      </div>
      <div ref={scroller} className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:-mx-8 md:gap-6 md:px-8 lg:-mx-10 lg:px-10">
        {roomList.map((room) => (
          <div key={room.id} data-room-card className="w-[86%] shrink-0 snap-start sm:w-[72%] md:w-[46%] lg:w-[calc(33.333%-16px)]">
            <RoomCard room={room} onViewRoom={handleViewRoom} />
          </div>
        ))}
      </div>
    </div>
  </section>;
}

function App() {
  const readPage = (): Page => (pages.includes(location.hash.slice(1) as Page) ? location.hash.slice(1) : 'home') as Page;
  const [page, setPage] = useState<Page>(readPage);
  const [menu, setMenu] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [introActive, setIntroActive] = useState(false);
  const [guests, setGuests] = useState(2);
  const [children, setChildren] = useState(0);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [datesOpen, setDatesOpen] = useState(false);
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);
  const [activeRoom, setActiveRoom] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const offerPrompted = useRef(false);
  const today = new Date().toLocaleDateString('en-CA');
  const { content } = useContent();
  const startBooking = () => setBookingOpen(true);
  const nav = content.nav;
  const copy = content.copy;
  const email = content.site.email;
  const mail = `mailto:${email}`;
  const homeSlides: HeroSlide[] = content.homeHero.map(({ ctaLabel, ctaHref, ...slide }) => ({
    ...slide,
    cta: ctaLabel ? { label: ctaLabel, href: ctaHref } : undefined,
  }));
  const pageHero = content.pageHeroes[page] ?? { image: '36051.png', eyebrow: 'John Hay Hotels', title: page.toUpperCase(), subtitle: '' };
  useEffect(() => {
    const change = () => { const next = readPage(); setPage(next); setMenu(false); setDatesOpen(false); if (pages.includes(location.hash.slice(1) as Page)) window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    offerPrompted.current = false;
    setOfferOpen(false);
    if (!content.promo.enabled) return;
    const onScroll = () => {
      if (offerPrompted.current || window.scrollY < 32) return;
      offerPrompted.current = true;
      setOfferOpen(true);
      window.removeEventListener('scroll', onScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [content.promo.enabled]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { if (bookingOpen) dialog.current?.showModal(); else dialog.current?.close(); }, [bookingOpen]);
  useEffect(() => {
    const label = page === 'admin'
      ? 'Content admin'
      : page === 'bookings'
        ? 'My bookings'
        : page === 'roomdetails'
          ? activeRoom
          : nav.find(n => n.href === '#' + page)?.label || (page === 'reservations' ? 'Book your stay' : 'Sitemap');
    document.title = `${label} | John Hay Hotels`;
  }, [page, activeRoom, nav]);
  const book = (room = '') => { if (room) setActiveRoom(room); const roomId = content.rooms.find(item => item.title === room)?.id; setSelectedRoomIds(roomId ? [roomId] : []); location.hash = 'reservations'; window.scrollTo({ top: 0, behavior: 'instant' }); };
  const openRoom = (room = '') => { setActiveRoom(room); location.hash = 'roomdetails'; window.scrollTo({ top: 0, behavior: 'instant' }); };
  const flat = ['daytour', 'reservations', 'roomdetails', 'sitemap', 'bookings'].includes(page);
  const darkHeader = page === 'daytour';
  const simpleFooter = ['daytour', 'gallery', 'offers'].includes(page);
  const estate = page === 'facilities' || page === 'attractions';
  const wing = page === 'garden' || page === 'forest' ? page : null;
  const heroImage = pageHero.image;
  const heroTitle = pageHero.title;
  const heroEyebrow = pageHero.eyebrow;
  const heroSubtitle = pageHero.subtitle;
  const toRoomCard = (room: (typeof content.rooms)[number], index: number): RoomCardRoom => ({
    id: index + 1,
    name: room.title,
    guests: room.guests,
    wing: room.wing === 'garden' ? 'Garden Wing' : 'Forest Wing',
    image: assetUrl(room.file),
    originalPrice: room.originalPrice,
    price: room.price,
    discount: room.discount,
    description: room.text,
    amenities: room.amenities.map(amenity => ({ name: amenity.name, icon: roomAmenityIconMap[amenity.icon] ?? Wifi })),
  });
  const homeRoomCards: RoomCardRoom[] = content.rooms.map(toRoomCard);
  const gardenRoomCards = content.rooms.filter(room => room.wing === 'garden').map(toRoomCard);
  const forestRoomCards = content.rooms.filter(room => room.wing === 'forest').map(toRoomCard);
  const heroBookingBar = <BookingBar checkIn={checkIn} checkOut={checkOut} setCheckIn={setCheckIn} setCheckOut={setCheckOut} guests={guests} setGuests={setGuests} datesOpen={datesOpen} setDatesOpen={setDatesOpen} onBook={() => book()} today={today} page="home" variant="hero" />;
  const bookingBar = <div id="booking" className="relative mx-auto w-full min-w-0 max-w-[848px] text-left text-[#2f2b2c]">
    <div className={`grid w-full min-w-0 border border-[#d5d2cc] bg-white ${(page === 'home' || page === 'allrooms') ? 'md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]' : 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}`}>
      <button onClick={() => setDatesOpen(!datesOpen)} aria-expanded={datesOpen} className="min-h-[72px] px-4 py-3 text-left md:border-r md:border-[#d5d2cc]">
        <span className={`${medium} mb-1 block text-[11px] leading-[14px] tracking-[1px] text-[#5a5556]`}>CHECK-IN & CHECK-OUT*</span>
        <span className="flex items-center gap-2 text-[#717976]"><Icon>calendar_today</Icon>{checkIn && checkOut ? `${checkIn} — ${checkOut}` : 'Select dates'}</span>
      </button>
      {(page === 'home' || page === 'allrooms') && <div className="border-t border-[#d5d2cc] px-4 py-2 md:border-t-0 md:border-r"><p className={`${medium} text-[11px] tracking-[1px] text-[#5a5556]`}>GUESTS</p><div className="flex items-center justify-between"><button aria-label="Decrease guests" className="flex size-11 items-center justify-center" onClick={() => setGuests(Math.max(1, guests - 1))}><img src={A + '0d889.svg'} alt="" width="14" height="14" /></button><span>{guests} {guests === 1 ? 'guest' : 'guests'}</span><button aria-label="Increase guests" className="flex size-11 items-center justify-center" onClick={() => setGuests(Math.min(12, guests + 1))}><img src={A + 'db673.svg'} alt="" width="14" height="14" /></button></div></div>}
      <button onClick={() => checkIn && checkOut ? book() : setDatesOpen(true)} className={`${button} ${green} min-h-[56px]`}>Check availability</button>
    </div>
    {datesOpen && <div className="absolute top-full z-30 mt-2 grid w-full gap-4 border border-[#d5d2cc] bg-white p-5 shadow-xl sm:grid-cols-2"><label>Check-in<input autoFocus type="date" min={today} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut(''); }} className="mt-2 min-h-11 w-full border border-[#d5d2cc] px-3" /></label><label>Check-out<input type="date" min={checkIn || today} value={checkOut} onChange={e => setCheckOut(e.target.value)} className="mt-2 min-h-11 w-full border border-[#d5d2cc] px-3" /></label><button disabled={!checkIn || !checkOut || checkOut <= checkIn} onClick={() => setDatesOpen(false)} className={`${button} ${green} disabled:opacity-50 sm:col-span-2`}>Apply dates</button></div>}
  </div>;
  if (page === 'admin') return <Admin />;

  return <div className="min-h-dvh w-full max-w-full min-w-0 overflow-x-hidden bg-white">
    {page === 'home' && <HomeHero slides={homeSlides} active={heroSlide} setActive={setHeroSlide} onBook={() => book()} onIntroActiveChange={setIntroActive} bookingBar={heroBookingBar} />}
    {page !== 'home' && (
    <section className={`relative flex flex-col ${flat ? (darkHeader ? 'border-b border-[#d5d2cc] bg-white text-[#2f2b2c]' : 'bg-[#36554d] text-white') : (wing ? 'text-white min-h-[450px] md:min-h-[520px]' : 'text-white min-h-[340px] md:min-h-[440px]')}`}>
      {!flat && <><Photo key={heroImage} file={heroImage} alt="" className={`absolute inset-0 h-full w-full ${page === 'events' ? 'hidden md:block' : ''}`} />
      <div className={`absolute inset-0 ${page === 'events' ? 'bg-[#101e1a] md:bg-black/60' : 'bg-gradient-to-b from-black/65 via-black/55 to-black/70'}`} /></>}
      <header className={`fixed inset-x-0 top-0 z-50 w-full transition-[background-color,box-shadow,backdrop-filter,border-color] duration-300 ${
        flat
          ? (darkHeader
            ? 'border-b border-[#d5d2cc] bg-white/96 text-[#2f2b2c] shadow-[0_1px_0_rgba(0,0,0,0.04)] backdrop-blur-md'
            : 'bg-[#36554d]/96 text-white shadow-[0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-md')
          : ((scrolled || menu)
            ? 'bg-white/96 text-[#2f2b2c] shadow-[0_1px_0_rgba(0,0,0,0.06)] backdrop-blur-md'
            : 'bg-transparent text-white')
      }`}>
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-6 py-4 md:py-5">
        <Brand dark={darkHeader || (!flat ? (scrolled || menu) : false)} />
        <nav aria-label="Primary" className={`hidden items-center gap-2 xl:flex ${(!flat && (scrolled || menu)) || darkHeader ? 'text-[#2f2b2c]' : ''}`}>{nav.map(n => <a key={n.label} href={n.href} aria-current={n.href === '#' + page ? 'page' : undefined} className={`${medium} flex min-h-11 items-center text-[11px] leading-[14px] tracking-[1px] uppercase hover:underline ${n.href === '#' + page ? 'underline underline-offset-4' : ''}`}>{n.label}</a>)}</nav>
        <div className="flex items-center gap-2"><button onClick={() => book()} className={`${button} ${(flat && !darkHeader) ? 'bg-[#cbb17c] text-[#2f2b2c]' : green} gap-2 !px-4`}><span className="text-[#cbb17c]">{(darkHeader || (!flat && (scrolled || menu))) ? <><img src={A + '80d09.svg'} alt="" width="16" height="16" className="md:hidden" /><span className="hidden md:inline"><Icon>concierge</Icon></span></> : <Icon>park</Icon>}</span><span className="hidden md:inline">Book your stay</span><span className="md:hidden">Book</span></button><button aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)} className={`flex size-11 items-center justify-center rounded-[2px] border text-[20px] xl:hidden ${(darkHeader || (!flat && (scrolled || menu))) ? 'border-[#d5d2cc] text-[#2f2b2c]' : 'border-white/50'}`}>{menu ? '×' : <Icon>menu</Icon>}</button></div>
        </div>
        {menu && <nav aria-label="Mobile navigation" className="absolute top-full right-0 left-0 grid bg-[#263f38] px-6 py-4 text-white shadow-xl sm:grid-cols-2">{nav.map(n => <a key={n.label} href={n.href} aria-current={n.href === '#' + page ? 'page' : undefined} onClick={() => setMenu(false)} className="flex min-h-11 items-center border-b border-white/15">{n.label}</a>)}</nav>}
      </header>
      <div aria-hidden="true" className={`${flat ? 'h-[76px] md:h-[92px]' : 'h-[72px] md:h-[84px]'}`} />
      {!flat && <div className="relative mx-auto flex w-full max-w-[1000px] flex-1 flex-col items-center justify-center gap-5 px-6 text-center py-10">
        <Eyebrow light>{heroEyebrow}</Eyebrow>
        <h1 className="whitespace-pre-line font-['Poppins:Light'] text-[32px] leading-[38px] tracking-[.5px] uppercase md:text-[56px] md:leading-[64px]">{heroTitle}</h1>
        {heroSubtitle && <p className="max-w-[720px] text-[14px] leading-[22px] md:text-[16px] md:leading-6">{heroSubtitle}</p>}
      </div>}
      {(wing || page === 'allrooms') && <div className="relative px-6 pb-6 md:pb-8">{bookingBar}</div>}
    </section>
    )}    <main>
      {page === 'daytour' && <DayTour />}
      {estate && <Facilities />}
      {page === 'gallery' && <Gallery />}
      {page === 'offers' && <Offers />}
      {page === 'contact' && <Contact />}
      {page === 'reservations' && <Reservations checkIn={checkIn} checkOut={checkOut} setCheckIn={setCheckIn} setCheckOut={setCheckOut} guests={guests} setGuests={setGuests} children={children} setChildren={setChildren} selectedRoomIds={selectedRoomIds} setSelectedRoomIds={setSelectedRoomIds} onConfirm={startBooking} />}
      {page === 'bookings' && <MyBookings />}
      {page === 'roomdetails' && <RoomDetails key={activeRoom} roomTitle={activeRoom} onReserve={({ room, checkIn, checkOut, adults, children }) => { setCheckIn(checkIn); setCheckOut(checkOut); setGuests(adults); setChildren(children); book(room); }} onAddRoom={() => { location.hash = 'home'; window.setTimeout(() => document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }} />}
      {page === 'sitemap' && <section className={`${container} py-12 md:py-20`}><Heading>Sitemap</Heading><nav aria-label="Sitemap" className="mt-8 grid gap-2 sm:grid-cols-2">{[...nav, { label: 'Room and suites', href: '#allrooms' }, { label: 'Book your stay', href: '#reservations' }].filter((n, i, arr) => arr.findIndex(x => x.href === n.href) === i).map(n => <a key={n.label} href={n.href} className="flex min-h-11 items-center text-[#36554d] underline">{n.label}</a>)}</nav></section>}
      {page === 'home' && <>
        <section id="welcome" className={`${container} grid items-center gap-6 py-12 md:grid-cols-2 md:gap-12 md:py-20`}>
          <Photo file={copy.welcome.image} alt="John Hay Hotels among the Baguio pine forests" className="h-[280px] w-full md:h-[420px]" />
          <div className="space-y-5"><Eyebrow>{copy.welcome.eyebrow}</Eyebrow><Heading><span className="hidden md:inline whitespace-pre-line">{copy.welcome.headingDesktop}</span><span className="md:hidden">{copy.welcome.headingMobile}</span></Heading><p className="text-[#5a5556]"><ResponsiveCopy desktop={copy.welcome.bodyDesktop} mobile={copy.welcome.bodyMobile} /></p><p className="hidden text-[#5a5556] md:block">{copy.welcome.extraBody}</p><div className="flex flex-wrap gap-4 pt-2"><a href={copy.welcome.primaryHref} className={`${button} ${green}`}>{copy.welcome.primaryLabel}</a><a href={copy.welcome.secondaryHref} className={`${button} border border-[#36554d] text-[#36554d]`}>{copy.welcome.secondaryLabel}</a></div></div>
        </section>
        <section id="wings" className="bg-[#f6f6f4] py-12 md:py-20"><div className={`${container} space-y-12 md:space-y-16`}>{(['garden', 'forest'] as const).map(w => { const item = content.wings[w]; return <div key={w} className={`grid items-center gap-6 md:gap-10 ${w === 'garden' ? 'md:grid-cols-[5fr_7fr]' : 'md:grid-cols-[7fr_5fr]'}`}><Photo file={item.image} alt={`The ${item.label} at John Hay Hotels`} className={`h-[250px] w-full md:h-[380px] ${w === 'garden' ? 'md:order-2' : ''}`} /><div className="space-y-4"><Eyebrow>{item.eyebrow}</Eyebrow><Heading>{item.homeHeading}</Heading><p className="text-[#5a5556]"><ResponsiveCopy desktop={item.description} mobile={item.shortDescription} /></p><a href={'#' + w} className={`${button} ${green}`}>View rooms</a></div></div>; })}</div></section>
        <section id="rooms" className="w-full bg-white py-12 md:py-20">
          <div className={`${container} mb-6 space-y-2 text-center md:mb-10`}><Eyebrow>{copy.homeRooms.eyebrow}</Eyebrow><Heading>{copy.homeRooms.heading}</Heading></div>
          <RoomCardList rooms={homeRoomCards} onViewRoom={(room) => openRoom(room.name)} />
        </section>
      </>}
      {(page === 'home' || page === 'dining') && <section className={`${container} py-12 md:py-20`}>
        <div className={`mb-6 space-y-2 md:mb-12 ${page === 'home' ? 'text-center' : ''}`}><Eyebrow>{page === 'home' ? copy.homeDining.eyebrow : copy.diningPage.eyebrow}</Eyebrow><Heading>{page === 'home' ? copy.homeDining.heading : copy.diningPage.heading}</Heading></div>
        <div className="grid gap-6 md:grid-cols-3 md:gap-8">{content.dining.slice(0, page === 'home' ? 3 : 5).map((r) => <article key={r.id} className="overflow-hidden rounded-[2px] border border-[#d5d2cc] bg-white"><Photo file={r.file} alt={r.title} className="h-[224px] w-full" /><div className="space-y-3 p-6"><div className="space-y-1"><Eyebrow>{r.wing}</Eyebrow><h3 className={`${medium} text-[20px] leading-7 tracking-[.1px] uppercase`}>{r.title}</h3></div><p className="text-[#5a5556]"><ResponsiveCopy desktop={r.text} mobile={r.mobile} /></p></div></article>)}</div>
      </section>}
      {page === 'allrooms' && <section className={`${container} space-y-12 py-12 md:space-y-16 md:py-20`}>
        <div className="mx-auto max-w-[760px] space-y-4 text-center"><Eyebrow>{copy.roomsPage.eyebrow}</Eyebrow><Heading>{copy.roomsPage.heading}</Heading><p className="text-[#5a5556]">{copy.roomsPage.description}</p></div>
        <div className="space-y-6"><div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d5d2cc] pb-4"><div className="space-y-2"><Eyebrow>{content.wings.garden.eyebrow}</Eyebrow><h2 className="font-['Poppins:Light'] text-[28px] leading-[34px] tracking-[0.5px] text-[#2f2b2c] uppercase md:text-[40px] md:leading-[48px]">{copy.roomsPage.gardenLabel}</h2><p className="max-w-[720px] text-[#5a5556]">{content.wings.garden.shortDescription}</p></div><a href="#garden" className={`${button} border border-[#36554d] text-[#36554d]`}>View Garden Wing</a></div><RoomCardList rooms={gardenRoomCards} onViewRoom={(room) => openRoom(room.name)} /></div>
        <div className="space-y-6"><div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d5d2cc] pb-4"><div className="space-y-2"><Eyebrow>{content.wings.forest.eyebrow}</Eyebrow><h2 className="font-['Poppins:Light'] text-[28px] leading-[34px] tracking-[0.5px] text-[#2f2b2c] uppercase md:text-[40px] md:leading-[48px]">{copy.roomsPage.forestLabel}</h2><p className="max-w-[720px] text-[#5a5556]">{content.wings.forest.shortDescription}</p></div><a href="#forest" className={`${button} border border-[#36554d] text-[#36554d]`}>View Forest Wing</a></div><RoomCardList rooms={forestRoomCards} onViewRoom={(room) => openRoom(room.name)} /></div>
      </section>}
      {wing && <>
        <section className={`${container} space-y-5 py-12 text-center md:py-20`}><Eyebrow>{content.wings[wing].introEyebrow}</Eyebrow><Heading>{content.wings[wing].introTitle}</Heading><p className="mx-auto max-w-[740px] text-[#5a5556]"><ResponsiveCopy desktop={content.wings[wing].introBody} mobile={content.wings[wing].introBodyMobile} /></p></section>
        <RoomCardList id="rooms" rooms={content.rooms.filter(r => r.wing === wing).map((r, i) => ({ id: i + 1, name: r.title, guests: r.guests, wing: wing === 'garden' ? 'Garden Wing' : 'Forest Wing', image: assetUrl(r.file), originalPrice: r.originalPrice, price: r.price, discount: r.discount, description: r.text, amenities: r.amenities.map(a => ({ name: a.name, icon: roomAmenityIconMap[a.icon] ?? Wifi })) }))} onViewRoom={(room) => openRoom(room.name)} />
      </>}
      {page === 'events' && <Events />}
      {(page === 'home' || page === 'dining' || page === 'events') && <section className={`relative overflow-hidden px-6 py-12 text-center text-white md:py-20 ${page === 'events' ? 'hidden md:block' : ''}`}><Photo file={page === 'home' ? copy.welcome.image : heroImage} alt="" className="absolute inset-0 h-full w-full" /><div className="absolute inset-0 bg-[#36554d]/85" /><div className="relative mx-auto max-w-[896px] space-y-6">{(page === 'home' ? copy.homeCta.eyebrow : page === 'dining' ? copy.diningCta.eyebrow : copy.eventsCta.eyebrow) && <Eyebrow light>{page === 'home' ? copy.homeCta.eyebrow : page === 'dining' ? copy.diningCta.eyebrow : copy.eventsCta.eyebrow}</Eyebrow>}<Heading>{page === 'home' ? copy.homeCta.heading : page === 'dining' ? copy.diningCta.heading : copy.eventsCta.heading}</Heading>{page === 'dining' && <p className="mx-auto max-w-[580px] md:text-[16px] md:leading-6">{copy.diningCta.description} <span className="hidden md:inline">Tell us your date and group size.</span></p>}<div className="flex flex-col justify-center gap-4 pt-2 md:flex-row">{page === 'home' ? <button onClick={() => book()} className={`${button} bg-[#cbb17c] text-[#2f2b2c]`}>{copy.homeCta.primaryLabel}</button> : <a href={`${mail}?subject=${encodeURIComponent(page === 'dining' ? copy.diningCta.primarySubject : 'Event inquiry')}`} className={`${button} bg-[#cbb17c] text-[#2f2b2c]`}>{page === 'dining' ? copy.diningCta.primaryLabel : copy.eventsCta.primaryLabel}</a>}<a href={page === 'home' ? copy.homeCta.secondaryHref : mail} className={`${button} border border-white`}>{page === 'home' ? copy.homeCta.secondaryLabel : page === 'dining' ? copy.diningCta.secondaryLabel : copy.eventsCta.secondaryLabel}</a></div></div></section>}
    </main>
    <footer className={`${green}`}>
      {simpleFooter ? <div className={`${container} hidden items-start gap-12 py-16 md:grid md:grid-cols-3`}><div className="space-y-3"><p className={`${medium} text-[16px] tracking-[1.6px]`}>CAMP JOHN HAY HOTELS</p><p className="text-[11px] tracking-[1px] text-[#f0dfb8]">{content.site.footerSubtitle}</p></div><p>{content.site.address}</p><a href={mail} className="break-all text-[#f0dfb8]">{email}</a></div> : <div className={`${container} hidden gap-12 py-16 md:grid md:grid-cols-3`}>
        <div className="space-y-5"><Brand footer /><p className={`${medium} text-[11px] tracking-[1px] text-[#f0dfb8]`}>{content.site.footerSocialHeading}</p><p>{content.site.socialNote}</p></div>
        <div><h3 className={`${medium} mb-4 text-[16px] text-[#f0dfb8]`}>{content.site.footerExploreHeading}</h3><div className="grid grid-cols-2 gap-x-4">{nav.map(n => <a className="flex min-h-11 items-center hover:underline" key={n.label} href={n.href}>{n.label}</a>)}<a className="flex min-h-11 items-center" href="#bookings">{content.site.findBookingLabel}</a></div></div>
        <div className="space-y-4"><h3 className={`${medium} mb-4 text-[16px] text-[#f0dfb8]`}>{content.site.footerContactHeading}</h3><p className="flex gap-3"><span className="text-[#cbb17c]"><Icon>location_on</Icon></span>{content.site.address}</p><a className="flex min-h-11 items-start gap-3 break-all" href={mail}><span className="text-[#cbb17c]"><Icon>mail</Icon></span>{email}</a></div>
      </div>}
      <div className={`${container} space-y-3 py-10 md:hidden`}><p className={`${medium} text-[16px] tracking-[1.6px]`}>CAMP JOHN HAY HOTELS</p>{page === 'home' && <p className="text-[11px] text-[#f0dfb8]">{content.site.footerSubtitle}</p>}<p>{content.site.addressShort}{page === 'home' ? ', Benguet, Philippines' : ''}</p>{page === 'home' && <a href={mail} className="block min-h-11 break-all">{email}</a>}<a href="#bookings" className="block min-h-11 text-[#f0dfb8]">{content.site.findBookingLabel}</a><a href="#admin" className="block min-h-11 text-[#f0dfb8]">Content admin</a></div>
      <div className="border-t border-white/15"><div className={`${container} flex flex-wrap justify-between gap-4 py-5`}><div className="hidden gap-4 md:flex"><a href="#home">Home</a><span>|</span><a href="#sitemap">Sitemap</a><span>|</span><a href="#admin">Content admin</a></div><p className="text-[12px] md:text-[14px]">© {new Date().getFullYear()} CAMP JOHN HAY HOTELS. All Rights Reserved</p></div></div>
    </footer>
    <OfferModal
      isOpen={offerOpen}
      onClose={() => setOfferOpen(false)}
      onBook={() => {
        setOfferOpen(false);
        book();
      }}
    />
    <dialog ref={dialog} onCancel={() => setBookingOpen(false)} onClick={e => { if (e.target === e.currentTarget) setBookingOpen(false); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-xl overflow-auto border border-[#d5d2cc] bg-white p-5 text-[#2f2b2c] shadow-2xl backdrop:bg-black/65 sm:p-7" aria-labelledby="booking-title">
      <CheckoutPanel
        key={`${bookingOpen ? 'open' : 'closed'}|${selectedRoomIds.join('|')}|${checkIn}|${checkOut}|${guests}|${children}`}
        initialRoomIds={selectedRoomIds}
        checkIn={checkIn}
        checkOut={checkOut}
        setCheckIn={setCheckIn}
        setCheckOut={setCheckOut}
        guests={guests}
        setGuests={setGuests}
        children={children}
        setChildren={setChildren}
        onClose={() => setBookingOpen(false)}
      />
    </dialog>
  </div>;
}
function Events() {
  const { content } = useContent();
  const { gatherings, steps } = content.events;
  return <><section className={`${container} py-12 md:py-20`}><div className="mb-6 space-y-2 md:mb-12 md:text-center"><Eyebrow><span className="md:hidden">{content.copy.events.eyebrowMobile}</span><span className="hidden md:inline">{content.copy.events.eyebrowDesktop}</span></Eyebrow><Heading>{content.copy.events.heading}</Heading></div><div className="grid gap-4 md:grid-cols-2 md:gap-6">{gatherings.map(item => <article key={item.id} className="group relative overflow-hidden rounded-[2px] border border-[#d5d2cc]"><Photo file={item.image} alt={`${item.title} at John Hay Hotels`} className="block h-[220px] w-full transition-transform duration-500 group-hover:scale-105 md:h-[260px]" /><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10251f]/90 via-[#10251f]/25 to-transparent" /><h3 className={`${medium} absolute inset-x-0 bottom-0 p-6 text-[16px] tracking-[.4px] text-white uppercase md:text-[18px]`}>{item.title}</h3></article>)}</div></section><section className="bg-[#f6f6f4] py-12 md:py-20"><div className={container}><div className="mb-6 space-y-2 md:mb-12 md:text-center"><div className="hidden md:block"><Eyebrow>{content.copy.events.stepsEyebrow}</Eyebrow></div><Heading>{content.copy.events.stepsHeading}</Heading></div><div className="mx-auto grid max-w-[976px] gap-4 md:grid-cols-3 md:gap-8">{steps.map((step, i) => <article key={step.id} className="space-y-3 border border-[#d5d2cc] bg-white p-6 md:p-8"><p className="text-[26px] leading-8 text-[#7a6332]">0{i + 1}</p><h3 className={`${medium} text-[20px] leading-7`}>{step.title}</h3><p className="text-[#5a5556]">{step.text}</p></article>)}</div></div></section></>;
}
const field = 'mt-2 min-h-11 w-full min-w-0 border border-[#d5d2cc] bg-white px-3 py-2 text-[14px] text-[#2f2b2c] placeholder:text-[#717976]';
const labelStyle = `${medium} block text-[11px] leading-[14px] tracking-[1px] uppercase`;
const money = (value: number) => Number.isFinite(value) ? `₱${value.toLocaleString('en-PH')}` : 'On request';
function Counter({ label, value, min = 0, onChange }: { label: string; value: number; min?: number; onChange: (value: number) => void }) {
  return <div className="relative flex min-w-[88px] items-center justify-between"><button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="flex size-11 shrink-0 items-center justify-center disabled:opacity-40"><img src={A + '0d889.svg'} alt="" width="14" height="14" /></button><output className="pointer-events-none absolute left-1/2 -translate-x-1/2" aria-label={label} aria-live="polite">{value}</output><button type="button" aria-label={`Increase ${label}`} disabled={value >= 20} onClick={() => onChange(Math.min(20, value + 1))} className="flex size-11 shrink-0 items-center justify-center disabled:opacity-40"><img src={A + 'db673.svg'} alt="" width="14" height="14" /></button></div>;
}
function Facilities() {
  const { content } = useContent();
  const items = content.facilities;
  const attractions = content.attractions;
  return <><section className={`${container} py-12 md:py-20`}><div className="mb-8 space-y-4"><Eyebrow>{content.copy.facilities.eyebrow}</Eyebrow><Heading><ResponsiveCopy desktop={content.copy.facilities.headingDesktop} mobile={content.copy.facilities.headingMobile} /></Heading><p className="hidden max-w-[680px] text-[#5a5556] md:block">{content.copy.facilities.description}</p></div><div className="grid gap-4 md:grid-cols-2 md:gap-6">{items.map(item => <article key={item.id} className="overflow-hidden rounded-[2px] border border-[#d5d2cc] bg-[#f6f6f4]"><Photo file={item.image} alt={`${item.title} at John Hay Hotels`} className="h-[200px] w-full md:h-[220px]" /><div className="space-y-2 p-6"><div className="flex items-center gap-3 text-[#36554d]"><span className="text-[24px] leading-none"><Icon>{item.icon}</Icon></span><h3 className={`${medium} text-[16px] leading-6 md:text-[20px] md:leading-7`}>{item.title}</h3></div><p className="text-[#5a5556]">{item.text}</p></div></article>)}</div></section><section className="bg-[#f6f6f4] py-12 md:py-20"><div className={container}><div className="mb-8 space-y-4"><Eyebrow>{content.copy.facilities.attractionsEyebrow}</Eyebrow><Heading><ResponsiveCopy desktop={content.copy.facilities.attractionsHeadingDesktop} mobile={content.copy.facilities.attractionsHeadingMobile} /></Heading><p className="hidden max-w-[700px] text-[#5a5556] md:block">{content.copy.facilities.attractionsDescription}</p></div><div className="grid gap-6 md:grid-cols-2 md:gap-8">{attractions.map(item => <article key={item.id} className="border border-[#d5d2cc] bg-white"><Photo file={item.image} alt={item.title} className="h-[224px] w-full" /><div className="space-y-2 p-6"><h3 className={`${medium} text-[20px] leading-7 uppercase`}>{item.title}</h3><p className="text-[#5a5556]">{item.text}</p></div></article>)}</div></div></section></>;
}
function Gallery() {
  const { content } = useContent();
  const galleryPhotos = content.gallery;
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState<number | null>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (active !== null) lightbox.current?.showModal(); else lightbox.current?.close(); }, [active]);
  const filtered = filter === 'All' ? galleryPhotos.slice(0, 9) : galleryPhotos.filter(p => p.category === filter);
  return <section className={`${container} py-12 md:py-20`}><div className="space-y-2 text-center"><Eyebrow>{content.copy.gallery.eyebrow}</Eyebrow><Heading>{content.copy.gallery.heading}</Heading></div><div aria-label="Filter gallery" className="my-8 flex flex-wrap justify-center gap-2 md:my-10">{['All', 'Estate', 'Dining', 'Facilities', 'Events', 'Rooms'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`${button} !px-4 border ${filter === f ? `${green} border-[#36554d]` : 'border-[#d5d2cc]'} ${['Facilities', 'Events'].includes(f) ? 'hidden md:inline-flex' : ''}`}>{f}</button>)}</div><div className="grid gap-4 md:grid-cols-3 md:gap-6">{filtered.map(p => <button key={p.id} onClick={() => setActive(galleryPhotos.indexOf(p))} aria-label={`View ${p.title}`} className={`overflow-hidden border border-[#d5d2cc] ${filter === 'All' && !p.mobile ? 'hidden md:block' : ''}`}><Photo file={p.file} alt={p.title} className="h-[208px] w-full transition-transform duration-300 hover:scale-105 md:h-[256px]" /></button>)}</div><dialog ref={lightbox} onCancel={() => setActive(null)} onClick={e => { if (e.target === e.currentTarget) setActive(null); }} onKeyDown={e => { if (active !== null && e.key === 'ArrowRight') setActive((active + 1) % galleryPhotos.length); if (active !== null && e.key === 'ArrowLeft') setActive((active + galleryPhotos.length - 1) % galleryPhotos.length); }} aria-label="Gallery image viewer" className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-5xl bg-white p-4 shadow-xl backdrop:bg-black/80">{active !== null && <><div className="mb-3 flex items-center justify-between gap-4"><h2 className="text-[20px] leading-7">{galleryPhotos[active].title}</h2><button autoFocus aria-label="Close image viewer" onClick={() => setActive(null)} className="size-11 text-3xl">×</button></div><Photo key={galleryPhotos[active].file} file={galleryPhotos[active].file} alt={galleryPhotos[active].title} className="max-h-[65dvh] w-full object-contain" /><div className="mt-3 flex justify-between"><button className={`${button} ${green}`} onClick={() => setActive((active + galleryPhotos.length - 1) % galleryPhotos.length)}>Previous</button><button className={`${button} ${green}`} onClick={() => setActive((active + 1) % galleryPhotos.length)}>Next</button></div></>}</dialog></section>;
}
function Offers() {
  const { content } = useContent();
  const { eyebrow, image, perks, list } = content.offers;
  return <>
    <section className={`${container} grid items-center gap-6 py-12 md:min-h-[710px] md:grid-cols-2 md:gap-12 md:py-20`}><Photo file={image} alt="John Hay Hotels illuminated at night among the pines" className="h-[208px] w-full rounded-[2px] md:order-2 md:h-[400px]" /><div className="space-y-8"><h1 className={`${medium} text-[12px] leading-4 tracking-[1.2px] text-[#7a6332] uppercase`}>{eyebrow}</h1><ul className="space-y-5">{perks.map((text, i) => <li key={`${text}-${i}`} className="flex gap-4 md:text-[16px] md:leading-[26px]"><span className="text-[#7a6332]"><Icon>check</Icon></span><span>{text}</span></li>)}</ul><div className="flex flex-col gap-4 pt-2 md:flex-row"><a href="#reservations" className={`${button} bg-[#cbb17c]`}>Reserve a stay</a><a href="#daytour" className={`${button} border border-[#2f2b2c]`}>Day tour</a></div></div></section>
    {list.length > 0 && <section className="bg-[#f6f6f4] py-12 md:py-20"><div className={container}>
      <div className="mb-6 space-y-2 md:mb-10 md:text-center"><Eyebrow>Current offers</Eyebrow><Heading>Packages &amp; promotions</Heading></div>
      <div className="grid gap-6 md:grid-cols-3">{list.filter(offer => offer.active).map(offer => <article key={offer.id} className="flex flex-col overflow-hidden rounded-[2px] border border-[#d5d2cc] bg-white">
        <Photo file={offer.image} alt={offer.title} className="h-[200px] w-full" />
        <div className="flex flex-1 flex-col space-y-3 p-6"><Eyebrow>{offer.badge}</Eyebrow><h3 className={`${medium} text-[20px] leading-7 uppercase`}>{offer.title}</h3><p className="flex-1 text-[#5a5556]">{offer.description}</p><a href={offer.ctaHref} className={`${button} ${green} mt-2 w-full`}>{offer.ctaLabel}</a></div>
      </article>)}</div>
    </div></section>}
  </>;
}
function Contact() {
  const { content } = useContent();
  const email = content.site.email;
  const mail = `mailto:${email}`;
  const [notice, setNotice] = useState(false);
  return <>
    <section className="border-b border-[#d5d2cc] py-12"><div className={`${container} grid gap-4 md:grid-cols-3 md:gap-8`}>{[['Visit', content.site.address], ['Email', email], ['Stay times', `Check-in ${content.site.checkIn} · Check-out ${content.site.checkOut}`]].map(([title, text]) => <article key={title} className="space-y-2 border border-[#d5d2cc] bg-[#f6f6f4] p-6"><Eyebrow>{title}</Eyebrow>{title === 'Email' ? <a href={mail} className="block break-all text-[#36554d]">{text}</a> : <p>{text}</p>}</article>)}</div></section>
    <section className={`${container} grid items-start gap-12 py-12 md:grid-cols-[7fr_5fr] md:py-20`}>
      <div className="space-y-4"><Eyebrow>Send a message</Eyebrow><Heading>Send us a message</Heading><p className="hidden text-[#5a5556] md:block">Questions about rooms, dining, events, or getting here? Drop us a line.</p>
        <form className="space-y-5 pt-2" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); location.href = `${mail}?subject=${encodeURIComponent(String(data.get('topic')))}&body=${encodeURIComponent(`From: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`)}`; setNotice(true); }}>
          <div className="grid gap-5 md:grid-cols-2"><label><span className={labelStyle}>Your name</span><input required name="name" autoComplete="name" placeholder="Maria Santos" className={field} /></label><label><span className={labelStyle}>Email</span><input required name="email" type="email" autoComplete="email" placeholder="you@example.com" className={field} /></label></div>
          <label className="block"><span className={labelStyle}>Topic</span><span className="relative block"><select name="topic" className={`${field} appearance-none pr-10`}>{['Reservations', 'Dining', 'Day Tour', 'Meetings & Events', 'Getting here', 'Other inquiries'].map(t => <option key={t}>{t}</option>)}</select><img src={A + 'af43c.svg'} alt="" width="21" height="21" className="pointer-events-none absolute top-5 right-3" /></span></label>
          <label className="block"><span className={labelStyle}>Message</span><textarea required name="message" rows={5} placeholder="Tell us about your stay or inquiry" className={field} /></label>
          <button className={`${button} ${green} w-full md:w-auto`}>Send message</button>{notice && <p role="status" className="text-[#36554d]">Your email app has been opened with your message. Send it there to contact the hotel; no message is stored on this website.</p>}
        </form>
      </div>
      <aside className="hidden space-y-6 border border-[#d5d2cc] bg-[#f6f6f4] p-8 md:block"><div className="space-y-2"><h3 className={`${medium} text-[20px] leading-7`}>By car</h3><p className="text-[#5a5556]">Camp John Hay sits along Loakan Road in Baguio City, a short drive from the city center. Complimentary parking is available on the estate.</p></div><div className="space-y-2"><h3 className={`${medium} text-[20px] leading-7`}>By transfer</h3><p className="text-[#5a5556]">Ask our reservations team about airport and bus-terminal transfers when you book.</p></div><a href="https://www.google.com/maps/search/?api=1&query=Camp+John+Hay+Baguio" target="_blank" rel="noreferrer" className={`${button} border border-[#36554d] text-[#36554d]`}>Open in Google Maps</a></aside>
    </section>
  </>;
}
function DayTour() {
  const { content } = useContent();
  const { adultPrice, childPrice, petNote, steps } = content.dayTour;
  const payments = content.payments;
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [review, setReview] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { if (review) formRef.current?.querySelector<HTMLElement>('[data-payment]')?.focus(); }, [review]);
  const [details, setDetails] = useState({ date: '', name: '', email: '', phone: '', notes: '' });
  const total = adults * adultPrice + kids * childPrice;
  const stepList = <div className="space-y-6">{steps.map((step, i) => <div key={step.id} className="flex gap-4"><div className={`flex size-10 shrink-0 items-center justify-center rounded-[2px] ${green}`}><Icon>{step.icon}</Icon></div><div><Eyebrow>Step {i + 1}</Eyebrow><h3 className={`${medium} mt-1 text-[16px] leading-6`}>{step.title}</h3><p className="text-[#5a5556]">{step.text}</p></div></div>)}</div>;
  const adultLabel = money(adultPrice);
  const kidLabel = money(childPrice);

  const [booking, setBooking] = useState<Booking | null>(null);
  const [paymentOption, setPaymentOption] = useState<PaymentOption>('full');
  const [bankId, setBankId] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const banks = (payments.banks || []).filter(bank => bank.enabled);
  const selectedBank = banks.find(bank => bank.id === bankId) ?? banks[0];
  const fullEnabled = payments.fullPaymentEnabled !== false;
  const halfEnabled = payments.halfPaymentEnabled !== false;
  const activeOption: PaymentOption = paymentOption === 'half' && halfEnabled ? 'half' : 'full';
  const duePhp = amountDuePhp(total, activeOption);
  const balancePhp = Math.max(0, total - duePhp);

  useEffect(() => {
    if (!fullEnabled && halfEnabled) setPaymentOption('half');
    if (fullEnabled) setPaymentOption(current => current === 'half' && !halfEnabled ? 'full' : current);
  }, [fullEnabled, halfEnabled]);
  useEffect(() => { if (!bankId && banks[0]) setBankId(banks[0].id); }, [bankId, banks]);

  const startPayment = () => {
    setPayError('');
    if (!details.date) return setPayError('Please choose a tour date.');
    if (!details.name.trim() || !details.email.trim() || !details.phone.trim()) return setPayError('Please add your name, email address and phone number.');
    if (!banks.length) return setPayError('No payment bank is available right now. Please contact the hotel.');
    if (!fullEnabled && !halfEnabled) return setPayError('Payment options are currently unavailable. Please contact the hotel.');
    const option = !fullEnabled && halfEnabled ? 'half' : 'full';
    const bank = selectedBank ?? banks[0];
    setPaymentOption(option);
    setBankId(bank.id);
    setBooking({
      id: '',
      kind: 'daytour',
      status: 'pending_payment',
      reference: '',
      guestName: details.name.trim(),
      guestEmail: details.email.trim(),
      guestPhone: details.phone.trim(),
      notes: details.notes.trim(),
      tourDate: details.date,
      tourAdults: adults,
      tourKids: kids,
      phpTotal: total,
      paymentOption: option,
      amountDuePhp: amountDuePhp(total, option),
      balancePhp: Math.max(0, total - amountDuePhp(total, option)),
      holdMinutes: payments.holdMinutes || 20,
      expiresAt: new Date(Date.now() + (payments.holdMinutes || 20) * 60_000).toISOString(),
      bankId: bank.id,
      bankName: bank.name,
      bankAccountName: bank.accountName,
      bankAccountNumber: bank.accountNumber,
    });
    setReview(false);
  };

  const chooseOption = (option: PaymentOption) => {
    if (!booking) { setPaymentOption(option); return; }
    setPaymentOption(option);
    setBooking({ ...booking, paymentOption: option, amountDuePhp: amountDuePhp(booking.phpTotal, option), balancePhp: Math.max(0, booking.phpTotal - amountDuePhp(booking.phpTotal, option)) });
  };
  const chooseBank = (next: BankOption) => {
    setBankId(next.id);
    if (!booking) return;
    setBooking({ ...booking, bankId: next.id, bankName: next.name, bankAccountName: next.accountName, bankAccountNumber: next.accountNumber, paymentOption: activeOption, amountDuePhp: amountDuePhp(booking.phpTotal, activeOption), balancePhp: Math.max(0, booking.phpTotal - amountDuePhp(booking.phpTotal, activeOption)) });
  };
  const uploadReceiptNow = async () => {
    if (!booking) return;
    if (!receiptFile) return setPayError('Please choose your receipt image first.');
    const bank = selectedBank ?? banks.find(b => b.id === booking.bankId) ?? banks[0];
    if (!bank) return setPayError('Please select a bank.');
    setPaying(true);
    setPayError('');
    try {
      const url = await storeImage(receiptFile);
      const created = await submitBookingForConfirmation({
        draft: {
          kind: 'daytour',
          tourDate: details.date,
          tourAdults: adults,
          tourKids: kids,
          guestName: details.name.trim(),
          guestEmail: details.email.trim(),
          guestPhone: details.phone.trim(),
          notes: details.notes.trim(),
          phpTotal: total,
        },
        option: activeOption,
        bank,
        receiptUrl: url,
        holdMinutes: payments.holdMinutes || 20,
      });
      setBooking(created);
      setReceiptFile(null);
    } catch (caught) {
      setPayError(caught instanceof Error ? caught.message : 'Could not upload receipt.');
    } finally {
      setPaying(false);
    }
  };


  return <section className="bg-[#f6f6f4] py-12 md:py-20"><div className={`${container} grid items-start gap-6 md:grid-cols-2 md:gap-12`}><div className="space-y-6"><div className="space-y-4"><Eyebrow>Day tour rates</Eyebrow><h1 className="text-[26px] leading-8 tracking-[.25px] uppercase md:text-[34px] md:leading-[42px]">Spend the day at<br className="hidden md:block" /> Camp John Hay</h1><div className="h-px w-12 bg-[#cbb17c]" /></div><div className="grid grid-cols-2 rounded-[2px] bg-[#36554d] text-center text-white">{[['Adults', adultLabel, adultPrice], ['Kids', kidLabel, childPrice]].map(([label, display]) => <div key={String(label)} className="space-y-2 border-r border-white/15 px-3 py-7 last:border-0"><p className="text-[26px] leading-[34px] tracking-[.25px] text-[#f0dfb8] md:text-[34px] md:leading-[42px]" style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>{display}</p><p className={`${medium} text-[11px] leading-[14px] tracking-[1px] uppercase`}>{label}<span className="hidden md:inline"> · per person</span></p></div>)}</div><div className="flex items-center gap-3 border border-[#d5d2cc] bg-white p-4"><span className="text-[#7a6332]"><Icon>pets</Icon></span><p><strong className="font-['Poppins:Bold']">Pets stay free.</strong><span className="text-[#5a5556]"> {petNote.replace(/^Pets stay free\.\s*/i, '')}</span></p></div><div className="hidden pt-2 md:block">{stepList}</div></div>
      <form id="day-tour-booking" ref={formRef} className="space-y-5 rounded-[2px] border border-[#d5d2cc] bg-white p-5 shadow-sm md:p-8" onSubmit={e => { e.preventDefault(); setReview(true); }}>
        {booking ? <div className="space-y-5"><div><Eyebrow>Payment instructions</Eyebrow><Heading>Complete your payment</Heading>{booking.reference ? <p className="mt-2 text-[#5a5556]">Reference <span className="font-['Poppins:Medium'] text-[#2f2b2c]">{booking.reference}</span></p> : <p className="mt-2 text-[#5a5556]">Your booking is saved only after you submit your receipt.</p>}</div>
          <div className="space-y-2 border border-[#d5d2cc] bg-[#f6f6f4] p-4 text-[12px]"><div className="flex justify-between gap-3"><span>Total</span><span>{money(booking.phpTotal)}</span></div><div className="flex justify-between gap-3 border-t border-[#e5e1da] pt-2 font-['Poppins:Medium']"><span>Amount to pay now</span><span className="text-[#36554d]">{money(duePhp)}</span></div>{balancePhp > 0 && <div className="flex justify-between gap-3"><span>Balance at hotel</span><span>{money(balancePhp)}</span></div>}</div>
          {(fullEnabled || halfEnabled) && <div className="space-y-2"><p className={labelStyle}>Payment option</p><div className={`grid gap-2 ${fullEnabled && halfEnabled ? 'sm:grid-cols-2' : ''}`}>{fullEnabled && <button type="button" onClick={() => chooseOption('full')} className={`${button} ${activeOption==='full'?green:'border border-[#36554d] text-[#36554d]'}`}>Full payment</button>}{halfEnabled && <button type="button" onClick={() => chooseOption('half')} className={`${button} ${activeOption==='half'?green:'border border-[#36554d] text-[#36554d]'}`}>Half payment</button>}</div></div>}
          {!fullEnabled && !halfEnabled && <p className="text-[12px] text-[#9a3d33]">Payment options are unavailable. Please contact the hotel.</p>}
          <div className="space-y-2"><p className={labelStyle}>Bank</p><div className="grid gap-2 sm:grid-cols-2">{banks.map(bank => <button key={bank.id} type="button" onClick={() => chooseBank(bank)} className={`${button} ${selectedBank?.id===bank.id?green:'border border-[#36554d] text-[#36554d]'}`}>{bank.name}</button>)}</div>{selectedBank && <div className="border border-[#d5d2cc] bg-white p-4 text-[13px] space-y-1"><p><span className="text-[#717976]">Account name:</span> {selectedBank.accountName}</p><p><span className="text-[#717976]">Account number:</span> <span className="font-['Poppins:Medium']">{selectedBank.accountNumber}</span></p>{selectedBank.instructions && <p className="text-[11px] text-[#717976]">{selectedBank.instructions}</p>}</div>}</div>
          <div className="flex items-center gap-3 border border-[#e7dcc0] bg-[#fbf7ec] px-4 py-3 text-[#7a6332]"><Icon>schedule</Icon><p className="text-[12px]">Please complete payment within {payments.holdMinutes || 20} minutes and upload your receipt.</p></div>
          <div className="space-y-2"><p className={labelStyle}>Upload receipt</p><input type="file" accept="image/*" onChange={e => setReceiptFile(e.target.files?.[0] ?? null)} className="block w-full text-[12px] file:mr-3 file:rounded-[3px] file:border-0 file:bg-[#eef4f1] file:px-3 file:py-2 file:text-[11px] file:text-[#36554d]" />{receiptFile && <p className="text-[11px] text-[#717976]">{receiptFile.name}</p>}</div>
          {payError && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-3 py-2.5 text-[12px] text-[#9a3d33]">{payError}</p>}
          <button type="button" onClick={uploadReceiptNow} disabled={paying || booking.status === 'awaiting_confirmation'} className={`${button} ${green} w-full disabled:opacity-50`}>{paying ? 'Submitting…' : booking.status === 'awaiting_confirmation' ? 'Receipt submitted' : 'Submit receipt'}</button>
          {booking.status === 'awaiting_confirmation' && <p className="border border-[#c9dccf] bg-[#eef5ef] p-3 text-[12px] text-[#2f5b3f]">Receipt received. Your booking was saved and our team will confirm it after checking the transfer.</p>}
        </div> : review ? <div className="space-y-5" role="region" aria-label="Day tour review"><Eyebrow>Day tour review</Eyebrow><Heading>Review your visit</Heading><dl className="space-y-3">{[['Tour date', details.date], ['Guests', `${adults} adults, ${kids} kids`], ['Name', details.name], ['Email', details.email], ['Phone', details.phone], ['Total', money(total)]].map(([key, value]) => <div key={key} className="flex flex-wrap justify-between gap-3 border-b border-[#d5d2cc] pb-2"><dt>{key}</dt><dd className="break-all">{value}</dd></div>)}</dl>{payError && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-3 py-2.5 text-[12px] text-[#9a3d33]">{payError}</p>}<button type="button" data-payment onClick={startPayment} disabled={paying} className={`${button} ${green} w-full disabled:opacity-50`}>{paying ? 'Preparing…' : `Continue to payment · ${money(total)}`}</button><button type="button" onClick={() => setReview(false)} className={`${button} w-full border border-[#36554d] text-[#36554d]`}>Edit visit details</button></div> : <>
        <label className="block"><span className={`${labelStyle} flex items-center gap-2`}><img src={A + '108ba.svg'} alt="" width="16" height="16" className="hidden md:block" />Tour date *</span><input required type="date" min={new Date().toLocaleDateString('en-CA')} value={details.date} onChange={e => setDetails({ ...details, date: e.target.value })} className={field} /></label>
        <div className="grid grid-cols-2 gap-2">{[{ title: 'Adults', price: adultPrice, value: adults, change: setAdults, min: 1 }, { title: 'Kids', price: childPrice, value: kids, change: setKids, min: 0 }].map(c => <div key={c.title} className="min-w-0 border border-[#d5d2cc] p-1 md:flex md:flex-wrap md:items-center md:justify-between md:p-2"><div><p className={`${medium} text-[16px] leading-6`}>{c.title}<span className="text-[14px] md:hidden"> · {money(c.price)}</span></p><p className="hidden text-[#5a5556] md:block">{money(c.price)} each</p></div><Counter label={c.title} min={c.min} value={c.value} onChange={c.change} /></div>)}</div>
        <label className="block"><span className={`${labelStyle} flex items-center gap-2`}><img src={A + '1a6f4.svg'} alt="" width="16" height="16" className="hidden md:block" />Full name *</span><input required autoComplete="name" value={details.name} onChange={e => setDetails({ ...details, name: e.target.value })} placeholder="Your full name" className={field} /></label>
        <div className="grid gap-5 md:grid-cols-2">{([{ key: 'email', title: 'Email *', type: 'email', placeholder: 'you@email.com', icon: '9f399.svg' }, { key: 'phone', title: 'Phone *', type: 'tel', placeholder: '+63 900 000 0000', icon: 'bcdac.svg' }] as const).map(f => <label key={f.key}><span className={`${labelStyle} flex items-center gap-2`}><img src={A + f.icon} alt="" width="16" height="16" className="hidden md:block" />{f.title}</span><input required type={f.type} autoComplete={f.key === 'phone' ? 'tel' : 'email'} value={details[f.key]} onChange={e => setDetails({ ...details, [f.key]: e.target.value })} placeholder={f.placeholder} className={field} /></label>)}</div>
        <label className="hidden md:block"><span className={labelStyle}>Notes (optional)</span><textarea rows={3} value={details.notes} onChange={e => setDetails({ ...details, notes: e.target.value })} placeholder="Anything we should know?" className={field} /></label>
        <div aria-live="polite" className="space-y-4 border border-[#d5d2cc] bg-[#f6f6f4] p-4"><div className="hidden space-y-2 border-b border-[#d5d2cc] pb-3 text-[#5a5556] md:block"><p className="flex justify-between gap-2"><span>{adults} adults × {adultLabel}</span><span>{money(adults * adultPrice)}</span></p>{kids > 0 && <p className="flex justify-between gap-2"><span>{kids} kids × {kidLabel}</span><span>{money(kids * childPrice)}</span></p>}</div><div className="flex flex-wrap items-center justify-between gap-2"><p className={`${labelStyle} text-[#5a5556]`}>Total<span className="md:hidden"> ({adults} adults{kids ? `, ${kids} kids` : ''})</span></p><p className="text-[26px] leading-[34px]" style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>{money(total)}</p></div><p className="hidden items-center gap-2 text-[#5a5556] md:flex"><img src={A + 'af90b.svg'} alt="" width="16" height="16" />Pets are welcome and stay free.</p></div><button className={`${button} ${green} w-full`} style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>Continue to payment · {money(total)}</button>
        </>}
      </form><div className="pt-2 md:hidden">{stepList}</div></div></section>;
}
type ReservationProps = {
  checkIn: string; checkOut: string; setCheckIn: (v: string) => void; setCheckOut: (v: string) => void;
  guests: number; setGuests: (v: number) => void; children: number; setChildren: (v: number) => void; selectedRoomIds: string[]; setSelectedRoomIds: (v: string[] | ((current: string[]) => string[])) => void; onConfirm: () => void;
};
function Reservations({ checkIn, checkOut, setCheckIn, setCheckOut, guests, setGuests, children, setChildren, selectedRoomIds, setSelectedRoomIds, onConfirm }: ReservationProps) {
  const { content } = useContent();
  const rooms = content.rooms;
  const [dateEdit, setDateEdit] = useState(false);
  const [availabilityChecked, setAvailabilityChecked] = useState(false);
  const day = (offset: number) => { const date = new Date(); date.setDate(date.getDate() + offset); return date.toLocaleDateString('en-CA'); };
  useEffect(() => { if (!checkIn) setCheckIn(day(1)); if (!checkOut) setCheckOut(day(3)); }, []);
  const nights = Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)) || 0;
  const dateText = (value: string) => value ? new Date(value + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Select date';
  const options = rooms.map(r => ({ ...r, wing: r.wing === 'garden' ? 'Garden Wing' : 'Forest Wing', price: r.priceValue, description: r.text }));
  const requestedGuests = guests;
  const availableOptions = availabilityChecked ? options.filter(room => room.guests >= requestedGuests) : options;
  const payments = content.payments;
  const selectedOptions = options.filter(room => selectedRoomIds.includes(room.id));
  const checkAvailability = () => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return;
    setAvailabilityChecked(true);
    setSelectedRoomIds(current => current.filter(id => options.some(room => room.id === id && room.guests >= requestedGuests)));
  };
  const roomEstimate = (room: typeof options[number]) => {
    const extraGuests = Math.max(0, guests - room.baseGuests);
    return (room.priceValue + extraGuests * room.extraGuestFee) * nights;
  };
  const roomCount = (id: string) => selectedRoomIds.filter(value => value === id).length;
  const estimated = selectedOptions.reduce((sum, room) => sum + roomEstimate(room) * roomCount(room.id), 0);
  const halfNow = amountDuePhp(estimated, 'half');
  const changeRoomCount = (id: string, delta: number) => setSelectedRoomIds(current => {
    const count = current.filter(value => value === id).length;
    if (delta > 0) return [...current, id];
    if (count <= 1) return current.filter(value => value !== id);
    let removed = false;
    return current.filter(value => {
      if (value !== id || removed) return true;
      removed = true;
      return false;
    });
  });
  const toggleRoom = (id: string) => changeRoomCount(id, roomCount(id) ? -1 : 1);
  return <section className="bg-[#f6f6f4] px-0 pt-12 pb-32"><div className={`${container} space-y-8`}><div className="space-y-3"><Eyebrow>Reservations</Eyebrow><h1 className="text-[26px] leading-8 uppercase md:text-[34px] md:leading-[42px]">Book your stay</h1><p className="hidden text-[#5a5556] md:block">Select your dates, choose one or more rooms, then continue to payment.</p></div><div className="grid grid-cols-2 items-end gap-4 border border-[#d5d2cc] bg-white p-5 md:grid-cols-[2fr_1.2fr_1fr_auto] md:p-6"><div className="col-span-full space-y-2 md:col-span-1"><span className={labelStyle}>Check-in · Check-out</span><button onClick={() => setDateEdit(!dateEdit)} aria-expanded={dateEdit} className="flex min-h-11 w-full items-center gap-2 border border-[#d5d2cc] px-3"><Icon>calendar_today</Icon>{dateText(checkIn)} – {dateText(checkOut)}</button></div><div><p className={labelStyle}>Adults (12+)</p><div className="mt-2 border border-[#d5d2cc]"><Counter label="Adults" value={guests} min={1} onChange={setGuests} /></div></div><div><p className={labelStyle}>Children (2–11)</p><div className="mt-2 border border-[#d5d2cc]"><Counter label="Children" value={children} onChange={setChildren} /></div></div><button type="button" onClick={checkAvailability} disabled={!checkIn || !checkOut || checkOut <= checkIn} className={`${button} ${green} col-span-full w-full disabled:opacity-50 md:col-span-1`}>Check availability</button><p className="col-span-full flex min-h-11 items-center gap-2 text-[#36554d] md:col-span-full"><Icon>pets</Icon>Pets stay free</p>{dateEdit && <div className="col-span-full grid gap-4 sm:grid-cols-2"><label>Check-in<input type="date" min={day(0)} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut(''); }} className={field} /></label><label>Check-out<input type="date" min={checkIn || day(0)} value={checkOut} onChange={e => setCheckOut(e.target.value)} className={field} /></label></div>}</div>
      <div className="grid items-start gap-8 md:grid-cols-[2.1fr_1fr]"><div className="space-y-6">{availabilityChecked && <p className="text-[12px] text-[#5a5556]">Showing rooms that accommodate {requestedGuests} {requestedGuests === 1 ? 'adult' : 'adults'} or more.</p>}{availableOptions.length === 0 ? <p className="border border-dashed border-[#d8d4cc] bg-white px-5 py-8 text-center text-[12px] text-[#717976]">No rooms match those dates and guest details. Try fewer guests or different dates.</p> : availableOptions.map(r => { const selected = selectedRoomIds.includes(r.id); return <article key={r.id} className={`grid overflow-hidden border bg-white md:grid-cols-[5fr_7fr] ${selected ? 'border-[#36554d]' : 'border-[#d5d2cc]'}`}><Photo file={r.file} alt={r.title} className="h-[220px] w-full md:h-full md:min-h-[210px]" /><div className="flex flex-col gap-3 p-6"><Eyebrow>{r.wing}<span className="hidden md:inline"> (Formerly {r.wing === 'Garden Wing' ? 'the Manor' : 'the Forest Lodge'})</span></Eyebrow><h2 className={`${medium} text-[20px] leading-7 uppercase`}>{r.title}</h2>{r.guests > 0 && <p className="flex items-center gap-2 text-[12px] text-[#5a5556]"><Users size={14} className="text-[#7a6332]" />Up to {r.guests} {r.guests === 1 ? 'guest' : 'guests'}</p>}<p className="flex-1 text-[#5a5556]">{r.description}</p><div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#d5d2cc] pt-3"><p className={`${medium} text-[16px]`}>{money(r.price)} / night</p>{selected ? <div className="flex items-center gap-1 border border-[#36554d] text-[#36554d]"><button type="button" aria-label={`Remove one ${r.title}`} onClick={() => changeRoomCount(r.id, -1)} className="flex size-10 items-center justify-center text-[18px]">−</button><span className="min-w-16 text-center text-[11px] font-['Poppins:Medium']">{roomCount(r.id)} selected</span><button type="button" aria-label={`Add another ${r.title}`} onClick={() => changeRoomCount(r.id, 1)} className="flex size-10 items-center justify-center text-[18px]">+</button></div> : <button type="button" aria-pressed={selected} onClick={() => toggleRoom(r.id)} className={`${button} border border-[#36554d] text-[#36554d]`}><span className="hidden md:inline">Select room</span><span className="md:hidden">Select</span></button>}</div></div></article>; })}</div><aside className="space-y-5 border border-[#d5d2cc] bg-white p-6"><h2 className={`${medium} text-[20px] leading-7 uppercase`}>Stay summary</h2><dl className="space-y-3"><div className="flex flex-wrap justify-between gap-2"><dt className="text-[#5a5556]">Dates</dt><dd>{dateText(checkIn)} – {dateText(checkOut)}</dd></div><div className="flex flex-wrap justify-between gap-2"><dt className="text-[#5a5556]">Nights</dt><dd>{nights} nights</dd></div><div className="flex flex-wrap justify-between gap-2"><dt className="text-[#5a5556]">Guests</dt><dd>{guests} adults{children ? `, ${children} children` : ''}</dd></div></dl><div className="space-y-2 border-t border-[#d5d2cc] pt-4"><p className="text-[11px] uppercase tracking-[0.8px] text-[#717976]">Selected rooms</p>{selectedOptions.length === 0 ? <p className="text-[12px] text-[#8a8783]">No rooms selected yet.</p> : <div className="space-y-2">{selectedOptions.map(room => <div key={room.id} className="flex items-start justify-between gap-3 text-[12px]"><span className="text-[#2f2b2c]">{roomCount(room.id)} × {room.title}</span><span className="text-[#5a5556]">{money(roomEstimate(room) * roomCount(room.id))}</span></div>)}</div>}</div><div aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d5d2cc] pt-4"><span className={medium}>Estimated Total</span><output className="text-[26px] leading-[34px] text-[#36554d]">{money(estimated)}</output></div>{Number.isFinite(estimated) && nights > 0 && (payments.halfPaymentEnabled !== false) && selectedOptions.length > 0 && <p className="flex flex-wrap items-center justify-between gap-2 text-[12px]"><span className="text-[#5a5556]">Half payment option</span><span className="font-['Poppins:Medium'] text-[#36554d]">{money(halfNow)}</span></p>}<button disabled={!nights || !checkIn || checkIn < day(0) || selectedOptions.length === 0} onClick={onConfirm} className={`${button} ${green} w-full disabled:opacity-50`}>Continue to payment</button><p className="text-[#5a5556]">You can select multiple rooms and pay for them in one payment. No account needed.</p></aside></div>
      {selectedOptions.length > 0 && <div className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#d5d2cc] bg-white/95 p-3 text-[#2f2b2c] shadow-[0_8px_30px_rgba(47,43,44,0.16)] backdrop-blur-md md:inset-x-6 md:px-4">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] tracking-[0.8px] text-[#717976] uppercase">Selected rooms · {selectedRoomIds.length}</p>
          <div className="mt-1 flex min-w-0 gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {selectedOptions.map(room => <span key={room.id} className="shrink-0 text-[12px] font-['Poppins:Medium']">{roomCount(room.id)} × {room.title} <span className="font-normal text-[#717976]">· {money(room.priceValue * roomCount(room.id))} / night</span></span>)}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3"><div className="text-right"><p className="text-[10px] text-[#717976] uppercase">Estimated total</p><p className="font-['Poppins:Medium'] text-[15px] text-[#36554d]">{money(estimated)}</p></div><button type="button" disabled={!nights || !checkIn || checkIn < day(0)} onClick={onConfirm} className={`${button} ${green} !min-h-10 !px-4`}>Continue</button></div>
      </div>}
    </div></section>;
}
export default App;
