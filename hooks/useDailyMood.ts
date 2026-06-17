import * as Location from 'expo-location';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { fuzzLocation } from '../lib/privacy';
import {
  getDeviceId,
  getStoredEntries,
  hasSubmittedToday,
  saveMoodEntry,
} from '../lib/storage';
import type { Coordinates, Mood, MoodEntry } from '../lib/moodTypes';

const JAKARTA_FALLBACK: Coordinates = {
  latitude: -6.2088,
  longitude: 106.8456,
};

type SubmissionStatus = 'idle' | 'loading' | 'submitted' | 'error';

export function useDailyMood() {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [status, setStatus] = useState<SubmissionStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setStatus('loading');
    const [storedEntries, submitted] = await Promise.all([
      getStoredEntries(),
      hasSubmittedToday(),
    ]);

    setEntries(storedEntries);
    setHasSubmitted(submitted);
    setStatus(submitted ? 'submitted' : 'idle');
  }, []);

  useEffect(() => {
    refresh().catch(() => {
      setError('Could not load your saved mood.');
      setStatus('error');
    });
  }, [refresh]);

  const submitMood = useCallback(
    async (mood: Mood) => {
      if (hasSubmitted) {
        return;
      }

      setStatus('loading');
      setError(null);

      try {
        const submitted = await hasSubmittedToday();

        if (submitted) {
          setHasSubmitted(true);
          setStatus('submitted');
          return;
        }

        const rawLocation = await getSubmissionLocation();
        const obscuredLocation = fuzzLocation(rawLocation);
        const deviceId = await getDeviceId();
        const createdAt = new Date().toISOString();

        const entry: MoodEntry = {
          id: `${deviceId}:${createdAt}`,
          mood,
          createdAt,
          latitude: obscuredLocation.latitude,
          longitude: obscuredLocation.longitude,
          privacyRadiusKm: obscuredLocation.privacyRadiusKm,
          source: 'local',
        };

        const nextEntries = await saveMoodEntry(entry);

        setEntries(nextEntries);
        setHasSubmitted(true);
        setStatus('submitted');
      } catch {
        setError('Could not submit your mood. Please try again.');
        setStatus('error');
      }
    },
    [hasSubmitted],
  );

  return useMemo(
    () => ({
      entries,
      error,
      hasSubmitted,
      refresh,
      status,
      submitMood,
    }),
    [entries, error, hasSubmitted, refresh, status, submitMood],
  );
}

async function getSubmissionLocation(): Promise<Coordinates> {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== Location.PermissionStatus.GRANTED) {
    return JAKARTA_FALLBACK;
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}
