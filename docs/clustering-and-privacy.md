# Clustering And Privacy

The app does not cluster exact GPS points. Raw device location is used only during the submit action, converted into an obscured point, and then discarded.

## Privacy Rules

- Request foreground location only when the user submits a mood.
- Store only the fuzzed coordinate and `privacyRadiusKm`.
- Offset the stored point so the user is not at the center of the visual area.
- Enforce a minimum privacy radius before any clustering or rendering.
- Use Jakarta as a development fallback when location permission is denied.

`fuzzLocation` is pure and testable. It accepts injectable randomness so tests can prove the offset remains inside the privacy radius.

## Clustering Rules

`clusterEntries` is intentionally plain TypeScript for the MVP.

It groups entries by zoom bucket:

- `regional`: large regional/country-scale areas.
- `metro`: province or metro-scale areas.
- `city`: city and nearby suburb areas.
- `local`: most detailed view, still based only on obscured points.

Each output cluster contains:

- `count`
- `goodCount`
- `badCount`
- `score = goodCount / count`
- `radiusPx`
- `privacyRadiusKm`
- approximate cluster center

The render radius is clamped with square-root growth so high-count areas become larger without covering the whole map.

## Why Not Start With A Cluster Library

Libraries such as `react-native-clusterer` and Supercluster are useful for scale, but their job is grouping points. They do not define this app's privacy radius, offset rules, semantic zoom buckets, or metaball rendering.

If the dataset grows, a clustering library can replace the internal grouping implementation later while keeping the same `MoodCluster[]` output shape.
