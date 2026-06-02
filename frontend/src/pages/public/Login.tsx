import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import useAuth from '../../hooks/useAuth';
import { Mail, Lock, LogIn, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid worker email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
});

type LoginInput = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const onSubmit = async (data: LoginInput) => {
    setToastMessage(null);
    setLoading(true);

    try {
      const user = await login({ email: data.email, password: data.password });
      showToast('Logged in successfully! Redirecting...', 'success');
      
      // Delay navigation slightly to let success toast show
      setTimeout(() => {
        if (user.role === 'admin') navigate('/admin/dashboard');
        else if (user.role === 'client') navigate('/c/dashboard');
        else navigate('/w/dashboard');
      }, 800);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background visual cues */}
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-indigo-600/5 blur-3xl pointer-events-none" />

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
          toastType === 'success' 
            ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-400' 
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
        <div className="flex flex-col items-center mb-8">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/10 mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Worker Portal</h2>
          <p className="text-xs text-slate-400 mt-1">Access verified jobs, assessments, and payouts</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Worker Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="worker@bridger.com"
                {...register('email')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">Password</label>
              <Link to="/forgot-password" className="text-[10px] text-indigo-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-550" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
              />
            </div>
            {errors.password && (
              <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-indigo-650 to-indigo-700 hover:from-indigo-600 hover:to-indigo-650 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Signing In...' : 'Access Worker Dashboard'}
          </button>
        </form>

        {/* Portal Switching Section */}
        <div className="mt-8 pt-6 border-t border-slate-850 text-center space-y-4">
          <div className="text-xs text-slate-500">
            Looking for other portal views?
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link 
              to="/client/login" 
              className="py-2.5 rounded-xl border border-slate-850 hover:border-slate-700 bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-350 transition-colors"
            >
              Client Login
            </Link>
            <Link 
              to="/admin/login" 
              className="py-2.5 rounded-xl border border-slate-850 hover:border-slate-700 bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-350 transition-colors"
            >
              Admin Portal
            </Link>
          </div>
          <div className="text-[10px] text-slate-500 pt-2">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:underline font-semibold">
              Register Worker Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
