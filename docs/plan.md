# Mood Map — Project Plan

## Stack

- Expo SDK 55 + React Native 0.83.6 + React 19.2.0
- Expo Router for navigation
- MapLibre React Native v11 (requires dev build, New Architecture)
- React Native Skia v2.4.18 (metaball overlay)
- AsyncStorage for local persistence
- Supabase deferred until local MVP is stable

## Architecture

```
MoodSheet → useDailyMood → fuzzLocation → storage (AsyncStorage)
getMockEntries ─┐
storage entries─┤→ useMapClusters → clusterEntries → MoodCluster[]
                                                         │
                                         ┌───────────────┴───────────────┐
                                  ClusterCircleLayer            MetaballOverlay
                                 (MapLibre, while panning)   (Skia, when idle)
```

## Key Design Rules

- Raw GPS is **never stored**. `fuzzLocation` offsets the point 2–5 km and discards the original.
- Both MapLibre circles and Skia metaballs consume the **same `MoodCluster[]`** output. The Skia layer can be disabled and the map still works.
- Clustering is pure TypeScript first (`lib/clustering.ts`). No cluster library dependency.
- Zoom bucket thresholds: regional (0+), metro (5+), city (9+), local (12.5+).

## Phases

| Phase | Goal | Status |
|-------|------|--------|
| 0 | Expo dev build scaffold | ✅ |
| 1 | Mood model, dummy data, local storage | ✅ |
| 2 | Privacy location fuzzing | ✅ |
| 3 | MapLibre gray map + circle clusters | ✅ |
| 4 | Zoom-aware clustering | ✅ |
| 5 | Skia metaball overlay | ✅ |
| 6 | UX polish, legend, states | ✅ |
| 7 | Tests + docs | ✅ |
| 8 | Supabase backend | ⏳ deferred |

## File Map

| File | Purpose |
|------|---------|
| `lib/moodTypes.ts` | Shared types: `Mood`, `MoodEntry`, `MoodCluster`, `ZoomBucket` |
| `lib/privacy.ts` | `fuzzLocation` — offsets GPS, never stores raw coords |
| `lib/clustering.ts` | `clusterEntries` — zoom buckets, score, radius clamping |
| `lib/mockData.ts` | Dummy entries around Jakarta/SEA |
| `lib/storage.ts` | AsyncStorage: device ID, daily guard, saved entries |
| `hooks/useDailyMood.ts` | Submit flow: location → fuzz → store |
| `hooks/useMapClusters.ts` | Combines mock + local entries, re-clusters on zoom |
| `components/EmotionMap.tsx` | MapLibre map + camera tracking + layer switching |
| `components/ClusterCircleLayer.tsx` | MapLibre circle layer (fallback + during pan) |
| `components/MetaballOverlay.tsx` | Skia blur+threshold metaballs (when idle) |
| `components/MoodSheet.tsx` | Good/Bad picker, all submission states |
| `components/MapLegend.tsx` | Good/Mixed/Bad color key |
| `__tests__/` | Privacy offset, clustering math, date key tests |
| `__mocks__/` | AsyncStorage + expo-crypto Jest mocks |

## On-Device Refinements (post dev-build)

- **Metaballs**: single Skia layer, per-cluster continuous color via `moodScoreToColor`, blur tuned down (18) so small clusters don't vanish, and `~0.72` opacity (outer `Group`) so the map shows through and the idle↔panning swap is not jarring.
- **Cluster position**: snapped to the densest sub-cell centroid (not the global average) so low-zoom clusters spanning water (e.g. Sumatra + peninsula) no longer drop a marker in the ocean.
- **Known trade-off**: bubble radius is a fixed pixel size, so zoomed-out bubbles visually overlap neighbouring countries. Inherent to cluster bubbles; tune per-bucket radii if needed.

## Next Steps After Tests Pass

```bash
npx expo prebuild --clean   # generate android/ and ios/
npx expo run:android         # build + install dev app on phone
npm start                    # start Metro for dev-client
```
