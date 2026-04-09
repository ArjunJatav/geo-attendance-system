import {AttendanceRecord, AttendanceRecordInput} from '../types/attendance';

export function buildAttendanceRecord(
  input: AttendanceRecordInput,
): AttendanceRecord {
  return {
    id: `${Date.now()}`,
    timestamp: new Date().toISOString(),
    ...input,
  };
}
