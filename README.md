# High-Performance News Aggregator (React Core Web Vitals Exercise)

This project serves as a comprehensive case study in locating and fixing frontend performance debt utilizing modern React techniques. It is designed around Google's Core Web Vitals metrics, deliberately contrasting an unoptimized legacy configuration with a fully enhanced, high-performance web architecture pulling top stories from HackerNews.

## Architecture Highlights
- **Framework**: Vite + React
- **Performance Tooling**: Chrome DevTools, Lighthouse, TanStack Virtual, `rollup-plugin-visualizer`.
- **Target Metrics**: LCP (Largest Contentful Paint), CLS (Cumulative Layout Shift), AND INP (Interaction to Next Paint).

## How to explore the "Slow" Version (Phase 1)
The `slow-version` branch features egregious, deliberate anti-patterns like consecutive network loops, full `lodash` dependency bloat, enormous un-constrained Hero images causing layout shift, and thousands of synchronous DOM node renderings.

1. Switch into the intentionally sluggish branch:
   ```bash
   git checkout slow-version
   ```
2. Install standard dependencies:
   ```bash
   npm install
   ```
3. Run the development server and observe the layout shifts and input latency (filtering the list):
   ```bash
   npm run dev
   ```

## How to explore the "Fast" Version (Phase 3)
The `main` branch (and `fast-version` branch equivalent) exhibits peak performance logic: Promise.all parallel array network bursts, explicit CSS dimensions bounding pre-calculated WEBP layout spaces, heavily memoized logic trees, detached `Intl.DateTimeFormat` configurations, and DOM virtualization via `@tanstack/react-virtual`.

1. Ensure you are on the primary branch:
   ```bash
   git checkout main
   ```
2. Install the necessary optimization dependencies:
   ```bash
   npm install
   ```
3. Launch the fast build:
   ```bash
   npm run dev
   ```
   > You can also run `npm run build` to output the bundled `dist/` configuration, which automatically invokes a visualizer report confirming that `lodash` and component `Code Splitting` (lazy loading) drastically slashed file weights.

## Audit Documentation

Please refer to `PERFORMANCE.md` located in the root of the repository. It encompasses the exact, measured hypotheses and baseline-to-target tracking matrix recording how applying the optimization solutions improved Lighthouse metrics specifically.
