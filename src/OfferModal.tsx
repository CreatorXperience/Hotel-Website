import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { useContent, assetUrl } from './cms/content';

type OfferModalProps = {
  isOpen?: boolean;
  onClose?: () => void;
  onBook?: () => void;
};

export default function OfferModal({ isOpen = true, onClose = () => {}, onBook = () => {} }: OfferModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { content } = useContent();
  const promo = content.promo;

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
      <div
        onClick={onClose}
        className="modal-backdrop absolute inset-0 bg-[#101b17]/80 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stay-offer-title"
        className="modal-enter relative z-10 max-h-[calc(100dvh-24px)] w-full max-w-[720px] overflow-y-auto overscroll-contain bg-[#18362e] text-white shadow-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-[0.8fr_1.2fr]">
          <div className="relative h-32 overflow-hidden sm:h-auto sm:min-h-[300px]">
            <img
              src={assetUrl(promo.image)}
              alt="Pine forest at Camp John Hay"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10251f]/80 to-transparent" />
          </div>

          <div className="relative px-5 pt-9 pb-8 sm:px-9 sm:py-10">
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close offer"
              className="absolute top-3 right-3 z-20 p-2 text-white/60 transition-colors hover:text-[#d8bd80]"
            >
              <X size={20} strokeWidth={1.4} />
            </button>

            <p className="mb-2 text-[10px] tracking-[3px] text-[#d8bd80] uppercase">{promo.eyebrow}</p>

            <h2 id="stay-offer-title" className="font-serif text-[32px] leading-[1.05] sm:text-[40px]">
              {promo.title} <span className="text-[#d8bd80] italic">{promo.emphasis}</span>
            </h2>

            <p className="mt-3 max-w-[34ch] text-sm leading-6 text-white/70">
              {promo.description}
            </p>

            <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onBook}
                className="group inline-flex items-center justify-between gap-6 bg-[#d8bd80] px-5 py-3.5 text-[#263a32] transition-colors duration-300 hover:bg-[#e5ce9c]"
              >
                <span className="text-[10px] font-semibold tracking-[2.5px] uppercase">{promo.ctaLabel}</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="py-2 text-[10px] tracking-[2.5px] text-white/50 uppercase transition-colors hover:text-[#d8bd80]"
              >
                Maybe later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
