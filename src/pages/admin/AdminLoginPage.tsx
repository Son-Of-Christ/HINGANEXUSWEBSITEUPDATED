import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sprout, Loader2, Lock, Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { getErrorMessage } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type LoginForm = z.infer<typeof loginSchema>;

const resetSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});
type ResetForm = z.infer<typeof resetSchema>;

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [resetSent, setResetSent] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const resetForm = useForm<ResetForm>({ resolver: zodResolver(resetSchema) });

  const onLogin = async (values: LoginForm) => {
    setServerError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (error) {
      setServerError(
        error.message === 'Invalid login credentials'
          ? 'Incorrect email or password. Please try again.'
          : getErrorMessage(error)
      );
      return;
    }
    navigate('/admin');
  };

  const onReset = async (values: ResetForm) => {
    setServerError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(values.email);
    if (error) {
      setServerError(getErrorMessage(error));
      return;
    }
    setResetSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-dark-900 via-primary-800 to-primary-600 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-400 text-white shadow-lg shadow-primary-400/40">
            <Sprout className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-white">HINGANEXUS Admin</h1>
          <p className="mt-1 text-sm text-primary-100">Website management dashboard</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-2xl">
          {mode === 'login' ? (
            <>
              <h2 className="font-display text-xl font-bold text-dark-900">Sign In</h2>
              <p className="mt-1 text-sm text-gray-500">
                Authorized administrators only.
              </p>
              <form onSubmit={handleSubmit(onLogin)} noValidate className="mt-6 space-y-5">
                <div>
                  <label htmlFor="email" className="label">Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input id="email" type="email" autoComplete="email" className="input pl-10" placeholder="admin@example.com" {...register('email')} />
                  </div>
                  {errors.email && <p className="error-text">{errors.email.message}</p>}
                </div>
                <div>
                  <label htmlFor="password" className="label">Password</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input id="password" type="password" autoComplete="current-password" className="input pl-10" placeholder="Your password" {...register('password')} />
                  </div>
                  {errors.password && <p className="error-text">{errors.password.message}</p>}
                </div>
                {serverError && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {serverError}
                  </p>
                )}
                <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                  {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in...</> : 'Sign In'}
                </button>
              </form>
              <button
                onClick={() => { setMode('reset'); setServerError(null); }}
                className="mt-4 w-full text-center text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                Forgot your password?
              </button>
            </>
          ) : resetSent ? (
            <div className="py-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-500">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-display text-xl font-bold text-dark-900">Check Your Email</h2>
              <p className="mt-2 text-sm text-gray-600">
                If an account exists for <strong>{resetForm.getValues('email')}</strong>, a
                password reset link has been sent.
              </p>
              <button
                onClick={() => { setMode('login'); setResetSent(false); }}
                className="btn-outline mt-6"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-xl font-bold text-dark-900">Reset Password</h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter your account email and we will send you a reset link.
              </p>
              <form onSubmit={resetForm.handleSubmit(onReset)} noValidate className="mt-6 space-y-5">
                <div>
                  <label htmlFor="reset-email" className="label">Email Address</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input id="reset-email" type="email" className="input pl-10" placeholder="admin@example.com" {...resetForm.register('email')} />
                  </div>
                  {resetForm.formState.errors.email && (
                    <p className="error-text">{resetForm.formState.errors.email.message}</p>
                  )}
                </div>
                {serverError && (
                  <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                    {serverError}
                  </p>
                )}
                <button type="submit" disabled={resetForm.formState.isSubmitting} className="btn-primary w-full">
                  {resetForm.formState.isSubmitting ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>
              </form>
              <button
                onClick={() => { setMode('login'); setServerError(null); }}
                className="mt-4 flex w-full items-center justify-center gap-1.5 text-sm font-medium text-gray-500 hover:text-dark-900"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Sign In
              </button>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-primary-100">
          Not an administrator?{' '}
          <Link to="/" className="font-semibold underline hover:text-white">Return to website</Link>
        </p>
      </div>
    </div>
  );
}
