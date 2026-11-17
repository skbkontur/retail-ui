import { isBetween, isGreater, isLess } from '../../../lib/date/comparison.js';
import { InternalDate } from '../../../lib/date/InternalDate.js';

/** Месяц ближайшей границы, если дата находится вне доступного диапазона. */
export function getCalendarScrollTarget(
  value: string,
  minDate: string,
  maxDate: string,
): { month: number; year: number } | undefined {
  const hasInvertedBounds = minDate && maxDate && isGreater(minDate, maxDate);
  if (hasInvertedBounds || isBetween(value, minDate, maxDate)) {
    return;
  }

  // При ручном вводе дата соседнего поля может быть неполной.
  const source = new InternalDate({ value }).getComponentsLikeNumber();
  if (!source.month || !source.year) {
    return;
  }

  const boundary = minDate && isLess(value, minDate) ? minDate : maxDate;
  const { month, year } = new InternalDate({ value: boundary }).getComponentsLikeNumber();
  return month && year ? { month, year } : undefined;
}
