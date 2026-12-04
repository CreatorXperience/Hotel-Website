import { useEffect, useRef, useState, useLayoutEffect, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Users, ArrowRight, ShieldCheck, Phone, ChevronDown, Wifi, CircleHelp, Refrigerator, type LucideIcon } from 'lucide-react';
import RoomDetails from './RoomDetails';
import OfferModal from './OfferModal';

type Page = 'home' | 'dining' | 'garden' | 'forest' | 'events' | 'daytour' | 'facilities' | 'attractions' | 'gallery' | 'offers' | 'contact' | 'reservations' | 'roomdetails' | 'sitemap';
const pages: Page[] = ['home', 'dining', 'garden', 'forest', 'events', 'daytour', 'facilities', 'attractions', 'gallery', 'offers', 'contact', 'reservations', 'roomdetails', 'sitemap'];
const A = '/assets/';
const email = 'reservations@johnhay-hotels.com';
const mail = `mailto:${email}`;
const green = 'bg-[#36554d] text-white';
const container = 'mx-auto w-full max-w-[1152px] px-6';
const medium = "font-['Poppins:Medium']";
const button = `${medium} inline-flex min-h-11 items-center justify-center rounded-[2px] px-6 py-3 text-[12px] leading-4 tracking-[1.2px] uppercase transition-colors hover:brightness-110`;
const nav: { label: string; href: string }[] = [
  { label: 'Home', href: '#home' }, { label: 'Dining', href: '#dining' },
  { label: 'Day tour', href: '#daytour' }, { label: 'Garden Wing', href: '#garden' },
  { label: 'Forest Wing', href: '#forest' }, { label: 'Facilities', href: '#facilities' },
  { label: 'Meetings & Events', href: '#events' }, { label: 'Gallery', href: '#gallery' },
  { label: 'Offers', href: '#offers' }, { label: 'Attractions', href: '#attractions' }, { label: 'Contact us', href: '#contact' },
];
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
  calendar: 'M4 y5 w16 h15 rx1.5 M8 3v4M16 3v4M4 10h16',
};
function Glyph({ name, className = 'size-4' }: { name: GlyphName; className?: string }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[name]!} strokeWidth="1.5" /></svg>;
}
function Photo({ file, alt, className = '', eager = false }: { file: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  return failed ? <div role="img" aria-label={alt} className={`flex items-center justify-center bg-[#efece6] p-6 text-center ${className}`}>{alt}</div> : <img src={A + file} alt={alt} loading={eager ? 'eager' : undefined} className={`object-cover ${className}`} onError={() => setFailed(true)} />;
}
function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <p className={`${medium} text-[12px] leading-4 tracking-[1.2px] uppercase ${light ? 'text-[#f0dfb8]' : 'text-[#7a6332]'}`}>{children}</p>;
}
function Heading({ children }: { children: ReactNode }) {
  return <h2 className="text-[26px] leading-[34px] tracking-[.25px] uppercase md:text-[34px] md:leading-[42px]">{children}</h2>;
}
function Brand({ footer = false, dark = false }: { footer?: boolean; dark?: boolean }) {
  return <a href="#home" aria-label="John Hay Hotels home" className="inline-flex shrink-0"><span className="flex shrink-0 items-center gap-3">
    <img src={A + '8ed9e.svg'} alt="" width="34" height="34" className="hidden md:block" />
    <img src={A + '679f4.svg'} alt="" width="28" height="28" className="md:hidden" />
    <span className={`${medium} leading-5 tracking-[1.6px] transition-colors duration-300 ${dark ? 'text-[#2f2b2c]' : 'text-white'}`}><span className="block text-[16px]">{footer ? 'JOHN HAY HOTELS' : 'JOHN HAY'}</span><span className={`block text-[11px] leading-[14px] tracking-[1px] transition-colors duration-300 ${dark ? 'text-[#7a6332]' : 'text-[#f0dfb8]'}`}>{footer ? 'THE MANOR & FOREST LODGE' : 'HOTELS'}</span></span>
  </span></a>;
}
type HeroSlide = { image: string; eyebrow: string; title: string; description?: string; cta?: { label: string; href: string } };
const heroSlides: Record<string, HeroSlide[]> = {
  home: [
    { image: '36051.png', eyebrow: 'New vision, timeless charm', title: 'AT YOUR FAVORITE CAMP JOHN HAY HOTELS', description: "High in the Cordillera mountains, Baguio's Summer Capital welcomes you with pine-scented air, a cool 19°C climate, and quiet luxury at Camp John Hay.", cta: { label: 'Discover our story', href: '#welcome' } },
    { image: 'a9255.png', eyebrow: 'Garden Wing', title: 'QUIET LUXURY AMONG THE PINES', description: 'Refined mountain rooms and suites with pinewood interiors, private balconies, and gardens that open onto the Cordillera range.', cta: { label: 'Explore the Garden Wing', href: '#garden' } },
    { image: '7df4c.png', eyebrow: 'Forest Wing', title: 'A CONTEMPORARY CABIN IN THE PINES', description: 'A five-storey cabin lodge made for families and adventurers, with contemporary comfort and the forest at your door.', cta: { label: 'Explore the Forest Wing', href: '#forest' } },
    { image: '597cf.png', eyebrow: 'Food & beverage', title: 'DINE AMONG THE PINES', description: 'From the flagship Le Chef to the Fireplace Lounge, every table is set among the pines of Camp John Hay.', cta: { label: 'View dining', href: '#dining' } },
  ],
};

function BookingBar({ page, variant = 'page', checkIn, checkOut, setCheckIn, setCheckOut, guests, setGuests, datesOpen, setDatesOpen, onBook, today }: any) {
  const hero = variant === 'hero';
  return <div id="booking" className={`relative mx-auto w-full min-w-0 max-w-full text-left text-[#2f2b2c] ${hero ? 'max-w-none' : 'max-w-[848px]'}`}>
    <div className={`grid w-full min-w-0 max-w-full border border-[#d5d2cc] bg-white ${hero ? 'shadow-[0_18px_45px_rgba(20,32,27,0.22)] md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]' : page === 'home' ? 'md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]' : 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}`}>
      <button onClick={() => setDatesOpen(!datesOpen)} aria-expanded={datesOpen} className="min-h-[64px] min-w-0 px-4 py-3 text-left md:min-h-[72px] md:border-r md:border-[#d5d2cc]">
        <span className={`${medium} mb-1 block text-[11px] leading-[14px] tracking-[1px] text-[#5a5556]`}>CHECK-IN & CHECK-OUT*</span>
        <span className="flex min-w-0 items-center gap-2 text-[#717976]"><Glyph name="calendar" className="size-[15px] shrink-0" />{checkIn && checkOut ? checkIn + ' — ' + checkOut : 'Select dates'}</span>
      </button>
      {page === 'home' && <div className="min-w-0 border-t border-[#d5d2cc] px-4 py-1 md:border-t-0 md:border-r md:py-2">
        <p className={`${medium} text-[11px] leading-4 tracking-[1px] text-[#5a5556]`}>GUESTS</p>
        <div className="flex min-w-0 items-center justify-between">
          <button aria-label="Decrease guests" className="flex size-10 shrink-0 items-center justify-center md:size-11" onClick={() => setGuests(Math.max(1, guests - 1))}><img src={A + '0d889.svg'} alt="" width="14" height="14" /></button>
          <span className="whitespace-nowrap">{guests} {guests === 1 ? 'guest' : 'guests'}</span>
          <button aria-label="Increase guests" className="flex size-10 shrink-0 items-center justify-center md:size-11" onClick={() => setGuests(Math.min(12, guests + 1))}><img src={A + 'db673.svg'} alt="" width="14" height="14" /></button>
        </div>
      </div>}
      <button onClick={() => checkIn && checkOut ? onBook() : setDatesOpen(true)} className={`${button} ${green} min-h-[52px] min-w-0 max-w-full px-3 md:min-h-[56px] md:px-4 xl:px-6`}>Check availability</button>
    </div>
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
  const reduced = usePrefersReducedMotion();
  const isDesktop = useIsDesktop();
  const [phase, setPhase] = useState<HeroPhase>(() => homeIntroPlayed || reduced || !arrivedOnHome ? 'done' : 'intro');
  const [menuOpen, setMenuOpen] = useState(false);
  const [paused, setPaused] = useState(false);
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
    if (slides.length < 2 || reduced || paused) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [active, paused, reduced, setActive, slides.length]);

  const go = (direction: number) => setActive((current + direction + count) % count);
  const logoTransform = intro ? `translate(-50%, -50%) scale(${introScale})` : `translate(calc(-50% + ${logoShift.x}px), calc(-50% + ${logoShift.y}px)) scale(1)`;

  return <section aria-label="John Hay Hotels" data-phase={phase} className="relative flex min-h-dvh w-full max-w-full min-w-0 flex-col overflow-hidden bg-[#0b1511] text-white">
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

    <header className="relative z-50 w-full max-w-full flex-none px-4 pt-2 pb-1 md:px-8 md:pt-3 md:pb-2">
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
        <div className="relative min-w-0 w-full overflow-hidden transition-[clip-path,opacity] duration-[1300ms] ease-out motion-reduce:transition-none md:h-full" style={{ clipPath: intro ? 'inset(38% 34% 38% 34%)' : 'inset(0% 0% 0% 0%)', opacity: intro ? 0 : 1, transition: 'clip-path 1300ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease-out', willChange: 'clip-path' }} aria-hidden={intro || undefined} inert={intro || undefined}>
          <div className="grid w-full max-w-full min-w-0 overflow-hidden border border-[#d5d2cc]/70 md:h-full md:grid-cols-[minmax(0,56%)_minmax(0,44%)] lg:grid-cols-[minmax(0,48%)_minmax(0,52%)]">
            <div className="relative flex w-full max-w-full min-w-0 flex-col bg-[#fffdf9] px-6 pt-5 pb-4 text-[#2f2b2c] md:min-h-0 md:px-7 md:pt-[clamp(20px,3vh,32px)] md:pb-[clamp(128px,16.5vh,148px)] lg:px-8 xl:px-10">
              <div className="flex flex-1 flex-col justify-center py-4 md:py-[clamp(12px,2.5vh,24px)]">
                <div key={current} className="animate-hero-copy-in">
                  <div className="mb-3 flex items-center gap-3 md:mb-[clamp(8px,1.2vh,12px)]">
                    <span className="h-px w-8 bg-[#cbb17c]" />
                    <p className={`${medium} text-[10px] tracking-[2.4px] text-[#7a6332] uppercase`}>{slide.eyebrow}</p>
                  </div>
                  <h1 id="hero-title" className="font-['Poppins:Light'] text-[30px] leading-[36px] tracking-[1px] uppercase md:text-[32px] md:leading-[38px] lg:text-[clamp(32px,3.1vw,38px)] lg:leading-[clamp(38px,3.9vw,44px)]">{slide.title}</h1>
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
const descriptions = {
  garden: 'At the heart of Camp John Hay’s historic grounds, the Garden Wing is a refined mountain retreat of pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies that open onto sweeping gardens and panoramic views of the Cordillera mountain range.',
  forest: 'The Forest Wing rises as a five-storey cabin lodge in Baguio, thoughtfully designed for the modern discerning traveler who seeks both a connection with nature and the conveniences of contemporary living. Perfect for families, young professionals, and casual adventurers.',
};
const shortDescriptions = {
  garden: 'A refined mountain retreat of pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies overlooking the Cordillera range.',
  forest: 'A five-storey cabin lodge designed for families, young professionals, and adventurers seeking both nature and contemporary comfort.',
};
const restaurants = [
  { title: 'Le Chef Restaurant', file: '597cf.png', wing: 'Garden Wing', text: 'The flagship restaurant of culinary pioneer Chef Billy King, bringing together French-Mediterranean cuisine with Filipino, Asian, and international flavors.', mobile: 'The flagship restaurant of Chef Billy King blending French-Mediterranean cuisine with Filipino and Asian flavors.' },
  { title: 'Delicatessen by Le Chef', file: 'acc4a.png', wing: 'Garden Wing', text: 'A grab-and-go corner for freshly baked breads, delicate pastries, and seasonal produce sourced from the Cordillera highlands.', mobile: 'Grab-and-go corner for freshly baked breads, pastries, and Cordillera highland produce.' },
  { title: 'Fireplace Lounge', file: '5b416.png', wing: 'Garden Wing', text: 'A warm, wood-panelled lounge made for slow afternoons, evening drinks, and conversation beside the fire.', mobile: 'Warm wood-panelled lounge made for slow afternoons and evening drinks beside the fire.' },
  { title: 'St. Patrick’s Bar', file: '1173a.png', wing: 'Garden Wing', text: 'A cozy, classic bar for a nightcap, single malts, and curated cocktails after a day on the mountain.', mobile: 'A cozy classic bar for a nightcap after a day on the mountain.' },
  { title: 'The Twist', file: 'e3c8f.png', wing: 'Forest Wing', text: 'The casual, family-friendly dining spot at the Forest Wing serving hearty mountain breakfasts and comfort favorites.', mobile: 'Casual, family-friendly dining spot at the Forest Wing serving hearty breakfasts and comfort favorites.' },
];
const rooms = {
  garden: [
    { title: 'Superior Room', file: '92517.png', meta: 'Garden view · 36 sqm', text: 'Warm pinewood interiors with twin or queen bedding, private balcony overlooking the manicured Manor gardens, and classic bath amenities.', mobile: 'Warm pinewood interiors with twin or queen bedding and private balcony overlooking Manor gardens.', guests: 3, originalPrice: '₱9,464', price: '₱4,732', discount: '50% OFF', amenities: [
      { name: 'Free wi-fi', icon: Wifi },
      { name: 'Hairdryer', icon: CircleHelp },
      { name: 'Minibar', icon: Refrigerator },
      { name: 'Telephone', icon: Phone },
    ] },
    { title: 'Deluxe Room', file: '6fb0d.png', meta: 'Garden view · 42 sqm', text: 'Wake to sweeping vistas from your balcony in a Deluxe Room, where refined interiors meet the cool mountain air.', mobile: 'Refined interiors, balcony views, and the cool mountain air of Camp John Hay.', guests: 4, originalPrice: '₱11,830', price: '₱5,915', discount: '50% OFF', amenities: [
      { name: 'Free wi-fi', icon: Wifi },
      { name: 'Hairdryer', icon: CircleHelp },
      { name: 'In-room safe', icon: ShieldCheck },
      { name: 'Minibar', icon: Refrigerator },
      { name: 'Telephone', icon: Phone },
    ] },
    { title: 'One-bedroom Suite', file: 'b6a9f.png', meta: 'Pine forest view · 68 sqm', text: 'Separate living and dining parlor, fireplace hearth, king master bedroom, and expansive veranda facing the Cordillera pine canopy.', mobile: 'Separate living parlor, fireplace hearth, king bedroom, and expansive veranda facing the pine canopy.', guests: 5, originalPrice: '₱15,470', price: '₱7,735', discount: '50% OFF', amenities: [
      { name: 'Free wi-fi', icon: Wifi },
      { name: 'Hairdryer', icon: CircleHelp },
      { name: 'In-room safe', icon: ShieldCheck },
      { name: 'Minibar', icon: Refrigerator },
      { name: 'Telephone', icon: Phone },
    ] },
  ],
  forest: [
    { title: 'Deluxe Cabin Room', file: '6fb0d.png', meta: 'Pine canopy view · 32 sqm', text: 'Cozy timber-accented sanctuary with two double beds, crisp mountain air ventilation, and direct access to The Twist dining.', mobile: 'Cozy timber-accented sanctuary with two double beds and direct access to The Twist dining.', guests: 4, originalPrice: '₱11,830', price: '₱5,915', discount: '50% OFF', amenities: [
      { name: 'Free wi-fi', icon: Wifi },
      { name: 'Hairdryer', icon: CircleHelp },
      { name: 'In-room safe', icon: ShieldCheck },
      { name: 'Minibar', icon: Refrigerator },
      { name: 'Telephone', icon: Phone },
    ] },
    { title: 'Family Suite', file: 'a9af2.png', meta: 'Estate view · 54 sqm', text: 'Spacious multi-bed layout with lounge seating, kitchenette nook, and pet-friendly estate access for family getaways.', mobile: 'Spacious multi-bed layout with lounge seating and pet-friendly estate access.', guests: 6, originalPrice: '₱15,470', price: '₱7,735', discount: '50% OFF', amenities: [
      { name: 'Free wi-fi', icon: Wifi },
      { name: 'Hairdryer', icon: CircleHelp },
      { name: 'In-room safe', icon: ShieldCheck },
      { name: 'Minibar', icon: Refrigerator },
      { name: 'Telephone', icon: Phone },
    ] },
  ],
};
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

const homeRoomCards: RoomCardRoom[] = rooms.garden.map((room, index) => ({
  id: index + 1,
  name: room.title,
  guests: room.guests,
  wing: 'Garden Wing',
  image: A + room.file,
  originalPrice: room.originalPrice,
  price: room.price,
  discount: room.discount,
  description: room.text,
  amenities: room.amenities,
}));

function RoomCard({ room, onViewRoom }: { room: RoomCardRoom; onViewRoom: (room: RoomCardRoom) => void }) {
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const amenities = room.amenities ?? [];
  const displayedAmenities = showAllAmenities ? amenities : amenities.slice(0, 3);
  const remainingAmenities = amenities.length - 3;
  return (
    <article className="min-w-0 group w-full max-w-[340px] mx-auto">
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
          <button type="button" onClick={() => onViewRoom(room)} className="flex items-center gap-4 border border-white/60 px-6 py-3 text-[11px] tracking-[3px] font-medium hover:bg-white hover:text-[#303b34] transition-all duration-300">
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
        <button type="button" onClick={() => setShowAllAmenities(!showAllAmenities)} className="flex items-center gap-2 mt-2 border border-gray-200 px-4 py-2 text-xs text-gray-600 hover:bg-gray-50 transition">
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
  const handleViewRoom = (room: RoomCardRoom) => {
    if (onViewRoom) onViewRoom(room);
  };
  return <section id={id} className="w-full bg-white py-8">
    <div className="max-w-[1120px] mx-auto px-5 md:px-8 lg:px-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8 justify-items-center">
        {roomList.map((room) => <RoomCard key={room.id} room={room} onViewRoom={handleViewRoom} />)}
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
  const [selectedRoom, setSelectedRoom] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const offerPrompted = useRef(false);
  const today = new Date().toLocaleDateString('en-CA');
  const activeRoom = selectedRoom || 'Superior Room';
  useEffect(() => {
    const change = () => { const next = readPage(); setPage(next); setMenu(false); setDatesOpen(false); if (pages.includes(location.hash.slice(1) as Page)) window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    offerPrompted.current = false;
    setOfferOpen(false);
    const onScroll = () => {
      if (offerPrompted.current || window.scrollY < 32) return;
      offerPrompted.current = true;
      setOfferOpen(true);
      window.removeEventListener('scroll', onScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { if (bookingOpen) dialog.current?.showModal(); else dialog.current?.close(); }, [bookingOpen]);
  useEffect(() => {
    const label = page === 'roomdetails'
      ? activeRoom
      : nav.find(n => n.href === '#' + page)?.label || (page === 'reservations' ? 'Book your stay' : 'Sitemap');
    document.title = `${label} | John Hay Hotels`;
  }, [page, activeRoom]);
  const book = (room = '') => { setSelectedRoom(room); location.hash = 'reservations'; window.scrollTo({ top: 0, behavior: 'instant' }); };
  const openRoom = (room = '') => { setSelectedRoom(room); location.hash = 'roomdetails'; window.scrollTo({ top: 0, behavior: 'instant' }); };
  const flat = ['daytour', 'gallery', 'offers', 'reservations', 'roomdetails', 'sitemap'].includes(page);
  const darkHeader = page === 'daytour' || page === 'offers';
  const simpleFooter = ['daytour', 'gallery', 'offers'].includes(page);
  const estate = page === 'facilities' || page === 'attractions';
  const wing = page === 'garden' || page === 'forest' ? page : null;
  const heroImage = estate ? 'bf640.png' : page === 'dining' ? '597cf.png' : page === 'events' ? '7caef.png' : page === 'forest' ? '7df4c.png' : '36051.png';
  const heroTitle = estate ? 'FACILITIES & ATTRACTIONS' : page === 'contact' ? 'CONTACT US' : page === 'home' ? <>AT YOUR FAVORITE<br /><span className="hidden md:inline">CAMP JOHN HAY HOTELS</span><span className="md:hidden">CAMP JOHN<br />HAY HOTELS</span></> : page === 'dining' ? 'DINE AT JOHN HAY HOTELS' : page === 'events' ? <>ROOM FOR EVERY<br />REASON TO GATHER</> : `${page.toUpperCase()} WING`;
  const heroBookingBar = <BookingBar checkIn={checkIn} checkOut={checkOut} setCheckIn={setCheckIn} setCheckOut={setCheckOut} guests={guests} setGuests={setGuests} datesOpen={datesOpen} setDatesOpen={setDatesOpen} onBook={() => book()} today={today} page="home" variant="hero" />;
  const bookingBar = <div id="booking" className="relative mx-auto w-full min-w-0 max-w-[848px] text-left text-[#2f2b2c]">
    <div className={`grid w-full min-w-0 border border-[#d5d2cc] bg-white ${page === 'home' ? 'md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]' : 'md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'}`}>
      <button onClick={() => setDatesOpen(!datesOpen)} aria-expanded={datesOpen} className="min-h-[72px] px-4 py-3 text-left md:border-r md:border-[#d5d2cc]">
        <span className={`${medium} mb-1 block text-[11px] leading-[14px] tracking-[1px] text-[#5a5556]`}>CHECK-IN & CHECK-OUT*</span>
        <span className="flex items-center gap-2 text-[#717976]"><Icon>calendar_today</Icon>{checkIn && checkOut ? `${checkIn} — ${checkOut}` : 'Select dates'}</span>
      </button>
      {page === 'home' && <div className="border-t border-[#d5d2cc] px-4 py-2 md:border-t-0 md:border-r"><p className={`${medium} text-[11px] tracking-[1px] text-[#5a5556]`}>GUESTS</p><div className="flex items-center justify-between"><button aria-label="Decrease guests" className="flex size-11 items-center justify-center" onClick={() => setGuests(Math.max(1, guests - 1))}><img src={A + '0d889.svg'} alt="" width="14" height="14" /></button><span>{guests} {guests === 1 ? 'guest' : 'guests'}</span><button aria-label="Increase guests" className="flex size-11 items-center justify-center" onClick={() => setGuests(Math.min(12, guests + 1))}><img src={A + 'db673.svg'} alt="" width="14" height="14" /></button></div></div>}
      <button onClick={() => checkIn && checkOut ? book() : setDatesOpen(true)} className={`${button} ${green} min-h-[56px]`}>Check availability</button>
    </div>
    {datesOpen && <div className="absolute top-full z-30 mt-2 grid w-full gap-4 border border-[#d5d2cc] bg-white p-5 shadow-xl sm:grid-cols-2"><label>Check-in<input autoFocus type="date" min={today} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut(''); }} className="mt-2 min-h-11 w-full border border-[#d5d2cc] px-3" /></label><label>Check-out<input type="date" min={checkIn || today} value={checkOut} onChange={e => setCheckOut(e.target.value)} className="mt-2 min-h-11 w-full border border-[#d5d2cc] px-3" /></label><button disabled={!checkIn || !checkOut || checkOut <= checkIn} onClick={() => setDatesOpen(false)} className={`${button} ${green} disabled:opacity-50 sm:col-span-2`}>Apply dates</button></div>}
  </div>;
  return <div className="min-h-dvh w-full max-w-full min-w-0 overflow-x-hidden bg-white">
    {page === 'home' && <HomeHero slides={heroSlides.home} active={heroSlide} setActive={setHeroSlide} onBook={() => book()} onIntroActiveChange={setIntroActive} bookingBar={heroBookingBar} />}
    {page !== 'home' && (
    <section className={`relative flex flex-col ${flat ? (darkHeader ? 'border-b border-[#d5d2cc] bg-white text-[#2f2b2c]' : 'bg-[#36554d] text-white') : (wing ? 'text-white min-h-[450px] md:min-h-[520px]' : 'text-white min-h-[340px] md:min-h-[440px]')}`}>
      {!flat && <><Photo key={heroImage} file={heroImage} alt="" className={`absolute inset-0 h-full w-full ${page === 'events' ? 'hidden md:block' : ''}`} />
      <div className={`absolute inset-0 ${page === 'events' ? 'bg-[#101e1a] md:bg-black/60' : 'bg-gradient-to-b from-black/65 via-black/55 to-black/70'}`} /></>}
      <header className="relative z-40 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-6 py-4 md:py-5">
        <Brand dark={darkHeader} />
        <nav aria-label="Primary" className="hidden items-center gap-2 xl:flex">{nav.map(n => <a key={n.label} href={n.href} aria-current={n.href === '#' + page ? 'page' : undefined} className={`${medium} flex min-h-11 items-center text-[11px] leading-[14px] tracking-[1px] uppercase hover:underline ${n.href === '#' + page ? 'underline underline-offset-4' : ''}`}>{n.label}</a>)}</nav>
        <div className="flex items-center gap-2"><button onClick={() => book()} className={`${button} ${flat && !darkHeader ? 'bg-[#cbb17c] text-[#2f2b2c]' : green} gap-2 !px-4`}><span className="text-[#cbb17c]">{darkHeader ? <><img src={A + '80d09.svg'} alt="" width="16" height="16" className="md:hidden" /><span className="hidden md:inline"><Icon>concierge</Icon></span></> : <Icon>park</Icon>}</span><span className="hidden md:inline">Book your stay</span><span className="md:hidden">Book</span></button><button aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-expanded={menu} onClick={() => setMenu(!menu)} className={`flex size-11 items-center justify-center rounded-[2px] border text-[20px] xl:hidden ${darkHeader ? 'border-[#d5d2cc]' : 'border-white/50'}`}>{menu ? '×' : <Icon>menu</Icon>}</button></div>
        {menu && <nav aria-label="Mobile navigation" className="absolute top-full right-0 left-0 grid bg-[#263f38] px-6 py-4 text-white shadow-xl sm:grid-cols-2">{nav.map(n => <a key={n.label} href={n.href} aria-current={n.href === '#' + page ? 'page' : undefined} onClick={() => setMenu(false)} className="flex min-h-11 items-center border-b border-white/15">{n.label}</a>)}</nav>}
      </header>
      {!flat && <div className="relative mx-auto flex w-full max-w-[1000px] flex-1 flex-col items-center justify-center gap-5 px-6 text-center py-10">
        <Eyebrow light>{estate ? 'Camp John Hay estate' : page === 'contact' ? 'Camp John Hay, Baguio' : page === 'dining' ? 'Food & beverage' : page === 'events' ? 'Meetings & events' : page === 'garden' ? 'Formerly the Manor' : 'Formerly the Forest Lodge'}</Eyebrow>
        <h1 className="font-['Poppins:Light'] text-[32px] leading-[38px] tracking-[.5px] uppercase md:text-[56px] md:leading-[64px]">{heroTitle}</h1>
        <p className="max-w-[720px] text-[14px] leading-[22px] md:text-[16px] md:leading-6">{estate ? 'Everything the estate has to offer' : page === 'contact' ? "We’d love to host you at Camp John Hay" : wing ? 'Rooms & suites at John Hay Hotels' : page === 'dining' ? <ResponsiveCopy desktop="From the flagship Le Chef of Chef Billy King to a warm fireplace lounge and a classic bar, every table at the Garden Wing and Forest Wing is set among the pines of Camp John Hay." mobile="Every table at the Garden Wing and Forest Wing is set among the pines of Camp John Hay." /> : <ResponsiveCopy desktop="Corporate meetings, conferences, family reunions, and milestone celebrations, hosted in flexible venue set-ups surrounded by the Camp John Hay pine forest." mobile="Corporate meetings, conferences, and family reunions surrounded by the Camp John Hay pine forest." />}</p>
      </div>}
      {wing && <div className="relative px-6 pb-6 md:pb-8">{bookingBar}</div>}
    </section>
    )}
    <main>
      {page === 'daytour' && <DayTour />}
      {estate && <Facilities />}
      {page === 'gallery' && <Gallery />}
      {page === 'offers' && <Offers />}
      {page === 'contact' && <Contact />}
      {page === 'reservations' && <Reservations checkIn={checkIn} checkOut={checkOut} setCheckIn={setCheckIn} setCheckOut={setCheckOut} guests={guests} setGuests={setGuests} children={children} setChildren={setChildren} selectedRoom={selectedRoom} setSelectedRoom={setSelectedRoom} onConfirm={() => setBookingOpen(true)} />}
      {page === 'roomdetails' && <RoomDetails key={activeRoom} roomTitle={activeRoom} onReserve={({ room, checkIn, checkOut, adults, children }) => { setCheckIn(checkIn); setCheckOut(checkOut); setGuests(adults); setChildren(children); book(room); }} onAddRoom={() => { location.hash = 'home'; window.setTimeout(() => document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }} />}
      {page === 'sitemap' && <section className={`${container} py-12 md:py-20`}><Heading>Sitemap</Heading><nav aria-label="Sitemap" className="mt-8 grid gap-2 sm:grid-cols-2">{[...nav, { label: 'Book your stay', href: '#reservations' }].map(n => <a key={n.label} href={n.href} className="flex min-h-11 items-center text-[#36554d] underline">{n.label}</a>)}</nav></section>}
      {page === 'home' && <>
        <section id="welcome" className={`${container} grid items-center gap-6 py-12 md:grid-cols-2 md:gap-12 md:py-20`}>
          <Photo file="a9255.png" alt="Sunlit timber balcony overlooking the Baguio pine forests" className="h-[280px] w-full md:h-[420px]" />
          <div className="space-y-5"><Eyebrow>Welcome to John Hay Hotels</Eyebrow><Heading><span className="hidden md:inline">Pine-scented<br />air, quiet luxury</span><span className="md:hidden">Pine-scented air, quiet luxury</span></Heading><p className="text-[#5a5556]"><ResponsiveCopy desktop="High in the Cordillera mountains, Baguio City remains the country’s Summer Capital, a destination where pine-scented air, a cool 19°C climate, and lush landscapes invite relaxation and renewal." mobile="High in the Cordillera mountains, Baguio City remains the country’s Summer Capital, where pine-scented air and a cool 19°C climate invite relaxation and renewal." /></p><p className="hidden text-[#5a5556] md:block">Within the 246-hectare Camp John Hay estate, the iconic John Hay Hotels—formerly known as The Manor and The Forest Lodge—stand as timeless havens of elegance and comfort, now proudly operated by Landco Lifestyle Ventures.</p><div className="flex flex-wrap gap-4 pt-2"><a href="#garden" className={`${button} ${green}`}>Rooms & suites</a><a href="#facilities" className={`${button} border border-[#36554d] text-[#36554d]`}>Facilities</a></div></div>
        </section>
        <section id="wings" className="bg-[#f6f6f4] py-12 md:py-20"><div className={`${container} space-y-12 md:space-y-16`}>{(['garden', 'forest'] as const).map(w => <div key={w} className={`grid items-center gap-6 md:gap-10 ${w === 'garden' ? 'md:grid-cols-[5fr_7fr]' : 'md:grid-cols-[7fr_5fr]'}`}><Photo file={w === 'garden' ? '36051.png' : '7df4c.png'} alt={`The ${w} wing at John Hay Hotels`} className={`h-[250px] w-full md:h-[380px] ${w === 'garden' ? 'md:order-2' : ''}`} /><div className="space-y-4"><Eyebrow>{w === 'garden' ? '(Formerly the Manor)' : '(Formerly the Forest Lodge)'}</Eyebrow><Heading>The {w} wing<span className="hidden md:inline"> at John Hay Hotels</span></Heading><p className="text-[#5a5556]"><ResponsiveCopy desktop={descriptions[w]} mobile={shortDescriptions[w]} /></p><a href={'#' + w} className={`${button} ${green}`}>View rooms</a></div></div>)}</div></section>
        <section id="rooms" className="w-full bg-white py-12 md:py-20">
          <div className={`${container} mb-6 space-y-2 text-center md:mb-10`}><Eyebrow>Stay with us</Eyebrow><Heading>Rooms &amp; suites</Heading></div>
          <RoomCardList rooms={homeRoomCards} onViewRoom={(room) => openRoom(room.name)} />
        </section>
      </>}
      {(page === 'home' || page === 'dining') && <section className={`${container} py-12 md:py-20`}>
        <div className={`mb-6 space-y-2 md:mb-12 ${page === 'home' ? 'text-center' : ''}`}><Eyebrow>{page === 'home' ? 'Food & beverage' : 'Savor Baguio at both wings'}</Eyebrow><Heading>{page === 'home' ? 'Dine at John Hay' : 'Culinary destinations'}</Heading></div>
        <div className="grid gap-6 md:grid-cols-3 md:gap-8">{restaurants.slice(0, page === 'home' ? 3 : 5).map((r, i) => <article key={r.title} className="overflow-hidden rounded-[2px] border border-[#d5d2cc] bg-white"><picture>{page === 'home' && i === 0 && <source media="(min-width: 768px)" srcSet={A + '9f01f.png'} />}<Photo file={r.file} alt={r.title} className="h-[224px] w-full" /></picture><div className="space-y-3 p-6"><div className="space-y-1"><Eyebrow>{r.wing}</Eyebrow><h3 className={`${medium} text-[20px] leading-7 tracking-[.1px] uppercase`}>{r.title}</h3></div><p className="text-[#5a5556]"><ResponsiveCopy desktop={r.text} mobile={r.mobile} /></p></div></article>)}</div>
      </section>}
      {wing && <>
        <section className={`${container} space-y-5 py-12 text-center md:py-20`}><Eyebrow>Stay at the {wing} wing</Eyebrow><Heading>{wing === 'garden' ? 'Refined mountain heritage' : 'Contemporary cabin living'}</Heading><p className="mx-auto max-w-[740px] text-[#5a5556]"><ResponsiveCopy desktop={descriptions[wing]} mobile={wing === 'garden' ? 'Pinewood and Benguet stone finishes, shingled gable roofs, and expansive balconies opening onto sweeping gardens and Cordillera mountain views.' : 'A five-storey cabin lodge thoughtfully designed for families, young professionals, and adventurers seeking nature and modern comfort.'} /></p></section>
        <RoomCardList id="rooms" rooms={rooms[wing].map((r, i) => ({ id: i + 1, name: r.title, guests: r.guests, wing: wing === 'garden' ? 'Garden Wing' : 'Forest Wing', image: A + r.file, originalPrice: r.originalPrice, price: r.price, discount: r.discount, description: r.text, amenities: r.amenities }))} onViewRoom={(room) => openRoom(room.name)} />
      </>}
      {page === 'events' && <Events />}
      {(page === 'home' || page === 'dining' || page === 'events') && <section className={`relative overflow-hidden px-6 py-12 text-center text-white md:py-20 ${page === 'events' ? 'hidden md:block' : ''}`}><Photo file={page === 'home' ? 'a9255.png' : heroImage} alt="" className="absolute inset-0 h-full w-full" /><div className="absolute inset-0 bg-[#36554d]/85" /><div className="relative mx-auto max-w-[896px] space-y-6">{page !== 'events' && <Eyebrow light>{page === 'home' ? 'Camp John Hay, Baguio' : 'Private dining'}</Eyebrow>}<Heading>{page === 'home' ? 'Your mountain escape starts here' : page === 'dining' ? 'Planning a group dinner?' : 'Let’s start planning your event'}</Heading>{page === 'dining' && <p className="mx-auto max-w-[580px] md:text-[16px] md:leading-6">Perfect for intimate dinners, family celebrations, or distinguished gatherings. <span className="hidden md:inline">Tell us your date and group size.</span></p>}<div className="flex flex-col justify-center gap-4 pt-2 md:flex-row">{page === 'home' ? <button onClick={() => book()} className={`${button} bg-[#cbb17c] text-[#2f2b2c]`}>Book your stay</button> : <a href={`${mail}?subject=${encodeURIComponent(page === 'dining' ? 'Private dining inquiry' : 'Event inquiry')}`} className={`${button} bg-[#cbb17c] text-[#2f2b2c]`}>Send an inquiry</a>}<a href={page === 'home' ? '#contact' : mail} className={`${button} border border-white`}>{page === 'home' ? 'Contact us' : page === 'dining' ? 'Email us' : email}</a></div></div></section>}
    </main>
    <footer className={`${green}`}>
      {simpleFooter ? <div className={`${container} hidden items-start gap-12 py-16 md:grid md:grid-cols-3`}><div className="space-y-3"><p className={`${medium} text-[16px] tracking-[1.6px]`}>JOHN HAY HOTELS</p><p className="text-[11px] tracking-[1px] text-[#f0dfb8]">THE MANOR & FOREST LODGE</p></div><p>Camp John Hay, Loakan Road, Baguio City, Benguet, Philippines</p><a href={mail} className="break-all text-[#f0dfb8]">{email}</a></div> : <div className={`${container} hidden gap-12 py-16 md:grid md:grid-cols-3`}>
        <div className="space-y-5"><Brand footer /><p className={`${medium} text-[11px] tracking-[1px] text-[#f0dfb8]`}>OUR SOCIAL MEDIA CHANNELS</p><p>Follow us on social media to keep up-to-date with latest news, discounts and events.</p></div>
        <div><h3 className={`${medium} mb-4 text-[16px] text-[#f0dfb8]`}>Explore</h3><div className="grid grid-cols-2 gap-x-4">{nav.map(n => <a className="flex min-h-11 items-center hover:underline" key={n.label} href={n.href}>{n.label}</a>)}<a className="flex min-h-11 items-center" href={`${mail}?subject=Find%20my%20booking`}>Find my booking</a></div></div>
        <div className="space-y-4"><h3 className={`${medium} text-[16px] text-[#f0dfb8]`}>Contact</h3><p className="flex gap-3"><span className="text-[#cbb17c]"><Icon>location_on</Icon></span>Camp John Hay, Loakan Road, Baguio City, Benguet, Philippines</p><a className="flex min-h-11 items-start gap-3 break-all" href={mail}><span className="text-[#cbb17c]"><Icon>mail</Icon></span>{email}</a></div>
      </div>}
      <div className={`${container} space-y-3 py-10 md:hidden`}><p className={`${medium} text-[16px] tracking-[1.6px]`}>JOHN HAY HOTELS</p>{page === 'home' && <p className="text-[11px] text-[#f0dfb8]">THE MANOR & FOREST LODGE</p>}<p>Camp John Hay, Loakan Road, Baguio City{page === 'home' ? ', Benguet, Philippines' : ''}</p>{page === 'home' && <a href={mail} className="block min-h-11 break-all">{email}</a>}</div>
      <div className="border-t border-white/15"><div className={`${container} flex flex-wrap justify-between gap-4 py-5`}><div className="hidden gap-4 md:flex"><a href="#home">Home</a><span>|</span><a href="#sitemap">Sitemap</a></div><p className="text-[12px] md:text-[14px]">© {new Date().getFullYear()} JOHN HAY HOTELS. All Rights Reserved</p></div></div>
    </footer>
    <OfferModal
      isOpen={offerOpen}
      onClose={() => setOfferOpen(false)}
      onBook={() => {
        setOfferOpen(false);
        book();
      }}
    />
    <dialog ref={dialog} onCancel={() => setBookingOpen(false)} onClick={e => { if (e.target === e.currentTarget) setBookingOpen(false); }} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-lg overflow-auto border border-[#d5d2cc] bg-white p-6 text-[#2f2b2c] shadow-2xl backdrop:bg-black/65" aria-labelledby="booking-title">
      <div className="mb-6 flex items-center justify-between gap-4"><h2 id="booking-title" className="text-[26px] leading-8">Plan your mountain escape</h2><button autoFocus aria-label="Close booking" onClick={() => setBookingOpen(false)} className="size-11 shrink-0 text-3xl">×</button></div>
      <p className="mb-5 text-[#5a5556]">Send your preferred stay details to our reservations team. Availability and rates are confirmed by email; this is not a confirmed booking.</p>
      <div className="space-y-4">
        <label className="block">Room preference<select className={field} value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)}><option value="">Any room or suite</option>{[...rooms.garden, ...rooms.forest].map(r => <option key={r.title}>{r.title}</option>)}</select></label>
        <div className="grid gap-4 sm:grid-cols-2"><label>Check-in<input className={field} type="date" min={today} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut(''); }} /></label><label>Check-out<input className={field} type="date" min={checkIn || today} value={checkOut} onChange={e => setCheckOut(e.target.value)} /></label></div>
        <div className="grid grid-cols-2 gap-4"><label>Adults<input type="number" min="1" max="20" value={guests} onChange={e => setGuests(Math.max(1, Math.min(20, Number(e.target.value))))} className={field} /></label><label>Children<input type="number" min="0" max="20" value={children} onChange={e => setChildren(Math.max(0, Math.min(20, Number(e.target.value))))} className={field} /></label></div>
        {checkIn && checkOut && checkOut > checkIn && checkIn >= today ? <a className={`${button} ${green} w-full`} href={`${mail}?subject=Stay%20inquiry&body=${encodeURIComponent(`Hello, I would like to inquire about a stay.\nRoom: ${selectedRoom || 'Any'}\nCheck-in: ${checkIn}\nCheck-out: ${checkOut}\nAdults: ${guests}\nChildren: ${children}`)}`}>Email reservations</a> : <p role="status" className="text-[#7a6332]">Choose a valid check-in and a later check-out date to email your inquiry.</p>}
      </div>
    </dialog>
  </div>;
}
function Events() {
  const features = [
    ['Meetings & conferences', '7caef.png'],
    ['Flexible venue set-ups', '9f01f.png'],
    ['Barkada & family', '5b416.png'],
    ['Corporate retreats', '7df4c.png'],
  ];
  return <><section className={`${container} py-12 md:py-20`}><div className="mb-6 space-y-2 md:mb-12 md:text-center"><Eyebrow><span className="md:hidden">Flexible venues</span><span className="hidden md:inline">Flexible venues at Camp John Hay</span></Eyebrow><Heading>Tailored gatherings</Heading></div><div className="grid gap-4 md:grid-cols-2 md:gap-6">{features.map(([title, file]) => <article key={title} className="group relative overflow-hidden rounded-[2px] border border-[#d5d2cc]"><Photo file={file} alt={`${title} at John Hay Hotels`} className="block h-[220px] w-full transition-transform duration-500 group-hover:scale-105 md:h-[260px]" /><div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10251f]/90 via-[#10251f]/25 to-transparent" /><h3 className={`${medium} absolute inset-x-0 bottom-0 p-6 text-[16px] tracking-[.4px] text-white uppercase md:text-[18px]`}>{title}</h3></article>)}</div></section><section className="bg-[#f6f6f4] py-12 md:py-20"><div className={container}><div className="mb-6 space-y-2 md:mb-12 md:text-center"><div className="hidden md:block"><Eyebrow>How it works</Eyebrow></div><Heading>Planning made simple</Heading></div><div className="mx-auto grid max-w-[976px] gap-4 md:grid-cols-3 md:gap-8">{[['Tell us the plan', 'Share your dates, group size, and event details.'], ['We tailor it', 'Our team suggests venues, set-ups, rooms, and menus that fit your group.'], ['Gather', 'Arrive, meet, celebrate, then unwind among the pines of Camp John Hay.']].map(([title, text], i) => <article key={title} className="space-y-3 border border-[#d5d2cc] bg-white p-6 md:p-8"><p className="text-[26px] leading-8 text-[#7a6332]">0{i + 1}</p><h3 className={`${medium} text-[20px] leading-7`}>{title}</h3><p className="text-[#5a5556]">{text}</p></article>)}</div></div></section></>;
}
const field = 'mt-2 min-h-11 w-full min-w-0 border border-[#d5d2cc] bg-white px-3 py-2 text-[14px] text-[#2f2b2c] placeholder:text-[#717976]';
const labelStyle = `${medium} block text-[11px] leading-[14px] tracking-[1px] uppercase`;
const money = (value: number) => Number.isFinite(value) ? `₱${value.toLocaleString('en-PH')}` : 'On request';
function Counter({ label, value, min = 0, onChange }: { label: string; value: number; min?: number; onChange: (value: number) => void }) {
  return <div className="relative flex min-w-[88px] items-center justify-between"><button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="flex size-11 shrink-0 items-center justify-center disabled:opacity-40"><img src={A + '0d889.svg'} alt="" width="14" height="14" /></button><output className="pointer-events-none absolute left-1/2 -translate-x-1/2" aria-label={label} aria-live="polite">{value}</output><button type="button" aria-label={`Increase ${label}`} disabled={value >= 20} onClick={() => onChange(Math.min(20, value + 1))} className="flex size-11 shrink-0 items-center justify-center disabled:opacity-40"><img src={A + 'db673.svg'} alt="" width="14" height="14" /></button></div>;
}
function Facilities() {
  const items = [
    ['park', 'Playground', 'A safe outdoor play area so the little ones can run free among the pines.', '2eb22.png'],
    ['pets', 'Pet-friendly spaces', 'Spaces and kennel club services so four-legged family members can join the trip.', '7df4c.png'],
    ['storefront', 'The Memory Shelf', 'Souvenirs and local crafts from Baguio and the Cordillera.', 'acc4a.png'],
    ['directions_car', 'Drivers’ Cabin', 'A comfortable space for the drivers and companions in your party.', '5b416.png'],
  ];
  return <><section className={`${container} py-12 md:py-20`}><div className="mb-8 space-y-4"><Eyebrow>Facilities</Eyebrow><Heading><ResponsiveCopy desktop="Thoughtful spaces for every guest" mobile="Thoughtful spaces" /></Heading><p className="hidden max-w-[680px] text-[#5a5556] md:block">Thoughtful spaces for every member of your journey, from little ones to four-legged companions. Well-behaved pets are welcome at John Hay Hotels at no extra charge.</p></div><div className="grid gap-4 md:grid-cols-2 md:gap-6">{items.map(([icon, title, text, file]) => <article key={title} className="overflow-hidden rounded-[2px] border border-[#d5d2cc] bg-[#f6f6f4]"><Photo file={file} alt={`${title} at John Hay Hotels`} className="h-[200px] w-full md:h-[220px]" /><div className="space-y-2 p-6"><div className="flex items-center gap-3 text-[#36554d]"><span className="text-[24px] leading-none"><Icon>{icon}</Icon></span><h3 className={`${medium} text-[16px] leading-6 md:text-[20px] md:leading-7`}>{title}</h3></div><p className="text-[#5a5556]">{text}</p></div></article>)}</div></section><section className="bg-[#f6f6f4] py-12 md:py-20"><div className={container}><div className="mb-8 space-y-4"><Eyebrow>Attractions</Eyebrow><Heading><ResponsiveCopy desktop="246 hectares on your doorstep" mobile="On your doorstep" /></Heading><p className="hidden max-w-[700px] text-[#5a5556] md:block">Step outside to the Camp John Hay estate: pine forests, trails, golf, and more, all minutes from your room.</p></div><div className="grid gap-6 md:grid-cols-2 md:gap-8">{[['bf640.png', 'John Hay Golf', 'Tee off on the historic Camp John Hay golf course, minutes from your room.'], ['41f38.png', 'Sports Pavilion', 'Courts and facilities for active days on the estate.']].map(([file, title, text]) => <article key={title} className="border border-[#d5d2cc] bg-white"><Photo file={file} alt={title} className="h-[224px] w-full" /><div className="space-y-2 p-6"><h3 className={`${medium} text-[20px] leading-7 uppercase`}>{title}</h3><p className="text-[#5a5556]">{text}</p></div></article>)}</div></div></section></>;
}
const galleryPhotos = [
  { file: '2eb22.png', title: 'Garden Wing fountain', category: 'Estate', mobile: true },
  { file: '36051.png', title: 'Garden Wing exterior', category: 'Estate', mobile: true },
  { file: '7df4c.png', title: 'Forest Wing at dusk', category: 'Estate', mobile: true },
  { file: '597cf.png', title: 'Le Chef Restaurant', category: 'Dining', mobile: true },
  { file: 'acc4a.png', title: 'Delicatessen by Le Chef', category: 'Dining', mobile: false },
  { file: '5b416.png', title: 'Fireplace Lounge', category: 'Dining', mobile: false },
  { file: 'b6a9f.png', title: 'Garden Wing suite', category: 'Rooms', mobile: true },
  { file: '6fb0d.png', title: 'Forest Wing cabin', category: 'Rooms', mobile: false },
  { file: '7caef.png', title: 'Events ballroom', category: 'Events', mobile: false },
  { file: '41f38.png', title: 'Sports Pavilion', category: 'Facilities', mobile: false },
  { file: 'bf640.png', title: 'John Hay Golf', category: 'Facilities', mobile: false },
];
function Gallery() {
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState<number | null>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (active !== null) lightbox.current?.showModal(); else lightbox.current?.close(); }, [active]);
  const filtered = filter === 'All' ? galleryPhotos.slice(0, 9) : galleryPhotos.filter(p => p.category === filter);
  return <section className={`${container} py-12 md:py-20`}><div className="space-y-2 text-center"><Eyebrow>Gallery</Eyebrow><Heading>John Hay in pictures</Heading></div><div aria-label="Filter gallery" className="my-8 flex flex-wrap justify-center gap-2 md:my-10">{['All', 'Estate', 'Dining', 'Facilities', 'Events', 'Rooms'].map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`${button} !px-4 border ${filter === f ? `${green} border-[#36554d]` : 'border-[#d5d2cc]'} ${['Facilities', 'Events'].includes(f) ? 'hidden md:inline-flex' : ''}`}>{f}</button>)}</div><div className="grid gap-4 md:grid-cols-3 md:gap-6">{filtered.map(p => <button key={p.file} onClick={() => setActive(galleryPhotos.indexOf(p))} aria-label={`View ${p.title}`} className={`overflow-hidden border border-[#d5d2cc] ${filter === 'All' && !p.mobile ? 'hidden md:block' : ''}`}><Photo file={p.file} alt={p.title} className="h-[208px] w-full transition-transform duration-300 hover:scale-105 md:h-[256px]" /></button>)}</div><dialog ref={lightbox} onCancel={() => setActive(null)} onClick={e => { if (e.target === e.currentTarget) setActive(null); }} onKeyDown={e => { if (active !== null && e.key === 'ArrowRight') setActive((active + 1) % galleryPhotos.length); if (active !== null && e.key === 'ArrowLeft') setActive((active + galleryPhotos.length - 1) % galleryPhotos.length); }} aria-label="Gallery image viewer" className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-5xl bg-white p-4 shadow-xl backdrop:bg-black/80">{active !== null && <><div className="mb-3 flex items-center justify-between gap-4"><h2 className="text-[20px] leading-7">{galleryPhotos[active].title}</h2><button autoFocus aria-label="Close image viewer" onClick={() => setActive(null)} className="size-11 text-3xl">×</button></div><Photo key={galleryPhotos[active].file} file={galleryPhotos[active].file} alt={galleryPhotos[active].title} className="max-h-[65dvh] w-full object-contain" /><div className="mt-3 flex justify-between"><button className={`${button} ${green}`} onClick={() => setActive((active + galleryPhotos.length - 1) % galleryPhotos.length)}>Previous</button><button className={`${button} ${green}`} onClick={() => setActive((active + 1) % galleryPhotos.length)}>Next</button></div></>}</dialog></section>;
}
function Offers() {
  return <section className={`${container} grid items-center gap-6 py-12 md:min-h-[710px] md:grid-cols-2 md:gap-12 md:py-20`}><Photo file="82a3b.png" alt="John Hay Hotels illuminated at night among the pines" className="h-[208px] w-full rounded-[2px] md:order-2 md:h-[400px]" /><div className="space-y-8"><h1 className={`${medium} text-[12px] leading-4 tracking-[1.2px] text-[#7a6332] uppercase`}>Why book with us</h1><ul className="space-y-5">{['Best available rate when you book directly', 'Book more than one room in a single reservation', 'Pay half now and half on arrival, or in full', 'Pets stay free, no pet fee', 'Add a day tour for family and friends', 'Friendly help from the resort team, not a call centre'].map(text => <li key={text} className="flex gap-4 md:text-[16px] md:leading-[26px]"><span className="text-[#7a6332]"><Icon>check</Icon></span><span>{text}</span></li>)}</ul><div className="flex flex-col gap-4 pt-2 md:flex-row"><a href="#reservations" className={`${button} bg-[#cbb17c]`}>Reserve a stay</a><a href="#daytour" className={`${button} border border-[#2f2b2c]`}>Day tour</a></div></div></section>;
}
function Contact() {
  const [notice, setNotice] = useState(false);
  return <>
    <section className="border-b border-[#d5d2cc] py-12"><div className={`${container} grid gap-4 md:grid-cols-3 md:gap-8`}>{[['Visit', 'Camp John Hay, Loakan Road, Baguio City, Benguet, Philippines'], ['Email', email], ['Stay times', 'Check-in 2:00 PM · Check-out 12:00 NN']].map(([title, text]) => <article key={title} className="space-y-2 border border-[#d5d2cc] bg-[#f6f6f4] p-6"><Eyebrow>{title}</Eyebrow>{title === 'Email' ? <a href={mail} className="block break-all text-[#36554d]">{text}</a> : <p>{text}</p>}</article>)}</div></section>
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
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [review, setReview] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { if (review) formRef.current?.querySelector('a')?.focus(); }, [review]);
  const [details, setDetails] = useState({ date: '', name: '', email: '', phone: '', notes: '' });
  const total = adults * 1500 + kids * 750;
  const steps = <div className="space-y-6">{[['event_available', 'Pick your date', 'Choose the day you want to visit and how many adults and kids are coming.'], ['confirmation_number', 'Pay by transfer or GCash', 'Send your payment and upload the screenshot. It takes a minute.'], ['mail', 'Get your confirmation', 'We verify your payment and email your confirmation.']].map(([icon, title, text], i) => <div key={title} className="flex gap-4"><div className={`flex size-10 shrink-0 items-center justify-center rounded-[2px] ${green}`}><Icon>{icon}</Icon></div><div><Eyebrow>Step {i + 1}</Eyebrow><h3 className={`${medium} mt-1 text-[16px] leading-6`}>{title}</h3><p className="text-[#5a5556]">{text}</p></div></div>)}</div>;
  return <section className="bg-[#f6f6f4] py-12 md:py-20"><div className={`${container} grid items-start gap-6 md:grid-cols-2 md:gap-12`}><div className="space-y-6"><div className="space-y-4"><Eyebrow>Day tour rates</Eyebrow><h1 className="text-[26px] leading-8 tracking-[.25px] uppercase md:text-[34px] md:leading-[42px]">Spend the day at<br className="hidden md:block" /> Camp John Hay</h1><div className="h-px w-12 bg-[#cbb17c]" /></div><div className="grid grid-cols-2 rounded-[2px] bg-[#36554d] text-center text-white">{[['1,500', 'Adults'], ['750', 'Kids']].map(([price, label]) => <div key={label} className="space-y-2 border-r border-white/15 px-3 py-7 last:border-0"><p className="text-[26px] leading-[34px] tracking-[.25px] text-[#f0dfb8] md:text-[34px] md:leading-[42px]" style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>₱{price}</p><p className={`${medium} text-[11px] leading-[14px] tracking-[1px] uppercase`}>{label}<span className="hidden md:inline"> · per person</span></p></div>)}</div><div className="flex items-center gap-3 border border-[#d5d2cc] bg-white p-4"><span className="text-[#7a6332]"><Icon>pets</Icon></span><p><strong className="font-['Poppins:Bold']">Pets stay free.</strong><span className="text-[#5a5556]"> Bring your companion along at no extra cost.</span></p></div><div className="hidden pt-2 md:block">{steps}</div></div>
      <form id="day-tour-booking" ref={formRef} className="space-y-5 rounded-[2px] border border-[#d5d2cc] bg-white p-5 shadow-sm md:p-8" onSubmit={e => { e.preventDefault(); setReview(true); }}>
        {review ? <div className="space-y-5" role="region" aria-label="Day tour review"><Eyebrow>Day tour review</Eyebrow><Heading>Review your visit</Heading><dl className="space-y-3">{[['Tour date', details.date], ['Guests', `${adults} adults, ${kids} kids`], ['Name', details.name], ['Email', details.email], ['Phone', details.phone], ['Total', money(total)]].map(([key, value]) => <div key={key} className="flex flex-wrap justify-between gap-3 border-b border-[#d5d2cc] pb-2"><dt>{key}</dt><dd className="break-all">{value}</dd></div>)}</dl><p className="border border-[#d5d2cc] bg-[#f6f6f4] p-4">Preview only: payment collection and receipt uploads are not connected. No payment has been taken or booking created. Email the hotel to request current payment instructions.</p><a className={`${button} ${green} w-full`} href={`${mail}?subject=Day%20tour%20inquiry&body=${encodeURIComponent(`Hello, I would like to inquire about a day tour.\nDate: ${details.date}\nAdults: ${adults}\nKids: ${kids}\nEstimated total: ${money(total)}\nName: ${details.name}\nEmail: ${details.email}\nPhone: ${details.phone}\nNotes: ${details.notes}`)}`}>Email tour inquiry</a><button type="button" onClick={() => setReview(false)} className={`${button} w-full border border-[#36554d] text-[#36554d]`}>Edit visit details</button></div> : <>
        <label className="block"><span className={`${labelStyle} flex items-center gap-2`}><img src={A + '108ba.svg'} alt="" width="16" height="16" className="hidden md:block" />Tour date *</span><input required type="date" min={new Date().toLocaleDateString('en-CA')} value={details.date} onChange={e => setDetails({ ...details, date: e.target.value })} className={field} /></label>
        <div className="grid grid-cols-2 gap-2">{[{ title: 'Adults', price: 1500, value: adults, change: setAdults, min: 1 }, { title: 'Kids', price: 750, value: kids, change: setKids, min: 0 }].map(c => <div key={c.title} className="min-w-0 border border-[#d5d2cc] p-1 md:flex md:flex-wrap md:items-center md:justify-between md:p-2"><div><p className={`${medium} text-[16px] leading-6`}>{c.title}<span className="text-[14px] md:hidden"> · {money(c.price)}</span></p><p className="hidden text-[#5a5556] md:block">{money(c.price)} each</p></div><Counter label={c.title} min={c.min} value={c.value} onChange={c.change} /></div>)}</div>
        <label className="block"><span className={`${labelStyle} flex items-center gap-2`}><img src={A + '1a6f4.svg'} alt="" width="16" height="16" className="hidden md:block" />Full name *</span><input required autoComplete="name" value={details.name} onChange={e => setDetails({ ...details, name: e.target.value })} placeholder="Your full name" className={field} /></label>
        <div className="grid gap-5 md:grid-cols-2">{([{ key: 'email', title: 'Email *', type: 'email', placeholder: 'you@email.com', icon: '9f399.svg' }, { key: 'phone', title: 'Phone *', type: 'tel', placeholder: '+63 900 000 0000', icon: 'bcdac.svg' }] as const).map(f => <label key={f.key}><span className={`${labelStyle} flex items-center gap-2`}><img src={A + f.icon} alt="" width="16" height="16" className="hidden md:block" />{f.title}</span><input required type={f.type} autoComplete={f.key === 'phone' ? 'tel' : 'email'} value={details[f.key]} onChange={e => setDetails({ ...details, [f.key]: e.target.value })} placeholder={f.placeholder} className={field} /></label>)}</div>
        <label className="hidden md:block"><span className={labelStyle}>Notes (optional)</span><textarea rows={3} value={details.notes} onChange={e => setDetails({ ...details, notes: e.target.value })} placeholder="Anything we should know?" className={field} /></label>
        <div aria-live="polite" className="space-y-4 border border-[#d5d2cc] bg-[#f6f6f4] p-4"><div className="hidden space-y-2 border-b border-[#d5d2cc] pb-3 text-[#5a5556] md:block"><p className="flex justify-between gap-2"><span>{adults} adults × ₱1,500</span><span>{money(adults * 1500)}</span></p>{kids > 0 && <p className="flex justify-between gap-2"><span>{kids} kids × ₱750</span><span>{money(kids * 750)}</span></p>}</div><div className="flex flex-wrap items-center justify-between gap-2"><p className={`${labelStyle} text-[#5a5556]`}>Total<span className="md:hidden"> ({adults} adults{kids ? `, ${kids} kids` : ''})</span></p><p className="text-[26px] leading-[34px]" style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>{money(total)}</p></div><p className="hidden items-center gap-2 text-[#5a5556] md:flex"><img src={A + 'af90b.svg'} alt="" width="16" height="16" />Pets are welcome and stay free.</p></div><button className={`${button} ${green} w-full`} style={{ fontVariationSettings: '"CTGR" 0, "wdth" 100' }}>Continue to payment · {money(total)}</button>
        </>}
      </form><div className="pt-2 md:hidden">{steps}</div></div></section>;
}
type ReservationProps = {
  checkIn: string; checkOut: string; setCheckIn: (v: string) => void; setCheckOut: (v: string) => void;
  guests: number; setGuests: (v: number) => void; children: number; setChildren: (v: number) => void; selectedRoom: string; setSelectedRoom: (v: string) => void; onConfirm: () => void;
};
function Reservations({ checkIn, checkOut, setCheckIn, setCheckOut, guests, setGuests, children, setChildren, selectedRoom, setSelectedRoom, onConfirm }: ReservationProps) {
  const [dateEdit, setDateEdit] = useState(false);
  const day = (offset: number) => { const date = new Date(); date.setDate(date.getDate() + offset); return date.toLocaleDateString('en-CA'); };
  useEffect(() => { if (!checkIn) setCheckIn(day(1)); if (!checkOut) setCheckOut(day(3)); if (!selectedRoom) setSelectedRoom('Superior Room'); }, []);
  const nights = Math.max(0, Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / 86400000)) || 0;
  const rate = selectedRoom === 'Deluxe Cabin Room' ? 7400 : selectedRoom === 'Superior Room' ? 9800 : NaN;
  const dateText = (value: string) => value ? new Date(value + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Select date';
  const options = [
    { ...rooms.garden[0], wing: 'Garden Wing', price: 9800, description: 'Pinewood balcony, garden view, breakfast for two included.' },
    { ...rooms.forest[0], wing: 'Forest Wing', price: 7400, description: 'Two double beds, pine forest view, pet-friendly access.' },
  ];
  return <section className="bg-[#f6f6f4] py-12"><div className={`${container} space-y-8`}><div className="space-y-3"><Eyebrow>Reservations</Eyebrow><h1 className="text-[26px] leading-8 uppercase md:text-[34px] md:leading-[42px]">Book your stay</h1><p className="hidden text-[#5a5556] md:block">Select your dates to see which rooms and suites are available. Tap a room to select it, or adjust quantities below.</p></div><div className="grid grid-cols-2 items-end gap-4 border border-[#d5d2cc] bg-white p-5 md:grid-cols-[2fr_1.2fr_1fr_auto] md:p-6"><div className="col-span-full space-y-2 md:col-span-1"><span className={labelStyle}>Check-in · Check-out</span><button onClick={() => setDateEdit(!dateEdit)} aria-expanded={dateEdit} className="flex min-h-11 w-full items-center gap-2 border border-[#d5d2cc] px-3"><Icon>calendar_today</Icon>{dateText(checkIn)} – {dateText(checkOut)}</button></div><div><p className={labelStyle}>Adults (12+)</p><div className="mt-2 border border-[#d5d2cc]"><Counter label="Adults" value={guests} min={1} onChange={setGuests} /></div></div><div><p className={labelStyle}>Children (2–11)</p><div className="mt-2 border border-[#d5d2cc]"><Counter label="Children" value={children} onChange={setChildren} /></div></div><p className="col-span-full flex min-h-11 items-center gap-2 text-[#36554d] md:col-span-1"><Icon>pets</Icon>Pets stay free</p>{dateEdit && <div className="col-span-full grid gap-4 sm:grid-cols-2"><label>Check-in<input type="date" min={day(0)} value={checkIn} onChange={e => { setCheckIn(e.target.value); if (checkOut <= e.target.value) setCheckOut(''); }} className={field} /></label><label>Check-out<input type="date" min={checkIn || day(0)} value={checkOut} onChange={e => setCheckOut(e.target.value)} className={field} /></label></div>}</div>
      <div className="grid items-start gap-8 md:grid-cols-[2.1fr_1fr]"><div className="space-y-6">{options.map(r => <article key={r.title} className={`grid overflow-hidden border bg-white md:grid-cols-[5fr_7fr] ${selectedRoom === r.title ? 'border-[#36554d]' : 'border-[#d5d2cc]'}`}><Photo file={r.file} alt={r.title} className="h-[220px] w-full md:h-full md:min-h-[210px]" /><div className="flex flex-col gap-3 p-6"><Eyebrow>{r.wing}<span className="hidden md:inline"> (Formerly {r.wing === 'Garden Wing' ? 'the Manor' : 'the Forest Lodge'})</span></Eyebrow><h2 className={`${medium} text-[20px] leading-7 uppercase`}>{r.title}</h2><p className="flex-1 text-[#5a5556]">{r.description}</p><div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-[#d5d2cc] pt-3"><p className={`${medium} text-[16px]`}>{money(r.price)} / night</p><button aria-pressed={selectedRoom === r.title} onClick={() => setSelectedRoom(r.title)} className={`${button} ${green}`}>{selectedRoom === r.title ? 'Selected' : <><span className="hidden md:inline">Select room</span><span className="md:hidden">Select</span></>}</button></div></div></article>)}</div><aside className="space-y-5 border border-[#d5d2cc] bg-white p-6"><h2 className={`${medium} text-[20px] leading-7 uppercase`}>Stay summary</h2><dl className="space-y-3">{[['Dates', `${dateText(checkIn)} – ${dateText(checkOut)}`], ['Nights', `${nights} nights`], ['Selected room', selectedRoom || 'Superior Room'], ['Guests', `${guests} adults${children ? `, ${children} children` : ''}`]].map(([key, value]) => <div key={key} className="flex flex-wrap justify-between gap-2"><dt className="text-[#5a5556]">{key}</dt><dd>{value}</dd></div>)}</dl><div aria-live="polite" className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d5d2cc] pt-4"><span className={medium}>Estimated Total</span><output className="text-[26px] leading-[34px] text-[#36554d]">{money(rate * nights)}</output></div><button disabled={!nights || !checkIn || checkIn < day(0)} onClick={onConfirm} className={`${button} ${green} w-full disabled:opacity-50`}>Confirm reservation</button><p className="text-[#5a5556]">Preview estimate only. Availability and final rates are confirmed by the hotel; no reservation is created here.</p></aside></div>
    </div></section>;
}
export default App;
