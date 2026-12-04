export type Snapshot = { readonly count: number };

export type Store<T> = {
  readonly subscribe: (listener: () => void) => () => void;
  readonly getSnapshot: () => T;
  readonly emit: (next: T) => void;
  readonly listeners: Set<() => void>;
};

/**
 * Minimal external store used to exercise `useSync` without any third-party
 * state library.
 */
export function createStore<T>(initial: T): Store<T> {
  let snapshot = initial;
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const getSnapshot = () => snapshot;

  const emit = (next: T) => {
    snapshot = next;
    listeners.forEach(listener => listener());
  };

  return { subscribe, getSnapshot, emit, listeners };
}
