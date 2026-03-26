'use client';

import { startTransition, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { bogotaLocations } from '@/lib/data/locations';
import { cities, routes, rewards, partners, calculateDistance } from '@/lib/data/cities';
import { cartagenaLocations, medellinLocations, caliLocations } from '@/lib/data/allCitiesData';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AuthDialog } from '@/components/AuthDialog';
import { MapComponent } from '@/components/MapComponent';
import { CheckInModal } from '@/components/CheckInModal';
import { AchievementsDisplay } from '@/components/AchievementsDisplay';
import { RewardsStore } from '@/components/RewardsStore';
import { UserProfileHeader } from '@/components/UserProfileHeader';
import { HeroSection } from '@/components/HeroSection';
import { BottomNav } from '@/components/BottomNav';
import { DailyChallenge } from '@/components/DailyChallenge';
import { SmartImage } from '@/components/SmartImage';
import { Building2, ChevronDown, ChevronUp, Compass, Filter, Gift, Landmark, LocateFixed, Map, MapPinned, Mountain, Trees, Trophy, UserRound, UtensilsCrossed } from 'lucide-react';
import type { Location } from '@/lib/data/locations';
import { generateQRCode, type RedeemedReward, type Reward } from '@/lib/types/gamification';
import { userStore } from '@/lib/stores/userStore';
import { achievements as achievementDefinitions, checkAchievementUnlock } from '@/lib/data/achievements';

type ExploreView = 'dashboard' | 'map' | 'list' | 'plan';
type DayMoment = 'morning' | 'afternoon' | 'night';
type ExploreIntroPanel = 'challenge' | 'cities' | 'city' | 'location';
type ExploreContentPanel = 'spotlight' | 'map' | 'places';
type RewardsView = 'overview' | 'store';
type AchievementsView = 'overview' | 'board';
type ProfileView = 'overview' | 'activity';

function getCurrentDayMoment(): DayMoment {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'morning';
  }

  if (hour < 18) {
    return 'afternoon';
  }

  return 'night';
}

export default function Home() {
  const { data: session } = useSession();
  const userId = session?.user?.email ?? null;

  const [selectedCity, setSelectedCity] = useState('bogota');
  const [locations, setLocations] = useState(bogotaLocations);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number, accuracy?: number, detectedAt?: number} | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('explore');
  const [exploreView, setExploreView] = useState<ExploreView>('dashboard');
  const [dayMoment, setDayMoment] = useState<DayMoment>(getCurrentDayMoment());
  const [focusedLocationId, setFocusedLocationId] = useState<string | null>(null);
  const [exploreIntroPanelOpen, setExploreIntroPanelOpen] = useState<ExploreIntroPanel | null>(null);
  const [exploreContentPanel, setExploreContentPanel] = useState<ExploreContentPanel | null>(null);
  const [rewardsView, setRewardsView] = useState<RewardsView>('overview');
  const [achievementsView, setAchievementsView] = useState<AchievementsView>('overview');
  const [profileView, setProfileView] = useState<ProfileView>('overview');
  
  // Estados de Gamificación
  const [userXP, setUserXP] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [visitedLocations, setVisitedLocations] = useState<string[]>([]);
  const [completedRoutes, setCompletedRoutes] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [lastVisitDate, setLastVisitDate] = useState<string | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [redeemedRewards, setRedeemedRewards] = useState<RedeemedReward[]>([]);
  const introPanelAnchorRef = useRef<HTMLDivElement | null>(null);
  const contentPanelAnchorRef = useRef<HTMLDivElement | null>(null);

  const scrollToAnchor = (anchorRef: { current: HTMLDivElement | null }) => {
    if (typeof window === 'undefined') {
      return;
    }

    window.requestAnimationFrame(() => {
      anchorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  // Cargar datos del usuario – primero localStorage, luego Firestore (si está configurado)
  useEffect(() => {
    if (!userId) {
      // Limpiar estado al cerrar sesión
      setUserXP(0);
      setUserPoints(0);
      setVisitedLocations([]);
      setCompletedRoutes([]);
      setStreak(0);
      setLastVisitDate(null);
      setUnlockedAchievements([]);
      setRedeemedRewards([]);
      return;
    }
    // 1. Carga inmediata desde localStorage (sin latencia)
    const saved = userStore.load(userId);
    setUserXP(saved.userXP);
    setUserPoints(saved.userPoints);
    setVisitedLocations(saved.visitedLocations);
    setCompletedRoutes(saved.completedRoutes);
    setStreak(saved.streak);
    setLastVisitDate(saved.lastVisitDate);
    setUnlockedAchievements(saved.unlockedAchievements ?? []);

    // 2. Hidratación asíncrona desde Firestore (en segundo plano)
    userStore.loadFromCloud(userId).then((cloudData) => {
      if (!cloudData) return;
      // Actualiza estado con los datos de la nube y refresca localStorage
      setUserXP(cloudData.userXP);
      setUserPoints(cloudData.userPoints);
      setVisitedLocations(cloudData.visitedLocations);
      setCompletedRoutes(cloudData.completedRoutes);
      setStreak(cloudData.streak);
      setLastVisitDate(cloudData.lastVisitDate);
      setUnlockedAchievements(cloudData.unlockedAchievements ?? []);
      userStore.save(userId, cloudData); // sincroniza localStorage con la nube
    });
  }, [userId]);

  // Guardar datos automáticamente cuando cambian
  useEffect(() => {
    if (!userId) return;
    userStore.save(userId, {
      userXP,
      userPoints,
      visitedLocations,
      completedRoutes,
      streak,
      lastVisitDate,
      unlockedAchievements,
    });
  }, [userId, userXP, userPoints, visitedLocations, completedRoutes, streak, lastVisitDate, unlockedAchievements]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationError(null);
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            detectedAt: Date.now(),
          });
        },
        (error) => {
          setLocationError(error.message || 'No fue posible detectar tu ubicación.');
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
      return;
    }

    setLocationError('Tu navegador no soporta geolocalización.');
  }, []);

  const handleCityChange = (cityId: string) => {
    startTransition(() => {
      setSelectedCity(cityId);
      switch(cityId) {
        case 'bogota':
          setLocations(bogotaLocations);
          break;
        case 'cartagena':
          setLocations(cartagenaLocations);
          break;
        case 'medellin':
          setLocations(medellinLocations);
          break;
        case 'cali':
          setLocations(caliLocations);
          break;
      }
    });
  };

  const getFilteredLocations = () => {
    let filtered = locations;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(loc => loc.category === selectedCategory);
    }

    if (nearbyOnly && userLocation) {
      filtered = filtered.filter(loc => {
        const distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          loc.coordinates.lat,
          loc.coordinates.lng
        );
        return distance <= 5;
      });
    }

    if (userLocation) {
      filtered = [...filtered].sort((a, b) => {
        const distA = calculateDistance(userLocation.lat, userLocation.lng, a.coordinates.lat, a.coordinates.lng);
        const distB = calculateDistance(userLocation.lat, userLocation.lng, b.coordinates.lat, b.coordinates.lng);
        return distA - distB;
      });
    }

    return filtered;
  };

  const handleCheckIn = (locationId: string, pointsEarned: number, missionsCompleted: number) => {
    // Requerir sesión para hacer check-in
    if (!userId) {
      setAuthOpen(true);
      return;
    }

    // 1. Actualizar ubicaciones visitadas
    const newVisitedLocs = visitedLocations.includes(locationId)
      ? visitedLocations
      : [...visitedLocations, locationId];
    setVisitedLocations(newVisitedLocs);

    // 2. Lógica de racha (streak)
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    let newStreak = streak;
    if (lastVisitDate) {
      const lastStr = lastVisitDate.split('T')[0];
      if (lastStr === today) {
        // Mismo día – racha sin cambios
      } else {
        const yesterdayDate = new Date();
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        const yesterdayStr = yesterdayDate.toISOString().split('T')[0];
        newStreak = lastStr === yesterdayStr ? streak + 1 : 1;
      }
    } else {
      newStreak = 1; // Primer check-in
    }
    setStreak(newStreak);
    setLastVisitDate(today);

    // Notificación de hito de racha
    if (newStreak !== streak && [3, 7, 14, 30].includes(newStreak)) {
      setTimeout(() => {
        toast.success(`🔥 ¡Racha de ${newStreak} días consecutivos!`, {
          description: newStreak >= 7 ? '¡Eres un explorador dedicado! 🏆' : '¡Sigue así, te va muy bien!',
          duration: 5000,
        });
      }, 1200);
    }

    // 3. Añadir puntos y XP base
    setUserPoints(prev => prev + pointsEarned);
    setUserXP(prev => prev + pointsEarned);

    // 4. Calcular visitas por categoría
    const allLocs = [...bogotaLocations, ...cartagenaLocations, ...medellinLocations, ...caliLocations];
    const catVisits: Record<string, number> = {};
    for (const locId of newVisitedLocs) {
      const loc = allLocs.find(l => l.id === locId);
      if (loc) catVisits[loc.category] = (catVisits[loc.category] || 0) + 1;
    }

    // 5. Verificar logros desbloqueados
    const currentHour = new Date().getHours();
    const newStats = {
      visits: newVisitedLocs.length,
      completedRoutes: completedRoutes.length,
      streak: newStreak,
      categoryVisits: catVisits,
      socialShares: 0,
    };

    const newlyUnlocked = achievementDefinitions.filter(ach => {
      if (unlockedAchievements.includes(ach.id)) return false;
      if (ach.condition.type === 'time') {
        if (ach.id === 'ach3') return currentHour < 8;   // Madrugador: antes de 8 AM
        if (ach.id === 'ach9') return currentHour >= 22; // Noctámbulo: después 10 PM
        return false;
      }
      return checkAchievementUnlock(ach, newStats);
    });

    if (newlyUnlocked.length > 0) {
      const newIds = [...unlockedAchievements, ...newlyUnlocked.map(a => a.id)];
      setUnlockedAchievements(newIds);
      let achBonusPoints = 0;
      newlyUnlocked.forEach((ach, i) => {
        achBonusPoints += ach.points;
        setTimeout(() => {
          toast.success(`${ach.icon} ¡Logro desbloqueado! ${ach.name}`, {
            description: `+${ach.points} puntos bonus • ${ach.description}`,
            duration: 6000,
          });
        }, 2000 + i * 1800);
      });
      setUserPoints(prev => prev + achBonusPoints);
      setUserXP(prev => prev + achBonusPoints);
    }

    // 6. Toast de celebración principal
    toast.success(`+${pointsEarned} puntos ganados! ⭐`, {
      description: missionsCompleted > 0
        ? `¡${missionsCompleted} misión${missionsCompleted > 1 ? 'es' : ''} completada${missionsCompleted > 1 ? 's' : ''}!`
        : 'Check-in registrado. ¡Sigue explorando!',
      duration: 4000,
    });

    // 7. Confetti
    import('canvas-confetti').then(({ default: confetti }) => {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#a855f7', '#f59e0b', '#10b981', '#3b82f6'],
      });
    });
  };

  const handleRedeemReward = (reward: Reward) => {
    if (!userId) {
      setAuthOpen(true);
      return;
    }
    if (userPoints >= reward.pointsCost) {
      // Generar código QR único
      const qrCode = generateQRCode(reward.id, userId);
      
      // Crear recompensa canjeada
      const redeemedReward: RedeemedReward = {
        id: `redeemed-${Date.now()}`,
        rewardId: reward.id,
        userId,
        redeemedAt: new Date(),
        qrCode,
        used: false,
        expiresAt: new Date(Date.now() + reward.expiresInDays * 24 * 60 * 60 * 1000)
      };
      
      // Descontar puntos y añadir recompensa
      setUserPoints(prev => prev - reward.pointsCost);
      setRedeemedRewards([...redeemedRewards, redeemedReward]);
      
      console.log(`¡Recompensa canjeada! ${reward.name} - Código: ${qrCode}`);
    }
  };

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    setCheckInModalOpen(true);
  };

  const userStats = {
    visits: visitedLocations.length,
    completedRoutes: completedRoutes.length,
    streak,
    categoryVisits: (() => {
      const allLocsAll = [...bogotaLocations, ...cartagenaLocations, ...medellinLocations, ...caliLocations];
      const cv: Record<string, number> = {};
      for (const locId of visitedLocations) {
        const loc = allLocsAll.find(l => l.id === locId);
        if (loc) cv[loc.category] = (cv[loc.category] || 0) + 1;
      }
      return cv;
    })(),
    socialShares: 0
  };

  // Logros desbloqueados como objetos Achievement para AchievementsDisplay
  const userAchievementsObjects = achievementDefinitions.filter(a => unlockedAchievements.includes(a.id));
  const unlockedAchievementsCount = userAchievementsObjects.length;
  const totalAchievementsCount = achievementDefinitions.length;
  const achievementsProgress = totalAchievementsCount > 0 ? (unlockedAchievementsCount / totalAchievementsCount) * 100 : 0;

  const currentCity = cities.find(c => c.id === selectedCity);
  const cityRoutes = routes.filter(r => r.cityId === selectedCity);
  const cityRewards = rewards.filter(r => r.cityId === selectedCity);
  const filteredLocations = useMemo(() => getFilteredLocations(), [locations, selectedCategory, nearbyOnly, userLocation]);
  const highlightedLocations = filteredLocations.slice(0, 3);
  const featuredRoute = cityRoutes[0] ?? null;
  const nearestCity = userLocation
    ? [...cities].sort((a, b) => {
        const distanceA = calculateDistance(userLocation.lat, userLocation.lng, a.coordinates.lat, a.coordinates.lng);
        const distanceB = calculateDistance(userLocation.lat, userLocation.lng, b.coordinates.lat, b.coordinates.lng);
        return distanceA - distanceB;
      })[0]
    : null;
  const locationUpdatedAt = userLocation?.detectedAt
    ? new Date(userLocation.detectedAt).toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const categories = [
    { id: 'all', name: 'Todos', icon: MapPinned },
    { id: 'viewpoint', name: 'Miradores', icon: Mountain },
    { id: 'historic', name: 'Histórico', icon: Landmark },
    { id: 'museum', name: 'Museos', icon: Building2 },
    { id: 'park', name: 'Parques', icon: Trees },
    { id: 'restaurant', name: 'Gastronomía', icon: UtensilsCrossed },
    { id: 'monument', name: 'Monumentos', icon: Building2 },
  ];
  const selectedCategoryMeta = categories.find((category) => category.id === selectedCategory) ?? categories[0];
  const itineraryLocations = featuredRoute
    ? featuredRoute.locations
        .map((locationId) => filteredLocations.find((location) => location.id === locationId) ?? locations.find((location) => location.id === locationId))
        .filter((location): location is Location => Boolean(location))
        .slice(0, 3)
    : highlightedLocations;
  const itineraryBaseStops = itineraryLocations.length > 0 ? itineraryLocations : highlightedLocations;
  const dayMomentCategoryWeights: Record<DayMoment, Record<string, number>> = {
    morning: {
      viewpoint: 0,
      park: 1,
      historic: 2,
      monument: 3,
      museum: 4,
      restaurant: 5,
    },
    afternoon: {
      museum: 0,
      historic: 1,
      monument: 2,
      park: 3,
      viewpoint: 4,
      restaurant: 5,
    },
    night: {
      restaurant: 0,
      monument: 1,
      historic: 2,
      museum: 3,
      viewpoint: 4,
      park: 5,
    },
  };
  const itineraryStops = [...itineraryBaseStops].sort((left, right) => {
    const leftWeight = dayMomentCategoryWeights[dayMoment][left.category] ?? 99;
    const rightWeight = dayMomentCategoryWeights[dayMoment][right.category] ?? 99;

    return leftWeight - rightWeight;
  });
  const nextRecommendedStop = itineraryStops.find((location) => !visitedLocations.includes(location.id)) ?? itineraryStops[0] ?? null;
  const focusedLocation = filteredLocations.find((location) => location.id === focusedLocationId)
    ?? itineraryStops.find((location) => location.id === focusedLocationId)
    ?? null;
  const deferredFilteredLocations = useDeferredValue(filteredLocations);
  const deferredFocusedLocation = useDeferredValue(focusedLocation);
  const deferredHighlightedLocationId = useDeferredValue(nextRecommendedStop?.id ?? null);
  const exploreViews: Array<{ id: ExploreView; label: string }> = [
    { id: 'dashboard', label: 'Resumen' },
    { id: 'map', label: 'Mapa' },
    { id: 'list', label: 'Lugares' },
    { id: 'plan', label: 'Itinerario' },
  ];
  useEffect(() => {
    setFocusedLocationId(nextRecommendedStop?.id ?? null);
  }, [selectedCity, selectedCategory, dayMoment, nextRecommendedStop?.id]);

  const handleItineraryFocus = (location: Location) => {
    startTransition(() => {
      setFocusedLocationId(location.id);
      setExploreView('map');
      setExploreContentPanel('map');
    });
    scrollToAnchor(contentPanelAnchorRef);
  };

  const handleExploreViewChange = (view: ExploreView) => {
    startTransition(() => {
      setExploreView(view);
    });

    if (view !== 'dashboard') {
      scrollToAnchor(contentPanelAnchorRef);
    }
  };

  const handleExploreIntroToggle = (panelId: ExploreIntroPanel) => {
    const nextPanel = exploreIntroPanelOpen === panelId ? null : panelId;

    startTransition(() => {
      setExploreIntroPanelOpen(nextPanel);
    });

    if (nextPanel) {
      scrollToAnchor(introPanelAnchorRef);
    }
  };

  const handleExploreContentToggle = (panelId: ExploreContentPanel) => {
    const nextPanel = exploreContentPanel === panelId ? null : panelId;

    startTransition(() => {
      setExploreContentPanel(nextPanel);
    });

    if (nextPanel) {
      scrollToAnchor(contentPanelAnchorRef);
    }
  };

  const handleRewardsViewChange = (view: RewardsView) => {
    startTransition(() => {
      setRewardsView(view);
    });
  };

  const handleAchievementsViewChange = (view: AchievementsView) => {
    startTransition(() => {
      setAchievementsView(view);
    });
  };

  const handleProfileViewChange = (view: ProfileView) => {
    startTransition(() => {
      setProfileView(view);
    });
  };

  const showExploreIntro = exploreView === 'dashboard';
  const showDashboardContent = exploreView === 'dashboard';
  const showMapCard = true;
  const showListCard = exploreView === 'list' || (showDashboardContent && exploreContentPanel === 'places');
  const showPlanSpotlight = exploreView === 'plan' || (showDashboardContent && exploreContentPanel === 'spotlight');
  const keepMapMounted = activeTab === 'explore';
  const rewardViews: Array<{ id: RewardsView; label: string }> = [
    { id: 'overview', label: 'Resumen' },
    { id: 'store', label: 'Canjes' },
  ];
  const achievementViews: Array<{ id: AchievementsView; label: string }> = [
    { id: 'overview', label: 'Resumen' },
    { id: 'board', label: 'Logros' },
  ];
  const profileViews: Array<{ id: ProfileView; label: string }> = [
    { id: 'overview', label: 'Resumen' },
    { id: 'activity', label: 'Actividad' },
  ];
  const exploreViewCards: Array<{ id: ExploreView; label: string; caption: string; icon: typeof Compass }> = [
    { id: 'dashboard', label: 'Resumen', caption: 'Vista breve y modular', icon: Compass },
    { id: 'map', label: 'Mapa', caption: 'Enfoca puntos y recorridos', icon: MapPinned },
    { id: 'list', label: 'Lugares', caption: 'Lista compacta por tarjetas', icon: Landmark },
    { id: 'plan', label: 'Itinerario', caption: 'Próxima parada sugerida', icon: Map },
  ];
  const rewardsViewCards: Array<{ id: RewardsView; label: string; caption: string; icon: typeof Gift }> = [
    { id: 'overview', label: 'Resumen', caption: 'Saldo y panorama rápido', icon: Gift },
    { id: 'store', label: 'Canjes', caption: 'Premios y códigos guardados', icon: Trophy },
  ];
  const achievementsViewCards: Array<{ id: AchievementsView; label: string; caption: string; icon: typeof Trophy }> = [
    { id: 'overview', label: 'Resumen', caption: 'Progreso general', icon: Trophy },
    { id: 'board', label: 'Logros', caption: 'Tablero completo', icon: Compass },
  ];
  const profileViewCards: Array<{ id: ProfileView; label: string; caption: string; icon: typeof UserRound }> = [
    { id: 'overview', label: 'Resumen', caption: 'Datos principales', icon: UserRound },
    { id: 'activity', label: 'Actividad', caption: 'Movimientos recientes', icon: MapPinned },
  ];
  const sessionFirstName = session?.user?.name?.split(' ')[0] ?? 'Explorador';
  const topSummaryConfig = {
    explore: {
      eyebrow: 'Explorar activo',
      title: `Hola, ${sessionFirstName}`,
      description: `Sigue tu recorrido en ${currentCity?.name}, revisa el mapa y mantén visible tu progreso desde la parte superior.`,
      stats: [
        { value: currentCity?.name ?? 'Ciudad', label: 'Ciudad' },
        { value: `${visitedLocations.length}`, label: 'Visitas' },
        { value: `${streak}`, label: 'Racha' },
        { value: `${filteredLocations.length}`, label: 'Lugares' },
      ],
    },
    rewards: {
      eyebrow: 'Recompensas activas',
      title: `Saldo disponible: ${userPoints} pts`,
      description: `Consulta tus premios en ${currentCity?.name}, revisa códigos guardados y entra directo a los canjes disponibles.`,
      stats: [
        { value: `${userPoints}`, label: 'Puntos' },
        { value: `${cityRewards.length}`, label: 'Premios' },
        { value: `${redeemedRewards.length}`, label: 'Canjes' },
        { value: `${partners.length}`, label: 'Aliados' },
      ],
    },
    achievements: {
      eyebrow: 'Logros activos',
      title: `${unlockedAchievementsCount} logros desbloqueados`,
      description: `Revisa tu avance general, el porcentaje completado y las metas que todavía te faltan para seguir subiendo nivel.`,
      stats: [
        { value: `${achievementsProgress.toFixed(0)}%`, label: 'Progreso' },
        { value: `${unlockedAchievementsCount}`, label: 'Desbloqueados' },
        { value: `${totalAchievementsCount}`, label: 'Totales' },
        { value: `${Math.floor(userXP / 500) + 1}`, label: 'Nivel' },
      ],
    },
    profile: {
      eyebrow: 'Perfil activo',
      title: session?.user?.name ?? 'Explorador',
      description: `Consulta tus datos personales y la actividad reciente de tu cuenta sin bajar a otras secciones.`,
      stats: [
        { value: session?.user?.email?.split('@')[0] ?? 'Cuenta', label: 'Usuario' },
        { value: `${Math.floor(userXP / 500) + 1}`, label: 'Nivel' },
        { value: `${visitedLocations.length}`, label: 'Visitas' },
        { value: `${completedRoutes.length}`, label: 'Rutas' },
      ],
    },
  } as const;
  const currentTopSummary = topSummaryConfig[activeTab as keyof typeof topSummaryConfig] ?? topSummaryConfig.explore;

  return (
    <div className="relative min-h-screen overflow-hidden pb-20 md:pb-0">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.34),rgba(255,255,255,0.08)_18%,transparent_56%),radial-gradient(circle_at_14%_2%,rgba(255,255,255,0.72),transparent_18%),radial-gradient(circle_at_88%_10%,rgba(148,163,184,0.42),transparent_22%),radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.16),transparent_34%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.26] [background-image:linear-gradient(rgba(100,116,139,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(100,116,139,0.15)_1px,transparent_1px)] [background-size:96px_96px] [mask-image:linear-gradient(180deg,rgba(0,0,0,0.82),rgba(0,0,0,0.28)_58%,transparent)]" />
      <div className="pointer-events-none absolute inset-[5%_6%_10%_6%] rounded-[3rem] border border-white/30 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.34)] backdrop-blur-[2px]" />
      <div className="pointer-events-none absolute inset-[8%_10%_14%_10%] opacity-[0.2] [background-image:radial-gradient(circle_at_20%_35%,rgba(51,65,85,0.44)_0,rgba(51,65,85,0.44)_1px,transparent_1.5px),radial-gradient(circle_at_72%_58%,rgba(51,65,85,0.34)_0,rgba(51,65,85,0.34)_1px,transparent_1.5px),radial-gradient(circle_at_46%_74%,rgba(51,65,85,0.3)_0,rgba(51,65,85,0.3)_1px,transparent_1.5px),linear-gradient(118deg,transparent_0%,transparent_44%,rgba(51,65,85,0.24)_44.5%,transparent_45%,transparent_100%),linear-gradient(22deg,transparent_0%,transparent_51%,rgba(51,65,85,0.2)_51.4%,transparent_52%,transparent_100%),linear-gradient(90deg,transparent_0%,transparent_63%,rgba(51,65,85,0.16)_63.4%,transparent_64%,transparent_100%)]" />
      <div className="pointer-events-none absolute left-[-10rem] top-24 h-80 w-80 rounded-full bg-white/42 blur-3xl" />
      <div className="pointer-events-none absolute right-[-8rem] top-56 h-96 w-96 rounded-full bg-slate-300/35 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-[34rem] h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-white/18 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-12rem] left-[2%] h-[26rem] w-[26rem] rounded-full bg-slate-300/35 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-10rem] right-[8%] h-80 w-80 rounded-full bg-white/20 blur-3xl" />
      {/* Header con Navegación */}
      <header className="sticky top-0 z-50 border-b border-white/55 bg-white/62 shadow-[0_18px_35px_-30px_rgba(15,23,42,0.3)] backdrop-blur-xl">
        <div className="w-full px-[clamp(1rem,3vw,3.5rem)] py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-xl text-white shadow-lg shadow-slate-950/20">
                <MapPinned className="h-6 w-6" />
              </div>
              <div>
              <h1 className="bg-gradient-to-r from-slate-950 via-blue-700 to-violet-600 bg-clip-text text-2xl font-black tracking-tight text-transparent">
                Turismo GO
              </h1>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Explora Colombia</p>
              </div>
            </div>

            <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 shadow-sm backdrop-blur-sm xl:flex">
              <Compass className="h-4 w-4 text-blue-600" />
              Ruta gamificada por ciudades colombianas
            </div>

            <div className="flex items-center gap-3">
              {session ? (
                <>
                  <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-white/90 px-4 py-2 font-bold text-amber-600 shadow-sm backdrop-blur-sm">
                    <span>⭐</span>
                    <span>{userPoints} pts</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-violet-200 bg-slate-950 px-4 py-2 font-bold text-white shadow-sm">
                    <span>🏆</span>
                    <span>Nv. {Math.floor(userXP / 500) + 1}</span>
                  </div>
                </>
              ) : (
                <Button onClick={() => setAuthOpen(true)} className="h-11 rounded-2xl bg-slate-950 px-5 text-white font-semibold shadow-lg shadow-slate-950/15 hover:bg-slate-800">
                  Iniciar Sesión
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 w-full space-y-7 px-[clamp(1rem,3vw,3.5rem)] py-6">
        {/* Hero para usuarios sin sesión */}
        {!session && (
          <HeroSection onLogin={() => setAuthOpen(true)} />
        )}

        {session && (
          <Card className="overflow-hidden rounded-[30px] border border-white/60 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.22),_transparent_28%),linear-gradient(135deg,rgba(15,23,42,0.96),rgba(30,41,59,0.9)_52%,rgba(37,99,235,0.82)_100%)] p-6 text-white shadow-[0_28px_70px_-36px_rgba(15,23,42,0.72)]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/55">{currentTopSummary.eyebrow}</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">{currentTopSummary.title}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-white/72 md:text-base">
                  {currentTopSummary.description}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[560px]">
                {currentTopSummary.stats.map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/10 p-4 text-center backdrop-blur-sm">
                    <p className="truncate text-2xl font-black">{stat.value}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/60">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* Tabs Principales */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6 hidden w-full grid-cols-4 md:grid">
            <TabsTrigger value="explore" className="gap-2">
              <Compass className="h-4 w-4" /> Explorar
            </TabsTrigger>
            <TabsTrigger value="rewards" className="gap-2">
              <Gift className="h-4 w-4" /> Recompensas
            </TabsTrigger>
            <TabsTrigger value="achievements" className="gap-2">
              <Trophy className="h-4 w-4" /> Logros
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-2">
              <UserRound className="h-4 w-4" /> Perfil
            </TabsTrigger>
          </TabsList>

          {/* TAB: EXPLORAR */}
          <TabsContent value="explore" className="space-y-6">
            <Card className="rounded-[28px] border border-white/60 bg-white/78 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Explorar por secciones</p>
                  <h3 className="mt-1 text-xl font-black tracking-tight text-slate-950">Desglosa la experiencia sin recorrer toda la página</h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                  {exploreViewCards.map((view) => {
                    const ViewIcon = view.icon;

                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => handleExploreViewChange(view.id)}
                        className={`group rounded-[22px] border px-4 py-3 text-left transition-all ${
                          exploreView === view.id
                            ? 'border-slate-950 bg-slate-950 text-white shadow-[0_18px_38px_-28px_rgba(15,23,42,0.82)]'
                            : 'border-white/70 bg-white/84 text-slate-700 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${exploreView === view.id ? 'text-white/65' : 'text-slate-400'}`}>{view.label}</p>
                            <p className={`mt-2 text-sm font-semibold ${exploreView === view.id ? 'text-white' : 'text-slate-900'}`}>{view.caption}</p>
                          </div>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${exploreView === view.id ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
                            <ViewIcon className="h-4 w-4" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            {showExploreIntro && (
              <>
                <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
                  {[
                    { id: 'challenge' as ExploreIntroPanel, title: 'Desafío del día', detail: 'Activa el reto actual' },
                    { id: 'cities' as ExploreIntroPanel, title: 'Ciudades', detail: currentCity?.name ?? 'Selecciona destino' },
                    { id: 'city' as ExploreIntroPanel, title: 'Destino activo', detail: `${filteredLocations.length} lugares` },
                    { id: 'location' as ExploreIntroPanel, title: 'Ubicación', detail: userLocation ? 'GPS detectado' : 'Estado del GPS' },
                  ].map((panel) => (
                    <Card key={panel.id} className="rounded-[24px] border border-white/60 bg-white/80 p-4 shadow-[0_18px_40px_-34px_rgba(15,23,42,0.18)] backdrop-blur-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{panel.title}</p>
                          <p className="mt-2 text-sm font-semibold text-slate-900">{panel.detail}</p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleExploreIntroToggle(panel.id)}
                          className="h-10 rounded-2xl border-slate-200 bg-white px-3 text-slate-700 hover:bg-slate-50"
                        >
                          {exploreIntroPanelOpen === panel.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>

                <div ref={introPanelAnchorRef} />

                {exploreIntroPanelOpen === 'challenge' && (
                  <div className="animate-fade-in-up">
                    <DailyChallenge
                      visitedLocations={visitedLocations}
                      userPoints={userPoints}
                      onLogin={() => setAuthOpen(true)}
                      isLoggedIn={!!session}
                    />
                  </div>
                )}

                {exploreIntroPanelOpen === 'cities' && (
                  <Card className="animate-fade-in-up rounded-[28px] border border-white/60 bg-white/80 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.24em] text-slate-500"><MapPinned className="h-4 w-4" /> Selecciona una Ciudad</h3>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-4">
                      {cities.map(city => (
                        <button
                          key={city.id}
                          type="button"
                          onClick={() => handleCityChange(city.id)}
                          className={`relative h-28 overflow-hidden rounded-[22px] transition-all focus:outline-none lg:h-32 ${
                            selectedCity === city.id
                              ? 'ring-4 ring-blue-500 scale-105 shadow-lg'
                              : 'opacity-75 hover:opacity-100 hover:shadow-md'
                          }`}
                        >
                          <SmartImage
                            src={city.image}
                            alt={city.name}
                            label={city.name}
                            fallbackLabel={city.country}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                          {selectedCity === city.id && (
                            <div className="absolute inset-0 bg-blue-500/20" />
                          )}
                          <div className="absolute bottom-0 left-0 right-0 p-2 text-left">
                            <p className="text-white font-bold text-sm leading-tight">{city.name}</p>
                            <p className="text-white/75 text-xs">{city.totalLocations} lugares</p>
                          </div>
                          {selectedCity === city.id && (
                            <div className="absolute top-2 right-2">
                              <span className="bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">✓</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </Card>
                )}

                {exploreIntroPanelOpen === 'city' && (
                  <Card className="animate-fade-in-up overflow-hidden rounded-[30px] border-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.18),_transparent_30%),linear-gradient(135deg,#0f172a_0%,#2563eb_55%,#4f46e5_100%)] p-6 text-white shadow-[0_26px_70px_-36px_rgba(37,99,235,0.55)]">
                    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-100/80">Destino activo</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight md:text-4xl">{currentCity?.name}</h2>
                        <p className="mt-3 max-w-2xl text-base leading-7 text-blue-50/82">{currentCity?.description}</p>
                      </div>
                      <div className="grid grid-cols-3 gap-3 md:min-w-[340px]">
                        <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
                          <div className="text-2xl font-black">{filteredLocations.length}</div>
                          <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Lugares</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
                          <div className="text-2xl font-black">{visitedLocations.length}</div>
                          <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Visitados</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
                          <div className="text-2xl font-black">{cityRoutes.length}</div>
                          <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Rutas</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                )}

                {exploreIntroPanelOpen === 'location' && userLocation && (
                  <Card className="animate-fade-in-up overflow-hidden border-0 bg-gradient-to-r from-slate-950 via-blue-950 to-sky-900 text-white shadow-xl">
                    <div className="grid gap-5 p-5 md:grid-cols-[1.3fr_auto] md:items-center">
                      <div className="space-y-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl shadow-inner shadow-white/10">
                            📍
                          </div>
                          <div>
                            <p className="text-sm uppercase tracking-[0.24em] text-sky-200/80">Ubicación activa</p>
                            <h3 className="text-2xl font-bold">Tu ubicación detectada</h3>
                            <p className="mt-1 text-sm text-sky-100/80">
                              {nearestCity
                                ? `Más cerca de ${nearestCity.name}, ideal para ordenar lugares por distancia.`
                                : 'Usamos tu GPS para mostrar lugares cercanos y mejorar el check-in.'}
                            </p>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-2xl border border-white/10 bg-white/8 p-3 backdrop-blur-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-sky-200/70">Coordenadas</p>
                            <p className="mt-2 text-sm font-semibold text-white">
                              {userLocation.lat.toFixed(4)} / {userLocation.lng.toFixed(4)}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-white/10 bg-white/8 p-3 backdrop-blur-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-sky-200/70">Precisión</p>
                            <p className="mt-2 text-sm font-semibold text-white">
                              {userLocation.accuracy ? `± ${Math.round(userLocation.accuracy)} m` : 'GPS activo'}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-white/10 bg-white/8 p-3 backdrop-blur-sm">
                            <p className="text-xs uppercase tracking-[0.2em] text-sky-200/70">Actualizado</p>
                            <p className="mt-2 text-sm font-semibold text-white">
                              {locationUpdatedAt ?? 'Hace un momento'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 md:items-end">
                        {nearestCity && (
                          <Badge className="border border-white/15 bg-white/10 px-3 py-1 text-white hover:bg-white/10">
                            {nearestCity.name} · {nearestCity.country}
                          </Badge>
                        )}
                        <Button
                          variant={nearbyOnly ? 'secondary' : 'outline'}
                          size="sm"
                          onClick={() => setNearbyOnly(!nearbyOnly)}
                          className={nearbyOnly ? 'bg-white text-slate-950 hover:bg-slate-100' : 'border-white/20 bg-white/5 text-white hover:bg-white/10'}
                        >
                          {nearbyOnly ? '✓ Cerca de mí activado' : 'Mostrar lugares cerca de mí'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}

                {exploreIntroPanelOpen === 'location' && !userLocation && locationError && (
                  <Card className="animate-fade-in-up border-amber-200 bg-amber-50 p-4 text-amber-900">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">📡</span>
                      <div>
                        <p className="font-semibold">No pudimos usar tu ubicación</p>
                        <p className="text-sm text-amber-800/80">{locationError}</p>
                      </div>
                    </div>
                  </Card>
                )}
              </>
            )}

            <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)] 2xl:grid-cols-[340px_minmax(0,1fr)]">
              <div className="relative space-y-6 xl:sticky xl:top-28 xl:self-start">
                <div className="pointer-events-none absolute inset-x-[-1.25rem] top-6 bottom-6 -z-10 hidden rounded-[2rem] xl:block">
                  <div className="absolute inset-0 rounded-[2rem] border border-white/24 bg-[linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.04))] backdrop-blur-[1px]" />
                  <div className="absolute inset-0 rounded-[2rem] opacity-[0.24] [background-image:radial-gradient(circle_at_18%_16%,rgba(15,23,42,0.46)_0,rgba(15,23,42,0.46)_1px,transparent_1.6px),radial-gradient(circle_at_74%_42%,rgba(15,23,42,0.3)_0,rgba(15,23,42,0.3)_1px,transparent_1.7px),radial-gradient(circle_at_36%_78%,rgba(15,23,42,0.34)_0,rgba(15,23,42,0.34)_1px,transparent_1.7px),linear-gradient(112deg,transparent_0%,transparent_36%,rgba(15,23,42,0.22)_36.4%,transparent_37%,transparent_100%),linear-gradient(36deg,transparent_0%,transparent_52%,rgba(15,23,42,0.16)_52.3%,transparent_53%,transparent_100%),linear-gradient(88deg,transparent_0%,transparent_68%,rgba(15,23,42,0.18)_68.3%,transparent_69%,transparent_100%)]" />
                  <div className="absolute left-[-3rem] top-16 h-32 w-32 rounded-full bg-white/24 blur-3xl" />
                  <div className="absolute right-[-2rem] top-1/3 h-40 w-40 rounded-full bg-slate-300/24 blur-3xl" />
                  <div className="absolute bottom-10 left-8 h-28 w-28 rounded-full bg-white/18 blur-3xl" />
                </div>
                <Card className="overflow-hidden rounded-[28px] border border-white/60 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(30,41,59,0.9)_54%,rgba(37,99,235,0.82)_100%)] p-5 text-white shadow-[0_30px_80px_-42px_rgba(15,23,42,0.8)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/55">Guía rápida</p>
                  <h3 className="mt-2 text-2xl font-black tracking-tight">Explora sin cargar la pantalla</h3>
                  <p className="mt-3 text-sm leading-6 text-white/72">Usa resumen para decidir, mapa para enfocar y lugares para actuar. Cada bloque se abre solo cuando lo pulsas.</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
                      <p className="text-lg font-black">{filteredLocations.length}</p>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Paradas</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
                      <p className="text-lg font-black">{visitedLocations.length}</p>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Vistas</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-sm">
                      <p className="text-lg font-black">{cityRoutes.length}</p>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Rutas</p>
                    </div>
                  </div>
                </Card>
                <Card className="h-fit rounded-[28px] border border-white/55 bg-white/72 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-md">
                  <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.24em] text-slate-500">
                    <Filter className="h-4 w-4" /> Panel de Exploración
                  </div>
                  <div className="mt-4 rounded-[24px] bg-slate-950 p-4 text-white shadow-[0_24px_50px_-36px_rgba(15,23,42,0.8)]">
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Filtro activo</p>
                    <div className="mt-3 flex items-center gap-3">
                      <selectedCategoryMeta.icon className="h-5 w-5 text-blue-300" />
                      <div>
                        <p className="font-bold">{selectedCategoryMeta.name}</p>
                        <p className="text-sm text-slate-400">{currentCity?.name} · {filteredLocations.length} resultados</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                    <div className="rounded-[22px] border border-slate-200/80 bg-white/88 p-4 backdrop-blur-sm">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Ciudad activa</p>
                      <p className="mt-2 text-lg font-black text-slate-900">{currentCity?.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{currentCity?.country}</p>
                    </div>
                    <div className="rounded-[22px] border border-slate-200/80 bg-white/88 p-4 backdrop-blur-sm">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Modo de cercanía</p>
                      <p className="mt-2 text-lg font-black text-slate-900">{nearbyOnly ? 'Activo' : 'Global'}</p>
                      <p className="mt-1 text-sm text-slate-500">{nearbyOnly ? 'Solo lugares a 5 km' : 'Mostrando todos los lugares'}</p>
                    </div>
                    <div className="rounded-[22px] border border-slate-200/80 bg-white/88 p-4 backdrop-blur-sm">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">GPS</p>
                      <div className="mt-2 flex items-center gap-2 text-slate-900">
                        <LocateFixed className="h-4 w-4 text-blue-600" />
                        <span className="font-black">{userLocation ? 'Detectado' : 'No disponible'}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">{userLocation ? 'Ordenando por distancia cuando aplica.' : 'Activa la ubicación para mejorar la experiencia.'}</p>
                    </div>
                  </div>

                  <div className="mt-5 rounded-[24px] border border-slate-200/80 bg-white/88 p-4 backdrop-blur-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Categorías</p>
                    <div className="mt-3 flex flex-wrap gap-2 xl:flex-col">
                      {categories.map(cat => {
                        const CategoryIcon = cat.icon;
                        return (
                          <Button
                            key={cat.id}
                            variant={selectedCategory === cat.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedCategory(cat.id)}
                            className={selectedCategory === cat.id ? 'justify-start rounded-full bg-slate-950 px-4 text-white hover:bg-slate-800 xl:w-full' : 'justify-start rounded-full border-slate-200 bg-white/90 text-slate-600 hover:border-slate-300 hover:bg-slate-50 xl:w-full'}
                          >
                            <CategoryIcon className="h-4 w-4" /> {cat.name}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </Card>

              </div>

              <div className="space-y-6">
              {showDashboardContent && (
                <div className="grid gap-4 lg:grid-cols-3">
                  {[
                    { id: 'spotlight' as ExploreContentPanel, title: 'Próxima parada', detail: nextRecommendedStop?.name ?? 'Sin recomendación' },
                    { id: 'map' as ExploreContentPanel, title: 'Mapa', detail: `${filteredLocations.length} puntos` },
                    { id: 'places' as ExploreContentPanel, title: 'Lugares', detail: `${filteredLocations.length} disponibles` },
                  ].map((panel) => (
                    <Card key={panel.id} className="rounded-[24px] border border-white/60 bg-white/82 p-4 shadow-[0_18px_40px_-34px_rgba(15,23,42,0.18)] backdrop-blur-sm">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{panel.title}</p>
                          <p className="mt-2 text-sm font-semibold text-slate-900">{panel.detail}</p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleExploreContentToggle(panel.id)}
                          className={`h-10 rounded-2xl border-slate-200 px-3 ${exploreContentPanel === panel.id ? 'bg-slate-950 text-white hover:bg-slate-800' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
                        >
                          {exploreContentPanel === panel.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              <div ref={contentPanelAnchorRef} />

              {showDashboardContent && !exploreContentPanel && (
                <Card className="animate-fade-in-up overflow-hidden rounded-[30px] border border-white/60 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.26),_transparent_28%),linear-gradient(135deg,rgba(15,23,42,0.94),rgba(30,41,59,0.88)_58%,rgba(71,85,105,0.82)_100%)] p-6 text-white shadow-[0_28px_70px_-40px_rgba(15,23,42,0.72)]">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-2xl">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/55">Panel listo</p>
                      <h3 className="mt-2 text-2xl font-black tracking-tight">Pulsa una sección para desplegar contenido</h3>
                      <p className="mt-3 text-sm leading-6 text-white/72">Mantuvimos este lado limpio para evitar bloques largos. Puedes abrir mapa, lugares o próxima parada solo cuando lo necesites.</p>
                    </div>
                    <div className="grid grid-cols-3 gap-3 lg:min-w-[320px]">
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
                        <p className="text-lg font-black">{filteredLocations.length}</p>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Lugares</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
                        <p className="text-lg font-black">{nextRecommendedStop ? nextRecommendedStop.points : 0}</p>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Puntos</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/10 p-3 text-center backdrop-blur-sm">
                        <p className="text-lg font-black">{nearbyOnly ? '5km' : 'Full'}</p>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">Alcance</p>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {showPlanSpotlight && nextRecommendedStop && (
                <Card className="animate-fade-in-up rounded-[28px] border border-white/60 bg-white/82 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900">
                        <Map className="h-5 w-5 text-blue-600" />
                        <span>Próxima parada sugerida</span>
                      </h3>
                      <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                        El plan cambia entre mañana, tarde y noche. Al pulsar una parada, el mapa se centrará automáticamente allí.
                      </p>
                    </div>
                    <Badge className="w-fit rounded-full bg-amber-500 px-3 py-1 text-white">{dayMoment === 'morning' ? 'Modo mañana' : dayMoment === 'afternoon' ? 'Modo tarde' : 'Modo noche'}</Badge>
                  </div>
                  <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-[24px] border border-slate-200 bg-slate-950 p-5 text-white">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Parada activa</p>
                      <h4 className="mt-2 text-2xl font-black tracking-tight">{nextRecommendedStop.name}</h4>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{nextRecommendedStop.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Badge className="bg-white/10 text-white hover:bg-white/10">{nextRecommendedStop.category}</Badge>
                        <Badge className="bg-white/10 text-white hover:bg-white/10">+{nextRecommendedStop.points} pts</Badge>
                      </div>
                      <Button
                        type="button"
                        onClick={() => handleItineraryFocus(nextRecommendedStop)}
                        className="mt-5 rounded-2xl bg-white text-slate-950 hover:bg-slate-100"
                      >
                        Ver esta parada en el mapa
                      </Button>
                    </div>
                    <div className="relative min-h-[280px] overflow-hidden rounded-[24px] border border-slate-200 bg-white/90">
                      <SmartImage
                        src={nextRecommendedStop.image}
                        alt={nextRecommendedStop.name}
                        label={nextRecommendedStop.name}
                        fallbackLabel={nextRecommendedStop.category}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/5 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <p className="text-xs uppercase tracking-[0.18em] text-white/70">Recomendación editorial</p>
                        <p className="mt-1 text-lg font-black">{nextRecommendedStop.name}</p>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {keepMapMounted && (
                <div>
                  <Card className="rounded-[28px] border border-white/60 bg-white/80 p-4 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm xl:p-4">
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="flex items-center gap-2 text-base font-black tracking-tight text-slate-900 xl:text-lg">
                          <MapPinned className="h-4 w-4 text-blue-600 xl:h-5 xl:w-5" />
                          <span>Mapa de Lugares Turísticos</span>
                        </h3>
                        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 xl:text-sm xl:leading-6">
                          Haz clic en los marcadores para hacer check-in y ganar puntos.
                          {userLocation && ' El círculo azul muestra un radio de 5km desde tu ubicación.'}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 xl:gap-2">
                        {nextRecommendedStop && (
                          <Badge className="w-fit rounded-full bg-amber-500 px-2.5 py-1 text-[11px] text-white xl:px-3">Siguiente: {nextRecommendedStop.name}</Badge>
                        )}
                        <Badge className="w-fit rounded-full bg-slate-950 px-2.5 py-1 text-[11px] text-white xl:px-3">{filteredLocations.length} puntos del mapa</Badge>
                      </div>
                    </div>
                    <MapComponent 
                      locations={deferredFilteredLocations}
                      onLocationSelect={handleLocationSelect}
                      userLocation={userLocation}
                      focusedLocation={deferredFocusedLocation}
                      highlightedLocationId={deferredHighlightedLocationId}
                      isVisible={showMapCard}
                    />
                  </Card>
                </div>
              )}

              {showListCard && (
              <Card className="animate-fade-in-up rounded-[28px] border border-white/60 bg-white/82 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                 <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-slate-900">
                      📍 Lugares Turísticos
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">Explora la lista, filtra por categoría y abre el detalle de cada lugar.</p>
                  </div>
                  <Badge className="w-fit rounded-full bg-slate-950 px-3 py-1 text-white">{filteredLocations.length} lugares</Badge>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <Badge className="rounded-full bg-slate-950 text-white">{selectedCategoryMeta.name}</Badge>
                  <p className="text-sm text-slate-500">La lista usa scroll interno en desktop para que el mapa siga visible.</p>
                </div>

                <div className="space-y-3 xl:max-h-[920px] xl:overflow-y-auto xl:pr-2">
                {filteredLocations.map(location => {
                  const distance = userLocation
                    ? calculateDistance(
                        userLocation.lat,
                        userLocation.lng,
                        location.coordinates.lat,
                        location.coordinates.lng
                      )
                    : null;

                  const isVisited = visitedLocations.includes(location.id);

                  return (
                    <div
                      key={location.id}
                      className={`rounded-[24px] border p-4 transition-all ${
                        nextRecommendedStop?.id === location.id
                          ? 'border-amber-300 bg-amber-50/90 shadow-[0_24px_50px_-34px_rgba(245,158,11,0.45)]'
                          : isVisited
                          ? 'border-emerald-200 bg-emerald-50/70 shadow-[0_18px_40px_-34px_rgba(16,185,129,0.6)]'
                          : 'bg-white/92 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_24px_50px_-34px_rgba(59,130,246,0.35)]'
                      }`}
                    >
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <div className="relative h-40 w-full overflow-hidden rounded-[20px] bg-gray-100 sm:h-24 sm:w-24 sm:flex-shrink-0">
                          <SmartImage
                            src={location.image}
                            alt={location.name}
                            label={location.name}
                            fallbackLabel={location.category}
                            fill
                            sizes="(max-width: 640px) 100vw, 96px"
                            className="h-full w-full object-cover"
                          />
                          {isVisited && (
                            <div className="absolute inset-0 bg-green-500/80 flex items-center justify-center">
                              <span className="text-white text-3xl">✓</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="mb-1 flex items-start justify-between gap-3">
                            <h4 className="text-lg font-bold tracking-tight text-slate-900">{location.name}</h4>
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              {nextRecommendedStop?.id === location.id && (
                                <Badge className="bg-amber-500 text-white">Siguiente parada</Badge>
                              )}
                              <Badge className={isVisited ? 'bg-emerald-500 text-white' : 'bg-blue-600 text-white'}>
                                {isVisited ? '✓ Visitado' : `+${location.points} pts`}
                              </Badge>
                            </div>
                          </div>
                          <p className="mb-3 text-sm leading-6 text-slate-500 line-clamp-2">
                            {location.description}
                          </p>
                          <div className="mb-3 flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="rounded-full border-slate-200 text-xs capitalize text-slate-600">
                              {location.category}
                            </Badge>
                            {distance !== null && (
                              <Badge variant="secondary" className="rounded-full bg-slate-100 text-xs text-slate-700">
                                📍 {distance.toFixed(1)} km
                              </Badge>
                            )}
                          </div>
                          <Button
                            onClick={() => {
                              setFocusedLocationId(location.id);
                              setExploreView('map');
                            }}
                            size="sm"
                            className={isVisited ? 'h-11 w-full rounded-2xl border-slate-200 text-slate-700 hover:bg-slate-50' : 'h-11 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800'}
                            variant={isVisited ? 'outline' : 'default'}
                          >
                            {isVisited ? 'Ver en el mapa' : 'Ir a esta parada'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>
              </Card>
              )}
              </div>
            </div>
          </TabsContent>

          {/* TAB: RECOMPENSAS */}
          <TabsContent value="rewards" className="space-y-6">
            <Card className="rounded-[28px] border border-white/60 bg-white/78 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Recompensas modulares</p>
                  <h3 className="mt-1 text-xl font-black tracking-tight text-slate-950">Consulta resumen o entra directo a tus canjes</h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {rewardsViewCards.map((view) => {
                    const ViewIcon = view.icon;

                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => handleRewardsViewChange(view.id)}
                        className={`rounded-[22px] border px-4 py-3 text-left transition-all ${
                          rewardsView === view.id
                            ? 'border-slate-950 bg-slate-950 text-white shadow-[0_18px_38px_-28px_rgba(15,23,42,0.82)]'
                            : 'border-white/70 bg-white/84 text-slate-700 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${rewardsView === view.id ? 'text-white/65' : 'text-slate-400'}`}>{view.label}</p>
                            <p className={`mt-2 text-sm font-semibold ${rewardsView === view.id ? 'text-white' : 'text-slate-900'}`}>{view.caption}</p>
                          </div>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${rewardsView === view.id ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
                            <ViewIcon className="h-4 w-4" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            {rewardsView === 'overview' && (
              <div className="animate-fade-in-up grid gap-6 lg:grid-cols-3">
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Puntos listos</p>
                  <p className="mt-2 text-4xl font-black tracking-tight text-slate-950">{userPoints}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Disponible para canjear en experiencias y descuentos aliados.</p>
                </Card>
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Premios en ciudad</p>
                  <p className="mt-2 text-4xl font-black tracking-tight text-slate-950">{cityRewards.length}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Opciones activas para {currentCity?.name} con foco en comercio local.</p>
                </Card>
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Canjes guardados</p>
                  <p className="mt-2 text-4xl font-black tracking-tight text-slate-950">{redeemedRewards.length}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">Tus códigos quedan apartados para no estirar la pantalla completa.</p>
                </Card>
              </div>
            )}

            {rewardsView === 'store' && (
              <div className="animate-fade-in-up">
                <RewardsStore
                  userPoints={userPoints}
                  cityId={selectedCity}
                  onRedeemReward={handleRedeemReward}
                  redeemedRewards={redeemedRewards}
                />
              </div>
            )}
          </TabsContent>

          {/* TAB: LOGROS */}
          <TabsContent value="achievements" className="space-y-6">
            <Card className="rounded-[28px] border border-white/60 bg-white/78 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Logros modulares</p>
                  <h3 className="mt-1 text-xl font-black tracking-tight text-slate-950">Revisa progreso o abre el tablero completo</h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {achievementsViewCards.map((view) => {
                    const ViewIcon = view.icon;

                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => handleAchievementsViewChange(view.id)}
                        className={`rounded-[22px] border px-4 py-3 text-left transition-all ${
                          achievementsView === view.id
                            ? 'border-slate-950 bg-slate-950 text-white shadow-[0_18px_38px_-28px_rgba(15,23,42,0.82)]'
                            : 'border-white/70 bg-white/84 text-slate-700 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${achievementsView === view.id ? 'text-white/65' : 'text-slate-400'}`}>{view.label}</p>
                            <p className={`mt-2 text-sm font-semibold ${achievementsView === view.id ? 'text-white' : 'text-slate-900'}`}>{view.caption}</p>
                          </div>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${achievementsView === view.id ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
                            <ViewIcon className="h-4 w-4" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            {achievementsView === 'overview' && (
              <div className="animate-fade-in-up grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Progreso total</p>
                  <p className="mt-2 text-4xl font-black tracking-tight text-slate-950">{achievementsProgress.toFixed(0)}%</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{unlockedAchievementsCount} de {totalAchievementsCount} logros ya están desbloqueados.</p>
                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-slate-950 transition-all duration-500" style={{ width: `${achievementsProgress}%` }} />
                  </div>
                </Card>
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Últimos desbloqueados</p>
                  <div className="mt-4 space-y-3">
                    {userAchievementsObjects.slice(0, 3).map((achievement) => (
                      <div key={achievement.id} className="rounded-[20px] border border-slate-200 bg-white/90 p-4">
                        <div className="flex items-center gap-3">
                          <div className="text-3xl">{achievement.icon}</div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-slate-950">{achievement.name}</p>
                            <p className="truncate text-sm text-slate-500">+{achievement.points} pts</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {userAchievementsObjects.length === 0 && (
                      <p className="text-sm leading-6 text-slate-500">Aún no has desbloqueado logros. Usa el tablero completo para ver metas disponibles.</p>
                    )}
                  </div>
                </Card>
              </div>
            )}

            {achievementsView === 'board' && (
              <div className="animate-fade-in-up">
                <AchievementsDisplay
                  userAchievements={userAchievementsObjects}
                  userStats={userStats}
                />
              </div>
            )}
          </TabsContent>

          {/* TAB: PERFIL */}
          <TabsContent value="profile" className="space-y-6">
            {!session ? (
              <Card className="rounded-[28px] border border-white/60 bg-white/82 p-10 text-center shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm space-y-4">
                <p className="text-5xl">👤</p>
                <h3 className="text-xl font-bold">Inicia sesión para ver tu perfil</h3>
                <p className="text-muted-foreground">Guarda tu progreso, logros y recompensas con tu cuenta de Google.</p>
                <Button onClick={() => setAuthOpen(true)} className="rounded-2xl bg-slate-950 text-white hover:bg-slate-800" size="lg">
                  Iniciar Sesión con Google
                </Button>
              </Card>
            ) : (
              <>
            <Card className="rounded-[28px] border border-white/60 bg-white/78 p-5 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">Perfil modular</p>
                  <h3 className="mt-1 text-xl font-black tracking-tight text-slate-950">Alterna entre resumen personal y actividad reciente</h3>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {profileViewCards.map((view) => {
                    const ViewIcon = view.icon;

                    return (
                      <button
                        key={view.id}
                        type="button"
                        onClick={() => handleProfileViewChange(view.id)}
                        className={`rounded-[22px] border px-4 py-3 text-left transition-all ${
                          profileView === view.id
                            ? 'border-slate-950 bg-slate-950 text-white shadow-[0_18px_38px_-28px_rgba(15,23,42,0.82)]'
                            : 'border-white/70 bg-white/84 text-slate-700 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${profileView === view.id ? 'text-white/65' : 'text-slate-400'}`}>{view.label}</p>
                            <p className={`mt-2 text-sm font-semibold ${profileView === view.id ? 'text-white' : 'text-slate-900'}`}>{view.caption}</p>
                          </div>
                          <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${profileView === view.id ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
                            <ViewIcon className="h-4 w-4" />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            <div className="animate-fade-in-up">
              <UserProfileHeader
                userName={session.user?.name ?? 'Explorador'}
                userImage={session.user?.image}
                userXP={userXP}
                totalPoints={userXP}
                availablePoints={userPoints}
                streak={streak}
                visitedLocations={visitedLocations.length}
                completedRoutes={completedRoutes.length}
              />
            </div>

            {profileView === 'overview' ? (
              <div className="animate-fade-in-up grid gap-6 lg:grid-cols-3">
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                  <h3 className="text-xl font-black tracking-tight">Estadísticas</h3>
                  <div className="mt-4 grid gap-4">
                    <div className="rounded-[22px] bg-gradient-to-br from-blue-50 to-blue-100 p-5 text-center">
                      <div className="text-3xl font-black text-blue-600">{visitedLocations.length}</div>
                      <p className="mt-1 text-sm text-muted-foreground">Lugares Visitados</p>
                    </div>
                    <div className="rounded-[22px] bg-gradient-to-br from-purple-50 to-purple-100 p-5 text-center">
                      <div className="text-3xl font-black text-purple-600">{userXP}</div>
                      <p className="mt-1 text-sm text-muted-foreground">Total XP</p>
                    </div>
                    <div className="rounded-[22px] bg-gradient-to-br from-amber-50 to-amber-100 p-5 text-center">
                      <div className="text-3xl font-black text-amber-600">{userPoints}</div>
                      <p className="mt-1 text-sm text-muted-foreground">Puntos Disponibles</p>
                    </div>
                  </div>
                </Card>
                <Card className="rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm lg:col-span-2">
                  <h3 className="text-xl font-black tracking-tight">Resumen rápido</h3>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-[22px] border border-slate-200 bg-white/90 p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Racha</p>
                      <p className="mt-2 text-3xl font-black text-slate-950">{streak}</p>
                    </div>
                    <div className="rounded-[22px] border border-slate-200 bg-white/90 p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Rutas</p>
                      <p className="mt-2 text-3xl font-black text-slate-950">{completedRoutes.length}</p>
                    </div>
                    <div className="rounded-[22px] border border-slate-200 bg-white/90 p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Logros</p>
                      <p className="mt-2 text-3xl font-black text-slate-950">{unlockedAchievementsCount}</p>
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="animate-fade-in-up rounded-[28px] border border-white/60 bg-white/82 p-6 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.45)] backdrop-blur-sm">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="text-xl font-black tracking-tight">Actividad Reciente</h3>
                  <Badge className="w-fit rounded-full bg-slate-950 text-white">{visitedLocations.length} registros</Badge>
                </div>
                {visitedLocations.length > 0 ? (
                  <div className="grid gap-3 xl:max-h-[720px] xl:grid-cols-2 xl:overflow-y-auto xl:pr-2 2xl:grid-cols-1">
                    {visitedLocations.map((locationId) => {
                      const location = locations.find(l => l.id === locationId);
                      if (!location) return null;
                      
                      return (
                        <div key={locationId} className="flex items-center gap-3 rounded-[22px] bg-slate-50 p-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white font-bold">
                            ✓
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-slate-900">{location.name}</p>
                            <p className="text-xs text-muted-foreground">Check-in completado</p>
                          </div>
                          <Badge className="bg-slate-950 text-white">+{location.points} pts</Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center text-muted-foreground">
                    <p className="mb-2 text-4xl">🎒</p>
                    <p>Aún no has visitado ningún lugar</p>
                    <p className="mt-1 text-sm">¡Comienza tu aventura ahora!</p>
                  </div>
                )}
              </Card>
            )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Navegación inferior móvil */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        userPoints={userPoints}
      />

      {/* Modal de Autenticación */}
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />

      {/* Modal de Check-in */}
      {selectedLocation && (
        <CheckInModal
          isOpen={checkInModalOpen}
          onClose={() => {
            setCheckInModalOpen(false);
            setSelectedLocation(null);
          }}
          location={selectedLocation}
          userLocation={userLocation}
          onCheckIn={handleCheckIn}
        />
      )}
    </div>
  );
}
