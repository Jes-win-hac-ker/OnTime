import { useEffect, useRef } from 'react';
import { useNotification } from './useNotification';
import { BusData, BusLocation } from '../types/bus';

// This hook is now simplified to only handle proximity alerts based on live data
export const useBusNotifications = (
  busData: BusData | null,
  busLocation: BusLocation | null, // Now receives live location as a prop
  selectedStopId: string | null
) => {
  const { showNotification } = useNotification();
  const notifiedStopsRef = useRef<Set<string>>(new Set());

  // Check proximity and send notifications whenever the bus location changes
  useEffect(() => {
    if (!busData || !busLocation || !selectedStopId) return;

    const currentRoute = busData.busRoutes.find(route => route.id === busLocation.routeId);
    if (!currentRoute) return;

    const selectedStop = currentRoute.stops.find(stop => stop.id === selectedStopId);
    const selectedStopIndex = currentRoute.stops.findIndex(stop => stop.id === selectedStopId);
    
    if (!selectedStop || selectedStopIndex === -1) return;
    
    // Find the index of the stop the bus is currently nearest to
    // This is a simple simulation; a real app would use more advanced GPS logic
    let currentStopIndex = 0;
    let minDistance = Infinity;
    currentRoute.stops.forEach((stop, index) => {
        const dist = Math.sqrt(
            Math.pow(stop.coordinates.lat - busLocation.coordinates.lat, 2) +
            Math.pow(stop.coordinates.lng - busLocation.coordinates.lng, 2)
        );
        if (dist < minDistance) {
            minDistance = dist;
            currentStopIndex = index;
        }
    });

    const stopsAway = selectedStopIndex - currentStopIndex;

    // Notify if bus is 2 stops away and we haven't notified for this stop yet
    if (stopsAway === 2 && !notifiedStopsRef.current.has(selectedStop.id)) {
      showNotification('Bus is Approaching!', {
        body: `Your bus is 2 stops away from ${selectedStop.name}.`,
        icon: '/bus-icon.svg',
        tag: `stop-alert-${selectedStop.id}`
      });
      notifiedStopsRef.current.add(selectedStop.id);
    }
    
    // Reset notification status if user selects a different stop or the bus passes it
    if (stopsAway < 2) {
        notifiedStopsRef.current.delete(selectedStop.id);
    }

  }, [busData, busLocation, selectedStopId, showNotification]);

  // This hook no longer returns a location; it just handles side effects
};
