'use client';

import { useState } from 'react';
import { Reward, RedeemedReward, generateQRCode } from '@/lib/types/gamification';
import { rewardsData, getPartnerById } from '@/lib/data/rewards';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface RewardsStoreProps {
  userPoints: number;
  cityId: string;
  onRedeemReward: (reward: Reward) => void;
  redeemedRewards?: RedeemedReward[];
}

const tierColors = {
  bronze: 'from-amber-700 to-amber-500',
  silver: 'from-gray-400 to-gray-300',
  gold: 'from-yellow-500 to-yellow-300',
  platinum: 'from-purple-600 to-pink-500'
};

const tierIcons = {
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  platinum: '💎'
};

export function RewardsStore({ userPoints, cityId, onRedeemReward, redeemedRewards = [] }: RewardsStoreProps) {
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [selectedRedeemedReward, setSelectedRedeemedReward] = useState<RedeemedReward | null>(null);
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [activeSection, setActiveSection] = useState<'available' | 'redeemed'>('available');

  const availableRewards = rewardsData.filter(r => 
    r.cityId === cityId && 
    r.available &&
    (selectedTier === 'all' || r.tier === selectedTier)
  );

  const canAfford = (reward: Reward) => userPoints >= reward.pointsCost;

  const handleRedeemClick = (reward: Reward) => {
    if (canAfford(reward)) {
      setSelectedReward(reward);
      setShowRedeemDialog(true);
    }
  };

  const confirmRedeem = () => {
    if (selectedReward) {
      onRedeemReward(selectedReward);
      setShowRedeemDialog(false);
      setSelectedReward(null);
    }
  };

  const handleViewQR = (redeemedReward: RedeemedReward) => {
    setSelectedRedeemedReward(redeemedReward);
    setShowQRDialog(true);
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden rounded-[28px] border-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_28%),linear-gradient(135deg,#0f172a_0%,#2563eb_52%,#7c3aed_100%)] p-5 text-white shadow-[0_24px_60px_-32px_rgba(79,70,229,0.55)] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-100/75">Canjes disponibles</p>
            <h2 className="mb-2 mt-2 text-2xl font-black tracking-tight sm:text-3xl">Tienda de Recompensas</h2>
            <p className="max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">Canjea tus puntos por experiencias reales y beneficios en comercios aliados.</p>
          </div>
          <div className="w-full rounded-2xl border border-white/10 bg-white/10 p-4 text-center backdrop-blur-sm sm:w-auto sm:min-w-[180px]">
            <div className="text-3xl font-black sm:text-4xl">{userPoints}</div>
            <p className="text-sm text-indigo-100/85">Puntos disponibles</p>
          </div>
        </div>
      </Card>

      <Tabs value={activeSection} onValueChange={(value) => setActiveSection(value as 'available' | 'redeemed')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="available">
            Disponibles ({availableRewards.length})
          </TabsTrigger>
          <TabsTrigger value="redeemed">
            Mis Recompensas ({redeemedRewards.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="available" className="space-y-4">
          {/* Filtro por tier */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedTier === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedTier('all')}
              className={selectedTier === 'all' ? 'rounded-full bg-slate-950 text-white hover:bg-slate-800' : 'rounded-full border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}
            >
              Todas
            </Button>
            {Object.entries(tierIcons).map(([tier, icon]) => (
              <Button
                key={tier}
                variant={selectedTier === tier ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedTier(tier)}
                className={selectedTier === tier ? 'rounded-full bg-slate-950 text-white hover:bg-slate-800' : 'rounded-full border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}
              >
                {icon} {tier.charAt(0).toUpperCase() + tier.slice(1)}
              </Button>
            ))}
          </div>

          {/* Grid de recompensas */}
          <div className="grid gap-4 xl:max-h-[860px] xl:grid-cols-2 xl:overflow-y-auto xl:pr-2">
            {availableRewards.map(reward => {
              const affordable = canAfford(reward);

              return (
                <Card 
                  key={reward.id}
                  className={`rounded-[24px] border p-4 transition-all sm:p-5 ${
                    !affordable ? 'opacity-55' : 'hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-34px_rgba(15,23,42,0.35)]'
                  }`}
                >
                  <div className={`h-2 w-full rounded-t-lg bg-gradient-to-r ${tierColors[reward.tier]} mb-3`} />
                  
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-3xl">{reward.icon}</div>
                    <div className="flex-1">
                      <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <h3 className="text-lg font-bold tracking-tight text-slate-900">{reward.name}</h3>
                        <Badge className={affordable ? 'bg-slate-950 text-white' : 'opacity-50'}>
                          {reward.pointsCost} pts
                        </Badge>
                      </div>
                      
                      <p className="mb-3 text-sm leading-6 text-slate-500">
                        {reward.description}
                      </p>

                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                          <span>🏪</span>
                          <span className="font-medium">{reward.partnerName}</span>
                        </div>
                        
                        {reward.discount && (
                          <Badge variant="secondary" className="rounded-full bg-slate-100 text-xs text-slate-700">
                            {reward.discount} de descuento
                          </Badge>
                        )}
                        
                        <p className="text-xs text-slate-500">
                          ⏰ Válido por {reward.expiresInDays} días
                        </p>

                        <Button
                          onClick={() => handleRedeemClick(reward)}
                          disabled={!affordable}
                          className="mt-3 h-11 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500"
                          size="default"
                        >
                          {affordable ? 'Canjear' : `Necesitas ${reward.pointsCost - userPoints} pts más`}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {availableRewards.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                No hay recompensas disponibles en esta categoría
              </p>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="redeemed" className="space-y-4">
          {redeemedRewards.length > 0 ? (
            <div className="grid gap-4 xl:max-h-[860px] xl:grid-cols-2 xl:overflow-y-auto xl:pr-2">
              {redeemedRewards.map(redeemedReward => {
                const reward = rewardsData.find(r => r.id === redeemedReward.rewardId);
                if (!reward) return null;

                const isExpired = new Date(redeemedReward.expiresAt) < new Date();
                const daysLeft = Math.ceil(
                  (new Date(redeemedReward.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                );

                return (
                  <Card key={redeemedReward.id} className="rounded-[24px] p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-3xl">{reward.icon}</div>
                      <div className="flex-1">
                        <h3 className="mb-1 text-lg font-bold tracking-tight text-slate-900">{reward.name}</h3>
                        <p className="mb-3 text-sm text-slate-500">
                          {reward.partnerName}
                        </p>

                        <div className="space-y-2">
                          {redeemedReward.used ? (
                            <Badge variant="secondary" className="bg-gray-500 text-white">
                              ✓ Usado el {new Date(redeemedReward.usedAt!).toLocaleDateString()}
                            </Badge>
                          ) : isExpired ? (
                            <Badge variant="destructive">
                              ⚠️ Expirado
                            </Badge>
                          ) : (
                            <Badge variant="default" className="bg-green-500">
                              Válido - {daysLeft} días restantes
                            </Badge>
                          )}

                          <Button
                            onClick={() => handleViewQR(redeemedReward)}
                            disabled={redeemedReward.used || isExpired}
                            className="h-11 w-full rounded-2xl"
                            variant="outline"
                            size="default"
                          >
                            {redeemedReward.used ? 'Código Usado' : 'Ver Código QR'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <div className="text-5xl mb-4">🎁</div>
              <h3 className="font-bold text-lg mb-2">Aún no has canjeado recompensas</h3>
              <p className="text-muted-foreground">
                Explora lugares, gana puntos y canjea experiencias increíbles
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Dialog de confirmación */}
      <Dialog open={showRedeemDialog} onOpenChange={setShowRedeemDialog}>
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader>
            <DialogTitle>Confirmar Canje</DialogTitle>
            <DialogDescription>
              ¿Estás seguro que quieres canjear esta recompensa?
            </DialogDescription>
          </DialogHeader>

          {selectedReward && (
            <div className="space-y-4 py-4">
              <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-start gap-3">
                  <div className="text-3xl">{selectedReward.icon}</div>
                  <div className="flex-1">
                    <h3 className="font-bold mb-1">{selectedReward.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {selectedReward.description}
                    </p>
                    <Badge>{selectedReward.pointsCost} puntos</Badge>
                  </div>
                </div>
              </Card>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Términos y Condiciones:</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedReward.termsAndConditions}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Válido por {selectedReward.expiresInDays} días desde el canje
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => setShowRedeemDialog(false)} className="flex-1">
                  Cancelar
                </Button>
                <Button onClick={confirmRedeem} className="flex-1">
                  Confirmar Canje
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de QR Code */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Tu Código de Canje</DialogTitle>
            <DialogDescription>
              Presenta este código QR en el comercio para canjear tu recompensa
            </DialogDescription>
          </DialogHeader>

          {selectedRedeemedReward && (
            <div className="space-y-4 py-4">
              <Card className="p-6 text-center bg-gradient-to-br from-blue-50 to-purple-50">
                {/* Simulación de QR Code */}
                <div className="mx-auto mb-4 flex h-56 w-full max-w-[260px] items-center justify-center rounded-2xl bg-white p-6 shadow-inner sm:h-64">
                  <div className="text-center">
                    <div className="text-6xl mb-2">📱</div>
                    <p className="text-xs text-muted-foreground">Código QR</p>
                    <p className="mt-2 break-all text-sm font-mono font-bold sm:text-xl">
                      {selectedRedeemedReward.qrCode}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="font-semibold">Código único de canje</p>
                  <p className="text-xs text-muted-foreground">
                    Este código solo puede usarse una vez
                  </p>
                </div>
              </Card>

              <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold flex items-center gap-2">
                  <span>ℹ️</span>
                  Instrucciones:
                </h4>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Dirígete al comercio aliado</li>
                  <li>Muestra este código QR al personal</li>
                  <li>Ellos escanearán el código para validarlo</li>
                  <li>¡Disfruta tu recompensa!</li>
                </ol>
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  Expira: {new Date(selectedRedeemedReward.expiresAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
