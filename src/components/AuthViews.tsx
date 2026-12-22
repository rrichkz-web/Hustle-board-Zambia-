import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  RefreshCw,
} from 'lucide-react';
import {
  ZAMBIA_PROVINCES,
  getCitiesByProvince,
} from '../data/zambiaLocations';
import { auth, mapAuthErrorMessage } from '../lib/firebase';
import { saveNewUserProfile } from '../services/firestoreService';
import type { AuthUser } from '../types';
import { isValidPhoneNumber, sanitizeWhatsAppNumber } from '../utils/storage';

interface LoginViewProps {
  onSuccess: () => void;
  onGoToSignUp: () => void;
  onGoToVerify: () => void;
  onBackHome: () => void;
  onNotify: (msg: string) => void;
}

export function LoginView({
  onSuccess,
  onGoToSignUp,
  onGoToVerify,
  onBackHome,
  onNotify,
}: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      if (!cred.user.emailVerified) {
        onNotify('Please verify your email before posting.');
        onGoToVerify();
        return;
      }
      onNotify(`Welcome back, ${cred.user.displayName || 'friend'}!`);
      onSuccess();
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setResetMessage('');
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter your email address above first, then click Forgot Password.');
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setResetMessage(
        `Password reset email sent to ${cleanEmail}. Check your inbox and spam folder.`
      );
      onNotify('Reset email sent');
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#0D6B3F] hover:underline mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to browsing
      </button>

      <div className="bg-white rounded-2xl p-6 shadow-[0_1px_4px_rgba(20,26,22,0.06)]">
        <h1 className="font-display font-bold text-2xl text-[#141A16]">
          Log In
        </h1>
        <p className="mt-1 text-sm text-[#526057]">
          Sign in to post hustles and manage your listings. Browsing is always free.
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-[#FEF3F2] text-[#B42318] text-sm font-medium"
            >
              {error}
            </div>
          )}

          {resetMessage && (
            <div
              role="status"
              className="px-3.5 py-2.5 rounded-xl bg-[#E6F2EC] text-[#0D6B3F] text-sm font-medium"
            >
              {resetMessage}
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#141A16]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                disabled={resetLoading}
                className="text-xs font-semibold text-[#C84B06] hover:underline cursor-pointer disabled:opacity-60"
              >
                {resetLoading ? 'Sending…' : 'Forgot Password?'}
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full min-h-[48px] pl-4 pr-11 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#526057] hover:bg-[#E7ECE6] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] disabled:opacity-60 text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Signing in…' : 'Log In'}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#ECEFE9] text-center text-sm text-[#526057]">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            onClick={onGoToSignUp}
            className="font-semibold text-[#C84B06] hover:underline cursor-pointer"
          >
            Sign Up
          </button>
        </div>
      </div>
    </section>
  );
}

interface SignUpViewProps {
  onSignedUp: (user: AuthUser) => void;
  onGoToLogin: () => void;
  onOpenSafetyTerms: () => void;
  onBackHome: () => void;
}

export function SignUpView({
  onSignedUp,
  onGoToLogin,
  onOpenSafetyTerms,
  onBackHome,
}: SignUpViewProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('Lusaka');
  const [city, setCity] = useState('Lusaka');
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const provinceCities = getCitiesByProvince(province);

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    setCity('');
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setError('Enter your full name (at least 2 characters).');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!isValidPhoneNumber(cleanPhone)) {
      setError('Enter a valid Zambian WhatsApp number (e.g. 097 123 4567).');
      return;
    }
    if (!province) {
      setError('Please select your Province.');
      return;
    }
    if (!city) {
      setError(`Please select your City / Town in ${province} Province.`);
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms and Safety Tips to create an account.');
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: cleanName });

      const phoneNormalized = sanitizeWhatsAppNumber(cleanPhone);
      await saveNewUserProfile({
        uid: cred.user.uid,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        phoneNormalized,
        province,
        city,
      });

      await sendEmailVerification(cred.user);

      onSignedUp({
        uid: cred.user.uid,
        name: cleanName,
        email: cleanEmail,
        emailVerified: cred.user.emailVerified,
        phone: cleanPhone,
        phoneNormalized,
        province,
        city,
      });
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-4 sm:px-6 pt-6 pb-28 lg:pb-16">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 min-h-[40px] text-sm font-semibold text-[#0D6B3F] hover:underline mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to browsing
      </button>

      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_4px_rgba(20,26,22,0.06)]">
        <h1 className="font-display font-bold text-2xl text-[#141A16]">
          Create Account
        </h1>
        <p className="mt-1 text-sm text-[#526057]">
          Join Hustle Board Zambia to post jobs, services, items, and gigs safely.
        </p>

        <form onSubmit={handleSignUp} className="mt-5 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-[#FEF3F2] text-[#B42318] text-sm font-medium"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="signup-name"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              Full Name <span className="text-[#C84B06]">*</span>
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              maxLength={60}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Chanda Mwila"
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              Email <span className="text-[#C84B06]">*</span>
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="signup-password"
                className="block text-sm font-semibold text-[#141A16] mb-1.5"
              >
                Password <span className="text-[#C84B06]">*</span>
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full min-h-[46px] pl-4 pr-10 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#526057] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-confirm"
                className="block text-sm font-semibold text-[#141A16] mb-1.5"
              >
                Confirm Password <span className="text-[#C84B06]">*</span>
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full min-h-[46px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-phone"
              className="block text-sm font-semibold text-[#141A16] mb-1.5"
            >
              Phone Number for WhatsApp <span className="text-[#C84B06]">*</span>
            </label>
            <input
              id="signup-phone"
              type="tel"
              inputMode="tel"
              maxLength={24}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 097 123 4567"
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] tabular-nums text-[#141A16] placeholder:text-[#7A887E] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="signup-province"
                className="block text-sm font-semibold text-[#141A16] mb-1.5"
              >
                Province <span className="text-[#C84B06]">*</span>
              </label>
              <select
                id="signup-province"
                value={province}
                onChange={(e) => handleProvinceChange(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
              >
                <option value="">Select Province</option>
                {ZAMBIA_PROVINCES.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="signup-city"
                className="block text-sm font-semibold text-[#141A16] mb-1.5"
              >
                City / Town <span className="text-[#C84B06]">*</span>
              </label>
              <select
                id="signup-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={!province}
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F7F5] border border-[#DFE4DF] text-[15px] text-[#141A16] disabled:opacity-55 focus:outline-none focus:bg-white focus:border-[#0D6B3F] focus:ring-2 focus:ring-[#0D6B3F]/15"
              >
                <option value="">
                  {province ? 'Select City / Town' : 'Select Province first'}
                </option>
                {provinceCities.map((townName) => (
                  <option key={`${province}-${townName}`} value={townName}>
                    {townName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#3A463E] leading-relaxed cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0D6B3F] rounded shrink-0"
            />
            <span>
              I agree to the{' '}
              <button
                type="button"
                onClick={onOpenSafetyTerms}
                className="font-semibold text-[#0D6B3F] underline cursor-pointer"
              >
                Terms and Safety Tips
              </button>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#C84B06] hover:bg-[#AD4005] disabled:opacity-60 text-white font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Creating account…' : 'Sign Up'}</span>
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#ECEFE9] text-center text-sm text-[#526057]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoToLogin}
            className="font-semibold text-[#0D6B3F] hover:underline cursor-pointer"
          >
            Log In
          </button>
        </div>
      </div>
    </section>
  );
}

interface VerifyEmailViewProps {
  email: string;
  onVerified: () => void;
  onLogout: () => void;
  onBackHome: () => void;
  onNotify: (msg: string) => void;
}

export function VerifyEmailView({
  email,
  onVerified,
  onLogout,
  onBackHome,
  onNotify,
}: VerifyEmailViewProps) {
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleCheckVerified = async () => {
    setError('');
    setMessage('');
    if (!auth.currentUser) {
      setError('You are signed out. Please log in again.');
      return;
    }
    setChecking(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      if (auth.currentUser.emailVerified) {
        onNotify('Email verified! You can now post.');
        onVerified();
      } else {
        setError(
          'Your email is not confirmed yet. Click the link we sent to your inbox (and check Spam), then try again.'
        );
      }
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setMessage('');
    if (!auth.currentUser) return;
    setResending(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setMessage(`A fresh verification link was sent to ${email}.`);
      onNotify('Verification email sent');
    } catch (err) {
      setError(mapAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 sm:px-6 pt-8 pb-28 lg:pb-16">
      <div className="bg-white rounded-2xl p-6 sm:p-7 text-center shadow-[0_1px_4px_rgba(20,26,22,0.06)]">
        <div className="w-16 h-16 rounded-2xl bg-[#E6F2EC] text-[#0D6B3F] flex items-center justify-center mx-auto mb-4">
          <MailCheck className="w-8 h-8" strokeWidth={1.9} />
        </div>

        <h1
          className="font-display font-bold text-2xl text-[#141A16] leading-tight"
          style={{ textWrap: 'balance' }}
        >
          Check your email to confirm your account
        </h1>

        <p className="mt-2.5 text-sm text-[#526057] leading-relaxed">
          We sent a verification link to{' '}
          <span className="font-semibold text-[#141A16]">{email || 'your email'}</span>.
          Open your inbox (or spam folder) and click the link before posting on Hustle Board Zambia.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#FEF3F2] text-[#B42318] text-sm font-medium text-left"
          >
            {error}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#E6F2EC] text-[#0D6B3F] text-sm font-medium text-left"
          >
            {message}
          </div>
        )}

        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={handleCheckVerified}
            disabled={checking}
            className="w-full min-h-[48px] px-5 rounded-xl bg-[#0D6B3F] hover:bg-[#095230] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {checking ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{checking ? 'Checking…' : "I've confirmed my email"}</span>
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className="w-full min-h-[46px] px-5 rounded-xl bg-[#FDF0E8] hover:bg-[#F9E2D2] disabled:opacity-60 text-[#C84B06] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`} />
            <span>{resending ? 'Sending…' : 'Resend confirmation email'}</span>
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-[#ECEFE9] flex items-center justify-center gap-5 text-xs font-semibold">
          <button
            type="button"
            onClick={onBackHome}
            className="text-[#526057] hover:text-[#141A16] cursor-pointer"
          >
            Browse hustles
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="text-[#B42318] hover:underline cursor-pointer"
          >
            Log out
          </button>
        </div>
      </div>
    </section>
  );
}
