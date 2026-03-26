import { Location, Mission } from './locations';

// CARTAGENA
export const cartagenaLocations: Location[] = [
  {
    id: 'c1',
    name: 'Ciudad Amurallada',
    description: 'Fortaleza colonial del siglo XVI, Patrimonio de la Humanidad por UNESCO.',
    category: 'historic',
    coordinates: { lat: 10.4236, lng: -75.5478 },
    points: 120,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/City_walls_of_Cartagena_01.jpg/800px-City_walls_of_Cartagena_01.jpg',
    visited: false
  },
  {
    id: 'c2',
    name: 'Castillo San Felipe',
    description: 'La mayor fortificación española en América, construcción militar del siglo XVII.',
    category: 'monument',
    coordinates: { lat: 10.4234, lng: -75.5421 },
    points: 100,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/62_-_Carthag%C3%A8ne_-_D%C3%A9cembre_2008.jpg/800px-62_-_Carthag%C3%A8ne_-_D%C3%A9cembre_2008.jpg',
    visited: false
  },
  {
    id: 'c3',
    name: 'Getsemaní',
    description: 'Barrio bohemio con arte callejero vibrante, música y vida nocturna auténtica.',
    category: 'historic',
    coordinates: { lat: 10.4189, lng: -75.5442 },
    points: 90,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Graffiti_in_Getseman%C3%AD%2C_Cartagena_01.jpg/800px-Graffiti_in_Getseman%C3%AD%2C_Cartagena_01.jpg',
    visited: false
  },
  {
    id: 'c4',
    name: 'Islas del Rosario',
    description: 'Archipiélago paradisíaco con playas cristalinas y arrecifes de coral.',
    category: 'park',
    coordinates: { lat: 10.1765, lng: -75.7497 },
    points: 150,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Cocolise_Isla_Resort%2C_Islas_del_Rosario_%2823940100883%29.jpg/800px-Cocolise_Isla_Resort%2C_Islas_del_Rosario_%2823940100883%29.jpg',
    visited: false
  },
  {
    id: 'c5',
    name: 'Palacio de la Inquisición',
    description: 'Museo que narra la historia de la Inquisición española en Cartagena.',
    category: 'museum',
    coordinates: { lat: 10.4242, lng: -75.5497 },
    points: 110,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Palacio_de_la_Inquisici%C3%B3n%2C_Cartagena_01.jpg/800px-Palacio_de_la_Inquisici%C3%B3n%2C_Cartagena_01.jpg',
    visited: false
  }
];

// MEDELLÍN
export const medellinLocations: Location[] = [
  {
    id: 'm1',
    name: 'Comuna 13',
    description: 'Transformación urbana con escaleras eléctricas, arte callejero y resiliencia comunitaria.',
    category: 'historic',
    coordinates: { lat: 6.2447, lng: -75.5927 },
    points: 130,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Grafitti_-_Plaza_-_Comuna_13_-_Medell%C3%ADn_-_Colombia_2024.jpg/800px-Grafitti_-_Plaza_-_Comuna_13_-_Medell%C3%ADn_-_Colombia_2024.jpg',
    visited: false
  },
  {
    id: 'm2',
    name: 'Plaza Botero',
    description: '23 esculturas monumentales donadas por Fernando Botero al aire libre.',
    category: 'monument',
    coordinates: { lat: 6.2522, lng: -75.5664 },
    points: 100,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Medell%C3%ADn%2C_Plaza_Botero%2C_2023-07_CN-01.jpg/800px-Medell%C3%ADn%2C_Plaza_Botero%2C_2023-07_CN-01.jpg',
    visited: false
  },
  {
    id: 'm3',
    name: 'Parque Arví',
    description: 'Reserva natural de 16,000 hectáreas con senderos ecológicos y aire puro.',
    category: 'park',
    coordinates: { lat: 6.2846, lng: -75.4987 },
    points: 110,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Parque_ARVI.jpg/800px-Parque_ARVI.jpg',
    visited: false
  },
  {
    id: 'm4',
    name: 'Pueblito Paisa',
    description: 'Réplica de pueblo antioqueño tradicional en el Cerro Nutibara.',
    category: 'viewpoint',
    coordinates: { lat: 6.2359, lng: -75.5697 },
    points: 85,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Pueblito_Paisa.jpg/800px-Pueblito_Paisa.jpg',
    visited: false
  },
  {
    id: 'm5',
    name: 'Metrocable',
    description: 'Sistema de teleférico que conecta la ciudad con vistas espectaculares.',
    category: 'viewpoint',
    coordinates: { lat: 6.2646, lng: -75.5693 },
    points: 95,
    image: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Metrocablemed.jpg',
    visited: false
  }
];

// CALI
export const caliLocations: Location[] = [
  {
    id: 'ca1',
    name: 'Cristo Rey',
    description: 'Monumento icónico de 26 metros con vista panorámica de toda la ciudad.',
    category: 'viewpoint',
    coordinates: { lat: 3.4106, lng: -76.5544 },
    points: 100,
    image: 'https://upload.wikimedia.org/wikipedia/commons/e/ec/Cristo_Rey_Cali.jpg',
    visited: false
  },
  {
    id: 'ca2',
    name: 'Gato de Tejada',
    description: 'Escultura emblemática del artista Hernando Tejada, símbolo de Cali.',
    category: 'monument',
    coordinates: { lat: 3.4480, lng: -76.5322 },
    points: 80,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/El_Gato_del_R%C3%ADo_%28Cali%29.jpg/800px-El_Gato_del_R%C3%ADo_%28Cali%29.jpg',
    visited: false
  },
  {
    id: 'ca3',
    name: 'San Antonio',
    description: 'Barrio bohemio con iglesia colonial, galerías y cafés con encanto.',
    category: 'historic',
    coordinates: { lat: 3.4416, lng: -76.5396 },
    points: 90,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Looking_down_to_San_Antonio%2C_Cali%2C_Colombia.jpg/800px-Looking_down_to_San_Antonio%2C_Cali%2C_Colombia.jpg',
    visited: false
  },
  {
    id: 'ca4',
    name: 'Museo de la Salsa',
    description: 'Homenaje a la capital mundial de la salsa con historia y música.',
    category: 'museum',
    coordinates: { lat: 3.4516, lng: -76.5320 },
    points: 95,
    image: 'https://images.unsplash.com/photo-1547153760-18cc11b4b197?w=800&q=80',
    visited: false
  }
];

export function getLocationsByCity(cityId: string): Location[] {
  const allLocations = {
    cartagena: cartagenaLocations,
    medellin: medellinLocations,
    cali: caliLocations
  };
  return allLocations[cityId as keyof typeof allLocations] || [];
}
