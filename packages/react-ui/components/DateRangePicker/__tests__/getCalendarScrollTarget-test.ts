import { getCalendarScrollTarget } from '../helpers/getCalendarScrollTarget.js';

describe('getCalendarScrollTarget', () => {
  it.each([
    { value: '15.01.2025', min: '01.06.2025', max: '30.06.2025', expected: { month: 6, year: 2025 } },
    { value: '15.06.2025', min: '01.01.2025', max: '31.01.2025', expected: { month: 1, year: 2025 } },
    { value: '15.12.2024', min: '01.01.2025', max: '', expected: { month: 1, year: 2025 } },
    { value: '15.01.2026', min: '', max: '31.12.2025', expected: { month: 12, year: 2025 } },
    { value: '15.06.2025', min: '20.06.2025', max: '25.06.2025', expected: { month: 6, year: 2025 } },
  ])('targets the nearest boundary for $value in [$min, $max]', ({ value, min, max, expected }) => {
    expect(getCalendarScrollTarget(value, min, max)).toEqual(expected);
  });

  it.each(['10.06.2025', '15.06.2025', '20.06.2025'])(
    'does not scroll when %s is inside the inclusive bounds',
    (value) => {
      expect(getCalendarScrollTarget(value, '10.06.2025', '20.06.2025')).toBeUndefined();
    },
  );

  it('does not scroll without bounds', () => {
    expect(getCalendarScrollTarget('15.06.2025', '', '')).toBeUndefined();
  });

  it('does not scroll with inverted bounds', () => {
    expect(getCalendarScrollTarget('15.06.2025', '01.07.2025', '31.05.2025')).toBeUndefined();
  });

  it.each(['', '15', '15.06', 'invalid'])('does not scroll for an incomplete date: %s', (value) => {
    expect(getCalendarScrollTarget(value, '01.06.2025', '30.06.2025')).toBeUndefined();
  });
});
