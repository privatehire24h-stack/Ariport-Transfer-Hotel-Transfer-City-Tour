import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, AlertCircle, LogOut } from 'lucide-react';

interface AdminAuthGateProps {
  token: string | null;
  onAuthenticated: (token: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  token,
  onAuthenticated,
  onLogout,
  children
}) => {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      try {
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch('/api/admin/status', { headers });
        if (!res.ok) {
          if (active) setConfigured(true);
          return;
        }
        const data = await res.json();
        if (active) {
          setConfigured(Boolean(data.configured));
          if (token && !data.authenticated) {
            onLogout();
          }
        }
      } catch {
        if (active) setConfigured(true);
      }
    };
    void checkStatus();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (configured === false) {
      if (passcode.trim().length < 6) {
        setError('Please choose a password with at least 6 characters.');
        return;
      }
      if (passcode !== confirmPasscode) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!passcode.trim()) {
      setError('Enter your admin password.');
      return;
    }

    setIsLoading(true);
    try {
      const endpoint = configured === false ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.token !== 'string') {
        setError(typeof data.error === 'string' ? data.error : 'Unable to verify password.');
        setIsLoading(false);
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setConfigured(true);
      onAuthenticated(data.token);
    } catch {
      setError('Could not connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLockClick = async () => {
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch {
        // Ignore network error on logout
      }
    }
    onLogout();
  };

  if (token) {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleLockClick()}
            className="px-3 py-1.5 rounded-lg bg-luxury-900 hover:bg-luxury-800 border border-luxury-700 text-slate-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 text-gold-400" />
            <span>Lock Admin</span>
          </button>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-luxury-900 border border-luxury-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
      <div className="space-y-2 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gold-500/10 border border-gold-500/30 flex items-center justify-center mx-auto text-gold-400">
          {configured === false ? <ShieldCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
        </div>
        <h3 className="text-2xl font-serif font-bold text-white">
          {configured === false ? 'Set Up Admin Password' : 'Admin Dispatch Sign In'}
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          {configured === false
            ? 'Create your admin password once to lock ride assignments and passenger fares from drivers and visitors.'
            : 'Enter your admin password to view fares, approve drivers, and assign rides.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-passcode" className="block text-xs font-medium text-slate-300 mb-1.5">
            {configured === false ? 'New Admin Password' : 'Admin Password'}
          </label>
          <input
            id="admin-passcode"
            type="password"
            autoComplete={configured === false ? 'new-password' : 'current-password'}
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-gold-500"
          />
        </div>

        {configured === false && (
          <div>
            <label htmlFor="admin-passcode-confirm" className="block text-xs font-medium text-slate-300 mb-1.5">
              Confirm Password
            </label>
            <input
              id="admin-passcode-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPasscode}
              onChange={(e) => setConfirmPasscode(e.target.value)}
              placeholder="Re-enter password"
              className="w-full px-4 py-3 rounded-xl bg-luxury-950 border border-luxury-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-gold-500"
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading || configured === null}
          className="w-full py-3 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-luxury-950 font-bold text-sm transition-colors cursor-pointer"
        >
          {isLoading
            ? 'Verifying…'
            : configured === false
            ? 'Create Password & Unlock'
            : 'Unlock Admin Dispatch'}
        </button>
      </form>
    </div>
  );
};
