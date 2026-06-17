import {
  Blur,
  Canvas,
  Circle,
  ColorMatrix,
  Group,
  Paint,
} from '@shopify/react-native-skia';
import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { moodScoreToColor } from '../lib/clustering';

export type ScreenCluster = {
  id: string;
  x: number;
  y: number;
  radius: number;
  score: number;
};

type Props = {
  clusters: ScreenCluster[];
  showDebug?: boolean;
};

// Kept moderate so a lone small cluster's blurred core still clears the alpha
// threshold (a larger blur washes small blobs out entirely → they only appear
// in the MapLibre circle layer while panning). Tunable.
const BLUR = 18;

// Match the translucency of the MapLibre circle layer so the idle (metaball)
// and panning (circle) states look consistent and the map stays visible behind.
const METABALL_OPACITY = 0.72;

// Alpha-only threshold: RGB rows are identity so the blurred colors of
// neighbouring blobs blend through into the merged "neck", while the alpha ramp
// keeps the silhouette crisp. The cut sits ~0.4 (40*a - 16) so small blobs are
// not eaten by the blur; raise the offset toward -28 for crisper necks.
const THRESHOLD_MATRIX: number[] = [
  1, 0, 0, 0, 0,
  0, 1, 0, 0, 0,
  0, 0, 1, 0, 0,
  0, 0, 0, 40, -16,
];

export function MetaballOverlay({ clusters, showDebug = false }: Props) {
  // A single layer (not one per mood group) is what lets adjacent blobs of
  // different scores blend their colors smoothly where they overlap.
  const layerPaint = useMemo(
    () => (
      <Paint>
        <Blur blur={BLUR} />
        <ColorMatrix matrix={THRESHOLD_MATRIX} />
      </Paint>
    ),
    [],
  );

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Canvas style={StyleSheet.absoluteFill}>
        {/* Outer group applies opacity to the fully-composited metaball bitmap,
            so the neck/blending is built at full alpha first, then made
            translucent as a whole (vs. fading each circle before the blur). */}
        <Group opacity={METABALL_OPACITY}>
          <Group layer={layerPaint}>
            {clusters.map((cluster) => (
              <Circle
                key={cluster.id}
                cx={cluster.x}
                cy={cluster.y}
                r={cluster.radius}
                color={moodScoreToColor(cluster.score)}
              />
            ))}
          </Group>
        </Group>

        {showDebug &&
          clusters.map((cluster) => (
            <Circle
              key={`debug-${cluster.id}`}
              cx={cluster.x}
              cy={cluster.y}
              r={3}
              color="#FFFFFF"
            />
          ))}
      </Canvas>
    </View>
  );
}
