import Geolocation, {
  GeolocationError,
  GeolocationResponse,
} from 'react-native-geolocation-service';
import {useEffect, useState} from 'react';
import {requestLocationPermission} from '../services/locationPermissions';

type UseLocationTrackingResult = {
  location: GeolocationResponse['coords'] | null;
  permissionGranted: boolean;
  permissionBlocked: boolean;
  loading: boolean;
  errorMessage: string | null;
};

function getLocationErrorMessage(error: GeolocationError): string {
  if (error.code === 1) {
    return 'Location permission denied. Please allow location access from device settings.';
  }

  if (error.code === 2) {
    return 'Unable to get GPS signal. Please enable location services on your device.';
  }

  return 'Location request timed out. Please try again.';
}

export function useLocationTracking(): UseLocationTrackingResult {
  const [location, setLocation] = useState<GeolocationResponse['coords'] | null>(
    null,
  );
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionBlocked, setPermissionBlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let watchId: number | null = null;

    async function startTracking(): Promise<void> {
      const permissionResult = await requestLocationPermission();
      if (!isMounted) {
        return;
      }

      setPermissionGranted(permissionResult.granted);
      setPermissionBlocked(permissionResult.blocked);

      if (!permissionResult.granted) {
        setErrorMessage(
          permissionResult.blocked
            ? 'Location permission is blocked. Open app settings and allow location access.'
            : 'Location permission is required for geofence attendance check-in.',
        );
        setLoading(false);
        return;
      }

      watchId = Geolocation.watchPosition(
        position => {
          if (!isMounted) {
            return;
          }

          setLocation(position.coords);
          setErrorMessage(null);
          setLoading(false);
        },
        error => {
          if (!isMounted) {
            return;
          }

          setErrorMessage(getLocationErrorMessage(error));
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          distanceFilter: 5,
          interval: 5000,
          fastestInterval: 3000,
          timeout: 20000,
          maximumAge: 2000,
        },
      );
    }

    startTracking();

    return () => {
      isMounted = false;
      if (watchId !== null) {
        Geolocation.clearWatch(watchId);
      }
      Geolocation.stopObserving();
    };
  }, []);

  return {
    location,
    permissionGranted,
    permissionBlocked,
    loading,
    errorMessage,
  };
}
