import { Coordinates } from '../types/bus';

const MAPTILER_API_KEY = import.meta.env.VITE_MAPTILER_API_KEY || '';
const ORS_API_KEY = import.meta.env.VITE_ORS_API_KEY || '';

// Debug logging for ORS
console.log('OpenRouteService API Key loaded:', ORS_API_KEY ? 'YES' : 'NO');

/**
 * Fetch ETA (duration in seconds) from OpenRouteService between two coordinates.
 * Returns null if error or no route found.
 */
export async function fetchORSETA(from: Coordinates, to: Coordinates): Promise<number | null> {
  if (!ORS_API_KEY) {
    console.warn('❌ ORS API key missing. ETA cannot be fetched.');
    return null;
  }
  try {
    const url = 'https://api.openrouteservice.org/v2/directions/driving-car';
    const body = {
      coordinates: [
        [from.lng, from.lat],
        [to.lng, to.lat]
      ]
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': ORS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      console.error('ORS ETA fetch failed:', res.status, await res.text());
      return null;
    }
    const data = await res.json();
    // Duration is in seconds
    return data?.features?.[0]?.properties?.summary?.duration ?? null;
  } catch (e) {
    console.error('ORS ETA fetch error:', e);
    return null;
  }
}

// Debug logging to check API key
console.log('=== ROUTING SERVICE DEBUG ===');
console.log('MapTiler API Key loaded:', MAPTILER_API_KEY ? 'YES (length: ' + MAPTILER_API_KEY.length + ')' : 'NO');
console.log('API Key starts with:', MAPTILER_API_KEY.substring(0, 10) + '...');

// Add fallback for missing API key
if (!MAPTILER_API_KEY) {
  console.warn('❌ MapTiler API key is missing. Road snapping and routing will be limited.');
  console.warn('To enable full road-following features, get a free API key from: https://cloud.maptiler.com/');
  console.warn('Then create a .env file with: VITE_MAPTILER_API_KEY=your_api_key_here');
} else {
  console.log('✅ MapTiler API key is available - road-following features enabled!');
}

export interface RouteSegment {
  coordinates: Coordinates[];
  type: 'driving' | 'walking';
  distance: number;
  duration: number;
}


export interface RouteResult {
  segments: RouteSegment[];
  totalDistance: number;
  totalDuration: number;
}

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = coord1.lat * Math.PI / 180;
  const φ2 = coord2.lat * Math.PI / 180;
  const Δφ = (coord2.lat - coord1.lat) * Math.PI / 180;
  const Δλ = (coord2.lng - coord1.lng) * Math.PI / 180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
};

// Generate a more realistic road-following path when API is not available
const generateRoadFollowingPath = (from: Coordinates, to: Coordinates): Coordinates[] => {
  const distance = calculateDistance(from, to);
  
  // If distance is small, just return direct path
  if (distance < 100) {
    return [from, to];
  }
  
  // Generate intermediate points to simulate road following
  const numPoints = Math.max(3, Math.floor(distance / 200)); // One point every 200m
  const path: Coordinates[] = [];
  
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const lat = from.lat + (to.lat - from.lat) * t;
    const lng = from.lng + (to.lng - from.lng) * t;
    
    // Add some realistic road-like curves
    if (i > 0 && i < numPoints) {
      const offset = Math.sin(t * Math.PI) * 0.0001; // Small offset to simulate road curves
      path.push({
        lat: lat + offset,
        lng: lng + offset
      });
    } else {
      path.push({ lat, lng });
    }
  }
  
  return path;
};

// Snap a coordinate to the nearest road
export const snapToRoad = async (coords: Coordinates): Promise<Coordinates> => {
  if (!MAPTILER_API_KEY) {
    console.log('No API key available, using original coordinates for road snapping');
    return coords;
  }

  try {
    console.log('Attempting to snap coordinates to road:', coords);
    const response = await fetch(
      `https://api.maptiler.com/geocoding/v1/reverse/${coords.lng},${coords.lat}.json?key=${MAPTILER_API_KEY}&limit=1`
    );
    
    if (!response.ok) {
      console.warn('Failed to snap to road, using original coordinates');
      return coords;
    }

    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      console.log('Successfully snapped coordinates to road:', { original: coords, snapped: { lat, lng } });
      return { lat, lng };
    }
    
    return coords;
  } catch (error) {
    console.error('Error snapping to road:', error);
    return coords;
  }
};

// Calculate route between two points
export const calculateRoute = async (
  from: Coordinates, 
  to: Coordinates
): Promise<RouteResult> => {
  if (!MAPTILER_API_KEY) {
    console.log('No API key available, generating simulated road-following route');
    const path = generateRoadFollowingPath(from, to);
    const distance = calculateDistance(from, to);
    const duration = distance / 1.4; // Walking speed ~1.4 m/s
    
    return {
      segments: [{
        coordinates: path,
        type: 'walking',
        distance: distance,
        duration: duration
      }],
      totalDistance: distance,
      totalDuration: duration
    };
  }

  try {
    console.log('Calculating route with MapTiler API from:', from, 'to:', to);
    
    // First try driving route
    const drivingResponse = await fetch(
      `https://api.maptiler.com/directions/v1/route/${from.lng},${from.lat};${to.lng},${to.lat}?key=${MAPTILER_API_KEY}&profile=driving&geometries=geojson`
    );

    if (drivingResponse.ok) {
      const drivingData = await drivingResponse.json();
      
      if (drivingData.routes && drivingData.routes.length > 0) {
        const route = drivingData.routes[0];
        const coordinates = route.geometry.coordinates.map((coord: number[]) => ({
          lng: coord[0],
          lat: coord[1]
        }));

        console.log('Successfully calculated driving route:', route);
        return {
          segments: [{
            coordinates,
            type: 'driving',
            distance: route.distance,
            duration: route.duration
          }],
          totalDistance: route.distance,
          totalDuration: route.duration
        };
      }
    }

    // If driving route fails, try walking route
    console.log('Driving route failed, trying walking route...');
    const walkingResponse = await fetch(
      `https://api.maptiler.com/directions/v1/route/${from.lng},${from.lat};${to.lng},${to.lat}?key=${MAPTILER_API_KEY}&profile=walking&geometries=geojson`
    );

    if (walkingResponse.ok) {
      const walkingData = await walkingResponse.json();
      
      if (walkingData.routes && walkingData.routes.length > 0) {
        const route = walkingData.routes[0];
        const coordinates = route.geometry.coordinates.map((coord: number[]) => ({
          lng: coord[0],
          lat: coord[1]
        }));

        console.log('Successfully calculated walking route:', route);
        return {
          segments: [{
            coordinates,
            type: 'walking',
            distance: route.distance,
            duration: route.duration
          }],
          totalDistance: route.distance,
          totalDuration: route.duration
        };
      }
    }

    // Fallback to simulated road-following path
    console.log('API routes failed, using simulated road-following path');
    const path = generateRoadFollowingPath(from, to);
    const distance = calculateDistance(from, to);
    const duration = distance / 1.4; // Walking speed
    
    return {
      segments: [{
        coordinates: path,
        type: 'walking',
        distance: distance,
        duration: duration
      }],
      totalDistance: distance,
      totalDuration: duration
    };

  } catch (error) {
    console.error('Error calculating route:', error);
    console.log('Using simulated road-following path as fallback');
    const path = generateRoadFollowingPath(from, to);
    const distance = calculateDistance(from, to);
    const duration = distance / 1.4;
    
    return {
      segments: [{
        coordinates: path,
        type: 'walking',
        distance: distance,
        duration: duration
      }],
      totalDistance: distance,
      totalDuration: duration
    };
  }
};

// Check if a coordinate is on a road
export const isOnRoad = async (coords: Coordinates): Promise<boolean> => {
  if (!MAPTILER_API_KEY) {
    return false;
  }

  try {
    const response = await fetch(
      `https://api.maptiler.com/geocoding/v1/reverse/${coords.lng},${coords.lat}.json?key=${MAPTILER_API_KEY}&limit=1`
    );
    
    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const feature = data.features[0];
      // Check if the feature is a road
      return feature.properties?.type === 'street' || 
             feature.properties?.type === 'road' ||
             feature.properties?.class === 'highway';
    }
    
    return false;
  } catch (error) {
    console.error('Error checking if on road:', error);
    return false;
  }
};
