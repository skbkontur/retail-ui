import { isLess } from '../../../lib/date/comparison.js';
import { MAX_FULLDATE } from '../../../lib/date/constants.js';

export function getStartMaxDate(startMaxDate: string | undefined, endMaxDate: string): string {
  const maxDate = startMaxDate || MAX_FULLDATE;
  return endMaxDate && isLess(endMaxDate, maxDate) ? endMaxDate : maxDate;
}
