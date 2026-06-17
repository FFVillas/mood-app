import {
  Camera,
  Map,
  type InitialViewState,
  type ViewStateChangeEvent,
} from '@maplibre/maplibre-react-native';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NativeSyntheticEvent } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { ClusterCircleLayer } from './ClusterCircleLayer';
import { MetaballOverlay, type ScreenCluster } from './MetaballOverlay';
import type { MoodCluster } from '../lib/moodTypes';

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron';

type Props = {
  clusters: MoodCluster[];
  onZoomChange: (zoom: number) => void;
};

export function EmotionMap({ clusters, onZoomChange }: Props) {
  const mapRef = useRef<any>(null);
  const isMovingRef = useRef(false);

  const [styleLoaded, setStyleLoaded] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [screenClusters, setScreenClusters] = useState<ScreenCluster[]>([]);
  const [hasProjected, setHasProjected] = useState(false);

  const initialViewState = useMemo<InitialViewState>(
    () => ({
      center: [106.8456, -6.2088],
      zoom: 7,
    }),
    [],
  );

  const projectClusters = useCallback(async () => {
    if (!mapRef.current?.project || clusters.length === 0) {
      return [];
    }

    const projected = await Promise.all(
      clusters.map(async (cluster) => {
        try {
          const point = await mapRef.current?.project?.([
            cluster.longitude,
            cluster.latitude,
          ]);

          if (!point) {
            return null;
          }

          const x = Array.isArray(point) ? point[0] : point.x;
          const y = Array.isArray(point) ? point[1] : point.y;

          return {
            id: cluster.id,
            x,
            y,
            radius: cluster.radiusPx,
            score: cluster.score,
          };
        } catch {
          return null;
        }
      }),
    );

    return projected.filter((cluster): cluster is ScreenCluster => Boolean(cluster));
  }, [clusters]);

  useEffect(() => {
    if (!styleLoaded || isMoving) {
      return;
    }

    projectClusters().then((nextClusters) => {
      setScreenClusters(nextClusters);
      setHasProjected(nextClusters.length > 0);
    });
  }, [isMoving, projectClusters, styleLoaded]);

  const handleRegionIsChanging = useCallback(() => {
    if (!isMovingRef.current) {
      isMovingRef.current = true;
      setIsMoving(true);
    }
  }, []);

  const handleRegionDidChange = useCallback(
    async (event: NativeSyntheticEvent<ViewStateChangeEvent>) => {
      // Read the zoom synchronously: the synthetic event is recycled after this
      // handler's synchronous portion completes, so `event.nativeEvent` becomes
      // null once we `await` below. Capturing it first also ensures re-clustering
      // actually fires on every region change.
      const nextZoom = event.nativeEvent?.zoom;

      isMovingRef.current = false;
      setIsMoving(false);

      if (typeof nextZoom === 'number') {
        onZoomChange(nextZoom);
      }

      const nextScreenClusters = await projectClusters();

      setScreenClusters(nextScreenClusters);
      setHasProjected(nextScreenClusters.length > 0);
    },
    [onZoomChange, projectClusters],
  );

  const showCircles = !styleLoaded || isMoving || !hasProjected;
  const showMetaballs = styleLoaded && !isMoving && hasProjected;

  return (
    <View style={styles.container}>
      <Map
        ref={mapRef}
        style={styles.map}
        mapStyle={MAP_STYLE}
        attribution={false}
        logo={false}
        onDidFinishLoadingStyle={() => setStyleLoaded(true)}
        onRegionDidChange={handleRegionDidChange}
        onRegionIsChanging={handleRegionIsChanging}
      >
        <Camera initialViewState={initialViewState} />
        {styleLoaded && showCircles && <ClusterCircleLayer clusters={clusters} />}
      </Map>

      {showMetaballs && <MetaballOverlay clusters={screenClusters} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});
