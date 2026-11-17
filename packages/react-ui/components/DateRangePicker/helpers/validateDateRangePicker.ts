import { isDevelopmentEnv } from '../../../lib/currentEnvironment.js';
import { isLessOrEqual } from '../../../lib/date/comparison.js';
import { MAX_FULLDATE, MIN_FULLDATE } from '../../../lib/date/constants.js';
import { InternalDate } from '../../../lib/date/InternalDate.js';
import { InternalDateOrder, InternalDateSeparator, InternalDateValidateCheck } from '../../../lib/date/types.js';
import type { Nullable } from '../../../typings/utility-types.js';
import { getEndMinDate } from './getEndMinDate.js';
import { getStartMaxDate } from './getStartMaxDate.js';

interface ValidationOptions {
  startOptional?: boolean;
  endOptional?: boolean;
  /** @deprecated Используйте startMinDate и endMinDate. */
  minDate?: string;
  /** @deprecated Используйте startMaxDate и endMaxDate. */
  maxDate?: string;
  /** Минимальная дата начала периода. */
  startMinDate?: string;
  /** Максимальная дата начала периода. */
  startMaxDate?: string;
  /** Минимальная дата конца периода. */
  endMinDate?: string;
  /** Максимальная дата конца периода. */
  endMaxDate?: string;
}

const defaultOptions: ValidationOptions = {
  startOptional: false,
  endOptional: false,
  minDate: MIN_FULLDATE,
  maxDate: MAX_FULLDATE,
};

export function validateDateRangePicker(
  startValue: Nullable<string>,
  endValue: Nullable<string>,
  options: ValidationOptions = {},
): boolean[] {
  if (isDevelopmentEnv && ('minDate' in options || 'maxDate' in options)) {
    console.warn(
      'DateRangePicker.validate: minDate and maxDate are deprecated. Use startMinDate and endMaxDate for range-wide limits.',
    );
  }

  const {
    startOptional,
    endOptional,
    minDate,
    maxDate,
    startMinDate = minDate,
    startMaxDate = maxDate,
    endMinDate = minDate,
    endMaxDate = maxDate,
  } = { ...defaultOptions, ...options };
  const isStartEmpty = !startValue;
  const isStartRequired = !startOptional;
  const isEndEmpty = !endValue;
  const isEndRequired = !endOptional;

  if (!isStartEmpty && !isEndEmpty && !isRangeValid(startValue, endValue)) {
    return [false, false];
  }

  // Берём границы из options, чтобы на соседнее поле влияли только явно заданные значения.
  // Иначе общие minDate и maxDate могут перекрыть явно заданную границу соседнего поля.
  const { endMaxDate: explicitEndMaxDate, startMinDate: explicitStartMinDate } = options;

  const startMaxDateForValidation = explicitEndMaxDate
    ? getStartMaxDate(startMaxDate, explicitEndMaxDate)
    : startMaxDate;
  const endMinDateForValidation = explicitStartMinDate ? getEndMinDate(explicitStartMinDate, endMinDate) : endMinDate;

  const isStartValid = isStartEmpty
    ? !isStartRequired
    : checkDate(getInternalDate(startMinDate, startMaxDateForValidation).parseValue(startValue));
  const isEndValid = isEndEmpty
    ? !isEndRequired
    : checkDate(getInternalDate(endMinDateForValidation, endMaxDate).parseValue(endValue));

  return [isStartValid, isEndValid];
}

function isRangeValid(startValue: Nullable<string>, endValue: Nullable<string>) {
  return isLessOrEqual(startValue || '', endValue || '');
}

function getInternalDate(minDate?: string, maxDate?: string) {
  return new InternalDate({
    order: InternalDateOrder.DMY,
    separator: InternalDateSeparator.Dot,
  })
    .setRangeStart(new InternalDate({ value: minDate }))
    .setRangeEnd(new InternalDate({ value: maxDate }));
}

function checkDate(internalDate: InternalDate) {
  return internalDate.validate({
    checks: [
      InternalDateValidateCheck.NotNull,
      InternalDateValidateCheck.Number,
      InternalDateValidateCheck.Native,
      InternalDateValidateCheck.Limits,
      InternalDateValidateCheck.Range,
    ],
  });
}
