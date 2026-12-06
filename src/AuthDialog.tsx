import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import { authErrorMessage, useAuth } from './lib/auth';

type Mode = 'signin' | 'signup';

type AuthDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
  message?: string;
  initialMode?: Mode;
  /** Admin sign-in only: hides account creation and uses the seeded admin credentials. */
  adminSignIn?: boolean;
};

const field = 'mt-1.5 min-h-11 w-full rounded-[3px] border border-[#d5d2cc] bg-white py-2 pr-3 pl-10 text-[14px] text-[#2f2b2c] outline-none placeholder:text-[#a39e97] focus:border-[#36554d] focus:ring-2 focus:ring-[#36554d]/15';
const label = "font-['Poppins:Medium'] block text-[10px] leading-4 tracking-[1px] text-[#5a5556] uppercase";
const primary = "font-['Poppins:Medium'] inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[3px] bg-[#36554d] px-5 py-3 text-[11px] leading-4 tracking-[1.2px] text-white uppercase transition-colors hover:bg-[#2c473f] disabled:cursor-not-allowed disabled:opacity-50";

export default function AuthDialog({ open, onClose, onSuccess, title, message, initialMode = 'signin', adminSignIn = false }: AuthDialogProps) {
  const { configured, signIn, signInAdmin, signUp, resetPassword } = useAuth();
  const canSignUp = !adminSignIn;
  const [mode, setMode] = useState<Mode>(adminSignIn ? 'signin' : initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setMode(adminSignIn ? 'signin' : initialMode);
    setError('');
    setNotice('');
    setBusy(false);
    const timer = window.setTimeout(() => emailRef.current?.focus(), 60);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, initialMode, adminSignIn, onClose]);

  if (!open) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please use a password with at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (adminSignIn) await signInAdmin(email, password);
      else if (mode === 'signup') await signUp(name, email, password);
      else await signIn(email, password);
      onSuccess?.();
      onClose();
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const requestReset = async () => {
    setError('');
    setNotice('');
    if (!email.trim()) {
      setError('Enter your email address first, then choose “Forgot password”.');
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      setNotice('Check your inbox for a password reset link.');
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/65 p-4 py-8"
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}
      role="presentation"
    >
      <div role="dialog" aria-modal="true" aria-labelledby="auth-title" className="w-full max-w-[430px] border border-[#d5d2cc] bg-white p-6 text-[#2f2b2c] shadow-2xl sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-['Poppins:Medium'] text-[10px] tracking-[1.4px] text-[#7a6332] uppercase">John Hay Hotels</p>
            <h2 id="auth-title" className="text-[24px] leading-8">{title || (mode === 'signup' ? 'Create your account' : 'Sign in to book')}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close account window" className="flex size-10 shrink-0 items-center justify-center rounded-full text-[#5a5556] hover:bg-[#f4f3ee]"><X size={18} /></button>
        </div>

        <p className="mb-5 text-[13px] leading-5 text-[#5a5556]">
          {message || (adminSignIn
            ? 'Sign in with the hotel’s seeded admin account. Account creation is disabled here.'
            : mode === 'signup'
              ? 'An account keeps your reservation and payment confirmation in one place.'
              : 'Sign in to continue to secure payment. New here? Create an account in a moment.')}
        </p>



        {canSignUp && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-[3px] bg-[#f1f0eb] p-1" role="tablist" aria-label="Account options">
            {(['signin', 'signup'] as const).map(item => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={mode === item}
                onClick={() => { setMode(item); setError(''); setNotice(''); }}
                className={`min-h-9 rounded-[2px] px-3 text-[11px] font-['Poppins:Medium'] tracking-[0.6px] uppercase transition-colors ${mode === item ? 'bg-white text-[#2f2b2c] shadow-sm' : 'text-[#717976]'}`}
              >
                {item === 'signin' ? 'Sign in' : 'Create account'}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          {canSignUp && mode === 'signup' && (
            <label className="block">
              <span className={label}>Full name</span>
              <span className="relative block">
                <User size={15} className="pointer-events-none absolute top-3.5 left-3 text-[#a39e97]" />
                <input value={name} onChange={event => setName(event.target.value)} autoComplete="name" placeholder="Maria Santos" className={field} />
              </span>
            </label>
          )}
          <label className="block">
            <span className={label}>Email address</span>
            <span className="relative block">
              <Mail size={15} className="pointer-events-none absolute top-3.5 left-3 text-[#a39e97]" />
              <input ref={emailRef} type="email" required value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" className={field} />
            </span>
          </label>
          <label className="block">
            <span className={label}>Password</span>
            <span className="relative block">
              <Lock size={15} className="pointer-events-none absolute top-3.5 left-3 text-[#a39e97]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={event => setPassword(event.target.value)}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                placeholder="At least 6 characters"
                className={field}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center text-[#8a8783] hover:text-[#36554d]">
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </span>
          </label>

          {error && <p role="alert" className="border border-[#e5cec9] bg-[#fbf3f2] px-3 py-2.5 text-[12px] leading-4 text-[#9a3d33]">{error}</p>}
          {notice && <p role="status" className="border border-[#d9e3dc] bg-[#f0f5f1] px-3 py-2.5 text-[12px] leading-4 text-[#36554d]">{notice}</p>}

          <button type="submit" disabled={busy} className={primary}>
            {busy ? 'Please wait…' : canSignUp && mode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8a8783]">
          <button type="button" onClick={requestReset} disabled={busy} className="underline underline-offset-4 hover:text-[#36554d]">Forgot password?</button>
          {canSignUp && (
            <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setNotice(''); }} className="underline underline-offset-4 hover:text-[#36554d]">
              {mode === 'signin' ? 'Need an account? Sign up' : 'Already have an account? Sign in'}
            </button>
          )}
        </div>


      </div>
    </div>,
    document.body,
  );
}
