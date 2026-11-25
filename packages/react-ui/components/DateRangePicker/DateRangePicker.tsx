import React, { type AriaAttributes, useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { ArrowAUpIcon16Light } from '../../internal/icons2022/ArrowAUpIcon/ArrowAUp16Light.js';
import { MobilePopup } from '../../internal/MobilePopup/index.js';
import { NativeDateInput } from '../../internal/NativeDateInput/index.js';
import { Popup } from '../../internal/Popup/index.js';
import { ZIndex } from '../../internal/ZIndex/index.js';
import { isIOS } from '../../lib/client.js';
import { isBetween, isGreater, isGreaterOrEqual, isLess, isLessOrEqual } from '../../lib/date/comparison.js';
import { InternalDate } from '../../lib/date/InternalDate.js';
import { InternalDateGetter } from '../../lib/date/InternalDateGetter.js';
import { forwardRefAndName } from '../../lib/forwardRefAndName.js';
import { getMenuPositions } from '../../lib/getMenuPositions.js';
import { LocaleContext } from '../../lib/locale/index.js';
import { useLocaleForControl } from '../../lib/locale/useLocaleForControl.js';
import { useEmotion, useStyles } from '../../lib/renderEnvironment/index.js';
import type { InstanceWithRootNode } from '../../lib/rootNode/index.js';
import { getRootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { Button } from '../Button/index.js';
import { Calendar, CalendarDay } from '../Calendar/index.js';
import type { CalendarDayProps } from '../Calendar/index.js';
import { DateInput } from '../DateInput/index.js';
import type { DatePickerProps } from '../DatePicker/index.js';
import { useResponsiveLayout } from '../ResponsiveLayout/index.js';
import { getFontSize, getStyles } from './DateRangePicker.styles.js';
import { DateRangePickerContext } from './DateRangePickerContext.js';
import type { DateRangePickerContextProps } from './DateRangePickerContext.js';
import { DateRangePickerEnd, DateRangePickerStart } from './DateRangePickerInput.js';
import type { DateRangePickerInputType } from './DateRangePickerInput.js';
import { DateRangePickerSeparator } from './DateRangePickerSeparator.js';
import { getDateRangePickerTheme, getMobileDateRangePickerTheme } from './DateRangePickerTheme.js';
import { getCalendarScrollTarget } from './helpers/getCalendarScrollTarget.js';
import { getEndMinDate } from './helpers/getEndMinDate.js';
import { getStartMaxDate } from './helpers/getStartMaxDate.js';
import { getStateForValue } from './helpers/getStateForValue.js';
import { validateDateRangePicker } from './helpers/validateDateRangePicker.js';
import { DateRangePickerLocaleHelper } from './locale/index.js';

export const DateRangePickerDataTids = {
  root: 'DateRangePicker__root',
  start: 'DateRangePicker__start',
  end: 'DateRangePicker__end',
  popup: 'DateRangePicker__popup',
  calendar: 'DateRangePicker__calendar',
  todayButton: 'DateRangePicker__todayButton',
  startOptionalButton: 'DateRangePicker__startOptionalButton',
  endOptionalButton: 'DateRangePicker__endOptionalButton',
  mobileStart: 'DateRangePicker__mobileStart',
  mobileEnd: 'DateRangePicker__mobileEnd',
  rangeStart: 'DateRangePicker__rangeStart',
  rangeEnd: 'DateRangePicker__rangeEnd',
} as const;

const DayDateAttribute = 'data-date-range-picker-day';
const DisabledDayAttribute = 'data-date-range-picker-day-disabled';

export interface DateRangePickerProps
  extends
    CommonProps,
    Pick<AriaAttributes, 'aria-describedby' | 'aria-label' | 'aria-labelledby'>,
    Pick<
      DatePickerProps,
      | 'size'
      | 'width'
      | 'renderDay'
      | 'menuPos'
      | 'menuAlign'
      | 'useMobileNativeDatePicker'
      | 'enableTodayLink'
      | 'onMonthChange'
    > {
  /**
   * Элемент, относительно которого открывается календарь.
   * Если передать значение `focused` — меню будет открываться у зафокусированного элемента.
   * Если передать ссылку на DOM элемент или ref — меню откроется относительно переданного элемента.
   */
  menuAnchorElement?: 'focused' | Element | React.ReactNode | React.RefObject<any>;
  /**
   * Элементы DateRangePicker:
   * `<DateRangePicker.Start />`
   * `<DateRangePicker.Separator />`
   * `<DateRangePicker.End />`
   */
  children: React.ReactNode;
}

export interface DateRangePickerRef extends InstanceWithRootNode {
  open: (inputType?: DateRangePickerInputType) => void;
  close: () => void;
  scrollToMonth: (month: number, year: number) => void;
}

export type DateRangePicker = DateRangePickerRef;

/** Поле выбора периода дат. */
export const DateRangePicker = Object.assign(
  {
    Start: DateRangePickerStart,
    End: DateRangePickerEnd,
    Separator: DateRangePickerSeparator,
    validate: validateDateRangePicker,
  },
  forwardRefAndName<DateRangePickerRef, DateRangePickerProps>('DateRangePicker', (props: DateRangePickerProps, ref) => {
    const { css, cx } = useEmotion();
    const styles = useStyles(getStyles);
    const { isMobile } = useResponsiveLayout();
    const locale = useLocaleForControl('DateRangePicker', DateRangePickerLocaleHelper);

    const [startValue, setStartValue] = useState<string>();
    const [startOptional, setStartOptional] = useState(false);
    const [startDisabled, setStartDisabled] = useState(false);

    const [endValue, setEndValue] = useState<string>();
    const [endOptional, setEndOptional] = useState(false);
    const [endDisabled, setEndDisabled] = useState(false);

    const [startMinDate, setStartMinDate] = useState<string>('');
    const [startMaxDate, setStartMaxDate] = useState<string>('');
    const [endMinDate, setEndMinDate] = useState<string>('');
    const [endMaxDate, setEndMaxDate] = useState<string>('');

    const [hoveredDay, setHoveredDay] = useState<string | null>(null);
    const [showCalendar, setShowCalendar] = useState<boolean>(false);
    const [focusInput, setFocusInput] = useState<DateRangePickerInputType | null>(null);

    // If Start is disabled and contains a valid date, End must be on or after that date.
    // If End is disabled and contains a valid date, Start must be on or before that date.
    const fixedStartDate =
      startDisabled && startValue && new InternalDate().parseValue(startValue).toNativeFormat() ? startValue : '';
    const fixedEndDate =
      endDisabled && endValue && new InternalDate().parseValue(endValue).toNativeFormat() ? endValue : '';

    const endMinDateFromLimits = getEndMinDate(startMinDate, endMinDate);
    const startMaxDateFromLimits = getStartMaxDate(startMaxDate, endMaxDate);
    const calendarEndMinDate =
      fixedStartDate && isGreater(fixedStartDate, endMinDateFromLimits) ? fixedStartDate : endMinDateFromLimits;
    const calendarStartMaxDate =
      fixedEndDate && isLess(fixedEndDate, startMaxDateFromLimits) ? fixedEndDate : startMaxDateFromLimits;
    const minDate = focusInput === 'end' ? calendarEndMinDate : startMinDate;
    const maxDate = focusInput === 'end' ? endMaxDate : calendarStartMaxDate;
    const calendarValue = focusInput === 'start' ? startValue : endValue;
    const oppositeValue = focusInput === 'start' ? endValue : startValue;
    const dateRangePickerRef = useRef<HTMLDivElement>(null);
    const calendarRef = useRef<Calendar>(null);
    const startRef = useRef<DateInput>(null);
    const endRef = useRef<DateInput>(null);
    const mobileStartRef = useRef<DateInput>(null);
    const mobileEndRef = useRef<DateInput>(null);
    const mobileNativeStartRef = useRef<NativeDateInput>(null);
    const mobileNativeEndRef = useRef<NativeDateInput>(null);
    const isFocusedInputDisabled = (focusInput === 'start' && startDisabled) || (focusInput === 'end' && endDisabled);
    const isCalendarOpen = showCalendar && !isFocusedInputDisabled;

    const isEndSelectionOutsideStartRange = (date: string) =>
      focusInput === 'end' &&
      !startDisabled &&
      Boolean(startValue && isLess(date, startValue) && isGreater(date, calendarStartMaxDate));

    const updateDateRangeValues = (value: string) => {
      if (isEndSelectionOutsideStartRange(value)) {
        return;
      }

      const currentValues = {
        currentStart: startValue,
        currentEnd: endValue,
        minDate,
        maxDate,
        startDisabled,
        endDisabled,
      };
      const updatedState = getStateForValue(focusInput, value, currentValues);

      setStartValue(updatedState.start);
      setEndValue(updatedState.end);

      if (updatedState.isOpen && updatedState.focus) {
        focus(updatedState.focus);
      }

      if (!updatedState.isOpen) {
        close();
        if (updatedState.focus === null) {
          setFocusInput(null);
        }
      }
    };

    const open = (inputType: DateRangePickerInputType = 'start') => {
      setFocusInput(inputType);
      setShowCalendar(true);
    };

    const close = useCallback(() => {
      setShowCalendar(false);
      setHoveredDay(null);
    }, []);

    const focus = (inputType: DateRangePickerInputType = 'start') => {
      setFocusInput(inputType);
    };

    const setEmpty = (type: DateRangePickerInputType) => {
      switch (type) {
        case 'start':
          setStartValue('');
          if (endDisabled) {
            close();
            setFocusInput(null);
          } else {
            focus('end');
          }
          break;

        case 'end':
          setEndValue('');
          close();
          break;
      }
    };

    useImperativeHandle(
      ref,
      () => ({
        open,
        close,
        scrollToMonth: (month, year) => {
          calendarRef.current?.scrollToMonth?.(month, year);
        },
        getRootNode: () => dateRangePickerRef.current,
      }),
      [],
    );

    // Автопрокрутка календаря до доступного месяца при переходе к пустому полю.
    const canAutoScroll = isCalendarOpen && focusInput !== null && !calendarValue;
    const scrollTarget =
      canAutoScroll && oppositeValue ? getCalendarScrollTarget(oppositeValue, minDate, maxDate) : undefined;
    const scrollMonth = scrollTarget?.month;
    const scrollYear = scrollTarget?.year;

    useLayoutEffect(() => {
      if (scrollMonth && scrollYear) {
        calendarRef.current?.scrollToMonth(scrollMonth, scrollYear);
      }
    }, [scrollMonth, scrollYear]);

    useLayoutEffect(() => {
      if (!focusInput) {
        return;
      }

      if (isFocusedInputDisabled) {
        close();
        setFocusInput(null);
        return;
      }

      // fix DateInput flushSync warning in React 18
      const timeoutId = setTimeout(() => {
        const isStart = focusInput === 'start';
        let currentFieldRef;

        // Mobile Native Picker
        if (isMobile && props.useMobileNativeDatePicker) {
          currentFieldRef = isStart ? mobileNativeStartRef : mobileNativeEndRef;
          if (isIOS) {
            currentFieldRef.current?.focus();
          } else {
            // Android open native datepicker only via click
            currentFieldRef.current?.click();
          }
          return;
        }

        // Mobile
        if (isMobile) {
          currentFieldRef = isStart ? mobileStartRef : mobileEndRef;
          currentFieldRef.current?.focus();
          return;
        }

        // Desktop
        currentFieldRef = isStart ? startRef : endRef;
        currentFieldRef.current?.focus();
      });

      return () => clearTimeout(timeoutId);
    }, [close, focusInput, isFocusedInputDisabled, isMobile, props.useMobileNativeDatePicker]);

    const dateRangePickerContextProps: DateRangePickerContextProps = {
      startValue,
      startOptional,
      startDisabled,
      endValue,
      endOptional,
      endDisabled,
      startMinDate,
      startMaxDate: calendarStartMaxDate,
      endMinDate: calendarEndMinDate,
      endMaxDate,
      size: props.size,
      setStartValue,
      setStartOptional,
      setStartDisabled,
      setEndValue,
      setEndOptional,
      setEndDisabled,
      setStartMinDate,
      setStartMaxDate,
      setEndMinDate,
      setEndMaxDate,
      setFocusInput,
      open,
      close,
      dateRangePickerRef,
      startRef,
      endRef,
    };

    const renderCalendar = (theme: Theme, widthAuto = false) => (
      <LocaleContext.Provider
        value={{
          locale: {
            Calendar: {
              months: locale.months,
              dayCellChooseDateAriaLabel: locale.dayCellChooseDateAriaLabel,
              selectMonthAriaLabel: locale.selectMonthAriaLabel,
              selectYearAriaLabel: locale.selectYearAriaLabel,
              selectChosenAriaLabel: locale.selectChosenAriaLabel,
            },
          },
        }}
      >
        <Calendar
          value={calendarValue}
          minDate={minDate}
          maxDate={maxDate}
          renderDay={(dayProps) => renderCalendarRange(dayProps, theme, props.renderDay)}
          onValueChange={(value) => updateDateRangeValues(value)}
          ref={calendarRef}
          onMonthChange={props.onMonthChange}
          className={cx({ [styles.calendarWidthAuto()]: widthAuto })}
        />
      </LocaleContext.Provider>
    );

    const renderMobileCalendar = (theme: Theme) => (
      <MobilePopup
        opened
        verticalAlign={'center'}
        headerChildComponent={
          <div className={cx(styles.root(theme), styles.inputWrapperWidthFull())}>
            <DateInput
              withIcon
              value={startValue}
              minDate={startMinDate}
              maxDate={calendarStartMaxDate}
              width="auto"
              size="medium"
              className={cx({ [styles.inputVisuallyFocus(theme)]: focusInput === 'start' })}
              disabled={startDisabled}
              onValueChange={setStartValue}
              onFocus={() => setFocusInput('start')}
              ref={mobileStartRef}
              data-tid={DateRangePickerDataTids.mobileStart}
            />
            <DateRangePicker.Separator />
            <DateInput
              withIcon
              value={endValue}
              minDate={calendarEndMinDate}
              maxDate={endMaxDate}
              width="auto"
              size="medium"
              className={cx({ [styles.inputVisuallyFocus(theme)]: focusInput === 'end' })}
              disabled={endDisabled}
              onValueChange={setEndValue}
              onFocus={() => setFocusInput('end')}
              ref={mobileEndRef}
              data-tid={DateRangePickerDataTids.mobileEnd}
            />
          </div>
        }
        onCloseRequest={() => close()}
        footerChildComponent={renderButtons()}
      >
        <ThemeContext.Provider value={getMobileDateRangePickerTheme(theme)}>
          {renderCalendar(theme, true)}
        </ThemeContext.Provider>
      </MobilePopup>
    );

    const getAnchorElement = () => {
      const { menuAnchorElement } = props;
      if (menuAnchorElement === 'focused') {
        return getRootNode(focusInput === 'start' ? startRef.current : endRef.current);
      }

      if (React.isValidElement(menuAnchorElement)) {
        return menuAnchorElement;
      }

      if (menuAnchorElement && typeof menuAnchorElement === 'object' && 'current' in menuAnchorElement) {
        return getRootNode(menuAnchorElement.current);
      }

      return getRootNode(startRef.current) || getRootNode(endRef.current) || getRootNode(dateRangePickerRef.current);
    };

    const renderDesktopCalendar = (theme: Theme) => (
      <Popup
        opened
        hasShadow
        priority={ZIndex.priorities.PopupMenu}
        positions={getMenuPositions(props.menuPos, props.menuAlign)}
        data-tid={DateRangePickerDataTids.popup}
        anchorElement={getAnchorElement()}
        margin={parseInt(theme.datePickerMenuOffsetY)}
      >
        <div
          className={styles.calendarWrapper(theme)}
          onMouseDown={(e) => e.preventDefault()}
          onMouseMove={handleCalendarRangeMouseMove}
        >
          {renderCalendar(theme)}
          {renderButtons()}
        </div>
      </Popup>
    );

    const renderButtons = () => {
      const today = new InternalDate(locale)
        .setComponents(InternalDateGetter.getTodayComponents())
        .toString({ withPad: true, withSeparator: true });

      const hasOptionalButtons = startOptional || endOptional;
      return (
        <div className={cx(styles.buttonWrap())}>
          {hasOptionalButtons && (
            <>
              {focusInput === 'start' && startOptional && (
                <Button
                  width="100%"
                  data-tid={DateRangePickerDataTids.startOptionalButton}
                  onClick={() => setEmpty('start')}
                >
                  {locale.startDateEmpty}
                </Button>
              )}
              {focusInput === 'end' && endOptional && (
                <Button
                  width="100%"
                  data-tid={DateRangePickerDataTids.endOptionalButton}
                  onClick={() => setEmpty('end')}
                >
                  {locale.endDateEmpty}
                </Button>
              )}
            </>
          )}

          {props.enableTodayLink && (
            <Button
              icon={<ArrowAUpIcon16Light />}
              aria-label={locale.todayAriaLabel}
              data-tid={DateRangePickerDataTids.todayButton}
              disabled={!isBetween(today, minDate, maxDate) || isEndSelectionOutsideStartRange(today)}
              onClick={() => updateDateRangeValues(today)}
            >
              {!hasOptionalButtons && locale.today}
            </Button>
          )}
        </div>
      );
    };

    const renderMobileNativeDateInput = () => (
      <>
        <NativeDateInput
          value={startValue}
          minDate={startMinDate}
          maxDate={calendarStartMaxDate}
          onValueChange={setStartValue}
          disabled={startDisabled}
          ref={mobileNativeStartRef}
        />
        <NativeDateInput
          value={endValue}
          minDate={calendarEndMinDate}
          maxDate={endMaxDate}
          onValueChange={setEndValue}
          disabled={endDisabled}
          ref={mobileNativeEndRef}
        />
      </>
    );

    return (
      <ThemeContext.Consumer>
        {(theme) => (
          <ThemeContext.Provider value={getDateRangePickerTheme(theme)}>
            <DateRangePickerContext.Provider value={dateRangePickerContextProps}>
              <CommonWrapper {...props}>
                <div
                  className={cx(
                    styles.root(theme),
                    styles.inputWrapperWidth(theme),
                    css`
                      font-size: ${getFontSize(theme, props.size)};
                    `,
                  )}
                  role="group"
                  aria-describedby={props['aria-describedby']}
                  aria-label={props['aria-label']}
                  aria-labelledby={props['aria-labelledby']}
                  data-tid={DateRangePickerDataTids.root}
                  ref={dateRangePickerRef}
                  style={{ width: props.width }}
                >
                  {props.children}

                  {props.useMobileNativeDatePicker && isMobile
                    ? renderMobileNativeDateInput()
                    : isCalendarOpen && (isMobile ? renderMobileCalendar(theme) : renderDesktopCalendar(theme))}
                </div>
              </CommonWrapper>
            </DateRangePickerContext.Provider>
          </ThemeContext.Provider>
        )}
      </ThemeContext.Consumer>
    );

    // Use parent mousemove event instead each CalendarDay's mouseenter / mouseover
    function handleCalendarRangeMouseMove(e: React.MouseEvent<HTMLDivElement, MouseEvent>) {
      if (!startValue && !endValue) {
        return;
      }

      const hoveredElement = e.target as HTMLElement;
      const nextHoveredDay = hoveredElement.closest(`[${DisabledDayAttribute}]`)
        ? null
        : hoveredElement.getAttribute(DayDateAttribute);
      if (nextHoveredDay !== hoveredDay) {
        setHoveredDay(nextHoveredDay);
      }
    }

    function renderCalendarRange(
      props: CalendarDayProps,
      t: Theme,
      renderDayFn: ((props: CalendarDayProps) => React.ReactElement<unknown>) | undefined,
    ) {
      const day = props.date;
      const isDisabled = props.isDisabled || isEndSelectionOutsideStartRange(day);

      const isDayFirst = startValue === day;
      const isDayLast = endValue === day;
      const isDayInPeriod = Boolean(startValue && endValue && isBetween(day, startValue, endValue));

      const hasHoveredDay = hoveredDay !== null;
      const isDayInHoveredPeriod =
        hasHoveredDay &&
        Boolean(
          (focusInput === 'start' && endValue && isBetween(day, hoveredDay, endValue)) ||
          (focusInput === 'end' && startValue && isBetween(day, startValue, hoveredDay)),
        );

      let hasLeftRoundings;
      let hasRightRoundings;

      if (hasHoveredDay) {
        const isDayBeforeFirstInPeriod = startValue ? isLess(hoveredDay, startValue) : endValue;
        const isDayAfterLastInPeriod = endValue ? isGreater(hoveredDay, endValue) : startValue;

        if (isDayFirst && (isGreaterOrEqual(hoveredDay, startValue) || focusInput === 'end')) {
          hasLeftRoundings = true;
        }

        if (isDayLast && (isLessOrEqual(hoveredDay, endValue) || focusInput === 'start')) {
          hasRightRoundings = true;
        }

        const isDayHovered = hoveredDay === day;
        if (isDayHovered) {
          if (isDayBeforeFirstInPeriod) {
            hasLeftRoundings = true;
          }

          if (isDayAfterLastInPeriod) {
            hasRightRoundings = true;
          }
        }
      } else {
        if (isDayFirst) {
          hasLeftRoundings = true;
        }

        if (isDayLast) {
          hasRightRoundings = true;
        }
      }

      const renderDayProps = {
        ...props,
        isDisabled,
        [DayDateAttribute]: day,
      };

      let dataTid = null;
      if (isDayFirst) {
        dataTid = DateRangePickerDataTids.rangeStart;
      } else if (isDayLast) {
        dataTid = DateRangePickerDataTids.rangeEnd;
      }

      return (
        <div
          className={cx(
            styles.rangeCalendarDay(),
            css`
              background: ${isDayInPeriod && t.rangeCalendarCellBg};
              border-top-left-radius: ${hasLeftRoundings && t.calendarCellBorderRadius};
              border-bottom-left-radius: ${hasLeftRoundings && t.calendarCellBorderRadius};
              border-top-right-radius: ${hasRightRoundings && t.calendarCellBorderRadius};
              border-bottom-right-radius: ${hasRightRoundings && t.calendarCellBorderRadius};
            `,
            {
              [styles.rangeCalendarDayEnd(t)]: isDayFirst || isDayLast,
              [styles.rangeCalendarDayHoverInPeriod(t)]: isDayInPeriod && !isDisabled,
              [styles.rangeCalendarDayInHoveredPeriod(t)]: isDayInHoveredPeriod,
            },
          )}
          data-tid={dataTid}
          {...{ [DisabledDayAttribute]: isDisabled || undefined }}
        >
          {renderDayFn ? renderDayFn(renderDayProps) : <CalendarDay {...renderDayProps} />}
        </div>
      );
    }
  }),
);
