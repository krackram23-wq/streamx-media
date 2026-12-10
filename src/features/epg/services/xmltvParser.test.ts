import { describe, it, expect } from 'vitest';
import { parseXmltv } from './xmltvParser';

describe('parseXmltv', () => {
  it('parses channels and programmes', () => {
    const xml = `<tv><channel id="c1"><display-name>Channel 1</display-name></channel><programme start="20260101120000 +0000" stop="20260101130000 +0000" channel="c1"><title>Show</title><desc>Desc</desc></programme></tv>`;
    const r = parseXmltv(xml);
    expect(r.channels).toHaveLength(1);
    expect(r.programmes).toHaveLength(1);
    expect(r.programmes[0].title).toBe('Show');
  });
});
