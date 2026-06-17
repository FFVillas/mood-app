import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing, Typography } from '../constants/theme';
import type { Mood } from '../lib/moodTypes';

type Props = {
  error: string | null;
  hasSubmitted: boolean;
  status: 'idle' | 'loading' | 'submitted' | 'error';
  onSubmit: (mood: Mood) => void;
};

export function MoodSheet({ error, hasSubmitted, status, onSubmit }: Props) {
  const insets = useSafeAreaInsets();
  const isLoading = status === 'loading';
  const isSubmitted = hasSubmitted || status === 'submitted';

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + Spacing.md }]}>
      <View style={styles.handle} />

      <Text style={styles.title}>How are you feeling today?</Text>
      <Text style={styles.description}>
        Your exact location is never saved. We blur it into a nearby area before it appears on the map.
      </Text>

      {isSubmitted ? (
        <View style={styles.submittedCard}>
          <Text style={styles.submittedTitle}>Mood saved for today</Text>
          <Text style={styles.submittedText}>Come back tomorrow to add another signal.</Text>
        </View>
      ) : (
        <View style={styles.actions}>
          <MoodButton
            disabled={isLoading}
            label="Good"
            color={Colors.good}
            onPress={() => onSubmit('good')}
          />
          <MoodButton
            disabled={isLoading}
            label="Bad"
            color={Colors.bad}
            onPress={() => onSubmit('bad')}
          />
        </View>
      )}

      {isLoading && (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={Colors.textPrimary} />
          <Text style={styles.loadingText}>Preparing your private mood area...</Text>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

function MoodButton({
  color,
  disabled,
  label,
  onPress,
}: {
  color: string;
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: pressed || disabled ? 0.72 : 1 },
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    bottom: 0,
    left: 0,
    padding: Spacing.lg,
    position: 'absolute',
    right: 0,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: Colors.border,
    borderRadius: 999,
    height: 4,
    marginBottom: Spacing.md,
    width: 44,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Typography.title,
    fontWeight: '700',
  },
  description: {
    color: Colors.textSecondary,
    fontSize: Typography.body,
    lineHeight: 22,
    marginTop: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  button: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    paddingVertical: Spacing.md,
  },
  buttonText: {
    color: '#08110C',
    fontSize: Typography.subtitle,
    fontWeight: '800',
  },
  submittedCard: {
    backgroundColor: Colors.surfaceRaised,
    borderColor: Colors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: Spacing.lg,
    padding: Spacing.md,
  },
  submittedTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.subtitle,
    fontWeight: '700',
  },
  submittedText: {
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  loadingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  loadingText: {
    color: Colors.textSecondary,
  },
  error: {
    color: Colors.badSoft,
    marginTop: Spacing.md,
  },
});
