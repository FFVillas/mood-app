import { useMemo } from 'react';

import { clusterEntries } from '../lib/clustering';
import { getMockEntries } from '../lib/mockData';
import type { MapBounds, MoodEntry } from '../lib/moodTypes';

export function useMapClusters(
  localEntries: MoodEntry[],
  zoom: number,
  bounds?: MapBounds,
) {
  return useMemo(() => {
    const allEntries = [...getMockEntries(), ...localEntries];

    return clusterEntries(allEntries, zoom, bounds);
  }, [bounds, localEntries, zoom]);
}
