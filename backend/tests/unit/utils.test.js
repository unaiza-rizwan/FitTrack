process.env.NODE_ENV = 'test';
const { encrypt, decrypt, blindIndex } = require('../../src/utils/crypto');
const { toCSV, cell } = require('../../src/utils/csv');
const { weekStart, addDays, isDay, rangeFrom } = require('../../src/utils/dates');
const { escapeRegex, paging } = require('../../src/utils/query');
const Goal = require('../../src/models/Goal');
const Meal = require('../../src/models/Meal');
const Progress = require('../../src/models/Progress');

describe('crypto', () => {
  test('encrypt/decrypt round trip and random IV', () => {
    const a = encrypt('me@example.com');
    expect(a).not.toContain('me@example.com');
    expect(decrypt(a)).toBe('me@example.com');
    expect(encrypt('me@example.com')).not.toBe(a);
  });
  test('tampered ciphertext is rejected', () => {
    const [iv, tag, data] = encrypt('secret').split(':');
    const bad = Buffer.from(data, 'base64'); bad[0] ^= 1;
    expect(() => decrypt([iv, tag, bad.toString('base64')].join(':'))).toThrow();
  });
  test('blind index is case-insensitive and deterministic', () => {
    expect(blindIndex(' A@B.com ')).toBe(blindIndex('a@b.com'));
  });
});

describe('csv', () => {
  test('escapes quotes, commas and newlines', () => {
    expect(cell('a,"b"\nc')).toBe('"a,""b""\nc"');
  });
  test('neutralises formula injection but keeps negative numbers', () => {
    expect(cell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(cell('-5')).toBe('-5');
  });
  test('builds header and rows', () => {
    const out = toCSV([{ label: 'A', key: 'a' }, { label: 'B', value: (r) => r.b * 2 }], [{ a: 1, b: 2 }]);
    expect(out).toContain('A,B\r\n1,4');
  });
});

describe('dates and query helpers', () => {
  test('weekStart returns Monday', () => {
    expect(weekStart('2026-12-16')).toBe('2026-12-14');
    expect(weekStart('2026-12-20')).toBe('2026-12-14');
  });
  test('addDays crosses month borders', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
  test('isDay', () => { expect(isDay('2026-02-30')).toBe(false); expect(isDay('2026-02-10')).toBe(true); });
  test('rangeFrom defaults and honours query', () => {
    const r = rangeFrom({ query: { from: '2026-01-01', to: '2026-01-10' }, headers: {} });
    expect(r.from).toBe('2026-01-01');
    expect(r.to).toBe('2026-01-10');
  });
  test('escapeRegex and paging limits', () => {
    expect(escapeRegex('a.b*')).toBe('a\\.b\\*');
    expect(paging({ query: { page: '0', limit: '9999' } }).limit).toBe(100);
  });
});

describe('model rules', () => {
  test('goal reached for increase and decrease directions', () => {
    expect(new Goal({ target: 10, current: 10 }).isReached()).toBe(true);
    expect(new Goal({ direction: 'decrease', target: 75, current: 76 }).isReached()).toBe(false);
    expect(new Goal({ direction: 'decrease', target: 75, current: 74.5 }).isReached()).toBe(true);
  });
  test('goal percent is clamped', () => {
    expect(new Goal({ startValue: 80, current: 70, target: 75, direction: 'decrease' }).percent).toBe(100);
    expect(new Goal({ startValue: 0, current: 5, target: 10 }).percent).toBe(50);
  });
  test('meal totals are computed from items', async () => {
    const m = new Meal({ user: '64b000000000000000000000', mealType: 'lunch', items: [{ name: 'a', calories: 100, protein: 5 }, { name: 'b', calories: 50, fat: 2 }] });
    await m.validate();
    expect([m.calories, m.protein, m.fat]).toEqual([150, 5, 2]);
  });
  test('progress entry needs at least one value', async () => {
    await expect(new Progress({ user: '64b000000000000000000000' }).validate()).rejects.toThrow();
  });
});
