'use client';

import { Compass, Gift, MapPinned, Mountain, Sparkles, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  onLogin: () => void;
}

export function HeroSection({ onLogin }: HeroSectionProps) {
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-white/20 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.24),_transparent_32%),linear-gradient(135deg,#0f172a_0%,#1d4ed8_42%,#7c3aed_72%,#f97316_100%)] p-8 text-white shadow-[0_32px_80px_-28px_rgba(37,99,235,0.55)] md:p-12">
      <div className="absolute inset-0 bg-[linear-gradient(120deg,transparent_0%,rgba(255,255,255,0.06)_38%,transparent_58%)]" />
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-fuchsia-300/20 blur-3xl" />
      <div className="absolute bottom-10 right-8 h-32 w-32 rounded-full border border-white/10 bg-white/5 blur-2xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 space-y-5 text-center md:text-left">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/12 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-emerald-300" /> Colombia en tus manos
          </div>

          <h2 className="text-4xl font-black leading-[0.95] tracking-tight md:text-6xl">
            Explora. Gana.<br />
            <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-orange-200 bg-clip-text text-transparent">Conquista.</span>
          </h2>

          <p className="max-w-xl text-lg leading-8 text-blue-50/88 md:text-xl">
            Visita los lugares más icónicos de Colombia, completa desafíos, gana puntos y canjea recompensas reales.
          </p>

          <div className="grid max-w-xl grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-black text-yellow-300">4+</div>
              <div className="text-xs uppercase tracking-[0.18em] text-indigo-100/75">Ciudades</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-black text-yellow-300">50+</div>
              <div className="text-xs uppercase tracking-[0.18em] text-indigo-100/75">Lugares</div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-black text-yellow-300">100+</div>
              <div className="text-xs uppercase tracking-[0.18em] text-indigo-100/75">Recompensas</div>
            </div>
          </div>

          <Button
            onClick={onLogin}
            size="lg"
            className="mt-2 h-12 rounded-2xl bg-white px-8 text-lg font-black text-slate-900 shadow-xl transition-all hover:scale-[1.02] hover:bg-slate-100"
          >
            <Compass className="h-5 w-5" /> Comenzar Aventura
          </Button>
        </div>

        <div className="grid flex-shrink-0 grid-cols-3 gap-4 select-none text-5xl">
          {[Mountain, MapPinned, Star, Gift, Trophy, Compass, MapPinned, Sparkles, Star].map((Icon, i) => (
            <span
              key={i}
              className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/10 shadow-lg backdrop-blur-sm"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <Icon className="h-8 w-8 text-white" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-8 grid gap-4 md:grid-cols-3">
        {[
          { icon: MapPinned, title: 'Visita', desc: 'Haz check-in en lugares turísticos' },
          { icon: Star, title: 'Gana', desc: 'Acumula XP y puntos por cada visita' },
          { icon: Gift, title: 'Canjea', desc: 'Descuentos y experiencias reales' },
        ].map((step) => {
          const StepIcon = step.icon;
          return (
          <div key={step.title} className="rounded-2xl border border-white/10 bg-white/10 p-4 text-center backdrop-blur-sm">
            <div className="mb-2 flex justify-center"><StepIcon className="h-8 w-8 text-white" /></div>
            <div className="text-sm font-bold uppercase tracking-[0.18em] text-white/90">{step.title}</div>
            <div className="mt-1 text-sm text-indigo-100/80">{step.desc}</div>
          </div>
        )})}
      </div>
    </div>
  );
}
