export interface Location {
  id: string;
  name: string;
  description: string;
  category: 'monument' | 'museum' | 'park' | 'restaurant' | 'viewpoint' | 'historic';
  coordinates: {
    lat: number;
    lng: number;
  };
  points: number;
  image: string;
  visited: boolean;
}

export interface Mission {
  id: string;
  locationId: string;
  title: string;
  description: string;
  question: string;
  answers: string[];
  correctAnswer: number;
  points: number;
  completed: boolean;
}

export const bogotaLocations: Location[] = [
  {
    id: '1',
    name: 'Cerro de Monserrate',
    description: 'Emblemático cerro con santuario y vista panorámica de toda Bogotá desde 3,152 metros de altura.',
    category: 'viewpoint',
    coordinates: { lat: 4.6055, lng: -74.0565 },
    points: 100,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/2017_Bogot%C3%A1_Bas%C3%ADlica_del_Se%C3%B1or_Ca%C3%ADdo_de_Monserrate.jpg/800px-2017_Bogot%C3%A1_Bas%C3%ADlica_del_Se%C3%B1or_Ca%C3%ADdo_de_Monserrate.jpg',
    visited: false
  },
  {
    id: '2',
    name: 'Plaza de Bolívar',
    description: 'Corazón político e histórico de Colombia. Rodeada del Capitolio Nacional, la Catedral Primada y el Palacio de Justicia.',
    category: 'historic',
    coordinates: { lat: 4.5981, lng: -74.0758 },
    points: 80,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Plaza_de_Bol%C3%ADvar_desde_el_Museo_de_la_Independencia.JPG/800px-Plaza_de_Bol%C3%ADvar_desde_el_Museo_de_la_Independencia.JPG',
    visited: false
  },
  {
    id: '3',
    name: 'Museo del Oro',
    description: 'Uno de los museos más importantes del mundo con más de 55,000 piezas de oro y tumbaga de culturas precolombinas.',
    category: 'museum',
    coordinates: { lat: 4.6017, lng: -74.0723 },
    points: 120,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/BOG_04_2012_Museo_de_Oro_1273.JPG/800px-BOG_04_2012_Museo_de_Oro_1273.JPG',
    visited: false
  },
  {
    id: '4',
    name: 'La Candelaria',
    description: 'Barrio histórico colonial con calles empedradas, casas coloridas y arte callejero único.',
    category: 'historic',
    coordinates: { lat: 4.5964, lng: -74.0739 },
    points: 90,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/BOG_La_Candelaria_alta.JPG/800px-BOG_La_Candelaria_alta.JPG',
    visited: false
  },
  {
    id: '5',
    name: 'Museo Botero',
    description: 'Colección de arte donada por Fernando Botero, con obras propias y de artistas internacionales como Picasso y Monet.',
    category: 'museum',
    coordinates: { lat: 4.5972, lng: -74.0745 },
    points: 100,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Patio_Museo_Botero_Bogota.JPG/800px-Patio_Museo_Botero_Bogota.JPG',
    visited: false
  },
  {
    id: '6',
    name: 'Parque Simón Bolívar',
    description: 'El parque metropolitano más grande de Bogotá con 113 hectáreas. Perfecto para deportes y eventos masivos.',
    category: 'park',
    coordinates: { lat: 4.6559, lng: -74.0926 },
    points: 60,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Bogota-_Parque_Sim%C3%B3n_Bolivar.jpg/800px-Bogota-_Parque_Sim%C3%B3n_Bolivar.jpg',
    visited: false
  },
  {
    id: '7',
    name: 'Zona T',
    description: 'Centro gastronómico y comercial de Bogotá, con los mejores restaurantes, bares y tiendas de la ciudad.',
    category: 'restaurant',
    coordinates: { lat: 4.6698, lng: -74.0547 },
    points: 50,
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
    visited: false
  },
  {
    id: '8',
    name: 'Quinta de Bolívar',
    description: 'Casa museo donde vivió Simón Bolívar, rodeada de hermosos jardines y con objetos personales del Libertador.',
    category: 'museum',
    coordinates: { lat: 4.6030, lng: -74.0631 },
    points: 85,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Quinta_de_Bol%C3%ADvar_en_Bogot%C3%A1.jpg/800px-Quinta_de_Bol%C3%ADvar_en_Bogot%C3%A1.jpg',
    visited: false
  },
  {
    id: '9',
    name: 'Maloka',
    description: 'Centro interactivo de ciencia y tecnología con planetario y exposiciones para toda la familia.',
    category: 'museum',
    coordinates: { lat: 4.6686, lng: -74.1036 },
    points: 70,
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Maloka.jpg/800px-Maloka.jpg',
    visited: false
  },
  {
    id: '10',
    name: 'Usaquén',
    description: 'Pintoresco barrio colonial con mercado de pulgas dominical, galerías de arte y excelentes restaurantes.',
    category: 'historic',
    coordinates: { lat: 4.6948, lng: -74.0304 },
    points: 75,
    image: 'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?w=800&q=80',
    visited: false
  }
];
