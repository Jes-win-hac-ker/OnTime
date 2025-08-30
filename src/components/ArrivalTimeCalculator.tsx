import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Bus, Navigation } from 'lucide-react';
import { RouteResult } from '../services/routingService';
import { BusLocation } from '../types/bus';

interface ArrivalTimeCalculatorProps {
  route: RouteResult | null;
  busLocation: BusLocation | null;
  userLocation: { lat: number; lng: number } | null;
  stops: Array<{ id: string; name: string; coordinates: { lat: number; lng: number } }>;
}

const ArrivalTimeCalculator: React.FC<ArrivalTimeCalculatorProps> = ({
  route,
  busLocation,
  userLocation,
  stops
}) => {
  const [selectedStop, setSelectedStop] = useState<string>('');
  const [estimatedArrivalTime, setEstimatedArrivalTime] = useState<string>('');
  const [timeToStop, setTimeToStop] = useState<string>('');

  // Calculate estimated arrival time when route or selected stop changes
  useEffect(() => {
    if (!route || !selectedStop || !busLocation) {
      setEstimatedArrivalTime('');
      setTimeToStop('');
      return;
    }

    const now = new Date();
    const totalMinutes = route.totalDuration / 60; // Convert seconds to minutes
    const arrivalTime = new Date(now.getTime() + totalMinutes * 60 * 1000);
    
    // Format arrival time
    const hours = arrivalTime.getHours();
    const minutes = arrivalTime.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes.toString().padStart(2, '0');
    
    setEstimatedArrivalTime(`${formattedHours}:${formattedMinutes} ${ampm}`);
    setTimeToStop(`${Math.round(totalMinutes)} min`);
  }, [route, selectedStop, busLocation]);

  // Calculate time to user's current location
  const getTimeToUser = () => {
    if (!route) return 'Calculating...';
    const minutes = Math.round(route.totalDuration / 60);
    return `${minutes} min`;
  };

  // Get selected stop name
  const getSelectedStopName = () => {
    if (!selectedStop) return '';
    const stop = stops.find(s => s.id === selectedStop);
    return stop?.name || '';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
      {/* Current Route Info */}
      <div className="border-b pb-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
          <Navigation className="w-5 h-5 mr-2 text-blue-600" />
          Current Route
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="text-sm text-gray-600">Distance</div>
            <div className="text-lg font-semibold text-blue-700">
              {route ? `${(route.totalDistance / 1000).toFixed(1)} km` : 'Calculating...'}
            </div>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-sm text-gray-600">Time to You</div>
            <div className="text-lg font-semibold text-green-700">
              {getTimeToUser()}
            </div>
          </div>
        </div>
      </div>

      {/* Stop Selection */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <MapPin className="w-5 h-5 mr-2 text-purple-600" />
          Set Your Stop
        </h3>
        <select
          value={selectedStop}
          onChange={(e) => setSelectedStop(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          <option value="">Select your bus stop...</option>
          {stops.map((stop) => (
            <option key={stop.id} value={stop.id}>
              {stop.name}
            </option>
          ))}
        </select>
      </div>

      {/* Arrival Time Display */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Clock className="w-5 h-5 mr-2 text-orange-600" />
          Arrival Time
        </h3>
        
        {selectedStop ? (
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Bus className="w-6 h-6 text-orange-600 mr-3" />
                <div>
                  <div className="text-sm text-gray-600">Estimated arrival at</div>
                  <div className="text-lg font-bold text-orange-700">{getSelectedStopName()}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-orange-700">{estimatedArrivalTime}</div>
                <div className="text-sm text-gray-600">in {timeToStop}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <Bus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <div className="text-gray-600">Select a bus stop to see arrival time</div>
            <div className="text-sm text-gray-500">Choose your destination from the dropdown above</div>
          </div>
        )}
      </div>

      {/* Route Type Indicator */}
      {route && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="text-sm text-gray-600 mb-1">Route Type:</div>
          <div className="flex items-center">
            {route.segments.map((segment, index) => (
              <div key={index} className="flex items-center">
                {segment.type === 'driving' ? (
                  <Bus className="w-4 h-4 text-blue-600 mr-1" />
                ) : (
                  <div className="w-4 h-4 text-red-600 mr-1">🚶</div>
                )}
                <span className="text-sm font-medium capitalize">
                  {segment.type} ({Math.round(segment.duration / 60)} min)
                </span>
                {index < route.segments.length - 1 && (
                  <span className="mx-2 text-gray-400">→</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ArrivalTimeCalculator;
