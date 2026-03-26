import { Achievement, Mission } from '../types/gamification';

// LOGROS / ACHIEVEMENTS
export const achievements: Achievement[] = [
  // Logros Comunes
  {
    id: 'ach1',
    name: 'Primer Paso',
    description: 'Realiza tu primera visita a un lugar turístico',
    icon: '🎯',
    points: 50,
    condition: { type: 'visits', target: 1 },
    unlocked: false,
    rarity: 'common'
  },
  {
    id: 'ach2',
    name: 'Explorador Novato',
    description: 'Visita 5 lugares diferentes',
    icon: '🗺️',
    points: 150,
    condition: { type: 'visits', target: 5 },
    unlocked: false,
    rarity: 'common'
  },
  {
    id: 'ach3',
    name: 'Madrugador',
    description: 'Haz check-in antes de las 8:00 AM',
    icon: '🌅',
    points: 100,
    condition: { type: 'time', target: 8 },
    unlocked: false,
    rarity: 'common'
  },
  
  // Logros Raros
  {
    id: 'ach4',
    name: 'Coleccionista de Arte',
    description: 'Visita todos los museos en una ciudad',
    icon: '🎨',
    points: 300,
    condition: { type: 'category', target: 3, categoryId: 'museum' },
    unlocked: false,
    rarity: 'rare'
  },
  {
    id: 'ach5',
    name: 'Racha Imparable',
    description: 'Mantén una racha de 7 días consecutivos',
    icon: '🔥',
    points: 500,
    condition: { type: 'streak', target: 7 },
    unlocked: false,
    rarity: 'rare'
  },
  {
    id: 'ach6',
    name: 'Maestro de Rutas',
    description: 'Completa 3 rutas temáticas',
    icon: '🗺️',
    points: 400,
    condition: { type: 'routes', target: 3 },
    unlocked: false,
    rarity: 'rare'
  },
  
  // Logros Épicos
  {
    id: 'ach7',
    name: 'Gourmet Local',
    description: 'Visita 10 restaurantes tradicionales',
    icon: '🍽️',
    points: 600,
    condition: { type: 'category', target: 10, categoryId: 'restaurant' },
    unlocked: false,
    rarity: 'epic'
  },
  {
    id: 'ach8',
    name: 'Conquistador de Ciudades',
    description: 'Visita al menos 5 lugares en 3 ciudades diferentes',
    icon: '🏆',
    points: 800,
    condition: { type: 'visits', target: 15 },
    unlocked: false,
    rarity: 'epic'
  },
  {
    id: 'ach9',
    name: 'Noctámbulo Urbano',
    description: 'Haz 5 check-ins después de las 10:00 PM',
    icon: '🌙',
    points: 400,
    condition: { type: 'time', target: 22 },
    unlocked: false,
    rarity: 'epic'
  },
  
  // Logros Legendarios
  {
    id: 'ach10',
    name: 'Leyenda del Turismo',
    description: 'Visita 50 lugares en total',
    icon: '👑',
    points: 2000,
    condition: { type: 'visits', target: 50 },
    unlocked: false,
    rarity: 'legendary'
  },
  {
    id: 'ach11',
    name: 'Racha de Platino',
    description: 'Mantén una racha de 30 días consecutivos',
    icon: '💎',
    points: 1500,
    condition: { type: 'streak', target: 30 },
    unlocked: false,
    rarity: 'legendary'
  },
  {
    id: 'ach12',
    name: 'Influencer Viajero',
    description: 'Comparte 25 lugares en redes sociales',
    icon: '📱',
    points: 1000,
    condition: { type: 'social', target: 25 },
    unlocked: false,
    rarity: 'legendary'
  }
];

// MISIONES POR UBICACIÓN
export const missions: { [locationId: string]: Mission[] } = {
  '1': [ // Cerro de Monserrate
    {
      id: 'm1-1',
      locationId: '1',
      type: 'trivia',
      title: 'Historia de Monserrate',
      description: '¿Cuántos metros de altura tiene Monserrate?',
      question: '¿A qué altura sobre el nivel del mar se encuentra el santuario de Monserrate?',
      answers: ['2,800 metros', '3,152 metros', '3,500 metros', '2,600 metros'],
      correctAnswer: 1,
      points: 100,
      completed: false,
      hint: 'Es la altura más común citada para este emblemático cerro'
    },
    {
      id: 'm1-2',
      locationId: '1',
      type: 'photo',
      title: 'Captura la Vista',
      description: 'Toma una foto de la ciudad desde el mirador principal',
      points: 150,
      completed: false
    },
    {
      id: 'm1-3',
      locationId: '1',
      type: 'challenge',
      title: 'Sube a Pie',
      description: 'Sube caminando en lugar de usar teleférico o funicular',
      points: 300,
      completed: false,
      hint: 'Aproximadamente 2,450 escalones de pura aventura'
    }
  ],
  
  '2': [ // Plaza de Bolívar
    {
      id: 'm2-1',
      locationId: '2',
      type: 'trivia',
      title: 'Centro del Poder',
      description: 'Conoce la historia de la plaza principal',
      question: '¿Qué edificios importantes rodean la Plaza de Bolívar?',
      answers: [
        'Solo la Catedral',
        'Catedral, Capitolio, Palacio de Justicia y Casa de Nariño',
        'Museos y tiendas',
        'Hoteles y restaurantes'
      ],
      correctAnswer: 1,
      points: 80,
      completed: false
    },
    {
      id: 'm2-2',
      locationId: '2',
      type: 'challenge',
      title: 'Alimenta las Palomas',
      description: 'Toma una foto con las famosas palomas de la plaza',
      points: 50,
      completed: false
    }
  ],
  
  '3': [ // Museo del Oro
    {
      id: 'm3-1',
      locationId: '3',
      type: 'trivia',
      title: 'Tesoro Nacional',
      description: 'Aprende sobre la colección de oro',
      question: '¿Aproximadamente cuántas piezas de oro tiene el Museo del Oro?',
      answers: ['5,000', '15,000', '34,000', '50,000'],
      correctAnswer: 2,
      points: 120,
      completed: false,
      hint: 'Es la colección de orfebrería prehispánica más grande del mundo'
    },
    {
      id: 'm3-2',
      locationId: '3',
      type: 'scavenger',
      title: 'Busca la Balsa Muisca',
      description: 'Encuentra la famosa Balsa Muisca en el museo',
      points: 200,
      completed: false,
      hint: 'Está relacionada con la leyenda de El Dorado'
    }
  ]
};

// Función para obtener misiones de una ubicación
export function getMissionsForLocation(locationId: string): Mission[] {
  return missions[locationId] || [];
}

// Función para verificar si se desbloqueó un logro
export function checkAchievementUnlock(
  achievement: Achievement,
  userStats: {
    visits: number;
    completedRoutes: number;
    streak: number;
    categoryVisits: { [key: string]: number };
    socialShares: number;
  }
): boolean {
  const { condition } = achievement;
  
  switch (condition.type) {
    case 'visits':
      return userStats.visits >= condition.target;
    case 'routes':
      return userStats.completedRoutes >= condition.target;
    case 'streak':
      return userStats.streak >= condition.target;
    case 'category':
      if (condition.categoryId) {
        return (userStats.categoryVisits[condition.categoryId] || 0) >= condition.target;
      }
      return false;
    case 'social':
      return userStats.socialShares >= condition.target;
    default:
      return false;
  }
}
