import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useEffect, useState } from 'react';

import type { DateInput } from '../../../components/DateInput/index.js';
import { componentsLocales as DateSelectLocalesRu } from '../../../internal/DateSelect/locale/locales/ru.js';
import { MASK_CHAR_EXEMPLAR } from '../../../internal/MaskCharLowLine/index.js';
import { InternalDate } from '../../../lib/date/InternalDate.js';
import { InternalDateGetter } from '../../../lib/date/InternalDateGetter.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { reactUIFeatureFlagsDefault } from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { defaultLangCode } from '../../../lib/locale/constants.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import { CalendarDataTids, CalendarDay } from '../../Calendar/index.js';
import type { CalendarDayProps } from '../../Calendar/index.js';
import { Input } from '../../Input/index.js';
import { Select } from '../../Select/index.js';
import { DateRangePicker, DateRangePickerDataTids } from '../DateRangePicker.js';
import { DateRangePickerLocaleHelper } from '../locale/index.js';

const getTriggerRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'button');
const getMenuItemRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'button');

describe('DateRangePicker', () => {
  it('renders', () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.Separator />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    expect(screen.getByTestId(DateRangePickerDataTids.start)).toBeInTheDocument();
    expect(screen.getByTestId(DateRangePickerDataTids.end)).toBeInTheDocument();
  });

  it('disables Today when the date is unavailable in the calendar', async () => {
    const today = vi
      .spyOn(InternalDateGetter, 'getTodayComponents')
      .mockReturnValue({ date: 15, month: 6, year: 2025 });
    try {
      const onStartChange = vi.fn();
      const renderPicker = (startMaxDate: string, endMinDate?: string) => (
        <DateRangePicker enableTodayLink>
          <DateRangePicker.Start value="25.06.2025" maxDate={startMaxDate} onValueChange={onStartChange} />
          <DateRangePicker.End minDate={endMinDate} maxDate="30.06.2025" />
        </DateRangePicker>
      );
      const { rerender } = render(renderPicker('10.06.2025'));
      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));

      const getTodayButton = () =>
        screen.getByRole('button', { name: DateRangePickerLocaleHelper.get().todayAriaLabel });
      expect(getTodayButton()).toBeDisabled();

      rerender(renderPicker('20.06.2025', '16.06.2025'));
      expect(getTodayButton()).toBeDisabled();

      rerender(renderPicker('20.06.2025'));
      expect(getTodayButton()).toBeEnabled();
      await userEvent.click(getTodayButton());
      expect(onStartChange).toHaveBeenCalledWith('15.06.2025');
    } finally {
      today.mockRestore();
    }
  });

  it.each([
    { disabled: 'start', fixedValue: '15.06.2025', selected: '18.06.2025', unavailable: '14.06.2025' },
    { disabled: 'end', fixedValue: '15.06.2025', selected: '12.06.2025', unavailable: '16.06.2025' },
    { disabled: 'start', fixedValue: '15.06.2025', selected: '15.06.2025', unavailable: '14.06.2025' },
    { disabled: 'end', fixedValue: '15.06.2025', selected: '15.06.2025', unavailable: '16.06.2025' },
    { disabled: 'start', fixedValue: '', selected: '18.06.2025', unavailable: null },
    { disabled: 'end', fixedValue: '', selected: '12.06.2025', unavailable: null },
  ])(
    'selects $selected and keeps input focus when $disabled is disabled ($fixedValue)',
    async ({ disabled, fixedValue, selected, unavailable }) => {
      const onStartValueChange = vi.fn();
      const onEndValueChange = vi.fn();
      render(
        <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
          <DateRangePicker.Start
            disabled={disabled === 'start'}
            value={disabled === 'start' ? fixedValue : '10.06.2025'}
            minDate="05.06.2025"
            maxDate="25.06.2025"
            onValueChange={onStartValueChange}
          />
          <DateRangePicker.End
            disabled={disabled === 'end'}
            value={disabled === 'end' ? fixedValue : '20.06.2025'}
            minDate="05.06.2025"
            maxDate="25.06.2025"
            onValueChange={onEndValueChange}
          />
        </DateRangePicker>,
      );

      const input = screen.getByTestId(
        disabled === 'start' ? DateRangePickerDataTids.end : DateRangePickerDataTids.start,
      );
      await userEvent.click(input);
      expect(input).toHaveFocus();
      expect(screen.getByTestId('day-04.06.2025')).toBeDisabled();
      expect(screen.getByTestId('day-26.06.2025')).toBeDisabled();
      if (unavailable) {
        expect(screen.getByTestId(`day-${unavailable}`)).toBeDisabled();
      }
      const day = screen.getByTestId(`day-${selected}`);
      expect(day).toBeEnabled();
      await userEvent.click(day);

      expect(disabled === 'start' ? onEndValueChange : onStartValueChange).toHaveBeenCalledWith(selected);
      expect(disabled === 'start' ? onStartValueChange : onEndValueChange).not.toHaveBeenCalled();
      expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
      expect(input).toHaveFocus();

      await userEvent.click(input);
      expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();
    },
  );

  it.each([
    { disabled: 'start', selected: '06.06.2025', unavailable: '04.06.2025' },
    { disabled: 'end', selected: '02.07.2025', unavailable: '11.07.2025' },
  ])(
    'uses the configured limits when the disabled $disabled date is invalid',
    async ({ disabled, selected, unavailable }) => {
      const onValueChange = vi.fn();
      render(
        <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
          <DateRangePicker.Start
            disabled={disabled === 'start'}
            value={disabled === 'start' ? '31.06.2025' : '10.06.2025'}
            maxDate={disabled === 'start' ? '05.06.2025' : '10.07.2025'}
            onValueChange={disabled === 'end' ? onValueChange : undefined}
          />
          <DateRangePicker.End
            disabled={disabled === 'end'}
            value={disabled === 'end' ? '31.06.2025' : '10.06.2025'}
            minDate="05.06.2025"
            onValueChange={disabled === 'start' ? onValueChange : undefined}
          />
        </DateRangePicker>,
      );

      await userEvent.click(
        screen.getByTestId(disabled === 'start' ? DateRangePickerDataTids.end : DateRangePickerDataTids.start),
      );
      const day = screen.getByTestId(`day-${selected}`);
      expect(day).toBeEnabled();
      expect(screen.getByTestId(`day-${unavailable}`)).toBeDisabled();
      await userEvent.click(day);

      expect(onValueChange).toHaveBeenCalledWith(selected);
      expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
    },
  );

  it('clears the optional start and closes the calendar when the end is disabled', async () => {
    const onStartValueChange = vi.fn();
    const renderPicker = (endDisabled: boolean) => (
      <DateRangePicker>
        <DateRangePicker.Start value="10.06.2025" onValueChange={onStartValueChange} optional />
        <DateRangePicker.End value="20.06.2025" disabled={endDisabled} />
      </DateRangePicker>
    );
    const { rerender } = render(renderPicker(true));
    const startInput = screen.getByTestId(DateRangePickerDataTids.start);

    await userEvent.click(startInput);
    await userEvent.click(screen.getByRole('button', { name: DateRangePickerLocaleHelper.get().startDateEmpty }));

    expect(onStartValueChange).toHaveBeenCalledWith('');
    expect(startInput).toHaveFocus();
    expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();

    rerender(renderPicker(false));
    expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
  });

  it('uses independent date limits when switching inputs and updating props', async () => {
    const renderPicker = (withLimits = true) => (
      <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
        <DateRangePicker.Start
          value="15.06.2025"
          minDate={withLimits ? '10.06.2025' : undefined}
          maxDate={withLimits ? '15.06.2025' : undefined}
        />
        <DateRangePicker.End
          value="16.06.2025"
          minDate={withLimits ? '12.06.2025' : undefined}
          maxDate={withLimits ? '18.06.2025' : undefined}
        />
      </DateRangePicker>
    );
    const { rerender } = render(renderPicker());
    const getDay = (day: string) => screen.getByTestId(`day-${day}.06.2025`);

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(getDay('09')).toBeDisabled();
    expect(getDay('10')).toBeEnabled();
    expect(getDay('15')).toBeEnabled();
    expect(getDay('16')).toBeDisabled();

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    expect(getDay('11')).toBeDisabled();
    expect(getDay('12')).toBeEnabled();
    expect(getDay('18')).toBeEnabled();
    expect(getDay('19')).toBeDisabled();

    rerender(renderPicker(false));
    expect(getDay('11')).toBeEnabled();
    expect(getDay('19')).toBeEnabled();

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(getDay('09')).toBeEnabled();
    expect(getDay('16')).toBeEnabled();
  });

  it('clears the range preview when hovering over a disabled day in the selected period', async () => {
    render(
      <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
        <DateRangePicker.Start value="10.06.2025" />
        <DateRangePicker.End value="20.06.2025" minDate="15.06.2025" />
      </DateRangePicker>,
    );
    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));

    const rangeDay = screen.getByTestId('day-16.06.2025').parentElement;
    const classWithoutPreview = rangeDay?.className;
    fireEvent.mouseMove(screen.getByTestId('day-18.06.2025'));
    expect(rangeDay?.className).not.toBe(classWithoutPreview);

    const disabledDay = screen.getByTestId('day-12.06.2025');
    expect(disabledDay).toBeDisabled();
    expect(disabledDay).toHaveAttribute('data-date-range-picker-day', '12.06.2025');
    fireEvent.mouseMove(disabledDay);
    expect(rangeDay?.className).toBe(classWithoutPreview);
  });

  it('scrolls to an available End month after choosing Start in a separate month', async () => {
    const onEndChange = vi.fn();
    const Example = () => {
      const [start, setStart] = useState('');
      return (
        <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
          <DateRangePicker.Start value={start} onValueChange={setStart} minDate="01.01.2025" maxDate="31.01.2025" />
          <DateRangePicker.End onValueChange={onEndChange} minDate="01.06.2025" maxDate="30.06.2025" />
        </DateRangePicker>
      );
    };
    render(<Example />);

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);
    const endInput = screen.getByTestId(DateRangePickerDataTids.end);
    await userEvent.click(startInput);
    await userEvent.click(await screen.findByTestId('day-15.01.2025'));
    await waitFor(() => expect(endInput).toHaveFocus());

    await userEvent.click(await screen.findByTestId('day-15.06.2025'));
    expect(onEndChange).toHaveBeenCalledWith('15.06.2025');
  });

  it('preserves the displayed month when a boundary changes within the target month', async () => {
    vi.useFakeTimers();
    const renderPicker = (minDate: string) => (
      <DateRangePicker>
        <DateRangePicker.Start value="15.01.2025" />
        <DateRangePicker.End minDate={minDate} maxDate="31.12.2025" />
      </DateRangePicker>
    );
    const getMonthButton = () => within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole('button');
    const months = DateRangePickerLocaleHelper.get().months!;

    try {
      const { rerender, unmount } = render(renderPicker('01.06.2025'));
      fireEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
      await act(() => vi.runAllTimersAsync());
      expect(getMonthButton()).toHaveTextContent(months[5]);

      fireEvent.click(getMonthButton());
      fireEvent.click(
        screen.getByRole('button', {
          name: `${DateSelectLocalesRu.selectChooseAriaLabel} ${DateSelectLocalesRu.selectMonthAriaLabel} ${months[7]}`,
        }),
      );
      await act(() => vi.runAllTimersAsync());
      expect(getMonthButton()).toHaveTextContent(months[7]);

      rerender(renderPicker('02.06.2025'));
      await act(() => vi.runAllTimersAsync());
      expect(getMonthButton()).toHaveTextContent(months[7]);

      rerender(renderPicker('01.07.2025'));
      await act(() => vi.runAllTimersAsync());
      expect(getMonthButton()).toHaveTextContent(months[6]);
      unmount();
    } finally {
      vi.useRealTimers();
    }
  });

  it('inherits missing field limits from the opposite input before Start is selected', async () => {
    render(
      <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
        <DateRangePicker.Start minDate="10.06.2025" />
        <DateRangePicker.End value="15.06.2025" maxDate="20.06.2025" />
      </DateRangePicker>,
    );
    for (const input of [DateRangePickerDataTids.end, DateRangePickerDataTids.start]) {
      await userEvent.click(screen.getByTestId(input));
      expect(screen.getByTestId('day-09.06.2025')).toBeDisabled();
      expect(screen.getByTestId('day-10.06.2025')).toBeEnabled();
      expect(screen.getByTestId('day-20.06.2025')).toBeEnabled();
      expect(screen.getByTestId('day-21.06.2025')).toBeDisabled();
    }
  });

  it.each([false, true])(
    'applies limits from empty optional fields (with explicit limits: %s)',
    async (withExplicitLimits) => {
      render(
        <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
          <DateRangePicker.Start
            minDate="10.06.2025"
            maxDate={withExplicitLimits ? '28.06.2025' : undefined}
            optional
          />
          <DateRangePicker.End minDate={withExplicitLimits ? '03.06.2025' : undefined} maxDate="20.06.2025" optional />
        </DateRangePicker>,
      );

      for (const field of [DateRangePickerDataTids.start, DateRangePickerDataTids.end]) {
        await userEvent.click(screen.getByTestId(field));
        expect(screen.getByTestId('day-09.06.2025')).toBeDisabled();
        expect(screen.getByTestId('day-10.06.2025')).toBeEnabled();
        expect(screen.getByTestId('day-20.06.2025')).toBeEnabled();
        expect(screen.getByTestId('day-21.06.2025')).toBeDisabled();
      }
    },
  );

  it('updates Start maximum when End maximum changes or is removed', async () => {
    const renderPicker = (maxEnd?: string) => (
      <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
        <DateRangePicker.Start value="10.06.2025" maxDate="25.06.2025" />
        <DateRangePicker.End value="12.06.2025" maxDate={maxEnd} />
      </DateRangePicker>
    );
    const { rerender } = render(renderPicker('20.06.2025'));
    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.getByTestId('day-20.06.2025')).toBeEnabled();
    expect(screen.getByTestId('day-21.06.2025')).toBeDisabled();

    rerender(renderPicker('15.06.2025'));
    expect(screen.getByTestId('day-15.06.2025')).toBeEnabled();
    expect(screen.getByTestId('day-16.06.2025')).toBeDisabled();

    rerender(renderPicker());
    expect(screen.getByTestId('day-25.06.2025')).toBeEnabled();
    expect(screen.getByTestId('day-26.06.2025')).toBeDisabled();
  });

  it('restarts the period when the selected Start is later than the entire End range', async () => {
    const Example = () => {
      const [start, setStart] = useState('25.06.2025');
      const [end, setEnd] = useState('18.06.2025');
      return (
        <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
          <DateRangePicker.Start value={start} onValueChange={setStart} minDate="10.06.2025" maxDate="30.06.2025" />
          <DateRangePicker.End value={end} onValueChange={setEnd} minDate="01.06.2025" maxDate="20.06.2025" />
        </DateRangePicker>
      );
    };
    render(<Example />);

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    expect(screen.getByTestId('day-09.06.2025')).toBeDisabled();
    expect(screen.getByTestId('day-20.06.2025')).toBeEnabled();
    expect(screen.getByTestId('day-21.06.2025')).toBeDisabled();

    await userEvent.click(screen.getByTestId('day-15.06.2025'));
    expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveTextContent('15.06.2025');
    expect(screen.getByTestId(DateRangePickerDataTids.end)).not.toHaveTextContent('18.06.2025');
    expect(screen.queryByTestId(DateRangePickerDataTids.rangeEnd)).not.toBeInTheDocument();
    expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveFocus();
    expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

    await userEvent.click(screen.getByTestId('day-18.06.2025'));
    expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveTextContent('15.06.2025');
    expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveTextContent('18.06.2025');
    expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
  });

  it('keeps End focused and highlights the new Start after restarting a period', async () => {
    const Example = () => {
      const [start, setStart] = useState('');
      const [end, setEnd] = useState('');
      return (
        <DateRangePicker renderDay={(props) => <CalendarDay {...props} data-tid={`day-${props.date}`} />}>
          <DateRangePicker.Start value={start} onValueChange={setStart} minDate="08.07.2024" />
          <DateRangePicker.End value={end} onValueChange={setEnd} maxDate="18.08.2024" />
        </DateRangePicker>
      );
    };
    render(<Example />);

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    await userEvent.click(screen.getByTestId('day-15.08.2024'));
    await waitFor(() => expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveFocus());

    await userEvent.click(screen.getByTestId('day-10.08.2024'));
    expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveTextContent('10.08.2024');
    expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveFocus();
    expect(screen.getByTestId(DateRangePickerDataTids.rangeStart)).toContainElement(
      screen.getByTestId('day-10.08.2024'),
    );
    expect(screen.queryByTestId(DateRangePickerDataTids.rangeEnd)).not.toBeInTheDocument();
    expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

    await userEvent.click(screen.getByTestId('day-12.08.2024'));
    expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveTextContent('10.08.2024');
    expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveTextContent('12.08.2024');
    expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
  });

  it('has id attribute', () => {
    const dateInputStartId = 'dateInputStartId';
    const dateInputEndId = 'dateInputEndId';
    const result = render(
      <DateRangePicker>
        <DateRangePicker.Start id={dateInputStartId} />
        <DateRangePicker.Separator />
        <DateRangePicker.End id={dateInputEndId} />
      </DateRangePicker>,
    );
    expect(result.container.querySelector(`#${dateInputStartId}`)).not.toBeNull();
    expect(result.container.querySelector(`#${dateInputEndId}`)).not.toBeNull();
  });

  it.each([
    {
      field: 'start' as const,
      ownLimit: undefined,
      limit: '20.06.2025',
      blockedKey: 'ArrowUp',
      allowedKey: 'ArrowDown',
      next: '19.06.2025',
    },
    {
      field: 'end' as const,
      ownLimit: undefined,
      limit: '10.06.2025',
      blockedKey: 'ArrowDown',
      allowedKey: 'ArrowUp',
      next: '11.06.2025',
    },
    {
      field: 'start' as const,
      ownLimit: '17.06.2025',
      limit: '17.06.2025',
      blockedKey: 'ArrowUp',
      allowedKey: 'ArrowDown',
      next: '16.06.2025',
    },
    {
      field: 'end' as const,
      ownLimit: '13.06.2025',
      limit: '13.06.2025',
      blockedKey: 'ArrowDown',
      allowedKey: 'ArrowUp',
      next: '14.06.2025',
    },
  ])(
    'respects the $field limit of $limit when changing the date with the keyboard',
    async ({ field, ownLimit, limit, blockedKey, allowedKey, next }) => {
      const onValueChange = vi.fn();
      const isStart = field === 'start';

      render(
        <DateRangePicker>
          <DateRangePicker.Start
            minDate="10.06.2025"
            maxDate={isStart ? ownLimit : undefined}
            value={isStart ? limit : undefined}
            onValueChange={isStart ? onValueChange : undefined}
          />
          <DateRangePicker.End
            minDate={isStart ? undefined : ownLimit}
            maxDate="20.06.2025"
            value={isStart ? undefined : limit}
            onValueChange={isStart ? undefined : onValueChange}
          />
        </DateRangePicker>,
      );

      await userEvent.tab();
      if (!isStart) {
        await userEvent.tab();
      }
      expect(screen.getByTestId(DateRangePickerDataTids[field])).toHaveFocus();

      await userEvent.keyboard(`{${blockedKey}}`);
      expect(onValueChange).not.toHaveBeenCalled();

      await userEvent.keyboard(`{${allowedKey}}`);
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(next);
    },
  );

  it('updates the end on the first arrow press when the disabled start has the same day of month', async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker>
        <DateRangePicker.Start value="03.07.2025" disabled />
        <DateRangePicker.End value="03.06.2025" onValueChange={onValueChange} />
      </DateRangePicker>,
    );

    await userEvent.tab();
    const end = screen.getByTestId(DateRangePickerDataTids.end);
    expect(end).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('03.07.2025');
    expect(end).toHaveTextContent('03.07.2025');
  });

  it.each([
    { field: 'end', value: '03.06.2025', fixed: '10.06.2025', limit: '05.06.2025', key: 'ArrowUp' },
    { field: 'start', value: '12.06.2025', fixed: '05.06.2025', limit: '10.06.2025', key: 'ArrowDown' },
  ] as const)(
    'blinks without changing $field when the disabled date conflicts with its limit',
    async ({ field, value, fixed, limit, key }) => {
      const onValueChange = vi.fn();
      const ref = React.createRef<DateInput>();
      const isStart = field === 'start';

      render(
        <DateRangePicker>
          {isStart ? (
            <DateRangePicker.Start ref={ref} value={value} minDate={limit} onValueChange={onValueChange} />
          ) : (
            <DateRangePicker.Start value={fixed} disabled />
          )}
          {isStart ? (
            <DateRangePicker.End value={fixed} disabled />
          ) : (
            <DateRangePicker.End ref={ref} value={value} maxDate={limit} onValueChange={onValueChange} />
          )}
        </DateRangePicker>,
      );

      const input = screen.getByTestId(DateRangePickerDataTids[field]);
      await userEvent.tab();
      expect(input).toHaveFocus();
      const blink = vi.spyOn(ref.current!, 'blink');

      await userEvent.keyboard(`{${key}}`);

      expect(blink).toHaveBeenCalledTimes(1);
      expect(onValueChange).not.toHaveBeenCalled();
      expect(input).toHaveTextContent(value);
    },
  );

  it('should handle onValueChange event when typing', async () => {
    const onStartValueChange = vi.fn();
    const onEndValueChange = vi.fn();

    render(
      <DateRangePicker>
        <DateRangePicker.Start onValueChange={onStartValueChange} />
        <DateRangePicker.End onValueChange={onEndValueChange} />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    await userEvent.keyboard('1');
    expect(onStartValueChange).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    await userEvent.keyboard('1');
    expect(onEndValueChange).toHaveBeenCalledTimes(1);
  });

  it('should not handle onValueChange event on render', async () => {
    const onStartValueChange = vi.fn();
    const onEndValueChange = vi.fn();

    render(
      <DateRangePicker>
        <DateRangePicker.Start value="10.12.2025" onValueChange={onStartValueChange} />
        <DateRangePicker.End value="20.12.2025" onValueChange={onEndValueChange} />
      </DateRangePicker>,
    );

    expect(onStartValueChange).not.toHaveBeenCalled();
    expect(onEndValueChange).not.toHaveBeenCalled();
  });

  it('should not loop updates when controlled value changes right after mount', () => {
    const onStartValueChange = vi.fn();

    const Component = () => {
      const [startValue, setStartValue] = useState('21.10.2026');

      useEffect(() => {
        setStartValue('07.11.2026');
      }, []);

      return (
        <DateRangePicker>
          <DateRangePicker.Start
            value={startValue}
            onValueChange={(value) => {
              onStartValueChange(value);
              setStartValue(value);
            }}
          />
        </DateRangePicker>
      );
    };

    render(<Component />);

    expect(onStartValueChange).not.toHaveBeenCalled();
    expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveTextContent(/^07.11.2026$/);
  });

  it('should not call onValueChange when controlled value comes from the parent', () => {
    const onStartValueChange = vi.fn();
    const { rerender } = render(
      <DateRangePicker>
        <DateRangePicker.Start value="21.10.2026" onValueChange={onStartValueChange} />
      </DateRangePicker>,
    );

    rerender(
      <DateRangePicker>
        <DateRangePicker.Start value="07.11.2026" onValueChange={onStartValueChange} />
      </DateRangePicker>,
    );

    expect(onStartValueChange).not.toHaveBeenCalled();
    expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveTextContent(/^07.11.2026$/);
  });

  it('should handle onValueChange when clear value', async () => {
    const onStartValueChange = vi.fn();

    render(
      <DateRangePicker>
        <DateRangePicker.Start value="22" onValueChange={onStartValueChange} />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    await userEvent.keyboard('{backspace}');
    await userEvent.keyboard('{backspace}');
    expect(onStartValueChange).toHaveBeenCalledTimes(2);
  });

  it('renders calendar when start-input open', async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.Separator />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
  });

  it('renders calendar when end-input open', async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.Separator />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
  });

  it("doesn't open on focus if start-input disabled", async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start disabled />
        <DateRangePicker.Separator />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.queryByTestId(CalendarDataTids.root)).not.toBeInTheDocument();
  });

  it("doesn't open on focus if end-input disabled", async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.End disabled />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    expect(screen.queryByTestId(CalendarDataTids.root)).not.toBeInTheDocument();
  });

  it.each(['start', 'end'] as const)(
    'stays closed after disabling and re-enabling the active %s input',
    async (field) => {
      const renderPicker = (activeDisabled: boolean, otherDisabled = false) => (
        <DateRangePicker>
          <DateRangePicker.Start disabled={field === 'start' ? activeDisabled : otherDisabled} />
          <DateRangePicker.End disabled={field === 'end' ? activeDisabled : otherDisabled} />
        </DateRangePicker>
      );
      const { rerender } = render(renderPicker(false));
      const input = screen.getByTestId(DateRangePickerDataTids[field]);
      await userEvent.click(input);
      expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

      rerender(renderPicker(true));
      expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();

      rerender(renderPicker(false));
      expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();

      await userEvent.click(input);
      expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

      rerender(renderPicker(false, true));
      expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();
    },
  );

  it('open when autoFocus enabled', () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start autoFocus />
        <DateRangePicker.End />
      </DateRangePicker>,
    );
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
  });

  it('close on blur() method', async () => {
    const DateRangePickerStartRef = React.createRef<DateInput>();
    render(
      <DateRangePicker>
        <DateRangePicker.Start ref={DateRangePickerStartRef} />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
    await act(() => {
      DateRangePickerStartRef.current?.blur();
    });
    expect(screen.queryByTestId(CalendarDataTids.root)).not.toBeInTheDocument();
  });

  it('handle onBlur event', async () => {
    const DateRangePickerRef = React.createRef<DateInput>();
    const onBlur = vi.fn();

    render(
      <DateRangePicker>
        <DateRangePicker.Start onBlur={onBlur} ref={DateRangePickerRef} />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();

    DateRangePickerRef.current?.blur();
    expect(onBlur).toHaveBeenCalled();
  });

  it('handle onFocus event by input-start click', async () => {
    const onFocus = vi.fn();
    render(
      <DateRangePicker>
        <DateRangePicker.Start onFocus={onFocus} />
        <DateRangePicker.End />
      </DateRangePicker>,
    );
    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(onFocus).toHaveBeenCalled();
  });

  it('handle onFocus event by input-end click', async () => {
    const onFocus = vi.fn();
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.End onFocus={onFocus} />
      </DateRangePicker>,
    );
    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    expect(onFocus).toHaveBeenCalled();
  });

  it('handle onClick event by input-start click', async () => {
    const onClick = vi.fn();
    render(
      <DateRangePicker>
        <DateRangePicker.Start onClick={onClick} />
        <DateRangePicker.End />
      </DateRangePicker>,
    );
    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(onClick).toHaveBeenCalled();
  });

  it('handle onClick event by input-end click', async () => {
    const onClick = vi.fn();
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.End onClick={onClick} />
      </DateRangePicker>,
    );
    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.end));
    expect(onClick).toHaveBeenCalled();
  });

  it('navigation from Tab open calendar', async () => {
    const onFocusStart = vi.fn();
    const onFocusEnd = vi.fn();
    render(
      <>
        <Input data-tid="test-input" />
        <DateRangePicker>
          <DateRangePicker.Start onFocus={onFocusStart} />
          <DateRangePicker.End onFocus={onFocusEnd} />
        </DateRangePicker>
      </>,
    );
    await userEvent.click(screen.getByTestId('test-input'));
    await userEvent.keyboard('{tab}');
    expect(onFocusStart).toHaveBeenCalled();
    await userEvent.keyboard('{tab}');
    expect(onFocusEnd).toHaveBeenCalled();
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
  });

  it('close menu on click another element', async () => {
    const SelectRef = React.createRef<Select>();
    const DateRangePickerStartRef = React.createRef<DateInput>();
    render(
      <DateRangePicker>
        <Select ref={SelectRef} data-tid="TimeSelect" items={['10:00', '11:00']} />
        <DateRangePicker.Start ref={DateRangePickerStartRef} />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('TimeSelect'));
    expect(screen.queryByTestId(CalendarDataTids.root)).not.toBeInTheDocument();
  });

  it('renders day cells with renderDay prop', async () => {
    const CustomDayItem: React.FC<CalendarDayProps> = (props) => {
      const [date, month, year] = props.date.split('.').map(Number);
      const isCustom = date === 2 && month === 6 && year === 2017;
      return (
        <CalendarDay {...props}>
          <span data-tid="customDayItem">{isCustom ? 'Custom' : date}</span>
        </CalendarDay>
      );
    };

    render(
      <DateRangePicker renderDay={(props: CalendarDayProps) => <CustomDayItem {...props} />}>
        <DateRangePicker.Start />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    expect(screen.getAllByTestId('customDayItem')[0]).toBeInTheDocument();
  });

  it('onMonthChange returns correct month', async () => {
    const onMonthChange = vi.fn(({ month, year }) => ({ month, year }));

    render(
      <DateRangePicker onMonthChange={onMonthChange}>
        <DateRangePicker.Start value="02.06.2017" />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());
    await userEvent.click(monthButton);
    await userEvent.click(
      screen.getByRole(getMenuItemRole(), {
        name: `${DateSelectLocalesRu.selectChooseAriaLabel} ${DateSelectLocalesRu.selectMonthAriaLabel} ${
          DateRangePickerLocaleHelper.get(LangCodes.ru_RU).months?.[6]
        }`,
      }),
    );

    await waitFor(() => expect(onMonthChange).toHaveReturnedWith({ month: 7, year: 2017 }), { timeout: 3000 });
  }, 10000);

  it('onMonthChange returns correct year', async () => {
    const onMonthChange = vi.fn(({ month, year }) => ({ month, year }));

    render(
      <DateRangePicker onMonthChange={onMonthChange}>
        <DateRangePicker.Start value="02.06.2017" />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    await act(async () => {
      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));
    });
    await act(async () => {
      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      await userEvent.click(yearButton);
    });
    await act(async () => {
      await userEvent.click(screen.getByText('2018').parentElement as Element);
    });
    await waitFor(() => expect(onMonthChange).toHaveReturnedWith(expect.objectContaining({ year: 2018 })), {
      timeout: 3000,
    });
  }, 10000);

  describe('Locale', () => {
    it('render without LocaleProvider', async () => {
      render(
        <DateRangePicker enableTodayLink>
          <DateRangePicker.Start value="02.07.2017" />
          <DateRangePicker.Separator />
          <DateRangePicker.End />
        </DateRangePicker>,
      );
      const expectedText = DateRangePickerLocaleHelper.get(defaultLangCode).today;

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButton = screen.getByRole('button', { name: DateRangePickerLocaleHelper.get().todayAriaLabel });
      expect(todayButton).toHaveTextContent(expectedText);
    });

    it('render default locale', async () => {
      render(
        <LocaleContext.Provider value={{ locale: {}, langCode: defaultLangCode }}>
          <DateRangePicker enableTodayLink>
            <DateRangePicker.Start value="02.07.2017" />
            <DateRangePicker.Separator />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      const expectedText = DateRangePickerLocaleHelper.get(defaultLangCode).today;

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButton = screen.getByRole('button', { name: DateRangePickerLocaleHelper.get().todayAriaLabel });
      expect(todayButton).toHaveTextContent(expectedText);
    });

    it('render correct locale when set langCode', async () => {
      render(
        <LocaleContext.Provider value={{ locale: {}, langCode: LangCodes.en_GB }}>
          <DateRangePicker enableTodayLink>
            <DateRangePicker.Start value="02.07.2017" />
            <DateRangePicker.Separator />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      const expectedText = DateRangePickerLocaleHelper.get(LangCodes.en_GB).today;

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButton = screen.getByRole('button', {
        name: DateRangePickerLocaleHelper.get(LangCodes.en_GB).todayAriaLabel,
      });
      expect(todayButton).toHaveTextContent(expectedText);
    });

    it('updates when langCode changes', async () => {
      const picker = (
        <DateRangePicker enableTodayLink>
          <DateRangePicker.Start value="02.07.2017" />
          <DateRangePicker.Separator />
          <DateRangePicker.End />
        </DateRangePicker>
      );
      const { rerender } = render(
        <LocaleContext.Provider value={{ locale: {}, langCode: defaultLangCode }}>{picker}</LocaleContext.Provider>,
      );

      const expectedText = DateRangePickerLocaleHelper.get(LangCodes.en_GB).today;

      rerender(<LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>{picker}</LocaleContext.Provider>);

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButton = screen.getByRole('button', {
        name: DateRangePickerLocaleHelper.get(LangCodes.en_GB).todayAriaLabel,
      });
      expect(todayButton).toHaveTextContent(expectedText);
    });

    it('should rename months using locale', async () => {
      const renamedMonths = [
        'one',
        'two',
        'three',
        'four',
        'five',
        'six',
        'seven',
        'eight',
        'nine',
        'ten',
        'eleven',
        'twelve',
      ];
      render(
        <LocaleContext.Provider value={{ locale: { DateRangePicker: { months: renamedMonths } } }}>
          <DateRangePicker>
            <DateRangePicker.Start value="12.06.2022" />
            <DateRangePicker.Separator />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      expect(screen.getByText(renamedMonths[6])).toBeInTheDocument();
    });

    it.each(['', null, undefined])('should clear the value when %s passed', async (emptyValue) => {
      const Comp = () => {
        const [startValue, setStartValue] = useState<string | null | undefined>('24.08.2022');
        const [endValue, setEndValue] = useState<string | null | undefined>('28.08.2022');

        const handleReset = () => {
          setStartValue(emptyValue);
          setEndValue(emptyValue);
        };

        return (
          <>
            <DateRangePicker>
              <DateRangePicker.Start value={startValue} onValueChange={setStartValue} />
              <DateRangePicker.Separator />
              <DateRangePicker.End value={endValue} onValueChange={setEndValue} />
            </DateRangePicker>
            <button onClick={handleReset}>Clear</button>
          </>
        );
      };

      render(<Comp />);

      const startInput = screen.getByTestId(DateRangePickerDataTids.start);
      expect(startInput).toHaveTextContent(/^24.08.2022$/);

      await startInput.click();
      expect(screen.getByTestId(DateRangePickerDataTids.rangeStart)).toBeInTheDocument();
      expect(screen.getByTestId(DateRangePickerDataTids.rangeEnd)).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

      await startInput.click();
      expect(screen.queryByTestId(DateRangePickerDataTids.rangeStart)).not.toBeInTheDocument();
      expect(screen.queryByTestId(DateRangePickerDataTids.rangeEnd)).not.toBeInTheDocument();

      const expected = 'ss.ss.ssss'.replace(/s/g, MASK_CHAR_EXEMPLAR);
      const expectedRegExp = new RegExp(`^${expected}$`);
      expect(startInput).toHaveTextContent(expectedRegExp, { normalizeWhitespace: false });

      await userEvent.type(startInput, '24.08.2022');
      expect(startInput).toHaveTextContent(/^24.08.2022$/);
    });

    it('should have disabled input', () => {
      render(
        <DateRangePicker>
          <DateRangePicker.Start disabled />
          <DateRangePicker.Separator />
          <DateRangePicker.End disabled />
        </DateRangePicker>,
      );

      expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveAttribute('aria-disabled', 'true');
    });
  });

  describe('a11y', () => {
    it('sets aria-haspopup="dialog" on start and end inputs with enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <DateRangePicker>
          <DateRangePicker.Start />
          <DateRangePicker.Separator />
          <DateRangePicker.End />
        </DateRangePicker>,
        { enableDropdownsA11y: true },
      );

      expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveAttribute('aria-haspopup', 'dialog');
      expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveAttribute('aria-haspopup', 'dialog');
    });

    it('does not set aria-haspopup without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <DateRangePicker>
          <DateRangePicker.Start />
          <DateRangePicker.Separator />
          <DateRangePicker.End />
        </DateRangePicker>,
        { enableDropdownsA11y: false },
      );

      expect(screen.getByTestId(DateRangePickerDataTids.start)).not.toHaveAttribute('aria-haspopup');
      expect(screen.getByTestId(DateRangePickerDataTids.end)).not.toHaveAttribute('aria-haspopup');
    });

    it('keeps user-provided aria-haspopup without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <DateRangePicker>
          <DateRangePicker.Start aria-haspopup="dialog" />
          <DateRangePicker.Separator />
          <DateRangePicker.End aria-haspopup="dialog" />
        </DateRangePicker>,
        { enableDropdownsA11y: false },
      );

      expect(screen.getByTestId(DateRangePickerDataTids.start)).toHaveAttribute('aria-haspopup', 'dialog');
      expect(screen.getByTestId(DateRangePickerDataTids.end)).toHaveAttribute('aria-haspopup', 'dialog');
    });

    it('sets value for aria-label attribute (ru)', async () => {
      render(
        <DateRangePicker enableTodayLink>
          <DateRangePicker.Start value="02.06.2017" />
          <DateRangePicker.End />
        </DateRangePicker>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButton = screen.getByRole('button', {
        name: DateRangePickerLocaleHelper.get().todayAriaLabel,
      });
      expect(todayButton).toHaveAttribute('aria-label', DateRangePickerLocaleHelper.get().todayAriaLabel);
    });

    it('sets value for aria-label attribute (en)', async () => {
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <DateRangePicker enableTodayLink>
            <DateRangePicker.Start value="02.06.2017" />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButton = screen.getByRole('button', {
        name: DateRangePickerLocaleHelper.get(LangCodes.en_GB).todayAriaLabel,
      });
      expect(todayButton).toHaveAttribute(
        'aria-label',
        DateRangePickerLocaleHelper.get(LangCodes.en_GB).todayAriaLabel,
      );
    });

    it('sets custom value for `todayAriaLabel` locale', async () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { DateRangePicker: { todayAriaLabel: customAriaLabel } } }}>
          <DateRangePicker enableTodayLink>
            <DateRangePicker.Start value="02.06.2017" />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const todayButtonWithCustomAriaLabel = screen.getByRole('button', {
        name: customAriaLabel,
      });
      expect(todayButtonWithCustomAriaLabel).toHaveAttribute('aria-label', customAriaLabel);
    });

    it('sets custom value for `selectMonthAriaLabel` locale', async () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { DateRangePicker: { selectMonthAriaLabel: customAriaLabel } } }}>
          <DateRangePicker>
            <DateRangePicker.Start value="01.02.2025" />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());
      expect(monthButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesRu.selectChosenAriaLabel} ${customAriaLabel} Февраль`,
      );
    });

    it('sets custom value for `selectYearAriaLabel` locale', async () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { DateRangePicker: { selectYearAriaLabel: customAriaLabel } } }}>
          <DateRangePicker>
            <DateRangePicker.Start value="1.2.2021" />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesRu.selectChosenAriaLabel} ${customAriaLabel} 2021`,
      );
    });

    it('sets custom value for `selectChosenAriaLabel` locale', async () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { DateRangePicker: { selectChosenAriaLabel: customAriaLabel } } }}>
          <DateRangePicker>
            <DateRangePicker.Start value="1.2.2021" />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute(
        'aria-label',
        `${customAriaLabel} ${DateSelectLocalesRu.selectYearAriaLabel} 2021`,
      );
    });

    it('sets custom value for `dayCellChooseDateAriaLabel` locale', async () => {
      const customAriaLabel = 'test';
      const date = '1.2.2021';
      render(
        <LocaleContext.Provider
          value={{ locale: { DateRangePicker: { dayCellChooseDateAriaLabel: customAriaLabel } } }}
        >
          <DateRangePicker>
            <DateRangePicker.Start value={date} />
            <DateRangePicker.End />
          </DateRangePicker>
        </LocaleContext.Provider>,
      );
      const ariaLabel = `${customAriaLabel}: ${new InternalDate({
        value: date,
      }).toA11YFormat()}`;

      await userEvent.click(screen.getByTestId(DateRangePickerDataTids.start));

      expect(screen.getAllByTestId(CalendarDataTids.dayCell)[0]).toHaveAttribute('aria-label', ariaLabel);
    });
  });

  it('should cancel old focus timer when switching inputs', () => {
    vi.useFakeTimers();

    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);
    const endInput = screen.getByTestId(DateRangePickerDataTids.end);

    const startSpy = vi.spyOn(startInput, 'focus');
    const endSpy = vi.spyOn(endInput, 'focus');

    fireEvent.focus(startInput);
    fireEvent.focus(endInput);

    act(() => {
      vi.runAllTimers();
    });

    expect(startSpy).not.toHaveBeenCalled();
    expect(endSpy).toHaveBeenCalled();

    startSpy.mockRestore();
    endSpy.mockRestore();
    vi.useRealTimers();
  });

  it('should focus DateRangePicker.End after selecting first date in the Calendar', async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);
    const endInput = screen.getByTestId(DateRangePickerDataTids.end);

    await userEvent.click(startInput);

    const dayCell = screen.getAllByTestId(CalendarDataTids.dayCell)[0];
    await userEvent.click(dayCell);

    expect(endInput).toHaveFocus();
  });

  it('should stay open picker after switching between start and end', async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);
    const endInput = screen.getByTestId(DateRangePickerDataTids.end);

    await userEvent.click(startInput);
    expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

    await userEvent.click(endInput);
    expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();
  });

  it('should save picker after focus external component inside DateRangePicker wrap', async () => {
    render(
      <DateRangePicker>
        <Input data-tid="external-input-inside-wrap" />
        <DateRangePicker.Start />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);
    const externalInput = screen.getByTestId('external-input-inside-wrap');

    await userEvent.click(startInput);
    expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

    await userEvent.click(externalInput);
    expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
  });

  it('should close picker after focus external component outside DateRangePicker wrap', async () => {
    render(
      <>
        <Input data-tid="external-input-outside-wrap" />
        <DateRangePicker>
          <DateRangePicker.Start />
          <DateRangePicker.End />
        </DateRangePicker>
        ,
      </>,
    );

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);
    const externalInput = screen.getByTestId('external-input-outside-wrap');

    await userEvent.click(startInput);
    expect(screen.getByTestId(DateRangePickerDataTids.popup)).toBeInTheDocument();

    await userEvent.click(externalInput);
    expect(screen.queryByTestId(DateRangePickerDataTids.popup)).not.toBeInTheDocument();
  });

  it('should fallback to min date year in calendar header on invalid date input', async () => {
    render(
      <DateRangePicker>
        <DateRangePicker.Start value="10.10.2025" />
        <DateRangePicker.End />
      </DateRangePicker>,
    );

    const startInput = screen.getByTestId(DateRangePickerDataTids.start);

    const getYearButton = () => within(screen.getByTestId(CalendarDataTids.headerYear)).getByRole(getTriggerRole());

    await userEvent.dblClick(startInput);

    await userEvent.type(startInput, '{backspace}');
    expect(getYearButton()).toHaveTextContent('2025');

    await userEvent.type(startInput, '1');
    expect(getYearButton()).toHaveTextContent('1900');
  });
});
