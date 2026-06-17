import { distanceKm, fuzzLocation } from '../lib/privacy';

describe('fuzzLocation', () => {
  it('offsets the point without exceeding the privacy radius', () => {
    const origin = { latitude: -6.2088, longitude: 106.8456 };
    const randomValues = [0.5, 0.5, 0.25];
    const result = fuzzLocation(origin, {
      minRadiusKm: 2,
      maxRadiusKm: 4,
      random: () => randomValues.shift() ?? 0.5,
    });

    const distance = distanceKm(origin, result);

    expect(result.privacyRadiusKm).toBe(3);
    expect(distance).toBeGreaterThan(0.6);
    expect(distance).toBeLessThanOrEqual(result.privacyRadiusKm);
    expect(result.latitude).not.toBe(origin.latitude);
    expect(result.longitude).not.toBe(origin.longitude);
  });

  it('rejects invalid radius bounds', () => {
    expect(() =>
      fuzzLocation(
        { latitude: 0, longitude: 0 },
        { minRadiusKm: 5, maxRadiusKm: 2 },
      ),
    ).toThrow('Invalid privacy radius bounds.');
  });
});
