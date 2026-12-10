import { describe, it, expect } from 'vitest';
import { autoMatch } from './channelMatcher';

describe('autoMatch', () => {
  it('matches by tvg-id', () => {
    const ch = [{ id: '1', name: 'Ch', tvgId: 'abc' }];
    const epg = [{ id: 'abc', displayName: 'EPG' }];
    const m = autoMatch(ch as any, epg as any);
    expect(m['1']).toBe('abc');
  });
});
