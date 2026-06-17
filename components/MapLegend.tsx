import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '../constants/theme';

const ITEMS = [
  { color: Colors.good, label: 'Good' },
  { color: Colors.mixed, label: 'Mixed' },
  { color: Colors.bad, label: 'Bad' },
];

export function MapLegend() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { top: insets.top + Spacing.md }]}>
      {ITEMS.map((item) => (
        <View key={item.label} style={styles.item}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: 'rgba(15, 17, 21, 0.82)',
    borderColor: Colors.border,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.sm,
    left: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    position: 'absolute',
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  dot: {
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  label: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
});
