import { Location, Mission } from './locations';

// MEJORA 1: Múltiples Ciudades
export interface City {
  id: string;
  name: string;
  country: string;
  coordinates: { lat: number; lng: number };
  zoom: number;
  description: string;
  totalLocations: number;
  image: string;
}

export const cities: City[] = [
  {
    id: 'bogota',
    name: 'Bogotá',
    country: 'Colombia',
    coordinates: { lat: 4.6097, lng: -74.0817 },
    zoom: 13,
    description: 'Capital de Colombia, ciudad de contrastes entre lo moderno y lo colonial',
    totalLocations: 10,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Bogota_as_seen_from_Montserrat.jpg/800px-Bogota_as_seen_from_Montserrat.jpg'
  },
  {
    id: 'cartagena',
    name: 'Cartagena',
    country: 'Colombia',
    coordinates: { lat: 10.3910, lng: -75.4794 },
    zoom: 14,
    description: 'Ciudad amurallada, patrimonio de la humanidad con playas caribeñas',
    totalLocations: 15,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Cartagena2011-Skyline-Habour.jpg/800px-Cartagena2011-Skyline-Habour.jpg'
  },
  {
    id: 'medellin',
    name: 'Medellín',
    country: 'Colombia',
    coordinates: { lat: 6.2442, lng: -75.5812 },
    zoom: 13,
    description: 'Ciudad de la eterna primavera, innovación y transformación',
    totalLocations: 15,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Medellin_sightseeing.jpg/800px-Medellin_sightseeing.jpg'
  },
  {
    id: 'cali',
    name: 'Cali',
    country: 'Colombia',
    coordinates: { lat: 3.4516, lng: -76.5320 },
    zoom: 13,
    description: 'Capital mundial de la salsa, cultura y alegría',
    totalLocations: 10,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Cali-from-cristo-rey-2.jpg/800px-Cali-from-cristo-rey-2.jpg'
  }
];

// MEJORA 2: Rutas Temáticas
export interface Route {
  id: string;
  cityId: string;
  name: string;
  description: string;
  locations: string[]; // IDs de locations
  estimatedTime: string;
  distance: string;
  difficulty: 'easy' | 'medium' | 'hard';
  bonusPoints: number;
  icon: string;
  completed: boolean;
}

export const routes: Route[] = [
  // Bogotá Routes
  {
    id: 'r1',
    cityId: 'bogota',
    name: 'Ruta Colonial',
    description: 'Viaja al pasado colonial de Bogotá',
    locations: ['4', '2', '8'], // La Candelaria, Plaza Bolívar, Quinta de Bolívar
    estimatedTime: '4 horas',
    distance: '3.5 km',
    difficulty: 'easy',
    bonusPoints: 200,
    icon: '🏛️',
    completed: false
  },
  {
    id: 'r2',
    cityId: 'bogota',
    name: 'Ruta del Arte',
    description: 'Descubre los tesoros artísticos de la capital',
    locations: ['5', '3'], // Museo Botero, Museo del Oro
    estimatedTime: '5 horas',
    distance: '1.2 km',
    difficulty: 'easy',
    bonusPoints: 250,
    icon: '🎨',
    completed: false
  },
  {
    id: 'r3',
    cityId: 'bogota',
    name: 'Ruta de Miradores',
    description: 'Las mejores vistas de Bogotá desde las alturas',
    locations: ['1'], // Monserrate
    estimatedTime: '3 horas',
    distance: '2 km',
    difficulty: 'medium',
    bonusPoints: 150,
    icon: '🏔️',
    completed: false
  },
  {
    id: 'r4',
    cityId: 'bogota',
    name: 'Ruta Gastronómica',
    description: 'Sabores de Bogotá: de lo tradicional a lo moderno',
    locations: ['7', '10'], // Zona T, Usaquén
    estimatedTime: '6 horas',
    distance: '8 km',
    difficulty: 'easy',
    bonusPoints: 180,
    icon: '🍽️',
    completed: false
  }
];

// MEJORA 4: Recompensas y Comercios Aliados
export interface Reward {
  id: string;
  name: string;
  description: string;
  points: number;
  category: 'discount' | 'free' | 'experience';
  icon: string;
  cityId: string;
  partnerId?: string;
}

export const rewards: Reward[] = [
  {
    id: 'rew1',
    name: '10% Descuento en Restaurante',
    description: 'Válido en restaurantes aliados de la Zona T',
    points: 500,
    category: 'discount',
    icon: '🍽️',
    cityId: 'bogota',
    partnerId: '7'
  },
  {
    id: 'rew2',
    name: 'Entrada Gratis al Museo',
    description: 'Una entrada gratis al Museo del Oro',
    points: 1000,
    category: 'free',
    icon: '🎨',
    cityId: 'bogota',
    partnerId: '3'
  },
  {
    id: 'rew3',
    name: 'Tour Guiado Gratis',
    description: 'Tour privado por La Candelaria',
    points: 1500,
    category: 'experience',
    icon: '🎯',
    cityId: 'bogota',
    partnerId: '4'
  },
  {
    id: 'rew4',
    name: 'Experiencia Gastronómica Premium',
    description: 'Cena para 2 en restaurante de lujo',
    points: 3000,
    category: 'experience',
    icon: '✨',
    cityId: 'bogota',
    partnerId: '7'
  },
  {
    id: 'rew5',
    name: '15% Descuento en Hotel',
    description: 'Descuento en hoteles aliados',
    points: 800,
    category: 'discount',
    icon: '🏨',
    cityId: 'bogota'
  }
];

// Comercios Aliados (para mostrar en el mapa)
export interface Partner {
  id: string;
  name: string;
  type: 'restaurant' | 'hotel' | 'shop' | 'tour';
  discount: string;
  coordinates: { lat: number; lng: number };
  cityId: string;
  image: string;
}

export const partners: Partner[] = [
  {
    id: 'p1',
    name: 'Andrés Carne de Res',
    type: 'restaurant',
    discount: '15% descuento',
    coordinates: { lat: 4.6698, lng: -74.0547 },
    cityId: 'bogota',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&q=80'
  },
  {
    id: 'p2',
    name: 'Hotel de la Opera',
    type: 'hotel',
    discount: '20% descuento',
    coordinates: { lat: 4.5975, lng: -74.0745 },
    cityId: 'bogota',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&q=80'
  },
  {
    id: 'p3',
    name: 'Tours Bogotá',
    type: 'tour',
    discount: 'Tour gratis con 1500 pts',
    coordinates: { lat: 4.5964, lng: -74.0739 },
    cityId: 'bogota',
    image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&q=80'
  }
];

// MEJORA 3: Sistema de Geolocalización - Utilidades
export interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function isNearLocation(
  userLat: number,
  userLng: number,
  locationLat: number,
  locationLng: number,
  radiusKm: number = 0.1 // 100 metros por defecto
): boolean {
  const distance = calculateDistance(userLat, userLng, locationLat, locationLng);
  return distance <= radiusKm;
}
