import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import useAuth from '../../hooks/useAuth';
import { Mail, Lock, ShieldCheck, MailCheck, AlertCircle, ArrowLeft } from 'lucide-react';

const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterInput = z.infer<typeof registerSchema>;

export const Register: React.FC = () => {
  const { register: signup } = useAuth();
  const [success, setSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('error');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  });

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const onSubmit = async (data: RegisterInput) => {
    setToastMessage(null);
    setLoading(true);

    try {
      await signup({
        email: data.email,
        password: data.password,
        first_name: data.firstName,
        last_name: data.lastName,
        role: 'worker', // Register defaults to worker role as requested
      });
      setSuccess(true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-emerald-600/5 blur-3xl pointer-events-none" />
        
        <div className="max-w-md w-full p-8 rounded-2xl border border-emerald-950/30 bg-slate-900/60 backdrop-blur-md shadow-2xl text-center space-y-6">
          <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-450 mx-auto animate-bounce">
            <MailCheck className="w-7 h-7" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Check your email</h2>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
              We have dispatched a verification link to your registered email address. Please click the link to confirm your account and proceed.
            </p>
          </div>

          <div className="pt-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-slate-850 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] rounded-full bg-indigo-650/5 blur-3xl pointer-events-none" />

      {/* Toast notifications */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
          toastType === 'success' 
            ? 'bg-emerald-955/80 border-emerald-500/30 text-emerald-400' 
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
        <div className="flex flex-col items-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold mb-3 shadow-lg shadow-indigo-600/10">
            B
          </div>
          <h2 className="text-lg font-bold text-white">Create Worker Account</h2>
          <p className="text-xs text-slate-400 mt-1">Get started by entering your registration details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">First Name</label>
              <input
                type="text"
                placeholder="John"
                {...register('firstName')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
              />
              {errors.firstName && (
                <p className="text-[10px] text-rose-455 mt-1 font-semibold">
                  {errors.firstName.message}
                </p>
              )}
            </div>
            
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Last Name</label>
              <input
                type="text"
                placeholder="Doe"
                {...register('lastName')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
              />
              {errors.lastName && (
                <p className="text-[10px] text-rose-455 mt-1 font-semibold">
                  {errors.lastName.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="worker@bridger.com"
                {...register('email')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition-colors"
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-rose-455 mt-1 font-semibold">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition-colors"
              />
            </div>
            {errors.password && (
              <p className="text-[10px] text-rose-455 mt-1 font-semibold">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                {...register('confirmPassword')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition-colors"
              />
            </div>
            {errors.confirmPassword && (
              <p className="text-[10px] text-rose-455 mt-1 font-semibold">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-550 hover:to-indigo-650 text-white font-semibold text-xs flex items-center justify-center shadow-lg shadow-indigo-600/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            {loading ? 'Submitting Registration...' : 'Register Account'}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:underline font-semibold">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
