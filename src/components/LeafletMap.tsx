'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import { Location } from '@/lib/data/locations';
import { Badge } from '@/components/ui/badge';
import L from 'leaflet';

// Fix para los iconos de Leaflet en Next.js
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Icono personalizado para lugares visitados
const visitedIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Icono para ubicación del usuario
const userIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface LeafletMapProps {
  locations: Location[];
  onLocationSelect: (location: Location) => void;
  userLocation?: { lat: number; lng: number } | null;
  focusedLocation?: Location | null;
  highlightedLocationId?: string | null;
  isVisible?: boolean;
}

function hasValidCoordinates(value: { lat: number; lng: number } | null | undefined): value is { lat: number; lng: number } {
  return Boolean(
    value
    && Number.isFinite(value.lat)
    && Number.isFinite(value.lng)
    && Math.abs(value.lat) <= 90
    && Math.abs(value.lng) <= 180
  );
}

// Componente para ajustar el centro del mapa
function MapViewportController({
  locations,
  focusedLocation,
  isVisible,
}: {
  locations: Location[];
  focusedLocation?: Location | null;
  isVisible?: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 180);

    return () => window.clearTimeout(timeoutId);
  }, [isVisible, map]);
  
  useEffect(() => {
    if (!isVisible) {
      return;
    }

    if (focusedLocation) {
      map.flyTo([focusedLocation.coordinates.lat, focusedLocation.coordinates.lng], 16, {
        duration: 0.8,
      });
      return;
    }

    if (locations.length > 0) {
      const bounds = L.latLngBounds(
        locations.map(loc => [loc.coordinates.lat, loc.coordinates.lng] as [number, number])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [focusedLocation, isVisible, locations, map]);
  
  return null;
}

// Emojis para categorías
const categoryEmojis: Record<string, string> = {
  viewpoint: '🏔️',
  historic: '🏰',
  museum: '🎨',
  park: '🌳',
  restaurant: '🍽️',
  monument: '🏛️'
};

export default function LeafletMap({ locations, onLocationSelect, userLocation, focusedLocation, highlightedLocationId, isVisible = true }: LeafletMapProps) {
  const markerRefs = useRef<Record<string, L.Marker | null>>({});
  const validLocations = locations.filter((location) => hasValidCoordinates(location.coordinates));
  const validFocusedLocation = focusedLocation && hasValidCoordinates(focusedLocation.coordinates) ? focusedLocation : null;
  const validUserLocation = hasValidCoordinates(userLocation ?? null) ? userLocation : null;

  // Calcular centro inicial
  const center: [number, number] = validLocations.length > 0 
    ? [validLocations[0].coordinates.lat, validLocations[0].coordinates.lng]
    : [4.6097, -74.0817]; // Bogotá por defecto

  useEffect(() => {
    if (!validFocusedLocation) {
      return;
    }

    const marker = markerRefs.current[validFocusedLocation.id];
    if (marker) {
      marker.openPopup();
    }
  }, [validFocusedLocation]);

  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={false}
      preferCanvas={true}
    >
      {/* Capa de mapa base - OpenStreetMap */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {/* Ajustar vista a todos los marcadores o a la parada seleccionada */}
      <MapViewportController locations={validLocations} focusedLocation={validFocusedLocation} isVisible={isVisible} />
      
      {/* Marcadores de ubicaciones turísticas */}
      {validLocations.map((location) => (
        <div key={location.id}>
          <Marker
            ref={(markerInstance) => {
              markerRefs.current[location.id] = markerInstance;
            }}
            position={[location.coordinates.lat, location.coordinates.lng]}
            icon={location.visited ? visitedIcon : icon}
            eventHandlers={{
              click: () => onLocationSelect(location)
            }}
          >
            <Popup className="custom-popup" maxWidth={300}>
              <div className="p-2">
                <div className="mb-2 flex items-start gap-2">
                  <span className="text-2xl">{categoryEmojis[location.category] || '📍'}</span>
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="font-bold text-sm">{location.name}</h3>
                      {highlightedLocationId === location.id && (
                        <Badge className="bg-amber-500 text-[10px] text-white hover:bg-amber-500">
                          Siguiente parada
                        </Badge>
                      )}
                    </div>
                    <Badge variant={location.visited ? "default" : "secondary"} className="text-xs">
                      +{location.points} puntos
                    </Badge>
                  </div>
                </div>
                <p className="mb-2 text-xs text-gray-600 line-clamp-3">
                  {location.description}
                </p>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-xs capitalize">
                    {location.category}
                  </Badge>
                  {location.visited && (
                    <Badge variant="default" className="text-xs bg-green-500">
                      ✓ Visitado
                    </Badge>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
          {highlightedLocationId === location.id && (
            <Circle
              center={[location.coordinates.lat, location.coordinates.lng]}
              radius={150}
              pathOptions={{
                color: '#f59e0b',
                fillColor: '#fbbf24',
                fillOpacity: 0.22,
                weight: 3,
              }}
            />
          )}
        </div>
      ))}

      {/* Marcador de ubicación del usuario */}
      {validUserLocation && (
        <>
          <Marker
            position={[validUserLocation.lat, validUserLocation.lng]}
            icon={userIcon}
          >
            <Popup>
              <div className="text-center">
                <p className="font-bold text-sm">📍 Tu ubicación</p>
                <p className="text-xs text-gray-600">
                  Lat: {validUserLocation.lat.toFixed(4)}<br />
                  Lng: {validUserLocation.lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>
          
          {/* Círculo de radio alrededor del usuario (5km) */}
          <Circle
            center={[validUserLocation.lat, validUserLocation.lng]}
            radius={5000}
            pathOptions={{
              color: '#3b82f6',
              fillColor: '#3b82f6',
              fillOpacity: 0.1,
              weight: 2,
              dashArray: '5, 10'
            }}
          />
        </>
      )}
    </MapContainer>
  );
}
