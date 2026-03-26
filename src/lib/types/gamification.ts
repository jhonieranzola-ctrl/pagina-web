// Sistema de Gamificación Completo

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  condition: {
    type: 'visits' | 'routes' | 'time' | 'category' | 'streak' | 'social';
    target: number;
    categoryId?: string;
  };
  unlocked: boolean;
  unlockedAt?: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Mission {
  id: string;
  locationId: string;
  type: 'trivia' | 'photo' | 'challenge' | 'scavenger';
  title: string;
  description: string;
  question?: string;
  answers?: string[];
  correctAnswer?: number;
  points: number;
  completed: boolean;
  expiresAt?: Date;
  hint?: string;
}

export interface UserLevel {
  level: number;
  currentXP: number;
  xpToNextLevel: number;
  title: string;
  perks: string[];
}

export interface CheckIn {
  id: string;
  locationId: string;
  userId: string;
  timestamp: Date;
  coordinates: { lat: number; lng: number };
  photoUrl?: string;
  verified: boolean;
  pointsEarned: number;
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'discount' | 'freeEntry' | 'experience' | 'merchandise';
  pointsCost: number;
  partnerId: string;
  partnerName: string;
  discount?: string;
  cityId: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  expiresInDays: number;
  termsAndConditions: string;
  maxRedemptions: number;
  currentRedemptions: number;
  available: boolean;
}

export interface RedeemedReward {
  id: string;
  rewardId: string;
  userId: string;
  redeemedAt: Date;
  qrCode: string;
  used: boolean;
  usedAt?: Date;
  expiresAt: Date;
}

export interface Partner {
  id: string;
  name: string;
  type: 'restaurant' | 'museum' | 'hotel' | 'shop' | 'tour' | 'transport';
  description: string;
  address: string;
  cityId: string;
  coordinates: { lat: number; lng: number };
  image: string;
  rating: number;
  verified: boolean;
  rewards: string[]; // IDs de rewards
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  level: UserLevel;
  totalPoints: number;
  availablePoints: number;
  visitedLocations: string[];
  completedRoutes: string[];
  achievements: Achievement[];
  checkIns: CheckIn[];
  redeemedRewards: RedeemedReward[];
  streak: number; // días consecutivos
  lastCheckIn?: Date;
  rank: number;
  joinedAt: Date;
}

export interface Leaderboard {
  period: 'week' | 'month' | 'allTime';
  cityId?: string;
  entries: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  userName: string;
  avatar?: string;
  points: number;
  level: number;
  visitsCount: number;
}

// Niveles del sistema
export const LEVELS: { [key: number]: { title: string; xpRequired: number; perks: string[] } } = {
  1: { title: 'Turista Novato', xpRequired: 0, perks: [] },
  2: { title: 'Explorador Curioso', xpRequired: 500, perks: ['5% descuento extra'] },
  3: { title: 'Viajero Frecuente', xpRequired: 1200, perks: ['10% descuento extra', 'Acceso a rutas exclusivas'] },
  4: { title: 'Guía Local', xpRequired: 2500, perks: ['15% descuento extra', 'Recompensas premium'] },
  5: { title: 'Maestro Explorador', xpRequired: 5000, perks: ['20% descuento extra', 'Eventos VIP', 'Badge especial'] },
  6: { title: 'Leyenda Viajera', xpRequired: 10000, perks: ['25% descuento extra', 'Acceso exclusivo', 'Prioridad en sorteos'] }
};

// Calcular nivel basado en XP
export function calculateLevel(xp: number): UserLevel {
  let level = 1;
  let currentLevelXP = 0;
  
  for (const [lvl, data] of Object.entries(LEVELS)) {
    const levelNum = parseInt(lvl);
    if (xp >= data.xpRequired) {
      level = levelNum;
      currentLevelXP = data.xpRequired;
    } else {
      break;
    }
  }
  
  const nextLevel = level + 1;
  const nextLevelData = LEVELS[nextLevel];
  const xpToNextLevel = nextLevelData ? nextLevelData.xpRequired - xp : 0;
  
  return {
    level,
    currentXP: xp - currentLevelXP,
    xpToNextLevel,
    title: LEVELS[level].title,
    perks: LEVELS[level].perks
  };
}

// Verificar si el usuario está cerca de una ubicación
export function isNearLocation(
  userLat: number, 
  userLng: number, 
  locationLat: number, 
  locationLng: number,
  radiusInMeters: number = 100
): boolean {
  const R = 6371e3; // Radio de la Tierra en metros
  const φ1 = userLat * Math.PI / 180;
  const φ2 = locationLat * Math.PI / 180;
  const Δφ = (locationLat - userLat) * Math.PI / 180;
  const Δλ = (locationLng - userLng) * Math.PI / 180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  const distance = R * c;
  return distance <= radiusInMeters;
}

// Generar código QR único
export function generateQRCode(rewardId: string, userId: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 15);
  return `TURISMO-${rewardId}-${userId}-${timestamp}-${random}`.toUpperCase();
}
