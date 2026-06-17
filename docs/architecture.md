# Mood Map Architecture

Mood Map is a map-first Expo mobile app. Users submit one `good` or `bad` mood per day, and the app visualizes aggregate mood areas around Indonesia using dummy data plus local submissions.

## Stack

- Expo React Native with TypeScript.
- Expo Router for screen routing.
- MapLibre React Native for the basemap and reliable circle rendering.
- React Native Skia for the optional metaball overlay.
- AsyncStorage for local MVP persistence.
- Supabase is intentionally deferred until the local privacy and visualization behavior is stable.

## Data Flow

```mermaid
flowchart TD
  MoodSheet[MoodSheet] --> DailyHook[useDailyMood]
  DailyHook --> Location[Foreground location]
  Location --> Privacy[fuzzLocation]
  Privacy --> Storage[AsyncStorage]
  MockData[getMockEntries] --> ClusterHook[useMapClusters]
  Storage --> ClusterHook
  ClusterHook --> ClusterLogic[clusterEntries]
  ClusterLogic --> EmotionMap[EmotionMap]
  EmotionMap --> CircleLayer[MapLibre circles]
  EmotionMap --> SkiaLayer[Skia metaballs]
```

The important boundary is `MoodCluster[]`. Both MapLibre and Skia consume the same cluster output, so the metaball layer can be disabled without changing the data logic.

## Rendering Strategy

`ClusterCircleLayer` is the correctness layer. It renders the cluster data directly as MapLibre circles and remains visible while the map is moving.

`MetaballOverlay` is the polish layer. It projects the same clusters into screen coordinates after the map is idle, then draws blurred and thresholded Skia circles so nearby blobs visually connect.

This split keeps map interaction stable and makes visual bugs easier to isolate.
