import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, AlertCircle, ArrowLeft } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const { admin, loginAdmin, loadingAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!loadingAdmin && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await loginAdmin({ email, password });
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid editorial credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center bg-slate-950 text-slate-100 px-4 py-12">
      <Helmet>
        <title>Admin Editorial Login | ROZANA UPDATES</title>
      </Helmet>

      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-block mb-4">
            <BrandLogo size="md" inverted />
          </Link>
          <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-red-400">
            <ShieldCheck className="h-4 w-4" /> Authorized Admin Access Only
          </div>
          <h1 className="mt-2 font-serif text-3xl font-black text-white">
            ROZANA UPDATES Admin Login
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage multilingual stories, schedule editions, upload media, and view analytics.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-xl">
          {error && (
            <div className="mb-4 rounded-lg border border-red-800 bg-red-950/60 p-3 text-xs font-medium text-red-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rozanaupdate.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-pulse-red focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-pulse-red focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-pulse-red hover:bg-pulse-darkRed disabled:opacity-60 py-2.5 text-sm font-bold text-white transition-colors"
            >
              {loading ? 'Authenticating...' : 'Sign In to Admin Desk'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Public News Portal
            </Link>
            <span>No Public Registration</span>
          </div>
        </div>
      </div>
    </div>
  );
}
