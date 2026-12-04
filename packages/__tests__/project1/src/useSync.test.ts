import { useSync } from '@bemedev/react-sync';
import { act, renderHook } from '@testing-library/react';

import { createStore, type Snapshot } from './fixtures/store';

type Selection = { readonly value: number };

describe('#01 => initial render', () => {
  test('#01 => returns the selector result for the initial snapshot', () => {
    const store = createStore<Snapshot>({ count: 42 });
    const selector = (snapshot: Snapshot) => snapshot.count;

    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector),
    );

    expect(result.current).toBe(42);
  });

  test('#02 => passes the initial snapshot to the selector', () => {
    const snapshot = { count: 3 };
    const store = createStore(snapshot);
    const selector = vi.fn((value: Snapshot) => value.count);

    renderHook(() => useSync(store.subscribe, store.getSnapshot, null, selector));

    expect(selector).toHaveBeenCalledWith(snapshot);
  });

  test('#03 => returns the snapshot itself for an identity selector', () => {
    const snapshot = { count: 9 };
    const store = createStore(snapshot);

    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, value => value),
    );

    expect(result.current).toBe(snapshot);
  });
});

describe('#02 => store updates', () => {
  describe('#01 => a single emission', () => {
    const store = createStore<Snapshot>({ count: 0 });
    const selector = (snapshot: Snapshot) => snapshot.count;
    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector),
    );

    test('#01 => emits a new snapshot', () => {
      act(() => {
        store.emit({ count: 1 });
      });
    });

    test('#02 => re-renders with the new selection', () => {
      expect(result.current).toBe(1);
    });
  });

  describe('#02 => successive emissions', () => {
    const store = createStore<Snapshot>({ count: 0 });
    const selector = (snapshot: Snapshot) => snapshot.count;
    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector),
    );

    test('#01 => emits the first snapshot', () => {
      act(() => {
        store.emit({ count: 1 });
      });
    });

    test('#02 => tracks the first emission', () => {
      expect(result.current).toBe(1);
    });

    test('#03 => emits the second snapshot', () => {
      act(() => {
        store.emit({ count: 5 });
      });
    });

    test('#04 => tracks the second emission', () => {
      expect(result.current).toBe(5);
    });
  });

  describe('#03 => a new selector', () => {
    const store = createStore<Snapshot>({ count: 2 });
    let selector = (snapshot: Snapshot) => snapshot.count;
    const { result, rerender } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector),
    );

    test('#00 => the initial selection is 2', () => {
      expect(result.current).toBe(2);
    });

    test('#01 => switches the selector', () => {
      selector = (snapshot: Snapshot) => snapshot.count * 10;
    });

    test('#02 => rerenders the hook', rerender);

    test('#03 => recomputes the selection', () => {
      expect(result.current).toBe(20);
    });
  });
});

describe('#03 => snapshot memoization', () => {
  describe('#01 => an unchanged snapshot reference', () => {
    const snapshot = { count: 1 };
    const store = createStore(snapshot);
    const selector = vi.fn((value: Snapshot) => value.count);
    const { rerender } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector),
    );

    test('#00 => calls the selector once on render', () => {
      expect(selector).toHaveBeenCalledTimes(1);
    });

    test('#01 => rerenders the hook', rerender);

    test('#02 => skips the selector', () => {
      expect(selector).toHaveBeenCalledTimes(1);
    });
  });

  describe('#02 => the same snapshot is emitted again', () => {
    const snapshot = { count: 1 };
    const store = createStore(snapshot);
    const selector = vi.fn((value: Snapshot) => value.count);
    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useSync(store.subscribe, store.getSnapshot, null, selector);
    });

    test('#00 => renders the hook once initially', () => expect(renders).toBe(1));

    test('#01 => emits the same snapshot', () => {
      act(() => {
        store.emit(snapshot);
      });
    });

    test('#02 => bails out of rendering', () => expect(renders).toBe(1));

    test('#03 => does not recompute the selection', () => {
      expect(selector).toHaveBeenCalledTimes(1);
    });
  });

  describe('#03 => NaN snapshots', () => {
    const store = createStore<number>(Number.NaN);
    const selector = vi.fn((value: number) => value);
    let renders = 0;
    const { result, rerender } = renderHook(() => {
      renders += 1;
      return useSync(store.subscribe, store.getSnapshot, null, selector);
    });

    test('#00 => renders the hook once initially', () => expect(renders).toBe(1));

    test('#01 => emits NaN as the next snapshot', () => {
      act(() => {
        store.emit(Number.NaN);
      });
    });

    test('#02 => treats NaN snapshots as equal through Object.is', () => {
      expect(renders).toBe(1);
    });

    test('#03 => rerenders the hook', rerender);

    test('#04 => keeps the memoized selection', () => {
      expect(selector).toHaveBeenCalledTimes(1);
    });

    test('#05 => returns NaN', () => expect(result.current).toBeNaN());
  });
});

describe('#04 => isEqual', () => {
  describe('#01 => isEqual returns true', () => {
    const store = createStore<Snapshot>({ count: 0 });
    const selector = (snapshot: Snapshot): Selection => ({ value: snapshot.count });
    const isEqual = (a: Selection, b: Selection) => a.value === b.value;
    let renders = 0;

    const { result } = renderHook(() => {
      renders += 1;
      return useSync(store.subscribe, store.getSnapshot, null, selector, isEqual);
    });
    const first = result.current;

    test('#01 => emits an equal snapshot', () => {
      act(() => {
        store.emit({ count: 0 });
      });
    });

    test('#02 => reuses the previous selection', () => {
      expect(result.current).toBe(first);
    });

    test('#03 => bails out of rendering', () => expect(renders).toBe(1));
  });

  describe('#02 => isEqual returns false', () => {
    const store = createStore<Snapshot>({ count: 0 });
    const selector = (snapshot: Snapshot): Selection => ({ value: snapshot.count });
    const isEqual = (a: Selection, b: Selection) => a.value === b.value;

    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector, isEqual),
    );
    const first = result.current;

    test('#01 => emits a different snapshot', () => {
      act(() => {
        store.emit({ count: 5 });
      });
    });

    test('#02 => returns a new selection', () => {
      expect(result.current).not.toBe(first);
    });

    test('#03 => returns the new value', () => {
      expect(result.current).toEqual({ value: 5 });
    });
  });

  describe('#03 => isEqual arguments', () => {
    const store = createStore<Snapshot>({ count: 0 });
    const selector = (snapshot: Snapshot): Selection => ({ value: snapshot.count });
    const isEqual = vi.fn((a: Selection, b: Selection) => a.value === b.value);

    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector, isEqual),
    );
    const first = result.current;

    test('#01 => emits a new snapshot', () => {
      act(() => {
        store.emit({ count: 1 });
      });
    });

    test('#02 => calls isEqual once', () => {
      expect(isEqual).toHaveBeenCalledTimes(1);
    });

    test('#03 => passes the previous and the next selection', () => {
      expect(isEqual).toHaveBeenCalledWith(first, { value: 1 });
    });
  });

  describe('#04 => an unchanged snapshot reference', () => {
    const snapshot = { count: 0 };
    const store = createStore(snapshot);
    const selector = (value: Snapshot): Selection => ({ value: value.count });
    const isEqual = vi.fn((a: Selection, b: Selection) => a.value === b.value);

    renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector, isEqual),
    );

    test('#01 => emits the same snapshot', () => {
      act(() => {
        store.emit(snapshot);
      });
    });

    test('#02 => does not call isEqual', () => {
      expect(isEqual).not.toHaveBeenCalled();
    });
  });

  describe('#05 => an equal new selector', () => {
    const store = createStore<Snapshot>({ count: 1 });
    const isEqual = vi.fn((a: Selection, b: Selection) => a.value === b.value);
    const makeSelector =
      () =>
      (snapshot: Snapshot): Selection => ({ value: snapshot.count });
    let selector = makeSelector();

    const { result, rerender } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector, isEqual),
    );
    const first = result.current;

    test('#01 => replaces the selector', () => {
      selector = makeSelector();
    });

    test('#02 => rerenders the hook', rerender);

    test('#03 => reuses the committed value', () => {
      expect(result.current).toBe(first);
    });

    test('#04 => passes the committed and the new selection to isEqual', () => {
      expect(isEqual).toHaveBeenCalledWith(first, { value: 1 });
    });
  });

  describe('#06 => a different new selector', () => {
    const store = createStore<Snapshot>({ count: 1 });
    const isEqual = (a: Selection, b: Selection) => a.value === b.value;
    let selector = (snapshot: Snapshot): Selection => ({ value: snapshot.count });

    const { result, rerender } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, null, selector, isEqual),
    );
    const first = result.current;

    test('#01 => replaces the selector', () => {
      selector = (snapshot: Snapshot): Selection => ({ value: snapshot.count + 10 });
    });

    test('#02 => rerenders the hook', rerender);

    test('#03 => returns a new selection', () => {
      expect(result.current).not.toBe(first);
    });

    test('#04 => returns the new value', () => {
      expect(result.current).toEqual({ value: 11 });
    });
  });
});

describe('#05 => getServerSnapshot', () => {
  describe('#01 => during client rendering', () => {
    const store = createStore<Snapshot>({ count: 1 });
    const getServerSnapshot = vi.fn(() => ({ count: 99 }));
    const selector = (snapshot: Snapshot) => snapshot.count;

    const { result } = renderHook(() =>
      useSync(store.subscribe, store.getSnapshot, getServerSnapshot, selector),
    );

    test('#01 => prefers the client snapshot', () => {
      expect(result.current).toBe(1);
    });

    test('#02 => does not call getServerSnapshot', () => {
      expect(getServerSnapshot).not.toHaveBeenCalled();
    });
  });

  describe('#02 => an absent getServerSnapshot', () => {
    const selector = (snapshot: Snapshot) => snapshot.count;

    const nullStore = createStore<Snapshot>({ count: 5 });
    const { result: withNull } = renderHook(() =>
      useSync(nullStore.subscribe, nullStore.getSnapshot, null, selector),
    );

    const undefinedStore = createStore<Snapshot>({ count: 7 });
    const { result: withUndefined } = renderHook(() =>
      useSync(
        undefinedStore.subscribe,
        undefinedStore.getSnapshot,
        undefined,
        selector,
      ),
    );

    test('#01 => returns the client selection for null', () => {
      expect(withNull.current).toBe(5);
    });

    test('#02 => returns the client selection for undefined', () => {
      expect(withUndefined.current).toBe(7);
    });
  });
});

describe('#06 => subscription', () => {
  describe('#01 => subscribe and unsubscribe', () => {
    const unsubscribe = vi.fn();
    const subscribe = vi.fn((_listener: () => void) => unsubscribe);
    const getSnapshot = () => 0;
    const selector = (value: number) => value;

    const { unmount } = renderHook(() =>
      useSync(subscribe, getSnapshot, null, selector),
    );

    test('#01 => subscribes on mount', () => {
      expect(subscribe).toHaveBeenCalledTimes(1);
    });

    test('#02 => unmounts the hook', unmount);

    test('#03 => unsubscribes on unmount', () => {
      expect(unsubscribe).toHaveBeenCalledTimes(1);
    });
  });

  describe('#02 => a new subscribe function', () => {
    const firstUnsubscribe = vi.fn();
    const firstSubscribe = vi.fn((_listener: () => void) => firstUnsubscribe);
    const secondUnsubscribe = vi.fn();
    const secondSubscribe = vi.fn((_listener: () => void) => secondUnsubscribe);
    const store = createStore<Snapshot>({ count: 0 });
    const selector = (snapshot: Snapshot) => snapshot.count;
    let subscribe = firstSubscribe;

    const { rerender } = renderHook(() =>
      useSync(subscribe, store.getSnapshot, null, selector),
    );

    test('#01 => replaces the subscribe function', () => {
      subscribe = secondSubscribe;
    });

    test('#02 => rerenders the hook', rerender);

    test('#03 => unsubscribes from the first subscribe', () => {
      expect(firstUnsubscribe).toHaveBeenCalledTimes(1);
    });

    test('#04 => subscribes through the second subscribe', () => {
      expect(secondSubscribe).toHaveBeenCalledTimes(1);
    });
  });
});
