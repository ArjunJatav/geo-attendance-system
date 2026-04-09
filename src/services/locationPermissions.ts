import {Platform} from 'react-native';
import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
  type Permission,
  type PermissionStatus,
} from 'react-native-permissions';

export type LocationPermissionResult = {
  granted: boolean;
  blocked: boolean;
};

function getLocationPermissionByPlatform(): Permission {
  if (Platform.OS === 'ios') {
    return PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
  }

  return PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
}

function isPermissionGranted(status: PermissionStatus): boolean {
  return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
}

export async function requestLocationPermission(): Promise<LocationPermissionResult> {
  const permission = getLocationPermissionByPlatform();
  const currentStatus = await check(permission);

  if (isPermissionGranted(currentStatus)) {
    return {granted: true, blocked: false};
  }

  if (currentStatus === RESULTS.BLOCKED || currentStatus === RESULTS.UNAVAILABLE) {
    return {granted: false, blocked: currentStatus === RESULTS.BLOCKED};
  }

  const requestStatus = await request(permission);
  return {
    granted: isPermissionGranted(requestStatus),
    blocked: requestStatus === RESULTS.BLOCKED,
  };
}

export async function openAppSettings(): Promise<void> {
  await openSettings();
}
