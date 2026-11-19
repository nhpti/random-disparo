import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Lock, Mail } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { traduzirErro } from '../utils/formatters';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password || loading) return;
    setError('');
    setLoading(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authErr) setError(traduzirErro(authErr.message));
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#f4f7fc] relative overflow-hidden px-4 select-none">
      {/* Orbes de blur animado azul NHP */}
      <div className="absolute -top-24 -left-24 w-[480px] h-[480px] bg-[#004BD4]/15 rounded-full blur-[110px] pointer-events-none animate-float-orb" />
      <div className="absolute -bottom-24 -right-24 w-[520px] h-[520px] bg-[#004BD4]/18 rounded-full blur-[130px] pointer-events-none animate-float-orb-slow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-100/60 rounded-full blur-[140px] pointer-events-none" />

      {/* Card Glassmorphism NHP */}
      <div className="w-full max-w-[420px] bg-white/90 backdrop-blur-xl border border-slate-200/90 rounded-2xl p-8 sm:p-9 shadow-2xl shadow-blue-500/5 relative z-10 animate-fade-scale">
        <div className="flex flex-col items-center mb-7">
          <img
            src="/logo-nhp.png"
            alt="Novo Horizonte Promotora"
            className="h-14 sm:h-16 w-auto object-contain"
          />
          <span className="mt-3 text-[11px] font-bold text-[#004BD4] uppercase tracking-widest">
            Central Randomizador
          </span>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs text-rose-700 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              E-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@nhp.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#004BD4] focus:bg-white focus:ring-2 focus:ring-[#004BD4]/15 transition-all font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#004BD4] focus:bg-white focus:ring-2 focus:ring-[#004BD4]/15 transition-all font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3 bg-[#004BD4] hover:bg-[#003db3] active:scale-[0.99] disabled:opacity-50 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-[#004BD4]/25 hover:shadow-xl hover:shadow-[#004BD4]/30 transition-all cursor-pointer"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Entrar no Sistema</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
