import { BrowserRouter as Router } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuthStore } from './store/authStore';
import AppRoutes from './routes/AppRoutes';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { hydrate, clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        await hydrate();
      } catch (err) {
        console.warn('Initial session hydration failed (no active session):', err);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
    
    // Listen for custom logout events from token refresh failures
    const handleLogout = () => {
      clearAuth();
    };
    window.addEventListener('auth-logout', handleLogout);
    return () => window.removeEventListener('auth-logout', handleLogout);
  }, [hydrate, clearAuth]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
