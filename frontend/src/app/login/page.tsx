'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Mail, ShieldCheck } from 'lucide-react';
import type { ApiResponse } from '@/types/api';
import type { UserRecord } from '@/types/user';
import {
  requestOtpSchema,
  verifyOtpSchema,
  type RequestOtpInput,
  type VerifyOtpInput,
} from '@/lib/validations/auth';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [targetEmail, setTargetEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const emailForm = useForm<RequestOtpInput>({
    resolver: zodResolver(requestOtpSchema),
    defaultValues: { email: '' },
  });

  const otpForm = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email: '', code: '' },
  });

  async function handleRequestOtp(values: RequestOtpInput) {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const body = (await res.json()) as ApiResponse<{ email: string; expiresInMinutes: number }>;
      if (!body.success) {
        setFeedback({ type: 'error', text: body.message || 'Failed to send OTP' });
        return;
      }

      setTargetEmail(body.data.email);
      otpForm.reset({ email: body.data.email, code: '' });
      setStep('otp');
      setFeedback({
        type: 'success',
        text: `A 6-digit OTP has been sent to ${body.data.email}. Valid for ${body.data.expiresInMinutes} minutes.`,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while requesting OTP' });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(values: VerifyOtpInput) {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const body = (await res.json()) as ApiResponse<UserRecord>;
      if (!body.success) {
        setFeedback({ type: 'error', text: body.message || 'Invalid OTP' });
        return;
      }

      router.push('/settings/users');
      router.refresh();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while verifying OTP' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--background)] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-lavender)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
          <ShieldCheck className="h-4 w-4" /> BRIMPACS SECURE SIGN-IN
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">Sign in via Gmail OTP</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your registered BRIMPACS email to receive a 6-digit verification code.
        </p>

        {feedback && (
          <div
            className={`mt-4 rounded-xl border p-3 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={emailForm.handleSubmit(handleRequestOtp)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Registered Email</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  {...emailForm.register('email')}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
                />
              </div>
              {emailForm.formState.errors.email && (
                <p className="mt-1 text-xs text-rose-600">
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
            >
              {loading ? 'Sending OTP...' : 'Send Verification Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Email</label>
              <input
                type="email"
                disabled
                value={targetEmail}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">6-Digit OTP Code</label>
              <div className="relative mt-1">
                <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  {...otpForm.register('code')}
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm font-mono tracking-widest"
                />
              </div>
              {otpForm.formState.errors.code && (
                <p className="mt-1 text-xs text-rose-600">
                  {otpForm.formState.errors.code.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify & Sign In'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('email');
                setFeedback(null);
              }}
              className="w-full text-center text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              Use a different email
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
