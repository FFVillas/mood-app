import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import type { MoodEntry } from './moodTypes';

const DEVICE_ID_KEY = 'mood-map:device-id';
const ENTRIES_KEY = 'mood-map:entries';

export async function getDeviceId(): Promise<string> {
  const existing = await AsyncStorage.getItem(DEVICE_ID_KEY);

  if (existing) {
    return existing;
  }

  const deviceId = Crypto.randomUUID();
  await AsyncStorage.setItem(DEVICE_ID_KEY, deviceId);

  return deviceId;
}

export async function getStoredEntries(): Promise<MoodEntry[]> {
  const serialized = await AsyncStorage.getItem(ENTRIES_KEY);

  if (!serialized) {
    return [];
  }

  try {
    const parsed = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveMoodEntry(entry: MoodEntry): Promise<MoodEntry[]> {
  const entries = await getStoredEntries();
  const nextEntries = [entry, ...entries];

  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(nextEntries));

  return nextEntries;
}

export async function hasSubmittedToday(date = new Date()): Promise<boolean> {
  const entries = await getStoredEntries();
  const todayKey = toLocalDateKey(date);

  return entries.some((entry) => toLocalDateKey(new Date(entry.createdAt)) === todayKey);
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
}
