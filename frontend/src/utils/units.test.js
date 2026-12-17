import { describe, expect, it } from 'vitest';
import { showWeight, saveWeight, showLength, saveLength, unitLabels } from './units';
import { timeAgo, initials, shiftDay } from './format';

describe('units', () => {
  it('keeps metric values as they are', () => {
    expect(showWeight(80, 'metric')).toBe(80);
    expect(saveLength('90', 'metric')).toBe(90);
  });
  it('converts kg <-> lb', () => {
    expect(showWeight(100, 'imperial')).toBeCloseTo(220.5, 1);
    expect(saveWeight('220.5', 'imperial')).toBeCloseTo(100, 0);
  });
  it('converts cm <-> in', () => {
    expect(showLength(100, 'imperial')).toBeCloseTo(39.4, 1);
    expect(saveLength('39.4', 'imperial')).toBeCloseTo(100.1, 0);
  });
  it('handles empty values and labels', () => {
    expect(showWeight(null, 'metric')).toBeNull();
    expect(saveWeight('', 'imperial')).toBeUndefined();
    expect(unitLabels('imperial').weight).toBe('lb');
  });
});

describe('format helpers', () => {
  it('initials', () => expect(initials('alex carter')).toBe('AC'));
  it('shiftDay', () => expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01'));
  it('timeAgo', () => expect(timeAgo(new Date())).toBe('just now'));
});
