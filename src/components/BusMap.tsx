// FILE: src/components/BusMap.tsx
// This component displays the map and the control buttons.

import React from 'react';
import StopSelector from './StopSelector';
import ETACard from './ETACard';
import { LocateFixed, Bus } from 'lucide-react';
import { BusRoute, BusLocation } from '../types/bus';
import { useMapLibre } from '../hooks/useMapLibre';
import 'maplibre-gl/dist/maplibre-gl.css';

interface BusMapProps {
  route: BusRoute;
  busLocation: BusLocation;
  selectedStopId: string | null;
  setSelectedStopId: (id: string) => void;
  eta: any;
  selectedStopName: string | null;
  className?: string;
}

const BusMap: React.FC<BusMapProps> = ({
  route,
  busLocation,
  selectedStopId,
  setSelectedStopId,
  eta,
  selectedStopName,
  className = '',
}) => {
  console.log('BusMap: Received props - busLocation:', busLocation);
  const { mapContainer, isMapLoaded, handleRelocate, handleLocateBus, apiKeyWarning } = useMapLibre({
    route,
    busLocation,
    selectedStopId,
  });
  // Show API key warning if present
  const showApiWarning = apiKeyWarning ? (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-2">
      <strong>Warning:</strong> {apiKeyWarning}
    </div>
  ) : null;

  // Removed bus not snapped warning

  return (
  <div className={`bg-white dark:bg-gray-900 rounded-lg shadow-md overflow-hidden ${className} p-2 sm:p-4`}>
      {showApiWarning}
  <div className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800 px-2 py-2 sm:px-4 sm:py-3 border-b border-gray-200 dark:border-gray-800">
        {/* Header content... */}
      </div>
      <div className="relative">
        <div
          ref={mapContainer}
          className="w-full h-72 sm:h-96 md:h-[500px] relative rounded-lg"
          style={{ minHeight: '280px' }}
        />
        {/* Map Control Buttons */}
        <div className="absolute top-2 right-2 flex flex-col space-y-2 z-10">
          <button
            onClick={handleRelocate}
            className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="Relocate to your position"
          >
            <LocateFixed className="w-5 h-5 text-gray-700" />
          </button>
          <button
            onClick={handleLocateBus}
            className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors duration-200"
            aria-label="Locate the bus"
          >
            <Bus className="w-5 h-5 text-gray-700" />
          </button>
        </div>
        {!isMapLoaded && (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center">
            {/* Loading animation... */}
          </div>
        )}
      </div>
      {/* Responsive: stack cards vertically on mobile, side by side on desktop */}
      <div className="mt-4 flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6">
        {/* StopSelector */}
        {route && route.stops && (
          <StopSelector
            stops={route.stops}
            selectedStopId={selectedStopId}
            onStopSelect={setSelectedStopId}
          />
        )}
        {/* ETACard */}
        <ETACard eta={eta} selectedStopId={selectedStopId} selectedStopName={selectedStopName} />
      </div>
    </div>
  );
}

export default BusMap;
