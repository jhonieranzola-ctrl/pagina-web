'use client';

import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Location } from '@/lib/data/locations';
import { Mission } from '@/lib/types/gamification';
import { getMissionsForLocation } from '@/lib/data/achievements';
import { isNearLocation } from '@/lib/types/gamification';
import { calculateDistance } from '@/lib/data/cities';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SmartImage } from '@/components/SmartImage';

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: Location;
  userLocation: { lat: number; lng: number } | null;
  onCheckIn: (locationId: string, pointsEarned: number, missionsCompleted: number) => void;
}

export function CheckInModal({ isOpen, onClose, location, userLocation, onCheckIn }: CheckInModalProps) {
  const [step, setStep] = useState<'verify' | 'missions' | 'complete'>('verify');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isNearby, setIsNearby] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [currentMissionIndex, setCurrentMissionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [completedMissions, setCompletedMissions] = useState(0);

  const handleVerifyLocation = () => {
    setIsVerifying(true);
    setVerificationMessage(null);
    setDistanceKm(null);
    
    // Simular verificación de ubicación
    setTimeout(() => {
      if (userLocation) {
        const currentDistance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          location.coordinates.lat,
          location.coordinates.lng,
        );
        const nearby = isNearLocation(
          userLocation.lat,
          userLocation.lng,
          location.coordinates.lat,
          location.coordinates.lng,
          1000 // 1km de radio para demo
        );
        setIsNearby(nearby);
        setDistanceKm(currentDistance);
        
        if (nearby) {
          // Cargar misiones
          const locationMissions = getMissionsForLocation(location.id);
          setMissions(locationMissions);
          setPointsEarned(location.points);
          setStep(locationMissions.length > 0 ? 'missions' : 'complete');
        } else {
          setVerificationMessage(`No estas lo suficientemente cerca de ${location.name} para hacer check-in.`);
        }
      } else {
        // Para demo, permitir check-in sin ubicación
        const locationMissions = getMissionsForLocation(location.id);
        setMissions(locationMissions);
        setIsNearby(true);
        setVerificationMessage(null);
        setPointsEarned(location.points);
        setStep(locationMissions.length > 0 ? 'missions' : 'complete');
      }
      setIsVerifying(false);
    }, 1500);
  };

  const handleAnswerMission = () => {
    const currentMission = missions[currentMissionIndex];
    
    if (currentMission.type === 'trivia' && selectedAnswer !== null) {
      const isCorrect = selectedAnswer === currentMission.correctAnswer;
      
      if (isCorrect) {
        setPointsEarned(prev => prev + currentMission.points);
        setCompletedMissions(prev => prev + 1);
      }
    } else {
      // Otras misiones se consideran completadas automáticamente
      setPointsEarned(prev => prev + currentMission.points);
      setCompletedMissions(prev => prev + 1);
    }
    
    setSelectedAnswer(null);
    
    if (currentMissionIndex < missions.length - 1) {
      setCurrentMissionIndex(prev => prev + 1);
    } else {
      setStep('complete');
    }
  };

  const handleComplete = () => {
    onCheckIn(location.id, pointsEarned, completedMissions);
    onClose();
    // Reset
    setStep('verify');
    setCurrentMissionIndex(0);
    setCompletedMissions(0);
    setSelectedAnswer(null);
  };

  const currentMission = missions[currentMissionIndex];
  const missionProgress = missions.length > 0 ? ((currentMissionIndex + 1) / missions.length) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        {step === 'verify' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="text-2xl">📍</span>
                Check-in en {location.name}
              </DialogTitle>
              <DialogDescription>
                Verifica tu ubicación para ganar puntos y completar misiones
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-start gap-3">
                  <div className="relative h-20 w-20 overflow-hidden rounded-lg">
                    <SmartImage
                      src={location.image}
                      alt={location.name}
                      label={location.name}
                      fallbackLabel={location.category}
                      fill
                      sizes="80px"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{location.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {location.description}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge>+{location.points} puntos base</Badge>
                      <Badge variant="secondary">{getMissionsForLocation(location.id).length} misiones</Badge>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <span>⚡</span>
                  ¿Estás en el lugar?
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Necesitamos verificar que estás cerca de {location.name} para hacer check-in.
                </p>
                {userLocation ? (
                  <p className="text-xs text-green-600">
                    ✓ Ubicación GPS detectada
                  </p>
                ) : (
                  <p className="text-xs text-amber-600">
                    ⚠️ Permite acceso a ubicación para mejor experiencia (Demo: funcionará de todas formas)
                  </p>
                )}
              </div>

              {!isNearby && isVerifying && (
                <div className="text-center py-8">
                  <div className="animate-spin text-4xl mb-2">🔄</div>
                  <p className="text-sm text-muted-foreground">Verificando ubicación...</p>
                </div>
              )}

              {verificationMessage && !isVerifying && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-500" />
                    <div>
                      <p className="font-semibold">No puedes hacer check-in todavia</p>
                      <p className="mt-1 text-sm text-rose-800/90">{verificationMessage}</p>
                      {distanceKm !== null && (
                        <p className="mt-2 text-sm font-medium text-rose-700">
                          Distancia aproximada: {distanceKm.toFixed(2)} km. Debes estar a menos de 1 km.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!isNearby && !isVerifying && (
                <Button onClick={handleVerifyLocation} className="w-full" size="lg">
                  {verificationMessage ? 'Volver a verificar ubicacion' : 'Verificar Ubicación'}
                </Button>
              )}
            </div>
          </>
        )}

        {step === 'missions' && currentMission && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="text-2xl">
                  {currentMission.type === 'trivia' && '❓'}
                  {currentMission.type === 'photo' && '📸'}
                  {currentMission.type === 'challenge' && '🎯'}
                  {currentMission.type === 'scavenger' && '🔍'}
                </span>
                Misión {currentMissionIndex + 1} de {missions.length}
              </DialogTitle>
              <DialogDescription>
                Completa misiones para ganar puntos extra
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <Progress value={missionProgress} className="h-2" />

              <Card className="p-4">
                <h3 className="font-bold text-lg mb-2">{currentMission.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {currentMission.description}
                </p>
                <Badge className="mb-4">+{currentMission.points} puntos</Badge>

                {currentMission.type === 'trivia' && currentMission.question && currentMission.answers && (
                  <div className="space-y-3">
                    <p className="font-semibold">{currentMission.question}</p>
                    <div className="space-y-2">
                      {currentMission.answers.map((answer, index) => (
                        <button
                          key={index}
                          onClick={() => setSelectedAnswer(index)}
                          className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                            selectedAnswer === index
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          <span className="font-medium">{answer}</span>
                        </button>
                      ))}
                    </div>
                    {currentMission.hint && (
                      <p className="text-xs text-muted-foreground italic mt-2">
                        💡 Pista: {currentMission.hint}
                      </p>
                    )}
                  </div>
                )}

                {currentMission.type !== 'trivia' && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm">
                      {currentMission.type === 'photo' && '📸 Toma una foto para completar esta misión'}
                      {currentMission.type === 'challenge' && '🎯 Completa el desafío para ganar puntos'}
                      {currentMission.type === 'scavenger' && '🔍 Busca y encuentra para completar'}
                    </p>
                    {currentMission.hint && (
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 {currentMission.hint}
                      </p>
                    )}
                  </div>
                )}
              </Card>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { 
                  // Saltar misión
                  if (currentMissionIndex < missions.length - 1) {
                    setCurrentMissionIndex(prev => prev + 1);
                  } else {
                    setStep('complete');
                  }
                }}>
                  Saltar
                </Button>
                <Button 
                  onClick={handleAnswerMission} 
                  className="flex-1"
                  disabled={currentMission.type === 'trivia' && selectedAnswer === null}
                >
                  {currentMissionIndex < missions.length - 1 ? 'Siguiente' : 'Finalizar'}
                </Button>
              </div>
            </div>
          </>
        )}

        {step === 'complete' && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-center">
                <span className="text-4xl">🎉</span>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4 text-center">
              <h2 className="text-2xl font-bold">¡Check-in Exitoso!</h2>
              
              <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50">
                <div className="text-5xl font-bold text-green-600 mb-2">
                  +{pointsEarned}
                </div>
                <p className="text-lg font-semibold">Puntos Ganados</p>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card className="p-4">
                  <div className="text-2xl font-bold text-blue-600">{completedMissions}</div>
                  <p className="text-sm text-muted-foreground">Misiones completadas</p>
                </Card>
                <Card className="p-4">
                  <div className="text-2xl font-bold text-purple-600">{missions.length}</div>
                  <p className="text-sm text-muted-foreground">Misiones disponibles</p>
                </Card>
              </div>

              <Button onClick={handleComplete} className="w-full" size="lg">
                ¡Continuar Explorando!
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
