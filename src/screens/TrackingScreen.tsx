import {NativeStackScreenProps} from '@react-navigation/native-stack';
import NetInfo from '@react-native-community/netinfo';
import React, {useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import MapView, {Circle, Marker} from 'react-native-maps';
import WebView from 'react-native-webview';
import {AppCard} from '../components/AppCard';
import {PrimaryButton} from '../components/PrimaryButton';
import {
  GEOFENCE_RADIUS_METERS,
  OFFICE_LOCATION,
} from '../constants/geofence';
import {useLocationTracking} from '../hooks/useLocationTracking';
import {RootStackParamList} from '../navigation/types';
import {buildAttendanceRecord} from '../services/attendanceFactory';
import {openAppSettings} from '../services/locationPermissions';
import {saveAttendanceRecord} from '../services/attendanceStorage';
import {COLORS} from '../theme/colors';
import {getDistanceInMeters} from '../utils/geo';

type TrackingScreenProps = NativeStackScreenProps<RootStackParamList, 'Tracking'>;

export function TrackingScreen({
  navigation,
}: TrackingScreenProps): React.JSX.Element {
  const {width, height} = useWindowDimensions();
  const {location, loading, errorMessage, permissionGranted, permissionBlocked} =
    useLocationTracking();
  const [isSaving, setIsSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const isTablet = width >= 768;
  const mapHeight = Math.max(240, Math.min(420, Math.round(height * 0.38)));
  const isAndroid = Platform.OS === 'android';

  const androidMapHtml = useMemo(
    () =>
      buildAndroidMapHtml({
        officeLatitude: OFFICE_LOCATION.latitude,
        officeLongitude: OFFICE_LOCATION.longitude,
        userLatitude: location?.latitude ?? OFFICE_LOCATION.latitude,
        userLongitude: location?.longitude ?? OFFICE_LOCATION.longitude,
        geofenceRadiusMeters: GEOFENCE_RADIUS_METERS,
      }),
    [location],
  );

  React.useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      setIsOffline(offline);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const distanceMeters = useMemo(() => {
    if (!location) {
      return null;
    }

    return getDistanceInMeters(
      location.latitude,
      location.longitude,
      OFFICE_LOCATION.latitude,
      OFFICE_LOCATION.longitude,
    );
  }, [location]);

  const isInsideGeofence =
    distanceMeters !== null && distanceMeters <= GEOFENCE_RADIUS_METERS;

  async function handleCheckIn(): Promise<void> {
    if (!location || distanceMeters === null || !isInsideGeofence) {
      return;
    }

    setIsSaving(true);
    try {
      await saveAttendanceRecord(
        buildAttendanceRecord({
          latitude: location.latitude,
          longitude: location.longitude,
          distanceFromOfficeMeters: Math.round(distanceMeters),
          wasOffline: isOffline,
        }),
      );

      Alert.alert('Checked in', 'Attendance saved successfully on this device.');
    } catch {
      Alert.alert('Save failed', 'Could not save attendance record locally.');
    } finally {
      setIsSaving(false);
    }
  }

  function handleOpenSettings(): void {
    Alert.alert(
      'Open settings?',
      'Location permission is blocked. Open app settings to enable location access.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Open Settings',
          onPress: () => {
            openAppSettings().catch(() => {});
          },
        },
      ],
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}>
      <View style={[styles.container, isTablet && styles.containerTablet]}>
        {isOffline ? (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineBannerText}>
              You are offline. Check-in still works and will be saved locally.
            </Text>
          </View>
        ) : null}

        <AppCard style={styles.mapCard}>
          {isAndroid ? (
            <WebView
              style={[styles.map, {height: mapHeight}]}
              originWhitelist={['*']}
              source={{html: androidMapHtml}}
              javaScriptEnabled
              domStorageEnabled
              scrollEnabled={false}
            />
          ) : (
            <MapView
              style={[styles.map, {height: mapHeight}]}
              initialRegion={{
                latitude: OFFICE_LOCATION.latitude,
                longitude: OFFICE_LOCATION.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }}
              region={
                location
                  ? {
                      latitude: location.latitude,
                      longitude: location.longitude,
                      latitudeDelta: 0.005,
                      longitudeDelta: 0.005,
                    }
                  : undefined
              }
              mapType="standard"
              showsUserLocation
              showsMyLocationButton>
              <Marker coordinate={OFFICE_LOCATION} title="Office" />
              <Circle
                center={OFFICE_LOCATION}
                radius={GEOFENCE_RADIUS_METERS}
                strokeWidth={2}
                strokeColor="rgba(27, 102, 209, 0.8)"
                fillColor="rgba(27, 102, 209, 0.15)"
              />
            </MapView>
          )}
        </AppCard>

        <AppCard style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Attendance Status</Text>
          {loading ? (
            <View style={styles.inlineRow}>
              <ActivityIndicator size="small" color="#1B66D1" />
              <Text style={styles.infoText}>Getting your current location...</Text>
            </View>
          ) : null}

          {permissionGranted && location ? (
            <>
              <Text style={styles.infoText}>
                Current Position: {location.latitude.toFixed(6)},{' '}
                {location.longitude.toFixed(6)}
              </Text>
              <Text style={styles.infoText}>
                Distance from office:{' '}
                {distanceMeters !== null ? `${Math.round(distanceMeters)} m` : 'N/A'}
              </Text>
              <Text
                style={[
                  styles.statusText,
                  isInsideGeofence ? styles.statusInside : styles.statusOutside,
                ]}>
                {isInsideGeofence
                  ? 'Inside geofence: Check-in enabled'
                  : 'Outside geofence: Move within 100 meters to check in'}
              </Text>
            </>
          ) : null}

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}
          {permissionBlocked ? (
            <PrimaryButton label="Open App Settings" onPress={handleOpenSettings} />
          ) : null}

          <PrimaryButton
            label={isSaving ? 'Saving...' : 'Check In'}
            onPress={handleCheckIn}
            disabled={!isInsideGeofence || isSaving}
          />
          <PrimaryButton
            label="View Attendance History"
            onPress={() => navigation.navigate('History')}
          />
        </AppCard>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  container: {
    width: '100%',
    alignSelf: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  containerTablet: {
    maxWidth: 900,
  },
  mapCard: {
    overflow: 'hidden',
    padding: 0,
  },
  map: {
    width: '100%',
  },
  infoCard: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusInside: {
    color: COLORS.success,
  },
  statusOutside: {
    color: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
  },
  offlineBanner: {
    backgroundColor: COLORS.warningBackground,
    borderColor: COLORS.warningBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  offlineBannerText: {
    color: COLORS.warningText,
    fontSize: 12,
    fontWeight: '600',
  },
});

type AndroidMapHtmlConfig = {
  officeLatitude: number;
  officeLongitude: number;
  userLatitude: number;
  userLongitude: number;
  geofenceRadiusMeters: number;
};

function buildAndroidMapHtml(config: AndroidMapHtmlConfig): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var office = [${config.officeLatitude}, ${config.officeLongitude}];
    var user = [${config.userLatitude}, ${config.userLongitude}];
    var map = L.map('map').setView(user, 17);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    L.circle(office, {
      color: '#1B66D1',
      fillColor: '#1B66D1',
      fillOpacity: 0.15,
      radius: ${config.geofenceRadiusMeters}
    }).addTo(map);
    L.marker(office).addTo(map).bindPopup('Office');
    L.circleMarker(user, {
      radius: 8,
      color: '#FFFFFF',
      weight: 2,
      fillColor: '#1B66D1',
      fillOpacity: 1
    }).addTo(map).bindPopup('You are here');
  </script>
</body>
</html>`;
}
