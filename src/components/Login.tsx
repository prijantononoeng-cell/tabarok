import React, { useState } from 'react';
import { Role, Jamaah, ActiveTab } from '../types';
import { Lock, User, Eye, EyeOff, ShieldAlert, KeyRound, Compass, HeartHandshake, PiggyBank } from 'lucide-react';
import { svgAssets } from '../data/initialData';

interface LoginProps {
  onLogin: (role: Role, loggedInJamaah: Jamaah | null, initialTab?: ActiveTab) => void;
  jamaahList: Jamaah[];
}

export default function Login({ onLogin, jamaahList }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const u = username.trim().toLowerCase();
    const p = password.trim();

    if (!u) {
      setError('Silakan masukkan Username.');
      return;
    }
    if (!p) {
      setError('Silakan masukkan Password.');
      return;
    }

    // 1. Admin login
    if (u === 'admin' && p === 'admin123') {
      onLogin('Administrator', null);
      return;
    }

    // 2. Operator login (backup support)
    if (u === 'operator' && p === 'operator123') {
      onLogin('Operator', null);
      return;
    }

    // 3. Member / Anggota login
    if (p === 'tabarok') {
      // Format-tolerant search: match raw digits or prefixed JAM-
      const match = jamaahList.find(j => {
        const cleanInput = u.replace('jam-', '').replace(/^0+/, '');
        const cleanId = j.id.toLowerCase().replace('jam-', '').replace(/^0+/, '');
        return cleanInput === cleanId || u === j.id.toLowerCase();
      });

      if (match) {
        onLogin('Jamaah', match);
        return;
      }
    }

    setError('Username atau Password yang Anda masukkan tidak valid.');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between relative overflow-hidden" id="login-container">
      {/* Decorative Background Elements */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl"></div>

      <header className="px-6 py-4 flex justify-between items-center z-10 max-w-6xl w-full mx-auto">
        <div className="flex items-center gap-2">
          <img src={svgAssets.logo} alt="Logo" className="w-8 h-8 object-contain" />
          <span className="font-extrabold text-slate-800 tracking-wider text-sm md:text-base">JAMAAH TABAROK</span>
        </div>
        <div className="text-[10px] text-slate-400 font-mono">
          V1.2.0 • Safe & Secure
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 z-10">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl max-w-md w-full overflow-hidden flex flex-col">
          {/* Top Banner Accent */}
          <div className="bg-emerald-700 px-6 py-8 text-center text-white relative">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-amber-400"></div>
            <div className="w-16 h-16 bg-white rounded-full mx-auto mb-3 flex items-center justify-center shadow-md">
              <Compass className="w-9 h-9 text-emerald-700" />
            </div>
            <h2 className="font-bold text-lg font-sans">Sistem Kemitraan Religi</h2>
            <p className="text-emerald-100 text-[11px] font-medium tracking-wide mt-1 uppercase">Amanah, Syariah & Transparan</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-5">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl p-3.5 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Input Username */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Contoh: admin atau 0001"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all font-sans"
                />
              </div>
            </div>

            {/* Input Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">Password</label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Masukkan password Anda"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-700/10 hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
            >
              <KeyRound className="w-4 h-4" />
              Masuk ke Aplikasi
            </button>

            {/* Divider */}
            <div className="relative py-1 flex items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Akses Publik</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Public Access Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onLogin('Jamaah', null, 'donasi')}
                className="py-2.5 px-3 border border-emerald-100 hover:border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 text-emerald-800 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0" />
                Info Donasi
              </button>
              <button
                type="button"
                onClick={() => onLogin('Jamaah', null, 'tabungan')}
                className="py-2.5 px-3 border border-amber-100 hover:border-amber-200 bg-amber-50/40 hover:bg-amber-50 text-amber-800 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer"
              >
                <PiggyBank className="w-4 h-4 text-amber-600 shrink-0" />
                Tabungan Wisata
              </button>
            </div>
          </form>
        </div>
      </main>

      <footer className="px-6 py-4 text-center text-[10px] text-slate-400 z-10 max-w-6xl w-full mx-auto border-t border-slate-100/60 mt-4">
        <p>© 2026 Jamaah Tabarok. Aplikasi Keuangan Syariah, Tabungan Haji/Umroh, dan Donasi Sosial.</p>
      </footer>
    </div>
  );
}
