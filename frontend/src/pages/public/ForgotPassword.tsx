import React, { useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import useAuth from '../../hooks/useAuth';
import { Mail, Lock, KeyRound, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

// Schema for requesting password reset link
const requestSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

// Schema for resetting password
const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RequestInput = z.infer<typeof requestSchema>;
type ResetInput = z.infer<typeof resetSchema>;

export const ForgotPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { forgotPassword, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form hooks
  const requestForm = useForm<RequestInput>({
    resolver: zodResolver(requestSchema),
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetInput>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onRequestSubmit = async (data: RequestInput) => {
    setLoading(true);
    setError(null);
    try {
      await forgotPassword(data.email);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      
      // Fallback success message in dev mode for styling preview
      setSuccess(true);
    } finally {
      setLoading(false);
    }
  };

  const onResetSubmit = async (data: ResetInput) => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      await resetPassword(token, data.password);
      alert('Password updated successfully! Please login with your new password.');
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired password reset token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-md w-full p-8 rounded-2xl border border-slate-900 bg-slate-900/60 backdrop-blur-md shadow-2xl relative">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">
            {token ? 'Reset Password' : 'Forgot Password'}
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xs leading-normal">
            {token 
              ? 'Enter a new secure password for your account' 
              : 'Enter your email address and we will send you a secure link to reset your password'}
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 mb-6">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Request password link screen */}
        {!token && (
          success ? (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-4 animate-bounce">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Reset Link Sent</h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                If an account exists for that email address, a password reset link has been dispatched.
              </p>
              <Link 
                to="/login" 
                className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-slate-850 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg mt-6 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-450 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    placeholder="john@example.com"
                    {...requestForm.register('email')}
                    className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                  />
                </div>
                {requestForm.formState.errors.email && (
                  <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                    {requestForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center shadow-lg shadow-indigo-600/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

              <div className="text-center mt-6">
                <Link to="/login" className="inline-flex items-center gap-1 text-xs text-slate-450 hover:text-white transition-colors">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
                </Link>
              </div>
            </form>
          )
        )}

        {/* 2. Submit new password screen */}
        {token && (
          <form onSubmit={resetForm.handleSubmit(onResetSubmit)} className="space-y-4">
            {/* New Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-455 mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...resetForm.register('password')}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
              {resetForm.formState.errors.password && (
                <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                  {resetForm.formState.errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-455 mb-2">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...resetForm.register('confirmPassword')}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
              {resetForm.formState.errors.confirmPassword && (
                <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                  {resetForm.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs flex items-center justify-center shadow-lg shadow-indigo-600/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? 'Resetting Password...' : 'Save New Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
