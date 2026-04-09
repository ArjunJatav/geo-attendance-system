import {getDistanceInMeters} from '../src/utils/geo';

describe('getDistanceInMeters', () => {
  it('returns zero for identical coordinates', () => {
    const distance = getDistanceInMeters(12.34, 56.78, 12.34, 56.78);
    expect(distance).toBe(0);
  });

  it('returns a realistic distance for nearby points', () => {
    const distance = getDistanceInMeters(
      37.7749,
      -122.4194,
      37.7755,
      -122.4186,
    );

    expect(distance).toBeGreaterThan(90);
    expect(distance).toBeLessThan(110);
  });
});
