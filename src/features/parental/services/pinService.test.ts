import { describe, it, expect, beforeEach } from 'vitest';
import { setPin, verifyPin, hasPin, clearPin } from './pinService';

describe('pinService', () => {
  beforeEach(() => { localStorage.clear(); });
  it('verifies correct pin', async () => {
    await setPin('1234');
    expect(await verifyPin('1234')).toBe(true);
  });
  it('rejects incorrect pin', async () => {
    await setPin('1234');
    expect(await verifyPin('0000')).toBe(false);
  });
  it('hasPin reflects state', async () => {
    expect(hasPin()).toBe(false);
    await setPin('1234');
    expect(hasPin()).toBe(true);
    clearPin();
    expect(hasPin()).toBe(false);
  });
});
