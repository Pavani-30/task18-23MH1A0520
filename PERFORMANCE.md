# Performance Baseline and Optimization Plan

## Baseline Performance Report Table

| Metric / Issue | Baseline Score / Observation | Root Cause Analysis | Proposed Solution Hypothesis |
| :--- | :--- | :--- | :--- |
| **LCP (Largest Contentful Paint)** | ~6.8s | Large, unoptimized hero image blocking the main thread and lacking explicit size constraints. | Explicitly define dimensions (width/height), serve compressed format using sizing queries, and add `fetchpriority="high"`. |
| **INP (Interaction to Next Paint)** | TBT: ~1800ms; significant lag during text input. | Re-rendering 500+ DOM nodes synchronously on every keystroke, alongside expensive inline `Date` parsing. | Devise list virtualization (`react-window`) to dramatically reduce rendered DOM nodes. Implement `useDebounce` on the text filter. |
| **CLS (Cumulative Layout Shift)** | ~0.85 | Hero image loads late without predefined layout space, violently pushing all article DOM nodes down. | Lock layout boundaries using CSS `height` pre-allocation and `object-fit: cover` within a static container. |
| **Bundle Size (main.js)** | ~545kB | A complete import of the massive `lodash` library when only a single utility function is needed. | Completely eliminate lodash and replace with native, highly-optimized `Array.prototype.sort()`. |
| **Network Waterfall** | 501 serial network requests | Consecutive JSON fetches executed chronologically inside a blocking `for...of` loop. | Transition to parallelized network extraction mapping all IDs out to `fetch` calls, awaited by `Promise.all()`. |
