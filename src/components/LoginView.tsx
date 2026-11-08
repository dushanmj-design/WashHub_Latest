import React, { useState } from 'react';
import { Lock, Mail, AlertTriangle, Key, Keyboard } from 'lucide-react';
import PosVirtualKeypad from './PosVirtualKeypad';

interface LoginViewProps {
  onLogin: (session: any) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [view, setView] = useState<'login' | 'forgot'>('login');
  const [resetMessage, setResetMessage] = useState('');

  // POS Touch Keypad support (allows typing credentials when device keyboard is disabled)
  const [posKeypadEnabled, setPosKeypadEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('pos_keypad_enabled');
    return saved === null ? true : saved === 'true';
  });

  const [activeKeypad, setActiveKeypad] = useState<{
    field: 'email' | 'password';
    label: string;
    mode: 'text' | 'password';
  } | null>(null);

  const togglePosKeypad = () => {
    const nextVal = !posKeypadEnabled;
    setPosKeypadEnabled(nextVal);
    localStorage.setItem('pos_keypad_enabled', String(nextVal));
    if (!nextVal) setActiveKeypad(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      onLogin(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetMessage('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Reset failed');
      }
      
      setResetMessage(data.message);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-xl overflow-hidden animate-fade-in border border-slate-700">
        
        {/* Brand Header */}
        <div className="bg-white pt-8 pb-3 px-6 text-center border-b border-slate-100 flex flex-col items-center justify-center relative">
          <img
            src="/logo.svg"
            alt="WashHub POS by Navya Ventures"
            className="w-56 max-w-full h-auto object-contain mx-auto select-none"
          />

          {/* Touch POS Keypad Mode Toggle */}
          <button
            type="button"
            onClick={togglePosKeypad}
            title={posKeypadEnabled ? "Touch Pad is ON. Tap to switch to Device Keyboard" : "Device Keyboard mode. Tap to enable Touch Pad"}
            className={`absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border transition cursor-pointer ${
              posKeypadEnabled 
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-xs' 
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>{posKeypadEnabled ? 'Touch: ON' : 'Device'}</span>
          </button>
        </div>
        
        <div className="p-6 sm:p-8">
          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          
          {resetMessage && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
              <Key className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{resetMessage}</span>
            </div>
          )}

          {view === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onClick={() => posKeypadEnabled && setActiveKeypad({ field: 'email', label: 'Email Address', mode: 'text' })}
                    onFocus={() => posKeypadEnabled && setActiveKeypad({ field: 'email', label: 'Email Address', mode: 'text' })}
                    readOnly={posKeypadEnabled}
                    inputMode={posKeypadEnabled ? 'none' : 'email'}
                    className={`block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition text-sm ${posKeypadEnabled ? 'cursor-pointer' : ''}`}
                    placeholder="Enter your email"
                  />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">Password</label>
                  <button 
                    type="button" 
                    onClick={() => setView('forgot')}
                    className="text-xs font-medium text-cyan-600 hover:text-cyan-500 cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onClick={() => posKeypadEnabled && setActiveKeypad({ field: 'password', label: 'Password', mode: 'password' })}
                    onFocus={() => posKeypadEnabled && setActiveKeypad({ field: 'password', label: 'Password', mode: 'password' })}
                    readOnly={posKeypadEnabled}
                    inputMode={posKeypadEnabled ? 'none' : 'text'}
                    className={`block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition text-sm ${posKeypadEnabled ? 'cursor-pointer' : ''}`}
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onClick={() => posKeypadEnabled && setActiveKeypad({ field: 'email', label: 'Email Address', mode: 'text' })}
                    onFocus={() => posKeypadEnabled && setActiveKeypad({ field: 'email', label: 'Email Address', mode: 'text' })}
                    readOnly={posKeypadEnabled}
                    className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition text-sm"
                    placeholder="Enter your email"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  We'll send you an email with a link to reset your password.
                </p>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="w-full flex justify-center py-2.5 px-4 border border-slate-200 rounded-xl shadow-sm text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Touch POS On-Screen Keyboard for Login (Ensures users can type credentials even when Android device keyboard is turned off) */}
      {posKeypadEnabled && activeKeypad && (
        <PosVirtualKeypad
          isOpen={true}
          mode={activeKeypad.mode}
          fieldName={activeKeypad.label}
          value={activeKeypad.field === 'email' ? email : password}
          onChange={(newVal) => {
            if (activeKeypad.field === 'email') setEmail(newVal);
            else setPassword(newVal);
          }}
          onClose={() => setActiveKeypad(null)}
          onNext={() => {
            if (activeKeypad.field === 'email') {
              setActiveKeypad({ field: 'password', label: 'Password', mode: 'password' });
            } else {
              setActiveKeypad(null);
            }
          }}
        />
      )}
    </div>
  );
}
