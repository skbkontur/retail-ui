import { MAX_FULLDATE, MIN_FULLDATE } from '../../../lib/date/constants.js';
import { InternalDate } from '../../../lib/date/InternalDate.js';
import { validateDateRangePicker as validate } from '../helpers/validateDateRangePicker.js';

describe('validate', () => {
  it(`should validate by default range ${MIN_FULLDATE} - ${MAX_FULLDATE}`, () => {
    expect(validate(MIN_FULLDATE, MAX_FULLDATE)).toEqual([true, true]);
    expect(validate(MIN_FULLDATE, MIN_FULLDATE)).toEqual([true, true]);
    expect(validate(MAX_FULLDATE, MAX_FULLDATE)).toEqual([true, true]);
    expect(validate(MAX_FULLDATE, MIN_FULLDATE)).toEqual([false, false]);

    const lowerThanMinDate = new InternalDate({ value: MIN_FULLDATE }).shiftYear(-1).toString();
    const higherThanMaxDate = new InternalDate({ value: MAX_FULLDATE }).shiftYear(1).toString();

    expect(validate(lowerThanMinDate, MAX_FULLDATE)).toEqual([false, true]);
    expect(validate(MIN_FULLDATE, higherThanMaxDate)).toEqual([true, false]);
  });

  it('should validate by limits', () => {
    expect(validate('01.01.1900', '01.01.2020', { minDate: '01.01.1950' })).toEqual([false, true]);
    expect(validate('01.01.1900', '01.01.2020', { maxDate: '01.01.2000' })).toEqual([true, false]);
  });

  const independentLimits = {
    startMinDate: '10.06.2025',
    startMaxDate: '20.06.2025',
    endMinDate: '15.06.2025',
    endMaxDate: '30.06.2025',
  };

  it.each([
    { start: '09.06.2025', end: '25.06.2025', expected: [false, true] },
    { start: '21.06.2025', end: '25.06.2025', expected: [false, true] },
    { start: '10.06.2025', end: '14.06.2025', expected: [true, false] },
    { start: '10.06.2025', end: '01.07.2025', expected: [true, false] },
    { start: '09.06.2025', end: '01.07.2025', expected: [false, false] },
    { start: '10.06.2025', end: '15.06.2025', expected: [true, true] },
    { start: '20.06.2025', end: '30.06.2025', expected: [true, true] },
  ])('validates $start and $end against independent limits', ({ start, end, expected }) => {
    expect(validate(start, end, independentLimits)).toEqual(expected);
  });

  it('allows independent limits to override deprecated limits', () => {
    const options = { minDate: '10.06.2025', maxDate: '20.06.2025' };
    expect(
      validate('05.06.2025', '25.06.2025', {
        ...options,
        startMinDate: '05.06.2025',
        endMaxDate: '25.06.2025',
      }),
    ).toEqual([true, true]);
    expect(validate('25.06.2025', '', { ...options, startMaxDate: '25.06.2025', endOptional: true })).toEqual([
      true,
      true,
    ]);
    expect(validate('', '05.06.2025', { ...options, endMinDate: '05.06.2025', startOptional: true })).toEqual([
      true,
      true,
    ]);
  });

  it('applies explicit outer limits to both dates', () => {
    const startOptions = { startMinDate: '10.06.2025', startOptional: true };
    expect(validate('', '05.06.2025', startOptions)).toEqual([true, false]);
    expect(validate('', '05.06.2025', { ...startOptions, endMinDate: '03.06.2025' })).toEqual([true, false]);
    expect(validate('', '10.06.2025', startOptions)).toEqual([true, true]);
    expect(validate('', '05.06.2025', { startMinDate: '10.06.2025' })).toEqual([false, false]);
    expect(validate('03.06.2025', '05.06.2025', startOptions)).toEqual([false, false]);

    const endOptions = { endMaxDate: '20.06.2025', endOptional: true };
    expect(validate('25.06.2025', '', endOptions)).toEqual([false, true]);
    expect(validate('25.06.2025', '', { ...endOptions, startMaxDate: '28.06.2025' })).toEqual([false, true]);
    expect(validate('20.06.2025', '', endOptions)).toEqual([true, true]);
    expect(validate('25.06.2025', '', { endMaxDate: '20.06.2025' })).toEqual([false, false]);
    expect(validate('25.06.2025', '28.06.2025', endOptions)).toEqual([false, false]);
  });

  it('defaults startMaxDate to maxDate when End is optional', () => {
    const options = { minDate: '10.06.2025', maxDate: '20.06.2025' };
    expect(validate('25.06.2025', '', { ...options, endOptional: true })).toEqual([false, true]);
  });

  it('preserves End minimum when it is later than Start maximum', () => {
    const options = { startMaxDate: '10.06.2025', endMinDate: '20.06.2025' };
    expect(validate('05.06.2025', '15.06.2025', options)).toEqual([true, false]);
    expect(validate('05.06.2025', '20.06.2025', options)).toEqual([true, true]);
  });

  it('supports optional values with independent limits', () => {
    expect(validate('', '14.06.2025', { ...independentLimits, startOptional: true })).toEqual([true, false]);
    expect(validate('21.06.2025', '', { ...independentLimits, endOptional: true })).toEqual([false, true]);
  });

  it('should validate by value', () => {
    expect(validate('01.ff.2019', '01.11.2030')).toEqual([false, true]);
    expect(validate('01.11.2030', '2')).toEqual([false, false]);
    expect(validate('32.12.2000', '30.02.2020')).toEqual([false, false]);
    expect(validate('', '99.99.2018')).toEqual([false, false]);
  });

  it('should validate by optional (allowEmpty)', () => {
    expect(validate('', '')).toEqual([false, false]);
    expect(validate('', '', { startOptional: true, endOptional: true })).toEqual([true, true]);
    expect(validate('', '', { startOptional: false, endOptional: false })).toEqual([false, false]);
    expect(validate('', '10.10.2020', { startOptional: true })).toEqual([true, true]);
    expect(validate('', '10.10.2020')).toEqual([false, true]);
    expect(validate('10.10.2020', '', { endOptional: true })).toEqual([true, true]);
    expect(validate('10.10.2020', '')).toEqual([true, false]);
    expect(validate('10.10.2020', '10.10.2019', { startOptional: true, endOptional: true })).toEqual([false, false]);
  });

  it('should validate by optional and limits', () => {
    expect(validate('', '01.01.2000', { minDate: '01.01.2010', startOptional: true })).toEqual([true, false]);
    expect(validate('01.01.2000', '', { minDate: '01.01.2010', endOptional: true })).toEqual([false, true]);
  });
});
