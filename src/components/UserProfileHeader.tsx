'use client';

import { signOut } from 'next-auth/react';
import Image from 'next/image';
import { calculateLevel } from '@/lib/types/gamification';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

interface UserProfileHeaderProps {
  userName: string;
  userImage?: string | null;
  userXP: number;
  totalPoints: number;
  availablePoints: number;
  streak: number;
  visitedLocations: number;
  completedRoutes: number;
  rank?: number;
}

export function UserProfileHeader({
  userName,
  userImage,
  userXP,
  totalPoints,
  availablePoints,
  streak,
  visitedLocations,
  completedRoutes,
  rank = 0
}: UserProfileHeaderProps) {
  const levelInfo = calculateLevel(userXP);
  const xpProgress = levelInfo.currentXP / (levelInfo.currentXP + levelInfo.xpToNextLevel) * 100;

  return (
    <Card className="overflow-hidden rounded-[30px] border-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.14),_transparent_26%),linear-gradient(135deg,#0f172a_0%,#2563eb_50%,#7c3aed_100%)] p-5 text-white shadow-[0_26px_70px_-36px_rgba(37,99,235,0.55)] sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="h-20 w-20 overflow-hidden rounded-full bg-white/20 text-4xl font-bold backdrop-blur-sm flex items-center justify-center">
            {userImage ? (
              <Image src={userImage} alt={userName} width={80} height={80} className="rounded-full object-cover" />
            ) : (
              userName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{userName}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30">
                Nivel {levelInfo.level}
              </Badge>
              <Badge className="bg-amber-500 text-white">
                {levelInfo.title}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:items-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="self-start border-white/30 bg-white/10 text-xs text-white hover:bg-white/20 lg:self-end"
        >
          Cerrar Sesión
        </Button>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white/10 p-3 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold">{totalPoints}</div>
            <p className="text-xs text-indigo-100">Total XP</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 text-center backdrop-blur-sm">
            <div className="text-2xl font-bold">{availablePoints}</div>
            <p className="text-xs text-indigo-100">Puntos</p>
          </div>
          {streak > 0 && (
            <div className="rounded-2xl bg-white/10 p-3 text-center backdrop-blur-sm">
              <div className="text-2xl font-bold flex items-center gap-1">
                🔥 {streak}
              </div>
              <p className="text-xs text-indigo-100">Racha</p>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Progreso a Siguiente Nivel */}
      <div className="mt-6 space-y-2">
        <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span>Progreso al Nivel {levelInfo.level + 1}</span>
          <span>{levelInfo.currentXP} / {levelInfo.currentXP + levelInfo.xpToNextLevel} XP</span>
        </div>
        <Progress value={xpProgress} className="h-3 bg-white/20" />
        <p className="text-xs text-indigo-100">
          Faltan {levelInfo.xpToNextLevel} XP para el siguiente nivel
        </p>
      </div>

      {/* Beneficios del Nivel Actual */}
      {levelInfo.perks.length > 0 && (
        <div className="mt-4 bg-white/10 backdrop-blur-sm rounded-lg p-3">
          <h3 className="font-semibold text-sm mb-2">✨ Beneficios Activos:</h3>
          <div className="flex flex-wrap gap-2">
            {levelInfo.perks.map((perk, index) => (
              <Badge key={index} className="bg-white/20 text-white border-white/30">
                {perk}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Estadísticas */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <div className="text-3xl mb-1">📍</div>
          <div className="text-xl font-bold">{visitedLocations}</div>
          <p className="text-xs text-indigo-100">Lugares visitados</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <div className="text-3xl mb-1">🗺️</div>
          <div className="text-xl font-bold">{completedRoutes}</div>
          <p className="text-xs text-indigo-100">Rutas completadas</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
          <div className="text-3xl mb-1">🏆</div>
          <div className="text-xl font-bold">#{rank || '?'}</div>
          <p className="text-xs text-indigo-100">Ranking</p>
        </div>
      </div>
    </Card>
  );
}
