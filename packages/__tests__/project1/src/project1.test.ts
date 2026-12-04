import { useSync } from '@bemedev/react-sync';

test('exposes the useSync hook', () => {
  expect(typeof useSync).toBe('function');
});
