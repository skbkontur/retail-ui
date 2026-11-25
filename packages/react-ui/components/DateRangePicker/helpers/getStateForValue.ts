import { isGreater, isGreaterOrEqual, isLess, isLessOrEqual } from '../../../lib/date/comparison.js';
import { MAX_FULLDATE, MIN_FULLDATE } from '../../../lib/date/constants.js';
import type { DateRangePickerInputType } from '../DateRangePickerInput.js';

interface DateRangeState {
  start: string;
  end: string;
  focus: DateRangePickerInputType | null;
  isOpen: boolean;
}

const defaultContextOptions = {
  currentStart: '',
  currentEnd: '',
  minDate: MIN_FULLDATE,
  maxDate: MAX_FULLDATE,
  startDisabled: false,
  endDisabled: false,
};

export function getStateForValue(
  currentFocus: DateRangePickerInputType | null,
  value = '',
  contextOptions: Partial<typeof defaultContextOptions> = {},
): DateRangeState {
  const { currentStart, currentEnd, minDate, maxDate, startDisabled, endDisabled } = {
    ...defaultContextOptions,
    ...contextOptions,
  };

  let start = currentStart;
  let end = currentEnd;
  let focus = currentFocus;
  let isOpen = true;

  if ((minDate && isLess(value, minDate)) || (maxDate && isGreater(value, maxDate))) {
    return {
      start,
      end,
      focus,
      isOpen,
    };
  }

  if ((currentFocus === 'start' && endDisabled) || (currentFocus === 'end' && startDisabled)) {
    return {
      start: currentFocus === 'start' ? value : currentStart,
      end: currentFocus === 'end' ? value : currentEnd,
      focus: null,
      isOpen: false,
    };
  }

  const handleInitialPeriod = (date: string) => {
    if (currentFocus === 'start') {
      start = date;
      focus = 'end';
    } else {
      end = date;
      focus = 'start';
    }
  };

  const handlePartialPeriod = (date: string) => {
    if (currentFocus === 'start') {
      if (currentStart) {
        start = date;
        focus = 'end';
        return;
      }

      if (currentEnd && isGreater(date, currentEnd)) {
        start = date;
        end = '';
        focus = 'end';
        return;
      }

      start = date;
      isOpen = false;
    } else if (currentFocus === 'end') {
      if (currentEnd) {
        end = date;
        focus = 'start';
        return;
      }

      if (currentStart && isLess(date, currentStart)) {
        start = date;
        end = '';
        focus = 'end';
        return;
      }

      end = date;
      isOpen = false;
    }
  };

  const handleFullPeriod = (date: string) => {
    if (currentFocus === 'start') {
      if (currentEnd && isLessOrEqual(date, currentEnd)) {
        start = date;
        isOpen = false;
      } else {
        start = date;
        end = '';
        focus = 'end';
      }
    } else if (currentFocus === 'end') {
      if (currentStart && isGreaterOrEqual(date, currentStart)) {
        end = date;
        isOpen = false;
      } else {
        start = date;
        end = '';
        focus = 'end';
      }
    }
  };

  if (!currentStart && !currentEnd) {
    handleInitialPeriod(value);
  } else if ((currentStart && !currentEnd) || (!currentStart && currentEnd)) {
    handlePartialPeriod(value);
  } else {
    handleFullPeriod(value);
  }

  return {
    start,
    end,
    focus,
    isOpen,
  };
}
