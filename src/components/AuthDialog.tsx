'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getProviders, signIn } from 'next-auth/react';
import { CheckCircle2, Mail, MapPin, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleAvailable, setGoogleAvailable] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProviders() {
      try {
        const providers = await getProviders();
        if (!active) return;
        setGoogleAvailable(Boolean(providers?.google));
      } catch {
        if (!active) return;
        setGoogleAvailable(false);
      }
    }

    if (open) {
      loadProviders();
    }

    return () => {
      active = false;
    };
  }, [open]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Ingresa un correo valido.');
      return;
    }

    setLoading(true);
    try {
      const result = await signIn('credentials', {
        email: trimmedEmail,
        name: name.trim(),
        redirect: false,
      });

      if (result?.ok) {
        setEmail('');
        setName('');
        onOpenChange(false);
        router.refresh();
      } else {
        setError('No se pudo iniciar sesion. Intenta de nuevo.');
      }
    } catch {
      setError('Error de conexion. Verifica tu internet.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);

    try {
      await signIn('google', { callbackUrl: '/' });
    } catch {
      setError('No se pudo iniciar sesion con Google. Intenta de nuevo.');
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden border-0 bg-white p-0 shadow-2xl sm:max-w-[460px] sm:rounded-[28px]">
        <DialogHeader className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.35),_transparent_35%),linear-gradient(135deg,#0f172a_0%,#1d4ed8_45%,#7c3aed_100%)] px-6 pb-8 pt-7 text-white sm:px-8">
          <div className="absolute inset-0 opacity-30">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-24 w-24 rounded-full bg-cyan-300/20 blur-2xl" />
          </div>

          <div className="relative">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium tracking-[0.2em] text-white/85 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              SINCRONIZA TU AVENTURA
            </div>

            <DialogTitle className="text-center text-3xl font-black tracking-tight text-white sm:text-left">
              Bienvenido a Turismo GO
            </DialogTitle>
            <DialogDescription className="mt-3 text-center text-base leading-7 text-blue-50/90 sm:text-left">
              Inicia sesion para guardar tu progreso, desbloquear recompensas y continuar tu ruta desde cualquier dispositivo.
            </DialogDescription>

            <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-white/85">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5" />
                Check-ins sincronizados
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5" />
                Acceso seguro
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 px-6 pb-6 pt-6 sm:px-8 sm:pb-8">
          {googleAvailable && (
            <Button
              type="button"
              variant="outline"
              className="h-14 w-full justify-center rounded-2xl border-slate-200 bg-white text-base font-semibold text-slate-800 shadow-sm hover:bg-slate-50"
              disabled={loading}
              onClick={handleGoogleSignIn}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 shadow-inner">
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.9 2.4 2.7 6.6 2.7 11.7S6.9 21 12 21c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12Z" />
                  <path fill="#4285F4" d="M21.1 12.4c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.3-1.1 2.4-2.3 3.1l3.5 2.7c2.1-2 3.4-4.9 3.4-8.4Z" />
                  <path fill="#FBBC05" d="M6.3 14.2c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9l-3.6-2.8c-.8 1.5-1.3 3.1-1.3 4.7s.5 3.3 1.3 4.7l3.6-2.8Z" />
                  <path fill="#34A853" d="M12 21c2.7 0 5-.9 6.7-2.5l-3.5-2.7c-.9.6-2.1 1-3.2 1-2.5 0-4.7-1.7-5.5-4.1l-3.6 2.8C4.5 18.4 8 21 12 21Z" />
                </svg>
              </span>
              <span>Continuar con Google</span>
            </Button>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-[11px] font-semibold tracking-[0.2em] text-slate-400">
                {googleAvailable ? 'o usa tu correo' : 'acceso rapido por correo'}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="auth-email" className="text-sm font-semibold text-slate-800">Correo electronico</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="auth-email"
                  type="email"
                  placeholder="tucorreo@gmail.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoFocus
                  disabled={loading}
                  className="h-[52px] rounded-2xl border-slate-200 bg-slate-50 pl-11 pr-4 text-base text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-100"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="auth-name" className="text-sm font-semibold text-slate-800">
                Tu nombre <span className="font-normal text-slate-400">(opcional)</span>
              </Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="auth-name"
                  type="text"
                  placeholder="Como te llamamos?"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={loading}
                  className="h-[52px] rounded-2xl border-slate-200 bg-slate-50 pl-11 pr-4 text-base text-slate-900 shadow-none placeholder:text-slate-400 focus-visible:border-blue-400 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-blue-100"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="h-14 w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-base font-semibold text-white shadow-lg shadow-blue-200 transition-transform hover:scale-[1.01] hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700"
              disabled={loading}
            >
              {loading ? 'Entrando...' : 'Entrar con mi correo'}
            </Button>

            <div className="rounded-3xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="space-y-3">
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                  <span>Tu progreso queda sincronizado con tu cuenta.</span>
                </div>
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                  <span>Google y correo comparten la misma sesion de progreso por email.</span>
                </div>
                <div className="flex items-start gap-3 text-sm text-slate-600">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500" />
                  <span>Puntos, logros y visitas se guardan automaticamente.</span>
                </div>
              </div>
            </div>

            <p className="text-center text-xs leading-5 text-slate-400">
              Al continuar, podras retomar tu aventura desde cualquier dispositivo.
            </p>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
