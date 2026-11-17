import { isGreater } from '../../../lib/date/comparison.js';
import { MIN_FULLDATE } from '../../../lib/date/constants.js';

export function getEndMinDate(startMinDate: string, endMinDate: string | undefined): string {
  const minDate = endMinDate || MIN_FULLDATE;
  return startMinDate && isGreater(startMinDate, minDate) ? startMinDate : minDate;
}
