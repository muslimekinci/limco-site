import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { BRAND_ASSETS } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';

interface AdminLoginProps {
  onSuccess: (email: string) => void;
  onBackToSite: () => void;
}

const DEMO_EMAIL = 'admin@limco.com.tr';
const DEMO_PASS = 'limco2026';

export function AdminLogin({ onSuccess, onBackToSite }: AdminLoginProps) {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password.trim()) {
      setError('Lütfen e-posta adresinizi ve şifrenizi girin.');
      return;
    }

    if (
      (cleanEmail === DEMO_EMAIL || cleanEmail === 'info@limco.com.tr') &&
      password.trim() === DEMO_PASS
    ) {
      onSuccess(cleanEmail);
      return;
    }

    setError('E-posta veya şifre hatalı. Lütfen yetkili giriş bilgilerinizi kontrol edin.');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F3] flex flex-col justify-between px-4 py-8 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A5A50] hover:text-[#084C22] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>limco.com.tr Kurumsal Siteye Dön</span>
        </button>
      </div>

      <main className="max-w-md w-full mx-auto my-8">
        <div className="bg-white rounded-2xl border border-[#111C15]/10 overflow-hidden shadow-sm">
          {/* Brand Header */}
          <div className="bg-[#084C22] text-white px-6 sm:px-8 py-7 flex items-center gap-4">
            <span className="w-12 h-12 rounded-lg overflow-hidden bg-[#084C22] border border-white/20 shrink-0">
              <SafeImage
                src={BRAND_ASSETS.logoMark}
                alt="LIMCO Logo"
                className="w-full h-full object-cover scale-110"
                fallbackTitle="LIMCO"
              />
            </span>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight">
                LIMCO Yönetim Girişi
              </h1>
              <p className="text-xs text-white/75 mt-0.5">
                Yetkili içerik, SEO ve talep yönetim paneli
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-5">
            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Yetkili E-posta
              </span>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@limco.com.tr"
                className="w-full px-4 py-3 rounded-lg bg-[#F7F8F5] border border-[#111C15]/15 text-sm text-[#111C15] focus:bg-white focus:border-[#084C22] focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#111C15] mb-1.5">
                Şifre
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-4 pr-11 py-3 rounded-lg bg-[#F7F8F5] border border-[#111C15]/15 text-sm text-[#111C15] focus:bg-white focus:border-[#084C22] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5A50] hover:text-[#111C15] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#084C22] hover:bg-[#063919] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Yönetim Paneline Giriş Yap</span>
            </button>

            {/* Preview Access Info Box */}
            <div className="pt-4 border-t border-[#111C15]/10">
              <div className="rounded-xl bg-[#F2F7F3] border border-[#084C22]/15 p-3.5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#084C22]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Önizleme Giriş Bilgileri</span>
                </div>
                <p className="text-xs text-[#394A40] font-mono leading-relaxed">
                  E-posta: {DEMO_EMAIL}
                  <br />
                  Şifre: {DEMO_PASS}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(DEMO_EMAIL);
                    setPassword(DEMO_PASS);
                    setError('');
                  }}
                  className="text-xs font-semibold text-[#084C22] hover:underline cursor-pointer"
                >
                  Bilgileri Otomatik Doldur
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>

      <footer className="max-w-md w-full mx-auto text-center text-xs text-[#4A5A50]">
        © {new Date().getFullYear()} LIMCO Mühendislik · Özel Yönetim Alanı (/yonetim)
      </footer>
    </div>
  );
}
