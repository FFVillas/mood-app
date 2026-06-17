---
name: Mood Map App
overview: Build a React Native Expo app where users log daily moods (Good/Bad), visualized on a world map as fluid, organic heatmap blobs that aggregate by zoom level while preserving location privacy.
todos:
  - id: init-expo
    content: Initialize Expo project with Expo Router, configure TypeScript and base dependencies
    status: in_progress
  - id: install-deps
    content: "Install and configure: @maplibre/maplibre-react-native, h3-js, expo-location, expo-crypto, AsyncStorage"
    status: pending
  - id: constants-theme
    content: Create constants/theme.ts with colors, zoom→H3 resolution map, and heatmap config values
    status: pending
  - id: lib-privacy
    content: Implement lib/privacy.ts (lat/lng fuzzing with random bearing + distance)
    status: completed
  - id: lib-h3
    content: Implement lib/h3Utils.ts (zoom-to-resolution mapping, cluster GeoJSON builder)
    status: pending
  - id: lib-storage
    content: Implement lib/storage.ts (device ID generation, daily mood limit, local mood cache)
    status: completed
  - id: lib-mockdata
    content: Create lib/mockData.ts with seeded global mood entries for map testing
    status: pending
  - id: hooks
    content: Implement useLocation.ts and useDailyMood.ts hooks
    status: completed
  - id: mood-picker
    content: Build MoodPicker component and index.tsx screen (Good/Bad UI, daily limit logic)
    status: in_progress
  - id: map-screen
    content: Build EmotionMap + HeatmapLayer components and map.tsx screen with zoom-based aggregation
    status: pending
  - id: navigation
    content: Wire up tab navigation layout with icons and styling
    status: pending
isProject: false
---

# Mood Map App — React Native Expo

## Architecture Overview

```mermaid
flowchart TD
    User["User"]
    MoodScreen["Mood Picker Screen"]
    Privacy["Privacy Layer\n(lat/lng fuzzing)"]
    LocalStore["AsyncStorage\n(daily limit + all entries)"]
    MockData["mockData.ts\n(seeded global entries)"]
    MapScreen["Map Screen"]
    H3["H3 Aggregation\n(zoom → resolution)"]
    MapLibre["MapLibre Map\n(heatmap layers)"]

    User --> MoodScreen
    MoodScreen --> Privacy
    Privacy --> LocalStore
    MapScreen --> H3
    LocalStore -->|"user's own entries"| H3
    MockData -->|"fake global entries"| H3
    H3 -->|"GeoJSON clusters"| MapLibre
```

## Tech Stack

- **Expo SDK** with **Expo Router** (file-based navigation, tabs)
- **`@maplibre/maplibre-react-native`** — open-source map, heatmap layers, no paid key
- **OpenFreeMap** tiles — completely free, no API key, gray/monotone style available
- **`h3-js`** — Uber's hexagonal spatial indexing for zoom-based aggregation
- **`expo-location`** — GPS permission and coordinates
- **`expo-crypto`** — stable anonymous device ID
- **`@react-native-async-storage/async-storage`** — daily limit enforcement locally
- **`lib/mockData.ts`** — seeded global mood entries spread across the world for visual testing

## Fluid Shape Strategy

MapLibre's native **heatmap layer** is used — it produces exactly the organic, blob-like, non-geometric shapes from the reference images without any custom shader work:

- Two separate heatmap layers: one for **good** (teal `#2DD4BF`) and one for **bad** (coral `#F87171`)
- Each layer has a color ramp from transparent → color, so edges fade naturally
- Where the two layers overlap, alpha blending creates a mixed-color zone automatically
- `heatmap-radius` scales with zoom so shapes grow/shrink proportionally
- `heatmap-weight` is driven by the cluster count (more entries = more intense blob)

This matches the "fluid/moody" look from reference image 1 (soft edges, non-geometric blobs), and is also the basis of the circle-merge behavior from reference image 2.

## Privacy Implementation (`lib/privacy.ts`)

```typescript
// Add random offset: random bearing + random distance in [MIN_KM, MAX_KM]
const MIN_KM = 1.5, MAX_KM = 4.0;
function fuzzLocation(lat: number, lng: number): { lat: number; lng: number }
```

- Distance: 1.5–4 km random radius (user is never at the center of their blob)
- Bearing: random 0–360°
- Only the fuzzed coordinates ever leave the device

## Zoom → H3 Resolution Mapping (`constants/theme.ts`)

| Map Zoom | H3 Resolution | Approx Cell Size |
|----------|--------------|-----------------|
| 0–3 | 1 | ~2,000,000 km² (continent) |
| 4–5 | 2 | ~87,000 km² (large country) |
| 6–7 | 3 | ~12,000 km² (state) |
| 8–9 | 4 | ~1,700 km² (metro area) |
| 10–11 | 5 | ~250 km² (city) |
| 12–13 | 6 | ~36 km² (district) |
| 14–15 | 7 | ~5 km² (neighborhood) |
| 16+ | 8 | ~0.7 km² (block) |

On each zoom-level change (snapped to the table above), client re-aggregates points into H3 cells at the matching resolution and rebuilds the GeoJSON source.

## Folder Structure

```
mood-app/
├── app/
│   ├── _layout.tsx              # Root layout (fonts, providers)
│   └── (tabs)/
│       ├── _layout.tsx          # Bottom tab bar
│       ├── index.tsx            # Mood Picker screen
│       └── map.tsx              # Map screen
├── components/
│   ├── MoodPicker.tsx           # Good/Bad selection card
│   ├── EmotionMap.tsx           # MapLibre + heatmap layers
│   └── HeatmapLayer.tsx         # Reusable good/bad layer pair
├── lib/
│   ├── privacy.ts               # Location fuzzing
│   ├── h3Utils.ts               # Zoom→resolution, clustering
│   ├── storage.ts               # AsyncStorage (daily limit, device ID, all entries)
│   └── mockData.ts              # Seeded global mood entries for map testing
├── hooks/
│   ├── useLocation.ts           # expo-location wrapper
│   └── useDailyMood.ts          # Submit mood, enforce daily limit
└── constants/
    └── theme.ts                 # Colors, zoom thresholds, H3 map
```

## Key Screens

**Mood Picker (`app/(tabs)/index.tsx`)**
- Large Good / Bad button cards, full-screen, minimal UI
- On tap: request location → fuzz → save to AsyncStorage
- Disabled after daily submission (shows "Come back tomorrow")
- Shows today's submission if already done

**Map Screen (`app/(tabs)/map.tsx`)**
- MapLibre map with monotone/gray tile style
- Two heatmap layers (good = teal, bad = coral) over the base map
- `onRegionIsChanging` → detect zoom snap → re-aggregate H3 clusters
- Initial camera: user's approximate location

## Local Data Shape (`lib/storage.ts`)

Each mood entry stored in AsyncStorage:

```typescript
type MoodEntry = {
  id: string;           // uuid
  mood: 'good' | 'bad';
  lat: number;          // privacy-fuzzed
  lng: number;          // privacy-fuzzed
  date: string;         // 'YYYY-MM-DD' for daily limit check
  createdAt: string;    // ISO timestamp
};
```

When Supabase is added later, the schema maps 1:1 to this — plus H3 index columns pre-computed on insert for efficient viewport queries.

## What's Deferred (Phase 2)

- Supabase integration (real DB, multi-device sync)
- Server-side viewport queries (currently all data is local + mock)
- More mood options beyond Good/Bad
- Contour line artistic overlay (like reference image 1 topographic lines)
- User mood history / personal stats screen
