# @bemedev/react-sync

Sync better in React.

A small, fully typed wrapper around React's `useSyncExternalStore` that adds selector
support and optional equality checks, so external stores (custom stores, XState
interpreters, …) can drive React state without unnecessary re-renders.

## Features

- `useSyncExternalStore` semantics with a selector applied before the value reaches
  React
- Optional `isEqual` comparator to skip re-renders when the selection did not change
- Supports client-only stores and server rendering (`getServerSnapshot`)
- Ships an ESM build (`main` and `module` → `lib/index.js`) with type declarations

## Install

```bash
pnpm add @bemedev/react-sync
```

`react` and `@types/react` are peer dependencies.

## Usage

```ts
// countStore.ts
type Snapshot = { count: number };

let snapshot: Snapshot = { count: 0 };
const listeners = new Set<() => void>();

export const countStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => snapshot,
  increment() {
    snapshot = { count: snapshot.count + 1 };
    listeners.forEach(listener => listener());
  },
};
```

```tsx
// Counter.tsx
import { useSync } from '@bemedev/react-sync';

import { countStore } from './countStore';

export function Counter() {
  const count = useSync(
    countStore.subscribe,
    countStore.getSnapshot,
    undefined,
    snapshot => snapshot.count,
  );

  return <button onClick={countStore.increment}>{count}</button>;
}
```

The same pattern works with any external store, for example an XState interpreter:

```tsx
const value = useSync(
  listener => interpreter.subscribe(listener).unsubscribe,
  () => interpreter.getSnapshot(),
  undefined,
  snapshot => snapshot.context.value,
);
```

## API

### `useSync(subscribe, getSnapshot, getServerSnapshot, selector, isEqual?)`

Returns the value produced by `selector` for the current snapshot, and re-renders the
component when that value changes.

| Argument            | Type                                      | Description                                                                                                         |
| ------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `subscribe`         | `(f: () => void) => () => void`           | Registers a listener and returns an unsubscribe function.                                                           |
| `getSnapshot`       | `() => Snapshot`                          | Returns the current snapshot of the store.                                                                          |
| `getServerSnapshot` | `void \| null \| (() => Snapshot)`        | Snapshot used during server rendering and hydration. Omit it (or pass `undefined`) for client-only stores.          |
| `selector`          | `(snapshot: Snapshot) => Selection`       | Derives the value the component consumes.                                                                           |
| `isEqual`           | `(a: Selection, b: Selection) => boolean` | Optional comparator. When it returns `true`, the previous selection is reused and the component is not re-rendered. |

**Returns:** `Selection` — the selected value.

## Behaviour

- The selector is memoized per snapshot: when a new snapshot is `Object.is`-equal to
  the previous one, the cached selection is returned and the selector is skipped.
- `isEqual` is applied to the freshly selected value before it is committed,
  including the first computation after a render, so downstream memoization is
  preserved.
- `getSnapshot`, `getServerSnapshot`, `selector` and `isEqual` are dependencies of an
  internal `useMemo`. Pass stable references (for example with `useCallback`) to
  avoid recreating the memoized selector on every render.
- `getSnapshot` must return a cached reference that only changes when the store
  actually changes, as required by `useSyncExternalStore`. Returning a fresh object
  on every call causes an infinite render loop.
- `selector` runs during render, so it should be pure and free of side effects.
