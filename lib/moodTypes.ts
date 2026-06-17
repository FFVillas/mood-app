export type Mood = 'good' | 'bad';

export type MoodSource = 'local' | 'mock';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type MoodEntry = Coordinates & {
  id: string;
  mood: Mood;
  createdAt: string;
  privacyRadiusKm: number;
  source: MoodSource;
};

export type MoodCluster = Coordinates & {
  id: string;
  count: number;
  goodCount: number;
  badCount: number;
  score: number;
  radiusPx: number;
  privacyRadiusKm: number;
  zoomBucket: ZoomBucket;
};

export type ZoomBucket = 'regional' | 'metro' | 'city' | 'local';

export type MapBounds = {
  west: number;
  south: number;
  east: number;
  north: number;
};
