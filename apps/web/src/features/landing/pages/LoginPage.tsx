import './LoginPage.scss';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Loader2,
  Mail,
} from 'lucide-react';
import { Logo } from '../components/ui/Logo';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_OTP_LENGTH = 6;
const PIN_LENGTH = 4;
const RESEND_SECONDS = 30;

const FEATURE_SLIDES = [
  {
    title: 'Introducing smart GST & offline billing',
    body: 'Keep printing 58mm and 80mm bills over Bluetooth, USB, or LAN even when your counter loses internet.',
  },
];

function digitsOnly(value: string, max: number): string {
  return value.replace(/\D/g, '').slice(0, max);
}

function emptyDigits(length: number): string[] {
  return Array(length).fill('');
}

interface DigitCodeInputProps {
  length: number;
  values: string[];
  onChange: (next: string[]) => void;
  masked?: boolean;
  autoFocus?: boolean;
  labelPrefix?: string;
  placeholder?: string;
  boxClassName?: string;
  oneTimeCode?: boolean;
}

const DigitCodeInput: React.FC<DigitCodeInputProps> = ({
  length,
  values,
  onChange,
  masked = false,
  autoFocus = false,
  labelPrefix = 'Digit',
  placeholder = '',
  boxClassName = '',
  oneTimeCode = false,
}) => {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (autoFocus) {
      refs.current[0]?.focus();
    }
  }, [autoFocus, length]);

  const handleChange = (index: number, rawVal: string) => {
    const cleaned = digitsOnly(rawVal, length);
    if (!cleaned) {
      const next = [...values];
      next[index] = '';
      onChange(next);
      return;
    }
    if (cleaned.length > 1) {
      const next = [...values];
      for (let offset = 0; offset < cleaned.length && index + offset < length; offset += 1) {
        next[index + offset] = cleaned[offset];
      }
      onChange(next);
      refs.current[Math.min(index + cleaned.length, length - 1)]?.focus();
      return;
    }
    const next = [...values];
    next[index] = cleaned;
    onChange(next);
    if (index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !values[index] && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pasted = digitsOnly(e.clipboardData.getData('text'), length).split('');
    if (!pasted.length) return;
    const next = values.map((digit, i) => pasted[i] ?? digit);
    onChange(next);
    refs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  return (
    <div className="flex gap-2" onPaste={handlePaste}>
      {values.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type={masked ? 'password' : 'text'}
          inputMode="numeric"
          autoComplete={oneTimeCode && i === 0 ? 'one-time-code' : 'off'}
          aria-label={`${labelPrefix} ${i + 1}`}
          placeholder={placeholder}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          maxLength={length}
          className={`num h-12 w-full min-w-0 rounded-[10px] border border-ink/15 bg-paper text-center text-[1.15rem] font-semibold text-ink outline-none transition placeholder:text-ink/25 focus:border-rust focus:ring-2 focus:ring-rust/20 ${boxClassName}`}
        />
      ))}
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [flow, setFlow] = useState<
    'email' | 'new-otp' | 'new-setup' | 'existing-login' | 'forgot-reset' | 'signed-in'
  >('email');

  const [email, setEmail] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [checkingEmail, setCheckingEmail] = useState(false);

  const [otpLength] = useState(DEFAULT_OTP_LENGTH);
  const [otpDigits, setOtpDigits] = useState<string[]>(() => emptyDigits(DEFAULT_OTP_LENGTH));
  const [sandboxOtp, setSandboxOtp] = useState('123456');
  const [seconds, setSeconds] = useState(0);
  const [shopName, setShopName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [setupPin, setSetupPin] = useState<string[]>(() => emptyDigits(PIN_LENGTH));
  const [showSetupPin, setShowSetupPin] = useState(false);

  const [loginPin, setLoginPin] = useState<string[]>(() => emptyDigits(PIN_LENGTH));
  const [showLoginPin, setShowLoginPin] = useState(false);
  const [useFullPassword, setUseFullPassword] = useState(false);
  const [fullPassword, setFullPassword] = useState('');
  const [showFullPassword, setShowFullPassword] = useState(false);

  const [resetOtpLength] = useState(DEFAULT_OTP_LENGTH);
  const [resetOtpDigits, setResetOtpDigits] = useState<string[]>(() =>
    emptyDigits(DEFAULT_OTP_LENGTH)
  );
  const [resetSandboxOtp, setResetSandboxOtp] = useState('123456');
  const [resetSeconds, setResetSeconds] = useState(0);
  const [resetPin, setResetPin] = useState<string[]>(() => emptyDigits(PIN_LENGTH));
  const [showResetPin, setShowResetPin] = useState(false);
  const [resetUseFullPassword, setResetUseFullPassword] = useState(false);
  const [resetFullPassword, setResetFullPassword] = useState('');
  const [showResetFullPassword, setShowResetFullPassword] = useState(false);

  const [signedInInfo, setSignedInInfo] = useState({ email: '', shopName: '' });

  useEffect(() => {
    if (seconds <= 0) return undefined;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    if (resetSeconds <= 0) return undefined;
    const timer = setTimeout(() => setResetSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resetSeconds]);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setStatus('error');
      setMessage('Enter a valid email address.');
      return;
    }

    setCheckingEmail(true);
    setStatus('idle');
    setMessage('');
    setEmail(trimmed);

    window.setTimeout(() => {
      setCheckingEmail(false);
      if (trimmed.includes('new')) {
        setOtpDigits(emptyDigits(otpLength));
        setSandboxOtp('123456');
        setSeconds(RESEND_SECONDS);
        setFlow('new-otp');
      } else {
        setLoginPin(emptyDigits(PIN_LENGTH));
        setFullPassword('');
        setUseFullPassword(false);
        setFlow('existing-login');
      }
    }, 180);
  };

  const changeEmail = () => {
    setCheckingEmail(false);
    setStatus('idle');
    setMessage('');
    setFlow('email');
  };

  const resendSignupOtp = () => {
    if (seconds > 0 || status === 'loading') return;
    setSandboxOtp('123456');
    setSeconds(RESEND_SECONDS);
    setStatus('success');
    setMessage(`OTP resent to ${email.trim()}.`);
  };

  const handleVerifySignupOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < otpLength) {
      setStatus('error');
      setMessage(`Enter the ${otpLength}-digit verification code.`);
      return;
    }
    setStatus('idle');
    setMessage('');
    setSetupPin(emptyDigits(PIN_LENGTH));
    setFlow('new-setup');
  };

  const handleQuickSignup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanShop = shopName.trim();
    const cleanMobile = digitsOnly(mobileNumber, 15);
    const pinCode = setupPin.join('');

    if (!cleanShop) {
      setStatus('error');
      setMessage('Enter your shop or business name.');
      return;
    }
    if (cleanMobile.length < 10) {
      setStatus('error');
      setMessage('Enter a valid 10-digit mobile number.');
      return;
    }
    if (pinCode.length < PIN_LENGTH) {
      setStatus('error');
      setMessage('Choose a 4-digit PIN.');
      return;
    }

    setSignedInInfo({ email: email.trim(), shopName: cleanShop });
    setStatus('success');
    setMessage('Store created and signed in.');
    navigate('/app/pos');
  };

  const handleExistingLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const secret = useFullPassword ? fullPassword : loginPin.join('');
    if (!useFullPassword && secret.length < PIN_LENGTH) {
      setStatus('error');
      setMessage('Enter your 4-digit PIN.');
      return;
    }
    if (useFullPassword && !secret) {
      setStatus('error');
      setMessage('Enter your password.');
      return;
    }

    setSignedInInfo({ email: email.trim(), shopName: 'Kaapi Kadaai' });
    setStatus('success');
    setMessage('Signed in successfully.');
    navigate('/app/pos');
  };

  const sendResetOtp = () => {
    setResetSandboxOtp('123456');
    setResetSeconds(RESEND_SECONDS);
    setStatus('success');
    setMessage(`Reset OTP sent to ${email.trim()}.`);
  };

  const openForgotReset = () => {
    setResetOtpDigits(emptyDigits(DEFAULT_OTP_LENGTH));
    setResetPin(emptyDigits(PIN_LENGTH));
    setResetFullPassword('');
    setResetUseFullPassword(false);
    setFlow('forgot-reset');
    sendResetOtp();
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = resetOtpDigits.join('');
    const newSecret = resetUseFullPassword ? resetFullPassword : resetPin.join('');

    if (code.length < resetOtpLength) {
      setStatus('error');
      setMessage(`Enter the ${resetOtpLength}-digit OTP.`);
      return;
    }
    if (!resetUseFullPassword && newSecret.length < PIN_LENGTH) {
      setStatus('error');
      setMessage('Enter a new 4-digit PIN.');
      return;
    }
    if (resetUseFullPassword && newSecret.length < 6) {
      setStatus('error');
      setMessage('Password must be at least 6 characters.');
      return;
    }

    setLoginPin(emptyDigits(PIN_LENGTH));
    setFullPassword('');
    setUseFullPassword(resetUseFullPassword);
    setFlow('existing-login');
    setStatus('success');
    setMessage('PIN/password updated. Sign in with your new credentials.');
  };

  const activeSlide = FEATURE_SLIDES[0];
  const inputClass =
    'w-full rounded-[10px] border border-ink/15 bg-paper px-3.5 py-2.5 text-[0.92rem] text-ink outline-none transition placeholder:text-ink/35 focus:border-rust focus:ring-2 focus:ring-rust/20';

  const EmailPill = () => (
    <div className="flex items-center justify-between gap-2 rounded-[10px] border border-ink/15 bg-ink/[0.03] px-3 py-2 text-[0.82rem]">
      <div className="flex min-w-0 items-center gap-2">
        <Mail size={14} className="shrink-0 text-rust" aria-hidden="true" />
        <span className="truncate font-medium text-ink">{email}</span>
      </div>
      <button
        type="button"
        onClick={changeEmail}
        className="shrink-0 cursor-pointer font-medium text-rust hover:underline"
      >
        Change
      </button>
    </div>
  );

  return (
    <main
      id="main"
      className="grid h-dvh grid-cols-1 overflow-y-auto bg-paper text-ink lg:grid-cols-2 lg:overflow-hidden"
    >
      {/* Right Panel on Desktop: Theme-aware Sign In Form */}
      <section
        aria-label="Sign in form"
        className="flex flex-col justify-between bg-paper px-6 py-5 sm:px-10 lg:order-2 lg:h-dvh lg:overflow-hidden lg:px-12 lg:py-6"
      >
        <div className="flex shrink-0 items-center justify-between gap-3">
          <Logo className="origin-left scale-95" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-paper px-3 py-1.5 text-[0.78rem] font-medium text-ink/70 transition-colors hover:border-rust hover:text-rust"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            Back to home
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[390px] py-4 lg:py-0">
          {flow !== 'signed-in' ? (
            <>
              <h1 className="font-display text-[1.75rem] font-semibold leading-tight tracking-tight text-ink">
                {flow === 'forgot-reset' ? 'Reset PIN / Password' : 'Sign in'}
              </h1>
              <p className="mt-1.5 text-[0.86rem] text-ink/60">
                {flow === 'email' && 'Enter your email to sign in or set up your store in seconds.'}
                {flow === 'new-otp' && `New email â€” OTP sent to ${email}`}
                {flow === 'new-setup' && 'Email verified. Complete your store setup.'}
                {flow === 'existing-login' && 'Welcome back. Enter your PIN or password.'}
                {flow === 'forgot-reset' && `Verify the OTP sent to ${email} and set a new PIN.`}
              </p>
            </>
          ) : null}

          {flow === 'email' ? (
            <form className="mt-5 grid gap-3.5" onSubmit={handleEmailSubmit} noValidate>
              <label className="grid gap-1.5">
                <span className="text-[0.8rem] font-medium text-ink/75">Email address</span>
                <div className="relative">
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    name="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') {
                        setStatus('idle');
                        setMessage('');
                      }
                    }}
                    placeholder="owner@yourstore.in"
                    autoFocus
                    required
                    className={`${inputClass} pr-10`}
                  />
                  {checkingEmail ? (
                    <Loader2
                      size={16}
                      className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-rust"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </label>

              <button
                type="submit"
                disabled={checkingEmail}
                className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkingEmail ? 'Checking email...' : 'Continue'}
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'error' ? 'text-red-500' : 'text-ink/65'
                  }`}
                >
                  {message}
                </p>
              ) : null}

              <div className="mt-2 flex items-center justify-between border-t border-ink/12 pt-3 text-[0.78rem] text-ink/55">
                <span>Platform Admin?</span>
                <Link to="/admin" className="font-semibold text-rust hover:underline">
                  Open Super Admin
                </Link>
              </div>
            </form>
          ) : null}

          {flow === 'new-otp' ? (
            <form className="mt-4 grid gap-3.5" onSubmit={handleVerifySignupOtp} noValidate>
              <EmailPill />

              <div className="grid gap-1.5">
                <span className="text-[0.8rem] font-medium text-ink/75">
                  Enter {otpLength}-digit OTP
                </span>
                <DigitCodeInput
                  length={otpLength}
                  values={otpDigits}
                  onChange={setOtpDigits}
                  autoFocus
                  oneTimeCode
                  labelPrefix="OTP digit"
                />
              </div>

              {sandboxOtp ? (
                <p className="rounded-[8px] border border-rust/30 bg-rust/10 px-3 py-1.5 text-[0.78rem] text-rust">
                  Demo OTP: <span className="num font-semibold">{sandboxOtp}</span>
                </p>
              ) : null}

              <button
                type="submit"
                className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold"
              >
                Verify OTP
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}

              <div className="flex items-center justify-between text-[0.8rem] text-ink/60">
                <button
                  type="button"
                  onClick={changeEmail}
                  className="cursor-pointer font-medium text-ink/70 hover:text-ink"
                >
                  Change email
                </button>
                <button
                  type="button"
                  onClick={resendSignupOtp}
                  disabled={seconds > 0}
                  className="cursor-pointer font-medium text-rust hover:underline disabled:cursor-not-allowed disabled:text-ink/35 disabled:no-underline"
                >
                  {seconds > 0 ? `Resend in ${seconds}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          ) : null}

          {flow === 'new-setup' ? (
            <form className="mt-4 grid gap-3" onSubmit={handleQuickSignup} noValidate>
              <EmailPill />

              <label className="grid gap-1">
                <span className="text-[0.8rem] font-medium text-ink/75">Shop name</span>
                <input
                  type="text"
                  name="shopName"
                  autoComplete="organization"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Kaapi Kadaai"
                  autoFocus
                  required
                  className={inputClass}
                />
              </label>

              <label className="grid gap-1">
                <span className="text-[0.8rem] font-medium text-ink/75">Mobile number</span>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  name="mobileNumber"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(digitsOnly(e.target.value, 15))}
                  placeholder="98765 43210"
                  required
                  className={inputClass}
                />
              </label>

              <div className="grid gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[0.8rem] font-medium text-ink/75">Create 4-digit PIN</span>
                  <button
                    type="button"
                    onClick={() => setShowSetupPin((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[0.75rem] font-medium text-ink/60 hover:text-rust"
                  >
                    {showSetupPin ? (
                      <>
                        <EyeOff size={13} aria-hidden="true" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye size={13} aria-hidden="true" /> Show
                      </>
                    )}
                  </button>
                </div>
                <DigitCodeInput
                  length={PIN_LENGTH}
                  values={setupPin}
                  onChange={setSetupPin}
                  masked={!showSetupPin}
                  placeholder="â€¢"
                  labelPrefix="Setup PIN digit"
                />
              </div>

              <button
                type="submit"
                className="btn btn--primary mt-0.5 w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold"
              >
                Create store &amp; Sign in
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}
            </form>
          ) : null}

          {flow === 'existing-login' ? (
            <form className="mt-4 grid gap-3.5" onSubmit={handleExistingLogin} noValidate>
              <EmailPill />

              <div className="grid gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8rem] font-medium text-ink/75">
                    {useFullPassword ? 'Password' : '4-digit PIN'}
                  </span>
                  <div className="flex items-center gap-3">
                    {!useFullPassword ? (
                      <button
                        type="button"
                        onClick={() => setShowLoginPin((v) => !v)}
                        aria-label={showLoginPin ? 'Hide PIN' : 'Show PIN'}
                        className="inline-flex cursor-pointer items-center gap-1 text-[0.75rem] font-medium text-ink/60 hover:text-rust"
                      >
                        {showLoginPin ? (
                          <>
                            <EyeOff size={13} aria-hidden="true" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye size={13} aria-hidden="true" /> Show
                          </>
                        )}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setUseFullPassword((v) => !v);
                        setStatus('idle');
                        setMessage('');
                      }}
                      className="cursor-pointer text-[0.75rem] font-medium text-rust hover:underline"
                    >
                      {useFullPassword ? 'Use 4-digit PIN' : 'Use full password'}
                    </button>
                  </div>
                </div>

                {useFullPassword ? (
                  <div className="relative">
                    <input
                      type={showFullPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      name="password"
                      value={fullPassword}
                      onChange={(e) => setFullPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoFocus
                      required
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowFullPassword((v) => !v)}
                      aria-label={showFullPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-ink/55 transition-colors hover:text-ink"
                    >
                      {showFullPassword ? (
                        <EyeOff size={16} aria-hidden="true" />
                      ) : (
                        <Eye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                ) : (
                  <DigitCodeInput
                    length={PIN_LENGTH}
                    values={loginPin}
                    onChange={setLoginPin}
                    masked={!showLoginPin}
                    autoFocus
                    placeholder="â€¢"
                    labelPrefix="PIN digit"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-[0.8rem]">
                <label className="inline-flex cursor-pointer items-center gap-2 text-ink/70">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-ink/25 accent-rust"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={openForgotReset}
                  className="cursor-pointer font-medium text-rust underline-offset-2 transition-colors hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="btn btn--primary w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold"
              >
                Sign in
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}
            </form>
          ) : null}

          {flow === 'forgot-reset' ? (
            <form className="mt-4 grid gap-3" onSubmit={handleResetSubmit} noValidate>
              <div className="grid gap-1">
                <span className="text-[0.8rem] font-medium text-ink/75">
                  {resetOtpLength}-digit OTP
                </span>
                <DigitCodeInput
                  length={resetOtpLength}
                  values={resetOtpDigits}
                  onChange={setResetOtpDigits}
                  autoFocus
                  oneTimeCode
                  labelPrefix="Reset OTP digit"
                />
              </div>

              {resetSandboxOtp ? (
                <p className="rounded-[8px] border border-rust/30 bg-rust/10 px-3 py-1.5 text-[0.78rem] text-rust">
                  Demo OTP: <span className="num font-semibold">{resetSandboxOtp}</span>
                </p>
              ) : null}

              <div className="grid gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[0.8rem] font-medium text-ink/75">
                    {resetUseFullPassword ? 'New password' : 'New 4-digit PIN'}
                  </span>
                  <div className="flex items-center gap-3">
                    {!resetUseFullPassword ? (
                      <button
                        type="button"
                        onClick={() => setShowResetPin((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-1 text-[0.75rem] font-medium text-ink/60 hover:text-rust"
                      >
                        {showResetPin ? (
                          <>
                            <EyeOff size={13} aria-hidden="true" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye size={13} aria-hidden="true" /> Show
                          </>
                        )}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        setResetUseFullPassword((v) => !v);
                        setStatus('idle');
                        setMessage('');
                      }}
                      className="cursor-pointer text-[0.75rem] font-medium text-rust hover:underline"
                    >
                      {resetUseFullPassword ? 'Use 4-digit PIN' : 'Use full password'}
                    </button>
                  </div>
                </div>

                {resetUseFullPassword ? (
                  <div className="relative">
                    <input
                      type={showResetFullPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      name="newPassword"
                      value={resetFullPassword}
                      onChange={(e) => setResetFullPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      required
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetFullPassword((v) => !v)}
                      aria-label={showResetFullPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-ink/55 transition-colors hover:text-ink"
                    >
                      {showResetFullPassword ? (
                        <EyeOff size={16} aria-hidden="true" />
                      ) : (
                        <Eye size={16} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                ) : (
                  <DigitCodeInput
                    length={PIN_LENGTH}
                    values={resetPin}
                    onChange={setResetPin}
                    masked={!showResetPin}
                    placeholder="â€¢"
                    labelPrefix="New PIN digit"
                  />
                )}
              </div>

              <button
                type="submit"
                className="btn btn--primary mt-0.5 w-full cursor-pointer !rounded-[10px] !py-2.5 !text-[0.9rem] !font-semibold"
              >
                Confirm &amp; Reset
              </button>

              {message ? (
                <p
                  role="status"
                  className={`text-[0.82rem] leading-snug ${
                    status === 'success' ? 'text-rust' : 'text-red-500'
                  }`}
                >
                  {message}
                </p>
              ) : null}

              <div className="flex items-center justify-between text-[0.8rem] text-ink/60">
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle');
                    setMessage('');
                    setFlow('existing-login');
                  }}
                  className="cursor-pointer font-medium text-ink/70 hover:text-ink"
                >
                  Back to sign in
                </button>
                <button
                  type="button"
                  onClick={sendResetOtp}
                  disabled={resetSeconds > 0}
                  className="cursor-pointer font-medium text-rust hover:underline disabled:cursor-not-allowed disabled:text-ink/35 disabled:no-underline"
                >
                  {resetSeconds > 0 ? `Resend in ${resetSeconds}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          ) : null}

          {flow === 'signed-in' ? (
            <div className="grid gap-4 rounded-[14px] border border-rust/30 bg-rust/[0.06] p-5">
              <div className="flex items-center gap-2.5 text-rust">
                <CheckCircle2 size={22} aria-hidden="true" />
                <span className="font-display text-[1.15rem] font-semibold text-ink">
                  You&apos;re signed in
                </span>
              </div>
              <div className="grid gap-1 text-[0.86rem] text-ink/75">
                {signedInInfo.shopName ? (
                  <p>
                    Store: <span className="font-semibold text-ink">{signedInInfo.shopName}</span>
                  </p>
                ) : null}
                <p>
                  Account: <span className="font-medium text-ink">{signedInInfo.email}</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to="/app/pos"
                  className="btn btn--primary flex-1 !rounded-[10px] !py-2.5 text-center !text-[0.86rem] !font-semibold"
                >
                  Open POS Dashboard
                </Link>
                <Link
                  to="/admin"
                  className="cursor-pointer rounded-[10px] border border-ink/15 bg-paper px-4 py-2.5 text-[0.86rem] font-medium text-ink transition-colors hover:border-rust"
                >
                  Super Admin
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <div className="hidden shrink-0 text-[0.72rem] text-ink/45 lg:block">
          GST-ready billing Â· Offline sync Â· UPI settlement
        </div>
      </section>

      {/* Left Panel on Desktop: PeakyBiller Green + Black POS Showcase */}
      <section
        aria-label="PeakyBiller POS highlights"
        className="relative hidden h-dvh flex-col justify-between overflow-hidden bg-gradient-to-br from-[#031F11] via-[#063E22] to-[#007A3D] px-10 py-6 text-white lg:order-1 lg:flex"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-[32rem] w-[32rem] rounded-full border border-[#00E06E]/20 bg-[#00E06E]/[0.04]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 -left-24 h-[34rem] w-[34rem] rounded-full border border-[#00E06E]/20 bg-[#00E06E]/[0.04]" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00E06E]/20 blur-3xl" />

        <div className="relative z-10 flex justify-center">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.85rem] font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-[#00E06E]"
          >
            <Headphones size={16} aria-hidden="true" />
            Support
          </Link>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[460px] py-2">
          <div className="relative z-10 w-[84%] rounded-2xl bg-white p-6 text-[#0A0A0A] shadow-2xl">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#00A34E]">
              PeakyBiller Counter
            </p>
            <h2 className="mt-2 font-display text-[1.45rem] font-semibold leading-[1.15] tracking-tight text-[#0A0A0A]">
              Bill every counter faster
            </h2>
            <p className="mt-2.5 max-w-[17rem] text-[0.82rem] leading-relaxed text-[#0A0A0A]/65">
              GST invoices, thermal receipts, and UPI payments in seconds &mdash; online or offline.
            </p>
            <a
              href="/#product"
              className="mt-4 inline-flex items-center rounded-full bg-[#00A34E] px-5 py-2 text-[0.8rem] font-medium text-white transition-colors hover:bg-[#0A7A41]"
            >
              Learn more
            </a>
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute right-0 top-5 z-20 w-[198px] rotate-[7deg] rounded-2xl border border-[#00E06E]/30 bg-gradient-to-br from-[#050505] via-[#072616] to-[#02120A] p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between text-[0.62rem] font-medium tracking-wider text-white/75">
              <span>PeakyBiller POS</span>
              <span className="rounded bg-[#00E06E]/15 px-1.5 py-0.5 text-[0.58rem] text-[#00E06E]">
                COUNTER Â· 01
              </span>
            </div>
            <div className="mt-6">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[#00E06E]">
                UPI &amp; GST READY
              </p>
              <p className="num mt-1 text-[0.9rem] font-semibold tracking-tight text-white">
                â‚¹652.00 Â· Paid
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-2.5 text-[0.62rem] text-white/65">
              <span className="num">INV-2026-0042</span>
              <span>3.1s</span>
            </div>
          </div>

          <div className="relative z-30 -mt-5 ml-auto mr-1 flex w-fit items-center gap-3 rounded-xl border border-black/5 bg-white px-4 py-2.5 text-[#0A0A0A] shadow-xl">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#00E06E]/15 text-[#00A34E]">
              <BarChart3 size={18} aria-hidden="true" />
            </span>
            <div className="counter-pill-copy">
              <p className="text-[0.68rem] font-medium text-[#0A0A0A]/60">Today&apos;s Counter</p>
              <p className="num text-[0.98rem] font-semibold leading-tight text-[#0A0A0A]">
                â‚¹48,250.00
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[440px] text-center">
          <h3 className="font-display text-[1.15rem] font-semibold tracking-tight text-white">
            {activeSlide.title}
          </h3>
          <p className="mt-1.5 min-h-[2.6rem] text-[0.82rem] leading-relaxed text-white/80">
            {activeSlide.body}
          </p>
        </div>
      </section>
    </main>
  );
};
