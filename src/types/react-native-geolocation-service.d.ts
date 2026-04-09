declare module 'react-native-geolocation-service' {
  export type GeolocationCoordinates = {
    latitude: number;
    longitude: number;
    altitude: number | null;
    accuracy: number;
    altitudeAccuracy: number | null;
    heading: number | null;
    speed: number | null;
  };

  export type GeolocationResponse = {
    coords: GeolocationCoordinates;
    timestamp: number;
  };

  export type GeolocationError = {
    code: number;
    message: string;
    PERMISSION_DENIED: number;
    POSITION_UNAVAILABLE: number;
    TIMEOUT: number;
  };

  export type GeolocationOptions = {
    enableHighAccuracy?: boolean;
    timeout?: number;
    maximumAge?: number;
    distanceFilter?: number;
    interval?: number;
    fastestInterval?: number;
    forceRequestLocation?: boolean;
    showLocationDialog?: boolean;
    useSignificantChanges?: boolean;
  };

  export type WatchOptions = GeolocationOptions;

  const Geolocation: {
    getCurrentPosition: (
      successCallback: (position: GeolocationResponse) => void,
      errorCallback?: (error: GeolocationError) => void,
      options?: GeolocationOptions,
    ) => void;
    watchPosition: (
      successCallback: (position: GeolocationResponse) => void,
      errorCallback?: (error: GeolocationError) => void,
      options?: WatchOptions,
    ) => number;
    clearWatch: (watchID: number) => void;
    stopObserving: () => void;
  };

  export default Geolocation;
}
