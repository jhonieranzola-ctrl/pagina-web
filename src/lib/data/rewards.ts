import { Reward, Partner } from '../types/gamification';

// RECOMPENSAS CANJEABLES
export const rewardsData: Reward[] = [
  // Nivel Bronce (0-500 puntos)
  {
    id: 'rew1',
    name: '10% Descuento en Café',
    description: 'Disfruta un 10% de descuento en cualquier bebida',
    icon: '☕',
    category: 'discount',
    pointsCost: 100,
    partnerId: 'p1',
    partnerName: 'Café San Alberto',
    discount: '10%',
    cityId: 'bogota',
    tier: 'bronze',
    expiresInDays: 7,
    termsAndConditions: 'Válido en todas las sucursales. No acumulable con otras promociones.',
    maxRedemptions: 1000,
    currentRedemptions: 0,
    available: true
  },
  {
    id: 'rew2',
    name: '2x1 en Empanadas',
    description: 'Compra una empanada y lleva otra gratis',
    icon: '🥟',
    category: 'discount',
    pointsCost: 150,
    partnerId: 'p2',
    partnerName: 'Empanadas La 72',
    discount: '50%',
    cityId: 'bogota',
    tier: 'bronze',
    expiresInDays: 5,
    termsAndConditions: 'Del mismo tipo. Válido de lunes a viernes.',
    maxRedemptions: 500,
    currentRedemptions: 0,
    available: true
  },
  
  // Nivel Plata (501-2000 puntos)
  {
    id: 'rew3',
    name: 'Entrada Gratis - Museo Botero',
    description: 'Entrada gratuita al Museo Botero',
    icon: '🎨',
    category: 'freeEntry',
    pointsCost: 500,
    partnerId: 'p3',
    partnerName: 'Museo Botero',
    cityId: 'bogota',
    tier: 'silver',
    expiresInDays: 14,
    termsAndConditions: 'Válido para 1 persona. Presentar QR en taquilla.',
    maxRedemptions: 200,
    currentRedemptions: 0,
    available: true
  },
  {
    id: 'rew4',
    name: '30% Descuento en Almuerzo',
    description: 'Descuento en platos típicos colombianos',
    icon: '🍛',
    category: 'discount',
    pointsCost: 600,
    partnerId: 'p4',
    partnerName: 'Restaurante Andres Carne de Res',
    discount: '30%',
    cityId: 'bogota',
    tier: 'silver',
    expiresInDays: 10,
    termsAndConditions: 'Válido de lunes a jueves. Máximo 4 personas.',
    maxRedemptions: 300,
    currentRedemptions: 0,
    available: true
  },
  {
    id: 'rew5',
    name: 'Tour Graffiti Gratis',
    description: 'Tour guiado por los graffitis de la ciudad',
    icon: '🎨',
    category: 'experience',
    pointsCost: 800,
    partnerId: 'p5',
    partnerName: 'Bogotá Graffiti Tour',
    cityId: 'bogota',
    tier: 'silver',
    expiresInDays: 30,
    termsAndConditions: 'Reserva previa requerida. Tours disponibles sábados y domingos.',
    maxRedemptions: 100,
    currentRedemptions: 0,
    available: true
  },
  
  // Nivel Oro (2001-5000 puntos)
  {
    id: 'rew6',
    name: 'Cena para Dos - Zona T',
    description: 'Cena completa para dos personas en restaurante premium',
    icon: '🍷',
    category: 'experience',
    pointsCost: 2000,
    partnerId: 'p6',
    partnerName: 'Harry Sasson',
    cityId: 'bogota',
    tier: 'gold',
    expiresInDays: 21,
    termsAndConditions: 'Incluye entrada, plato fuerte y postre. Bebidas no incluidas.',
    maxRedemptions: 50,
    currentRedemptions: 0,
    available: true
  },
  {
    id: 'rew7',
    name: 'Tour VIP - Ciudad Perdida',
    description: 'Tour de 5 días a Ciudad Perdida con guía exclusivo',
    icon: '🏔️',
    category: 'experience',
    pointsCost: 5000,
    partnerId: 'p7',
    partnerName: 'Colombia Eco Adventures',
    cityId: 'bogota',
    tier: 'gold',
    expiresInDays: 60,
    termsAndConditions: 'Incluye transporte, alojamiento y comidas. Sujeto a disponibilidad.',
    maxRedemptions: 20,
    currentRedemptions: 0,
    available: true
  },
  
  // Nivel Platino (5001+ puntos)
  {
    id: 'rew8',
    name: 'Membresía Anual Museos',
    description: 'Acceso ilimitado a todos los museos por 1 año',
    icon: '🎫',
    category: 'experience',
    pointsCost: 8000,
    partnerId: 'p8',
    partnerName: 'Red de Museos de Bogotá',
    cityId: 'bogota',
    tier: 'platinum',
    expiresInDays: 15,
    termsAndConditions: 'Válido en 15 museos participantes. Incluye invitaciones a eventos especiales.',
    maxRedemptions: 10,
    currentRedemptions: 0,
    available: true
  },
  
  // Recompensas de Cartagena
  {
    id: 'rew9',
    name: '20% Dto. Tour Islas Rosario',
    description: 'Descuento en tour a las Islas del Rosario',
    icon: '🏝️',
    category: 'discount',
    pointsCost: 700,
    partnerId: 'p9',
    partnerName: 'Tours Cartagena',
    discount: '20%',
    cityId: 'cartagena',
    tier: 'silver',
    expiresInDays: 14,
    termsAndConditions: 'Incluye transporte y almuerzo. Reserva con 48h de anticipación.',
    maxRedemptions: 150,
    currentRedemptions: 0,
    available: true
  },
  {
    id: 'rew10',
    name: 'Coctel Gratis en Café del Mar',
    description: 'Un coctel de cortesía al atardecer',
    icon: '🍹',
    category: 'discount',
    pointsCost: 400,
    partnerId: 'p10',
    partnerName: 'Café del Mar',
    cityId: 'cartagena',
    tier: 'bronze',
    expiresInDays: 7,
    termsAndConditions: 'Válido de lunes a jueves entre 5pm y 7pm.',
    maxRedemptions: 200,
    currentRedemptions: 0,
    available: true
  }
];

// COMERCIOS ALIADOS
export const partnersData: Partner[] = [
  {
    id: 'p1',
    name: 'Café San Alberto',
    type: 'restaurant',
    description: 'Café de especialidad colombiano con los mejores granos del país',
    address: 'Calle 93 #13-24, Bogotá',
    cityId: 'bogota',
    coordinates: { lat: 4.6770, lng: -74.0495 },
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80',
    rating: 4.8,
    verified: true,
    rewards: ['rew1']
  },
  {
    id: 'p2',
    name: 'Empanadas La 72',
    type: 'restaurant',
    description: 'Las mejores empanadas tradicionales de Bogotá',
    address: 'Calle 72 #10-35, Bogotá',
    cityId: 'bogota',
    coordinates: { lat: 4.6533, lng: -74.0608 },
    image: 'https://images.unsplash.com/photo-1474564862106-1f23d10b9d72?w=800&q=80',
    rating: 4.6,
    verified: true,
    rewards: ['rew2']
  },
  {
    id: 'p3',
    name: 'Museo Botero',
    type: 'museum',
    description: 'Museo con obras de Fernando Botero y arte internacional',
    address: 'Calle 11 #4-41, La Candelaria, Bogotá',
    cityId: 'bogota',
    coordinates: { lat: 4.5974, lng: -74.0743 },
    image: 'https://images.unsplash.com/photo-1595433707802-6b2626ef1c91?w=800&q=80',
    rating: 4.9,
    verified: true,
    rewards: ['rew3']
  },
  {
    id: 'p4',
    name: 'Restaurante Andres Carne de Res',
    type: 'restaurant',
    description: 'Icónico restaurante colombiano con ambiente festivo',
    address: 'Calle 3 #11-56, Chía, Cundinamarca',
    cityId: 'bogota',
    coordinates: { lat: 4.8611, lng: -74.0589 },
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
    rating: 4.7,
    verified: true,
    rewards: ['rew4']
  },
  {
    id: 'p5',
    name: 'Bogotá Graffiti Tour',
    type: 'tour',
    description: 'Tours guiados por el arte urbano de Bogotá',
    address: 'Carrera 7 #18-36, La Candelaria, Bogotá',
    cityId: 'bogota',
    coordinates: { lat: 4.5974, lng: -74.0743 },
    image: 'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?w=800&q=80',
    rating: 5.0,
    verified: true,
    rewards: ['rew5']
  },
  {
    id: 'p9',
    name: 'Tours Cartagena',
    type: 'tour',
    description: 'Excursiones a islas y tours por Cartagena',
    address: 'Centro Histórico, Cartagena',
    cityId: 'cartagena',
    coordinates: { lat: 10.4236, lng: -75.5378 },
    image: 'https://images.unsplash.com/photo-1500759285222-a95626b934cb?w=800&q=80',
    rating: 4.8,
    verified: true,
    rewards: ['rew9']
  },
  {
    id: 'p10',
    name: 'Café del Mar',
    type: 'restaurant',
    description: 'Bar con vista al mar en las murallas de Cartagena',
    address: 'Baluarte de Santo Domingo, Cartagena',
    cityId: 'cartagena',
    coordinates: { lat: 10.4236, lng: -75.5501 },
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80',
    rating: 4.9,
    verified: true,
    rewards: ['rew10']
  }
];

// Funciones útiles
export function getRewardsByCity(cityId: string): Reward[] {
  return rewardsData.filter(r => r.cityId === cityId && r.available);
}

export function getRewardsByTier(tier: 'bronze' | 'silver' | 'gold' | 'platinum'): Reward[] {
  return rewardsData.filter(r => r.tier === tier && r.available);
}

export function getAvailableRewardsForPoints(points: number, cityId?: string): Reward[] {
  let rewards = rewardsData.filter(r => r.pointsCost <= points && r.available);
  if (cityId) {
    rewards = rewards.filter(r => r.cityId === cityId);
  }
  return rewards.sort((a, b) => a.pointsCost - b.pointsCost);
}

export function getPartnerById(partnerId: string): Partner | undefined {
  return partnersData.find(p => p.id === partnerId);
}
