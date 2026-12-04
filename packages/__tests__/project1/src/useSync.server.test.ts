import { useSync } from '@bemedev/react-sync';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

import type { Snapshot } from './fixtures/store';

describe('#01 => useSync on the server', () => {
  const subscribe = () => () => {};
  const getSnapshot = () => ({ count: 0 });
  const getServerSnapshot = vi.fn(() => ({ count: 99 }));
  const selector = (snapshot: Snapshot) => snapshot.count;

  const Component = () => {
    const count = useSync(subscribe, getSnapshot, getServerSnapshot, selector);
    return createElement('span', null, count);
  };
  const html = renderToString(createElement(Component));

  const MissingSnapshotComponent = () => {
    useSync(subscribe, getSnapshot, undefined, selector);
    return null;
  };

  test('#01 => renders the selection derived from getServerSnapshot', () => {
    expect(html).toContain('99');
  });

  test('#02 => calls getServerSnapshot', () => {
    expect(getServerSnapshot).toHaveBeenCalled();
  });

  test('#03 => throws when getServerSnapshot is missing', () => {
    expect(() => renderToString(createElement(MissingSnapshotComponent))).toThrow(
      /getServerSnapshot/,
    );
  });
});
