import { GeoJSONSource, Layer } from '@maplibre/maplibre-react-native';
import React, { useMemo } from 'react';

import type { MoodCluster } from '../lib/moodTypes';

type Props = {
  clusters: MoodCluster[];
};

export function ClusterCircleLayer({ clusters }: Props) {
  const data = useMemo(() => clustersToFeatureCollection(clusters), [clusters]);

  return (
    <GeoJSONSource id="mood-clusters-source" data={data}>
      <Layer
        id="mood-clusters"
        type="circle"
        paint={
          {
            'circle-radius': ['get', 'radiusPx'],
            'circle-color': [
              'interpolate',
              ['linear'],
              ['get', 'score'],
              0,
              '#EF4444',
              0.5,
              '#F59E0B',
              1,
              '#22C55E',
            ],
            'circle-opacity': 0.72,
            'circle-stroke-color': '#FFFFFF',
            'circle-stroke-width': 1,
            'circle-stroke-opacity': 0.25,
            'circle-blur': 0.15,
          } as never
        }
      />
    </GeoJSONSource>
  );
}

export function clustersToFeatureCollection(clusters: MoodCluster[]) {
  return {
    type: 'FeatureCollection' as const,
    features: clusters.map((cluster) => ({
      type: 'Feature' as const,
      id: cluster.id,
      geometry: {
        type: 'Point' as const,
        coordinates: [cluster.longitude, cluster.latitude],
      },
      properties: {
        id: cluster.id,
        count: cluster.count,
        goodCount: cluster.goodCount,
        badCount: cluster.badCount,
        score: cluster.score,
        radiusPx: cluster.radiusPx,
        privacyRadiusKm: cluster.privacyRadiusKm,
        zoomBucket: cluster.zoomBucket,
      },
    })),
  };
}
