import React from 'react';
import { RouteResult } from '../services/routingService';
import { Car, Footprints } from 'lucide-react';

interface RouteInfoProps {
  route: RouteResult | null;
}

const RouteInfo: React.FC<RouteInfoProps> = ({ route }) => {
  if (!route) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Route Information</h3>
        <p className="text-gray-600">Calculating route...</p>
      </div>
    );
  }

  const formatDistance = (meters: number): string => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    }
    return `${(meters / 1000).toFixed(1)}km`;
  };

  const formatDuration = (seconds: number): string => {
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}min`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">Route Information</h3>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Total Distance:</span>
          <span className="font-semibold">{formatDistance(route.totalDistance)}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Total Duration:</span>
          <span className="font-semibold">{formatDuration(route.totalDuration)}</span>
        </div>
        
        <div className="border-t pt-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Route Segments:</h4>
          <div className="space-y-2">
            {route.segments.map((segment, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center">
                  {segment.type === 'driving' ? (
                    <Car className="w-4 h-4 text-blue-600 mr-2" />
                  ) : (
                    <Footprints className="w-4 h-4 text-red-600 mr-2" />
                  )}
                  <span className="capitalize">{segment.type}</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatDistance(segment.distance)}</div>
                  <div className="text-gray-500 text-xs">{formatDuration(segment.duration)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteInfo;
