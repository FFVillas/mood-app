import {
  clusterEntries,
  getClusterRadiusPx,
  getZoomBucket,
  moodScoreToColor,
} from '../lib/clustering';
import type { MoodEntry } from '../lib/moodTypes';

const baseEntry: Omit<MoodEntry, 'id' | 'mood' | 'latitude' | 'longitude'> = {
  createdAt: '2026-06-17T08:00:00.000Z',
  privacyRadiusKm: 3,
  source: 'mock',
};

describe('clusterEntries', () => {
  it('aggregates mood counts and score inside the same zoom bucket', () => {
    const clusters = clusterEntries(
      [
        makeEntry('1', 'good', -6.2, 106.8),
        makeEntry('2', 'good', -6.21, 106.81),
        makeEntry('3', 'bad', -6.22, 106.82),
      ],
      12,
    );

    expect(clusters).toHaveLength(1);
    expect(clusters[0]).toMatchObject({
      count: 3,
      goodCount: 2,
      badCount: 1,
      score: 2 / 3,
      zoomBucket: 'city',
    });
  });

  it('splits clusters as zoom detail increases', () => {
    // Both points in metro cell 72:225 at zoom 7 (cellSizeDeg=1.25):
    //   (0.5+90)/1.25=72.4→72, (281.8)/1.25=225.44→225
    //   (1.0+90)/1.25=72.8→72, (281.9)/1.25=225.52→225
    // Different local cells at zoom 13 (cellSizeDeg=0.08):
    //   latCell 1131 vs 1137
    const entries = [
      makeEntry('1', 'good', 0.5, 101.8),
      makeEntry('2', 'bad', 1.0, 101.9),
    ];

    expect(clusterEntries(entries, 7)).toHaveLength(1);
    expect(clusterEntries(entries, 13)).toHaveLength(2);
  });

  it('clamps visual radius growth', () => {
    const bucket = getZoomBucket(13);

    expect(getClusterRadiusPx(1, bucket)).toBeGreaterThanOrEqual(18);
    expect(getClusterRadiusPx(1000, bucket)).toBeLessThanOrEqual(48);
  });
});

describe('moodScoreToColor', () => {
  it('returns red, amber, and green anchor colors', () => {
    expect(moodScoreToColor(0)).toBe('#ef4444');
    expect(moodScoreToColor(0.5)).toBe('#f59e0b');
    expect(moodScoreToColor(1)).toBe('#22c55e');
  });
});

function makeEntry(
  id: string,
  mood: MoodEntry['mood'],
  latitude: number,
  longitude: number,
): MoodEntry {
  return {
    ...baseEntry,
    id,
    mood,
    latitude,
    longitude,
  };
}
