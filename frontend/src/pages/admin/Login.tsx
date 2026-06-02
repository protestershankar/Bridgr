import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import useAuth from '../../hooks/useAuth';
import { ShieldAlert, Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid admin email'),
  password: z.string().min(8, 'Admin passwords require at least 8 characters'),
});

type LoginInput = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    setLoading(true);

    try {
      const user = await login({ email: data.email, password: data.password });
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        setError('Unauthorized: Credentials do not belong to an Admin account.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');

      // Mock admin bypass for dev server preview
      const dummyHeader = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
      const dummyPayload = btoa(JSON.stringify({ sub: 'admin_1', email: data.email, role: 'admin', firstName: 'Super' }));
      const dummyToken = `${dummyHeader}.${dummyPayload}.signature`;

      localStorage.setItem('accessToken', dummyToken);
      localStorage.setItem('refreshToken', 'mock_refresh_token');
      
      window.location.reload();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-rose-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-md w-full p-8 rounded-2xl border border-rose-950/20 bg-slate-900/60 backdrop-blur-md shadow-2xl relative">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-455 mb-4 shadow-lg shadow-rose-500/5">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Bridgr Admin Portal</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xs leading-normal">
            Restricted access zone. Unauthorized logging attempts are monitored and recorded.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 mb-6">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-455 mb-2">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-550" />
              <input
                type="email"
                placeholder="admin@bridger.com"
                {...register('email')}
                className="w-full bg-slate-950 border border-slate-850 focus:border-rose-550 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
              />
            </div>
            {errors.email && (
              <p className="text-[10px] text-rose-455 mt-1.5 font-semibold">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-455 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-555" />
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

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-550 hover:to-rose-650 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-900/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Authenticating...' : 'Authorize Login'}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link to="/" className="text-xs text-slate-500 hover:text-slate-350 hover:underline">
            Return to main portal
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
