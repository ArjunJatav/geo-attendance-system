import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useCallback, useState} from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {AppCard} from '../components/AppCard';
import {RootStackParamList} from '../navigation/types';
import {loadAttendanceRecords} from '../services/attendanceStorage';
import {COLORS} from '../theme/colors';
import {AttendanceRecord} from '../types/attendance';

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString();
}

type HistoryScreenProps = NativeStackScreenProps<RootStackParamList, 'History'>;

export function HistoryScreen(_: HistoryScreenProps): React.JSX.Element {
  const {width} = useWindowDimensions();
  const isTablet = width >= 768;
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      const data = await loadAttendanceRecords();
      setRecords(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchRecords();
    }, [fetchRecords]),
  );

  return (
    <View style={styles.container}>
      {records.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No attendance records yet</Text>
          <Text style={styles.emptySubtitle}>
            Check in from the Live Tracking tab when you are inside the office
            geofence.
          </Text>
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={item => item.id}
          style={styles.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={fetchRecords} />
          }
          contentContainerStyle={[
            styles.listContent,
            isTablet && styles.listContentTablet,
          ]}
          renderItem={({item}) => (
            <AppCard style={styles.card}>
              <Text style={styles.title}>Checked in at {formatDate(item.timestamp)}</Text>
              <Text style={styles.text}>Latitude: {item.latitude.toFixed(6)}</Text>
              <Text style={styles.text}>Longitude: {item.longitude.toFixed(6)}</Text>
              <Text style={styles.text}>
                Distance from office: {item.distanceFromOfficeMeters} m
              </Text>
              <Text style={styles.text}>
                Network state during check-in: {item.wasOffline ? 'Offline' : 'Online'}
              </Text>
            </AppCard>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 10,
    paddingBottom: 20,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  listContentTablet: {
    maxWidth: 900,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    gap: 4,
  },
  title: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
