import React, { useState, useRef, useEffect } from 'react';
import { Bus, PlayCircle, StopCircle } from 'lucide-react';
import { Coordinates } from '../types/bus';
import { snapToRoad } from '../services/routingService';

interface DriverPageProps {
  onStartJourney: () => void;
}

const DriverPage: React.FC<DriverPageProps> = ({ onStartJourney }) => {
  const [isJourneyStarted, setIsJourneyStarted] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const handleStartJourney = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const newCoords: Coordinates = { lat: latitude, lng: longitude };
        
        // Snap to road before broadcasting
        const snappedCoords = await snapToRoad(newCoords);
        console.log('Driver location snapped to road:', snappedCoords);
        
        // Broadcast the new location to localStorage for the student app to hear.
        console.log('Driver sending location update:', snappedCoords);
        localStorage.setItem('liveBusLocation', JSON.stringify(snappedCoords));
        
        // Dispatch a custom event to notify the same tab
        window.dispatchEvent(new CustomEvent('liveBusLocationUpdate', {
          detail: snappedCoords
        }));
      },
      (error) => {
        console.error("Error getting driver's location:", error);
        alert("Could not get driver's location. Please ensure location services are enabled.");
      },
      { enableHighAccuracy: true }
    );

    setIsJourneyStarted(true);
    onStartJourney();
  };

  const handleStopJourney = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    // Clear the location from storage when the journey ends.
    localStorage.removeItem('liveBusLocation');
    setIsJourneyStarted(false);
    alert('Journey has been stopped.');
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return (
    <div className="driver-page-container">
      <div className="driver-card">
        <div className="driver-header">
          <Bus className="driver-icon" />
          <h1 className="driver-title">Driver Dashboard</h1>
          <p className="driver-subtitle">
            {isJourneyStarted ? "Live Tracking is Active" : "Welcome, Driver!"}
          </p>
        </div>

        <div className="driver-actions">
          {!isJourneyStarted ? (
            <>
              <p>Ready to start your route?</p>
              <button onClick={handleStartJourney} className="start-journey-button">
                <PlayCircle className="button-icon" />
                Start Journey
              </button>
            </>
          ) : (
            <>
              <p>You are currently sharing your location.</p>
              <button onClick={handleStopJourney} className="stop-journey-button">
                <StopCircle className="button-icon" />
                Stop Journey
              </button>
              <button 
                onClick={async () => {
                  const testCoords = { lat: 40.7589 + Math.random() * 0.01, lng: -73.9851 + Math.random() * 0.01 };
                  console.log('Test location update:', testCoords);
                  const snappedCoords = await snapToRoad(testCoords);
                  console.log('Test location snapped to road:', snappedCoords);
                  localStorage.setItem('liveBusLocation', JSON.stringify(snappedCoords));
                  window.dispatchEvent(new CustomEvent('liveBusLocationUpdate', { detail: snappedCoords }));
                }} 
                className="test-button"
                style={{ marginTop: '1rem', backgroundColor: '#8b5cf6', color: 'white', padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}
              >
                Test Location Update
              </button>
            </>
          )}
        </div>
      </div>

      <style>{`
        .driver-page-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background-color: #f9fafb;
          padding: 1rem;
        }
        .driver-card {
          width: 100%;
          max-width: 450px;
          background-color: white;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
          padding: 2.5rem;
          text-align: center;
        }
        .driver-header {
          margin-bottom: 2rem;
        }
        .driver-icon {
          width: 60px;
          height: 60px;
          margin: 0 auto 1rem auto;
          color: #3b82f6;
        }
        .driver-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
        }
        .driver-subtitle {
          color: #6b7280;
          margin-top: 0.5rem;
        }
        .driver-actions p {
          font-size: 1.1rem;
          color: #4b5563;
          margin-bottom: 1.5rem;
        }
        .start-journey-button, .stop-journey-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 0.8rem 1.5rem;
          border: none;
          border-radius: 8px;
          color: white;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .start-journey-button {
          background-color: #10b981;
        }
        .start-journey-button:hover {
          background-color: #059669;
        }
        .stop-journey-button {
          background-color: #ef4444;
        }
        .stop-journey-button:hover {
          background-color: #dc2626;
        }
        .button-icon {
          width: 20px;
          height: 20px;
          margin-right: 0.5rem;
        }
      `}</style>
    </div>
  );
};

export default DriverPage;
