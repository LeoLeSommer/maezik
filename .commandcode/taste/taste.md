# Taste

## Workflow

- Expects the assistant to actually run/drive the app itself (take control of the browser, reproduce the issue, iterate) and deliver something verified as working, instead of stopping at green tests with "remaining: visual verification" caveats. Confidence: 0.75

## UI / UX

- Prefers minimal-disruption layout behavior in dynamic UIs: elements should keep roughly their position and push neighbours along rather than trigger a global reflow, and accepting some empty space is better than a "brutal" reorganization. Confidence: 0.6
