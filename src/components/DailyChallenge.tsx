'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface DailyChallengeProps {
  visitedLocations: string[];
  userPoints: number;
  onLogin: () => void;
  isLoggedIn: boolean;
}

const CHALLENGES = [
  { id: 'c1', title: 'Explorador del Día',   description: 'Visita 2 lugares hoy',          target: 2, reward: 150, icon: '🗺️',  type: 'visits'  },
  { id: 'c2', title: 'Cazador de Historia',  description: 'Visita 1 lugar histórico hoy',   target: 1, reward: 200, icon: '🏰',  type: 'historic'},
  { id: 'c3', title: 'Madrugador',           description: 'Haz check-in antes del mediodía', target: 1, reward: 100, icon: '🌅',  type: 'time'    },
  { id: 'c4', title: 'Tour Cultural',        description: 'Visita 1 museo hoy',              target: 1, reward: 175, icon: '🎨',  type: 'museum'  },
  { id: 'c5', title: 'Cumbre del Mirador',   description: 'Visita 1 mirador hoy',            target: 1, reward: 225, icon: '🏔️', type: 'viewpoint'},
];

function getTimeUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = midnight.getTime() - now.getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function getDailyChallenge() {
  // Rota el desafío cada día usando la fecha como semilla
  const day = new Date().getDay();
  return CHALLENGES[day % CHALLENGES.length];
}

export function DailyChallenge({ visitedLocations, userPoints, onLogin, isLoggedIn }: DailyChallengeProps) {
  const [timeLeft, setTimeLeft] = useState('');
  const [claimed, setClaimed]   = useState(false);

  const challenge = getDailyChallenge();
  const progress  = Math.min(visitedLocations.length, challenge.target);
  const pct       = (progress / challenge.target) * 100;
  const completed = progress >= challenge.target;

  useEffect(() => {
    setTimeLeft(getTimeUntilMidnight());
    const interval = setInterval(() => setTimeLeft(getTimeUntilMidnight()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="overflow-hidden rounded-[28px] border-2 border-amber-200 shadow-lg">
      <div className="flex flex-col gap-3 bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 font-bold text-white">
          <span className="text-xl">🔥</span>
          <span>Desafío del Día</span>
        </div>
        <div className="flex items-center gap-1 self-start rounded-lg bg-black/20 px-2 py-1 font-mono text-xs text-white backdrop-blur-sm sm:self-auto">
          <span>⏱</span>
          <span>{timeLeft}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-4xl">
            {challenge.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base">{challenge.title}</h3>
              <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                +{challenge.reward} pts
              </Badge>
            </div>
            <p className="mt-0.5 text-sm leading-6 text-muted-foreground">{challenge.description}</p>

            {/* Progreso */}
            <div className="mt-3 space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progreso</span>
                <span className="font-semibold">{progress} / {challenge.target}</span>
              </div>
              <Progress
                value={pct}
                className={`h-2.5 ${completed ? 'bg-green-100' : 'bg-gray-100'}`}
              />
            </div>
          </div>
        </div>

        {/* Estado / CTA */}
        <div className="mt-4">
          {!isLoggedIn ? (
            <Button
              onClick={onLogin}
              className="h-11 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 font-semibold text-white hover:from-amber-600 hover:to-orange-600"
            >
              Inicia sesión para participar
            </Button>
          ) : claimed ? (
            <div className="flex items-center justify-center gap-2 bg-green-50 border border-green-200 rounded-xl py-3 text-green-700 font-semibold">
              <span>✅</span> ¡Recompensa reclamada! +{challenge.reward} pts
            </div>
          ) : completed ? (
            <Button
              onClick={() => setClaimed(true)}
              className="h-11 w-full rounded-2xl bg-gradient-to-r from-green-500 to-emerald-500 font-bold text-white animate-pulse hover:from-green-600 hover:to-emerald-600"
            >
              🎉 ¡Reclamar {challenge.reward} puntos!
            </Button>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              Visita lugares desde la pestaña <span className="font-semibold text-indigo-600">Explorar</span> para completar el desafío
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
