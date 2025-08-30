import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import BusMap from './components/BusMap';
import SplashScreen from './components/SplashScreen';
import SignupPage from './components/SignupPage';
import LoginPage from './components/LoginPage';
import DriverPage from './components/DriverPage';
import { useBusNotifications } from './hooks/useBusNotifications';
import { useNotification } from './hooks/useNotification';
import { 
  fetchETA, 
  getBusRoutes,
  fetchBusLocation
} from './services/busService';
import { BusData, ETAData, BusLocation, Coordinates } from './types/bus';

type AppView = 'login' | 'signup' | 'app' | 'driver';

// Student's main application view
// It now receives all its data as props from the main App component
const MainApp = ({ busData, busLocation, eta, selectedStopId, setSelectedStopId }: { 
  busData: BusData | null;
  busLocation: BusLocation | null;
  eta: ETAData;
  selectedStopId: string | null;
  setSelectedStopId: (id: string) => void;
}) => {
  console.log('MainApp: busLocation prop:', busLocation);
  // The notification hook just listens for changes to the props it's given
  useBusNotifications(busData, busLocation, selectedStopId);

  if (!busData || !busLocation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-red-600">Waiting for bus location...</p>
      </div>
    );
  }

  const currentRoute = busData.busRoutes[0];
  const selectedStop = currentRoute.stops.find(stop => stop.id === selectedStopId);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        <div className="w-full">
          <BusMap
            route={currentRoute}
            busLocation={busLocation}
            selectedStopId={selectedStopId}
            setSelectedStopId={setSelectedStopId}
            eta={eta}
            selectedStopName={selectedStop?.name ?? null}
            className="w-full"
          />
        </div>
      </main>
    </div>
  );
};

// Main App component that controls everything
function App() {
  console.log('App component rendering...');
  
  const [currentView, setCurrentView] = useState<AppView>('login');
  const [busData, setBusData] = useState<BusData | null>(null);
  const [busLocation, setBusLocation] = useState<BusLocation | null>(null);
  const [eta, setEta] = useState<ETAData>({});
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { showNotification } = useNotification();

  // Removed test mode splash screen

  // Fetch all initial data once when the app loads
  useEffect(() => {
    const initializeAppData = async () => {
      try {
        console.log('Initializing app data...');
        const [initialBusData, initialEta, initialBusLocation] = await Promise.all([
          getBusRoutes(),
          fetchETA(),
          fetchBusLocation(),
        ]);
        console.log('Initial bus location loaded:', initialBusLocation);
        setBusData(initialBusData);
        setEta(initialEta);
        setBusLocation(initialBusLocation);
      } catch (error) {
        console.error('Failed to initialize app data:', error);
        setError(error instanceof Error ? error.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };
    initializeAppData();
  }, []);

  // Listen for live bus location updates from localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      console.log('Storage event received:', e.key, e.newValue);
      if (e.key === 'liveBusLocation' && e.newValue) {
        try {
          const newCoords: Coordinates = JSON.parse(e.newValue);
          console.log('Parsed coordinates from storage event:', newCoords);
          handleLocationUpdate(newCoords);
        } catch (error) {
          console.error('Error parsing live bus location:', error);
        }
      }
    };

    // Listen for storage events (when localStorage changes in other tabs/windows)
    window.addEventListener('storage', handleStorageChange);

    // Listen for custom events (when localStorage changes in the same tab)
    const handleCustomEvent = (e: CustomEvent) => {
      console.log('Custom event received:', e.type, e.detail);
      if (e.type === 'liveBusLocationUpdate') {
        console.log('Processing liveBusLocationUpdate event:', e.detail);
        handleLocationUpdate(e.detail);
      }
    };
    window.addEventListener('liveBusLocationUpdate', handleCustomEvent as EventListener);

    // Also check for existing live location on component mount
    const existingLocation = localStorage.getItem('liveBusLocation');
    if (existingLocation) {
      try {
        const coords: Coordinates = JSON.parse(existingLocation);
        handleLocationUpdate(coords);
      } catch (error) {
        console.error('Error parsing existing live bus location:', error);
      }
    }

    // Set up a periodic check for localStorage changes as a fallback
    const intervalId = setInterval(() => {
      const currentLocation = localStorage.getItem('liveBusLocation');
      console.log('Periodic check - localStorage value:', currentLocation);
      if (currentLocation) {
        try {
          const coords: Coordinates = JSON.parse(currentLocation);
          console.log('Periodic check - parsed coordinates:', coords);
          // Only update if the location has actually changed
          if (busLocation?.coordinates.lat !== coords.lat || busLocation?.coordinates.lng !== coords.lng) {
            console.log('Periodic check - location changed, updating');
            handleLocationUpdate(coords);
          } else {
            console.log('Periodic check - location unchanged');
          }
        } catch (error) {
          console.error('Error parsing live bus location in interval:', error);
        }
      } else {
        console.log('Periodic check - no liveBusLocation in localStorage');
      }
    }, 2000); // Check every 2 seconds

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('liveBusLocationUpdate', handleCustomEvent as EventListener);
      clearInterval(intervalId);
    };
  }, []);

  const switchToLogin = () => setCurrentView('login');
  const switchToSignup = () => setCurrentView('signup');
  const switchToApp = () => setCurrentView('app');
  const switchToDriver = () => setCurrentView('driver');

  const handleStartJourney = () => {
    showNotification('Bus Journey Started!', {
      body: 'The Campus Loop bus has started its route.',
      icon: '/bus-icon.svg',
    });
  };

  // This function receives live coordinates from the driver and updates the central state
  const handleLocationUpdate = useCallback((coords: Coordinates) => {
    console.log('Received live bus location update:', coords);
    setBusLocation(prev => {
        if (!prev) {
          console.log('No previous bus location, creating new one');
          return {
            routeId: 'route1',
            coordinates: coords,
            currentStopIndex: 0,
            direction: 'forward',
            lastUpdated: new Date().toISOString()
          };
        }
        console.log('Updating existing bus location from:', prev.coordinates, 'to:', coords);
        return {
            ...prev,
            coordinates: coords,
            lastUpdated: new Date().toISOString()
        };
    });
  }, []);

  // Simple fallback for debugging
  if (typeof window === 'undefined') {
    return <div>Loading...</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading App</h1>
          <p className="text-gray-700 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) return <SplashScreen />;

  console.log('Rendering view:', currentView);
  
  switch (currentView) {
    case 'login':
      return <LoginPage 
               onSwitchToSignup={switchToSignup} 
               onLoginSuccess={switchToApp} 
               onDriverLoginSuccess={switchToDriver}
             />;
    case 'signup':
      return <SignupPage onSwitchToLogin={switchToLogin} />;
    case 'app':
      return <MainApp 
               busData={busData}
               busLocation={busLocation} 
               eta={eta}
               selectedStopId={selectedStopId}
               setSelectedStopId={setSelectedStopId}
             />;
    case 'driver':
      return <DriverPage 
               onStartJourney={handleStartJourney} 
             />;
    default:
      return <SignupPage onSwitchToLogin={switchToLogin} />;
  }
}
export default App;
