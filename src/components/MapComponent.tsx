'use client';

import { memo } from 'react';
import { Location } from '@/lib/data/locations';
import dynamic from 'next/dynamic';

interface MapComponentProps {
  locations: Location[];
  onLocationSelect: (location: Location) => void;
  userLocation?: { lat: number; lng: number } | null;
  focusedLocation?: Location | null;
  highlightedLocationId?: string | null;
  isVisible?: boolean;
}

// Dynamically import the actual map to avoid SSR issues
const DynamicMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] bg-gradient-to-br from-blue-100 to-indigo-200 rounded-xl flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin text-4xl mb-2">🗺️</div>
        <p className="text-blue-600 font-semibold">Cargando mapa...</p>
      </div>
    </div>
  )
});

function MapComponentBase({ locations, onLocationSelect, userLocation, focusedLocation, highlightedLocationId, isVisible = true }: MapComponentProps) {
  return (
    <div className="h-[360px] w-full overflow-hidden rounded-[24px] bg-slate-100 shadow-lg sm:h-[460px] lg:h-[58vh] lg:min-h-[520px] xl:h-[68vh] xl:min-h-[640px] xl:max-h-[780px]">
      <DynamicMap 
        locations={locations} 
        onLocationSelect={onLocationSelect}
        userLocation={userLocation}
        focusedLocation={focusedLocation}
        highlightedLocationId={highlightedLocationId}
        isVisible={isVisible}
      />
    </div>
  );
}

export const MapComponent = memo(MapComponentBase);
