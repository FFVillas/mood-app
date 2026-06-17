import type { Coordinates, Mood, MoodEntry } from './moodTypes';

type CitySeed = Coordinates & {
  name: string;
  entries: Array<{ mood: Mood; count: number }>;
};

const CITY_SEEDS: CitySeed[] = [
  { name: 'Jakarta', latitude: -6.2088, longitude: 106.8456, entries: [{ mood: 'good', count: 10 }, { mood: 'bad', count: 6 }] },
  { name: 'Bogor', latitude: -6.5971, longitude: 106.806, entries: [{ mood: 'good', count: 5 }, { mood: 'bad', count: 3 }] },
  { name: 'Depok', latitude: -6.4025, longitude: 106.7942, entries: [{ mood: 'good', count: 4 }, { mood: 'bad', count: 4 }] },
  { name: 'Tangerang', latitude: -6.1783, longitude: 106.6319, entries: [{ mood: 'good', count: 3 }, { mood: 'bad', count: 5 }] },
  { name: 'Bekasi', latitude: -6.2383, longitude: 106.9756, entries: [{ mood: 'good', count: 5 }, { mood: 'bad', count: 2 }] },
  { name: 'Bandung', latitude: -6.9175, longitude: 107.6191, entries: [{ mood: 'good', count: 7 }, { mood: 'bad', count: 3 }] },
  { name: 'Semarang', latitude: -6.9667, longitude: 110.4167, entries: [{ mood: 'good', count: 4 }, { mood: 'bad', count: 3 }] },
  { name: 'Yogyakarta', latitude: -7.7956, longitude: 110.3695, entries: [{ mood: 'good', count: 6 }, { mood: 'bad', count: 2 }] },
  { name: 'Surabaya', latitude: -7.2575, longitude: 112.7521, entries: [{ mood: 'good', count: 5 }, { mood: 'bad', count: 5 }] },
  { name: 'Denpasar', latitude: -8.65, longitude: 115.2167, entries: [{ mood: 'good', count: 6 }, { mood: 'bad', count: 2 }] },
  { name: 'Medan', latitude: 3.5952, longitude: 98.6722, entries: [{ mood: 'good', count: 4 }, { mood: 'bad', count: 3 }] },
  { name: 'Singapore', latitude: 1.3521, longitude: 103.8198, entries: [{ mood: 'good', count: 6 }, { mood: 'bad', count: 3 }] },
  { name: 'Kuala Lumpur', latitude: 3.139, longitude: 101.6869, entries: [{ mood: 'good', count: 3 }, { mood: 'bad', count: 4 }] },
];

export function getMockEntries(): MoodEntry[] {
  const now = new Date('2026-06-17T08:00:00.000Z');
  const entries: MoodEntry[] = [];

  CITY_SEEDS.forEach((city, cityIndex) => {
    city.entries.forEach(({ mood, count }) => {
      for (let index = 0; index < count; index += 1) {
        const jitter = getJitter(cityIndex, index);

        entries.push({
          id: `mock-${city.name.toLowerCase().replace(/\s+/g, '-')}-${mood}-${index}`,
          mood,
          createdAt: new Date(now.getTime() - (cityIndex + index) * 3600000).toISOString(),
          latitude: city.latitude + jitter.latitude,
          longitude: city.longitude + jitter.longitude,
          privacyRadiusKm: 3 + ((cityIndex + index) % 3),
          source: 'mock',
        });
      }
    });
  });

  return entries;
}

function getJitter(cityIndex: number, entryIndex: number): Coordinates {
  const angle = (cityIndex * 41 + entryIndex * 73) * (Math.PI / 180);
  const distance = 0.015 + ((cityIndex + entryIndex) % 5) * 0.012;

  return {
    latitude: Math.sin(angle) * distance,
    longitude: Math.cos(angle) * distance,
  };
}
