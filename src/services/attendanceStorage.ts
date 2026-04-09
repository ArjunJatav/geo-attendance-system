import {Platform} from 'react-native';
import {AttendanceRecord} from '../types/attendance';

const ATTENDANCE_KEY = '@geo_attendance_records';

type StorageAdapter = {
  getString: (key: string) => Promise<string | null>;
  setString: (key: string, value: string) => Promise<void>;
  deleteKey: (key: string) => Promise<void>;
};

const memoryStore: Record<string, string> = {};
const inMemoryStorageAdapter: StorageAdapter = {
  getString: async key => memoryStore[key] ?? null,
  setString: async (key, value) => {
    memoryStore[key] = value;
  },
  deleteKey: async key => {
    delete memoryStore[key];
  },
};

const storage: StorageAdapter = (() => {
  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    return inMemoryStorageAdapter;
  }
  return inMemoryStorageAdapter;
})();

export async function loadAttendanceRecords(): Promise<AttendanceRecord[]> {
  let raw: string | null = null;
  try {
    raw = await storage.getString(ATTENDANCE_KEY);
  } catch {
    raw = await inMemoryStorageAdapter.getString(ATTENDANCE_KEY);
  }

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as AttendanceRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveAttendanceRecord(record: AttendanceRecord): Promise<void> {
  const previous = await loadAttendanceRecords();
  const updated = [record, ...previous];
  try {
    await storage.setString(ATTENDANCE_KEY, JSON.stringify(updated));
  } catch {
    await inMemoryStorageAdapter.setString(ATTENDANCE_KEY, JSON.stringify(updated));
  }
}

export async function clearAttendanceRecords(): Promise<void> {
  try {
    await storage.deleteKey(ATTENDANCE_KEY);
  } catch {
    await inMemoryStorageAdapter.deleteKey(ATTENDANCE_KEY);
  }
}
