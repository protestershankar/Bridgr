import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import useAuth from '../../hooks/useAuth';
import { Lock, AlertCircle, ShieldCheck, ArrowLeft, KeyRound } from 'lucide-react';

const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type ResetInput = z.infer<typeof resetSchema>;

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetInput>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const onSubmit = async (data: ResetInput) => {
    if (!token) {
      showToast('No reset token found in URL parameters. Please request a new link.');
      return;
    }

    setToastMessage(null);
    setLoading(true);

    try {
      await resetPassword(token, data.password);
      showToast('Password updated successfully! Redirecting to login...', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid or expired password reset token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-955 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-rose-600/5 blur-3xl pointer-events-none" />

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
          toastType === 'success' 
            ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-450' 
            : 'bg-rose-955/80 border-rose-500/30 text-rose-455'
        }`}>
          {toastType === 'success' ? (
            <ShieldCheck className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      <div className="max-w-md w-full p-8 rounded-2xl border border-slate-900 bg-slate-900/60 backdrop-blur-md shadow-2xl relative">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-455 mb-4">
            <KeyRound className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-white">Reset Password</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xs leading-normal">
            Enter a new secure password for your account. Make sure it contains at least 8 characters.
          </p>
        </div>

        {!token ? (
          <div className="space-y-4 text-center py-4">
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Missing verification token. Click the link in your email again or request a new one.</span>
            </div>
            <Link 
              to="/forgot-password" 
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-slate-850 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg mt-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Request New Token
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* New Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-rose-550 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
              {errors.password && (
                <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('confirmPassword')}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-rose-550 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-550 hover:to-rose-650 text-white font-semibold text-xs flex items-center justify-center shadow-lg shadow-rose-900/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? 'Saving Changes...' : 'Save New Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
