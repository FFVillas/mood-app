import type {
  Coordinates,
  MapBounds,
  MoodCluster,
  MoodEntry,
  ZoomBucket,
} from './moodTypes';

type BucketConfig = {
  bucket: ZoomBucket;
  minZoom: number;
  cellSizeDeg: number;
  minVisualRadiusPx: number;
  maxVisualRadiusPx: number;
};

const BUCKETS: BucketConfig[] = [
  {
    bucket: 'regional',
    minZoom: 0,
    cellSizeDeg: 6,
    minVisualRadiusPx: 28,
    maxVisualRadiusPx: 78,
  },
  {
    bucket: 'metro',
    minZoom: 5,
    cellSizeDeg: 1.25,
    minVisualRadiusPx: 24,
    maxVisualRadiusPx: 68,
  },
  {
    bucket: 'city',
    minZoom: 9,
    cellSizeDeg: 0.28,
    minVisualRadiusPx: 20,
    maxVisualRadiusPx: 58,
  },
  {
    bucket: 'local',
    minZoom: 12.5,
    cellSizeDeg: 0.08,
    minVisualRadiusPx: 18,
    maxVisualRadiusPx: 48,
  },
];

// The display position of a cluster is snapped to the centroid of its densest
// sub-region (this many subdivisions per coarse cell), not the arithmetic mean
// of all members. Averaging two distant groups in one coarse cell (e.g. Sumatra
// + the Malay peninsula at regional zoom) places the marker in the ocean
// between them; the densest sub-cell keeps it on land where the data actually
// concentrates.
const SUBCELL_DIVISIONS = 5;

type SubCell = {
  latSum: number;
  lonSum: number;
  count: number;
};

type MutableCluster = {
  id: string;
  count: number;
  goodCount: number;
  badCount: number;
  maxPrivacyRadiusKm: number;
  subCells: Map<string, SubCell>;
};

export function getZoomBucket(zoom: number): BucketConfig {
  return BUCKETS.reduce((current, config) => {
    return zoom >= config.minZoom ? config : current;
  }, BUCKETS[0]);
}

export function clusterEntries(
  entries: MoodEntry[],
  zoom: number,
  bounds?: MapBounds,
): MoodCluster[] {
  const bucketConfig = getZoomBucket(zoom);
  const subCellSizeDeg = bucketConfig.cellSizeDeg / SUBCELL_DIVISIONS;
  const groups = new Map<string, MutableCluster>();

  entries.forEach((entry) => {
    if (bounds && !isWithinBounds(entry, bounds)) {
      return;
    }

    const key = getCellKey(entry.latitude, entry.longitude, bucketConfig.cellSizeDeg);
    let existing = groups.get(key);

    if (!existing) {
      existing = {
        id: `${bucketConfig.bucket}:${key}`,
        count: 0,
        goodCount: 0,
        badCount: 0,
        maxPrivacyRadiusKm: 0,
        subCells: new Map(),
      };
      groups.set(key, existing);
    }

    existing.count += 1;
    existing.goodCount += entry.mood === 'good' ? 1 : 0;
    existing.badCount += entry.mood === 'bad' ? 1 : 0;
    existing.maxPrivacyRadiusKm = Math.max(
      existing.maxPrivacyRadiusKm,
      entry.privacyRadiusKm,
    );

    const subKey = getCellKey(entry.latitude, entry.longitude, subCellSizeDeg);
    const subCell = existing.subCells.get(subKey);

    if (subCell) {
      subCell.latSum += entry.latitude;
      subCell.lonSum += entry.longitude;
      subCell.count += 1;
    } else {
      existing.subCells.set(subKey, {
        latSum: entry.latitude,
        lonSum: entry.longitude,
        count: 1,
      });
    }
  });

  return Array.from(groups.values())
    .map((cluster) => {
      const score = cluster.count === 0 ? 0.5 : cluster.goodCount / cluster.count;
      const center = getDensestCenter(cluster.subCells);

      return {
        id: cluster.id,
        latitude: center.latitude,
        longitude: center.longitude,
        count: cluster.count,
        goodCount: cluster.goodCount,
        badCount: cluster.badCount,
        score,
        radiusPx: getClusterRadiusPx(cluster.count, bucketConfig),
        privacyRadiusKm: cluster.maxPrivacyRadiusKm,
        zoomBucket: bucketConfig.bucket,
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function getClusterRadiusPx(
  count: number,
  bucketConfig: BucketConfig = getZoomBucket(10),
): number {
  const scaled = bucketConfig.minVisualRadiusPx + Math.sqrt(count) * 8;

  return Math.min(bucketConfig.maxVisualRadiusPx, Math.max(bucketConfig.minVisualRadiusPx, scaled));
}

export function moodScoreToColor(score: number): string {
  const bad = { r: 239, g: 68, b: 68 };
  const mixed = { r: 245, g: 158, b: 11 };
  const good = { r: 34, g: 197, b: 94 };

  if (score < 0.5) {
    return rgbToHex(interpolateColor(bad, mixed, score / 0.5));
  }

  return rgbToHex(interpolateColor(mixed, good, (score - 0.5) / 0.5));
}

function getDensestCenter(subCells: Map<string, SubCell>): Coordinates {
  let densest: SubCell | undefined;

  subCells.forEach((subCell) => {
    if (!densest || subCell.count > densest.count) {
      densest = subCell;
    }
  });

  if (!densest) {
    return { latitude: 0, longitude: 0 };
  }

  return {
    latitude: densest.latSum / densest.count,
    longitude: densest.lonSum / densest.count,
  };
}

function getCellKey(latitude: number, longitude: number, cellSizeDeg: number): string {
  const latCell = Math.floor((latitude + 90) / cellSizeDeg);
  const lonCell = Math.floor((longitude + 180) / cellSizeDeg);

  return `${latCell}:${lonCell}`;
}

function isWithinBounds(entry: MoodEntry, bounds: MapBounds): boolean {
  return (
    entry.latitude >= bounds.south &&
    entry.latitude <= bounds.north &&
    entry.longitude >= bounds.west &&
    entry.longitude <= bounds.east
  );
}

function interpolateColor(
  start: { r: number; g: number; b: number },
  end: { r: number; g: number; b: number },
  amount: number,
): { r: number; g: number; b: number } {
  return {
    r: Math.round(start.r + (end.r - start.r) * amount),
    g: Math.round(start.g + (end.g - start.g) * amount),
    b: Math.round(start.b + (end.b - start.b) * amount),
  };
}

function rgbToHex(color: { r: number; g: number; b: number }): string {
  return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

function toHex(value: number): string {
  return value.toString(16).padStart(2, '0');
}
