'use client';

import { useState } from 'react';
import { Achievement } from '@/lib/types/gamification';
import { achievements } from '@/lib/data/achievements';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface AchievementsDisplayProps {
  userAchievements?: Achievement[];
  userStats: {
    visits: number;
    completedRoutes: number;
    streak: number;
    categoryVisits: { [key: string]: number };
    socialShares: number;
  };
}

const rarityColors = {
  common: 'bg-gray-100 text-gray-700 border-gray-300',
  rare: 'bg-blue-100 text-blue-700 border-blue-300',
  epic: 'bg-purple-100 text-purple-700 border-purple-300',
  legendary: 'bg-amber-100 text-amber-700 border-amber-300'
};

const rarityLabels = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario'
};

export function AchievementsDisplay({ userAchievements = [], userStats }: AchievementsDisplayProps) {
  const [selectedRarity, setSelectedRarity] = useState<string>('all');

  // Calcular progreso de cada logro
  const achievementsWithProgress = achievements.map(achievement => {
    const isUnlocked = userAchievements.some(ua => ua.id === achievement.id);
    let progress = 0;

    if (!isUnlocked) {
      switch (achievement.condition.type) {
        case 'visits':
          progress = (userStats.visits / achievement.condition.target) * 100;
          break;
        case 'routes':
          progress = (userStats.completedRoutes / achievement.condition.target) * 100;
          break;
        case 'streak':
          progress = (userStats.streak / achievement.condition.target) * 100;
          break;
        case 'category':
          if (achievement.condition.categoryId) {
            const categoryVisits = userStats.categoryVisits[achievement.condition.categoryId] || 0;
            progress = (categoryVisits / achievement.condition.target) * 100;
          }
          break;
        case 'social':
          progress = (userStats.socialShares / achievement.condition.target) * 100;
          break;
      }
    } else {
      progress = 100;
    }

    return {
      ...achievement,
      unlocked: isUnlocked,
      progress: Math.min(progress, 100)
    };
  });

  const filteredAchievements = selectedRarity === 'all' 
    ? achievementsWithProgress 
    : achievementsWithProgress.filter(a => a.rarity === selectedRarity);

  const unlockedCount = achievementsWithProgress.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const totalProgress = (unlockedCount / totalCount) * 100;

  return (
    <div className="space-y-6">
      <Card className="rounded-[28px] border border-white/60 bg-white/80 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-2xl font-black tracking-tight">
          <span>🏆</span>
          Mis Logros
        </h2>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="font-semibold">Progreso Total</span>
            <span className="text-muted-foreground">{unlockedCount} / {totalCount}</span>
          </div>
          <Progress value={totalProgress} className="h-3" />
          <p className="text-xs text-muted-foreground">
            ¡Has desbloqueado el {totalProgress.toFixed(0)}% de los logros!
          </p>
        </div>
      </Card>

      <Tabs value={selectedRarity} onValueChange={setSelectedRarity}>
        <div className="overflow-x-auto pb-1">
          <TabsList className="inline-flex min-w-max gap-1.5">
            <TabsTrigger value="all">Todos</TabsTrigger>
            <TabsTrigger value="common">Comun</TabsTrigger>
            <TabsTrigger value="rare">Raro</TabsTrigger>
            <TabsTrigger value="epic">Epico</TabsTrigger>
            <TabsTrigger value="legendary">Legendario</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={selectedRarity} className="mt-4 space-y-3 xl:max-h-[920px] xl:overflow-y-auto xl:pr-2">
          {filteredAchievements.map(achievement => (
            <Card 
              key={achievement.id}
              className={`rounded-[24px] p-4 transition-all sm:p-5 ${
                achievement.unlocked 
                  ? 'border-2 border-green-500 bg-green-50' 
                  : 'opacity-90 hover:opacity-100'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className={`text-4xl ${achievement.unlocked ? '' : 'grayscale opacity-30'}`}>
                  {achievement.icon}
                </div>
                <div className="flex-1">
                  <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight">{achievement.name}</h3>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {achievement.description}
                      </p>
                    </div>
                    <Badge className={rarityColors[achievement.rarity]}>
                      {rarityLabels[achievement.rarity]}
                    </Badge>
                  </div>

                  {!achievement.unlocked && (
                    <div className="space-y-2">
                      <Progress value={achievement.progress} className="h-2" />
                      <p className="text-xs text-muted-foreground">
                        Progreso: {achievement.progress.toFixed(0)}%
                      </p>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
                    <Badge variant="secondary">+{achievement.points} puntos</Badge>
                    {achievement.unlocked && (
                      <Badge variant="default" className="bg-green-500">
                        ✓ Desbloqueado
                      </Badge>
                    )}
                  </div>

                  {achievement.unlocked && achievement.unlockedAt && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Desbloqueado el {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {filteredAchievements.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                No hay logros {selectedRarity !== 'all' && rarityLabels[selectedRarity as keyof typeof rarityLabels]} disponibles
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
