import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EmotionMap } from '../components/EmotionMap';
import { MapLegend } from '../components/MapLegend';
import { MoodSheet } from '../components/MoodSheet';
import { Colors } from '../constants/theme';
import { useDailyMood } from '../hooks/useDailyMood';
import { useMapClusters } from '../hooks/useMapClusters';

export default function HomeScreen() {
  const [zoom, setZoom] = useState(7);
  const dailyMood = useDailyMood();
  const clusters = useMapClusters(dailyMood.entries, zoom);

  return (
    <View style={styles.container}>
      <EmotionMap clusters={clusters} onZoomChange={setZoom} />
      <MapLegend />
      <MoodSheet
        error={dailyMood.error}
        hasSubmitted={dailyMood.hasSubmitted}
        status={dailyMood.status}
        onSubmit={dailyMood.submitMood}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.background,
    flex: 1,
  },
});
