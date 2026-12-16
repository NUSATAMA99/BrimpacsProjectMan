'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, KeyRound, Layers, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

      router.push('/dashboard');
      router.refresh();
    } catch {
      setFeedback({ type: 'error', text: 'Network error while verifying OTP' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f1f5f9] grid lg:grid-cols-2">
      {/* Brand Panel */}
      <section className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#1e103c] via-[#3b0764] to-[#5b21b6] p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center">
            <Layers className="h-6 w-6 text-cyan-300" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-wide">BRIMPACS</div>
            <div className="text-xs text-purple-200">Project Manager &amp; Budget Tracker</div>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <h2 className="text-3xl font-bold leading-tight">
            Unified Operations, Production Workflow &amp; Budget Control.
          </h2>
          <ul className="space-y-3 text-sm text-purple-100">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              Automated Google Drive project workspace provisioning
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              Dynamic Workstep Tracker &amp; mobile-first FieldSnap GPS
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              Traceable BudgetTrack ledger &amp; RBAC audit logging
            </li>
          </ul>
        </div>

        <div className="text-xs text-purple-200/70">
          Secured with Gmail OTP &amp; HMAC-SHA256 Session Cookies
        </div>
      </section>

      {/* Login Form Panel */}
      <section className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-lavender)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
            <ShieldCheck className="h-4 w-4" /> SECURE GMAIL OTP SIGN-IN
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your registered BRIMPACS email to receive a 6-digit verification code.
          </p>

          {feedback && (
            <div
              className={`mt-5 rounded-xl border p-3.5 text-xs ${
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
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Registered Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    type="email"
                    placeholder="name@company.com"
                    {...emailForm.register('email')}
                    className="pl-9"
                  />
                </div>
                {emailForm.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-600">
                    {emailForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Sending OTP...' : 'Send Verification Code'}
              </Button>
            </form>
          ) : (
            <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
                <Input type="email" disabled value={targetEmail} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  6-Digit OTP Code
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    {...otpForm.register('code')}
                    className="pl-9 font-mono tracking-widest text-base"
                  />
                </div>
                {otpForm.formState.errors.code && (
                  <p className="mt-1 text-xs text-rose-600">
                    {otpForm.formState.errors.code.message}
                  </p>
                )}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </Button>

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
      </section>
    </main>
  );
}
