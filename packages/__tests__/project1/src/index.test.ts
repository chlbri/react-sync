import * as reactSync from '@bemedev/react-sync';

describe('#01 => @bemedev/react-sync entry', () => {
  test('#01 => exports useSync', () => {
    expect(typeof reactSync.useSync).toBe('function');
  });

  test('#02 => exposes only the public API', () => {
    expect(Object.keys(reactSync).sort()).toEqual(['useSync']);
  });
});
