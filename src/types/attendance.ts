export type AttendanceRecord = {
  id: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  distanceFromOfficeMeters: number;
  wasOffline: boolean;
};

export type AttendanceRecordInput = Omit<AttendanceRecord, 'id' | 'timestamp'>;
