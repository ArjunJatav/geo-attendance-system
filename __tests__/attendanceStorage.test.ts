import {
  clearAttendanceRecords,
  loadAttendanceRecords,
  saveAttendanceRecord,
} from '../src/services/attendanceStorage';
import {buildAttendanceRecord} from '../src/services/attendanceFactory';

describe('attendanceStorage', () => {
  afterEach(async () => {
    await clearAttendanceRecords();
  });

  it('saves and loads records in reverse chronological order', async () => {
    const first = buildAttendanceRecord({
      latitude: 12.34,
      longitude: 56.78,
      distanceFromOfficeMeters: 24,
      wasOffline: false,
    });

    const second = buildAttendanceRecord({
      latitude: 21.43,
      longitude: 65.87,
      distanceFromOfficeMeters: 10,
      wasOffline: true,
    });

    await saveAttendanceRecord(first);
    await saveAttendanceRecord(second);

    const records = await loadAttendanceRecords();
    expect(records).toHaveLength(2);
    expect(records[0].latitude).toBe(21.43);
    expect(records[1].latitude).toBe(12.34);
  });
});
