import { act, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { componentsLocales as DateSelectLocalesEn } from '../../../internal/DateSelect/locale/locales/en.js';
import { componentsLocales as DateSelectLocalesRu } from '../../../internal/DateSelect/locale/locales/ru.js';
import { MenuDataTids } from '../../../internal/Menu/index.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { reactUIFeatureFlagsDefault } from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import { SelectDataTids } from '../../Select/index.js';
import { Calendar } from '../Calendar.js';
import { CalendarDay } from '../CalendarDay.js';
import type { CalendarDayProps } from '../CalendarDay.js';
import { CalendarDataTids } from '../index.js';
import { CalendarLocaleHelper } from '../locale/index.js';
import type { MonthViewModel } from '../MonthViewModel.js';

const getTriggerRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'button');
const getMenuItemRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'button');

describe('Calendar', () => {
  it('renders', () => {
    render(<Calendar value="02.06.2017" onValueChange={vi.fn()} />);

    expect(screen.getByTestId(CalendarDataTids.root)).toBeInTheDocument();
  });

  it('should pass max and min date to year select', async () => {
    render(<Calendar value="02.06.2017" onValueChange={vi.fn()} minDate="21.02.2017" maxDate="15.07.2020" />);

    await userEvent.click(screen.getAllByTestId('DateSelect__caption')[1]);
    expect(screen.getByText('2015').parentElement).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByText('2018').parentElement).toHaveAttribute('data-disabled', 'false');
  });

  it('should set date with higher min date is set', () => {
    render(<Calendar value="02.06.2017" onValueChange={vi.fn()} minDate="21.01.2099" />);

    expect(screen.getByText(CalendarLocaleHelper.get(LangCodes.ru_RU).months?.[6] as string)).toBeInTheDocument();
    expect(screen.getByText('2017')).toBeInTheDocument();
  });

  it('should set date when lower max date is set', () => {
    render(<Calendar value="02.06.2017" onValueChange={vi.fn()} maxDate="15.10.1959" />);

    expect(screen.getByText(CalendarLocaleHelper.get(LangCodes.ru_RU).months?.[6] as string)).toBeInTheDocument();
    expect(screen.getByText('2017')).toBeInTheDocument();
  });

  it('should set initial year and month', () => {
    render(<Calendar value="02.06.2017" onValueChange={vi.fn()} initialMonth={1} initialYear={2000} />);

    expect(screen.getByText(CalendarLocaleHelper.get(LangCodes.ru_RU).months?.[0] as string)).toBeInTheDocument();
    expect(screen.getByText('2000')).toBeInTheDocument();
  });

  it('renders day cells with renderDay prop', async () => {
    const CustomDayItem: React.FC<CalendarDayProps> = (props) => {
      const [date, month, year] = props.date.split('.').map(Number);
      const isCustom = date === 2 && month === 7 && year === 2017;
      return (
        <CalendarDay {...props}>
          <span data-tid="customDayItem">{isCustom ? 'Custom' : date}</span>
        </CalendarDay>
      );
    };
    render(<Calendar value="02.07.2017" onValueChange={vi.fn()} renderDay={(props) => <CustomDayItem {...props} />} />);

    expect(screen.getAllByTestId('customDayItem')).not.toHaveLength(0);
    expect(screen.getByText('Custom')).toBeInTheDocument();
  });

  it('onMonthChange returns correct month', async () => {
    const onMonthChange = vi.fn(({ month, year }) => ({ month, year }));
    render(<Calendar value={'02.06.2017'} onValueChange={vi.fn()} onMonthChange={onMonthChange} />);

    await userEvent.click(
      screen.getByRole(getTriggerRole(), {
        name: `${DateSelectLocalesRu.selectChosenAriaLabel} ${DateSelectLocalesRu.selectMonthAriaLabel} ${
          CalendarLocaleHelper.get(LangCodes.ru_RU).months?.[5]
        }`,
      }),
    );
    await userEvent.click(
      screen.getByRole(getMenuItemRole(), {
        name: `${DateSelectLocalesRu.selectChooseAriaLabel} ${DateSelectLocalesRu.selectMonthAriaLabel} ${
          CalendarLocaleHelper.get(LangCodes.ru_RU).months?.[6]
        }`,
      }),
    );

    await waitFor(() => expect(onMonthChange).toHaveReturnedWith({ month: 7, year: 2017 }), { timeout: 25000 });
  }, 30000);

  it('onMonthChange returns correct year', async () => {
    const onMonthChange = vi.fn(({ month, year }) => ({ month, year }));
    render(<Calendar value={'02.06.2017'} onValueChange={vi.fn()} onMonthChange={onMonthChange} />);

    await act(async () => {
      await userEvent.click(
        screen.getByRole(getTriggerRole(), {
          name: `${DateSelectLocalesRu.selectChosenAriaLabel} ${DateSelectLocalesRu.selectYearAriaLabel} 2017`,
        }),
      );
    });
    await act(async () => {
      await userEvent.click(
        screen.getByRole(getMenuItemRole(), {
          name: `${DateSelectLocalesRu.selectChooseAriaLabel} ${DateSelectLocalesRu.selectYearAriaLabel} 2018`,
        }),
      );
    });

    await waitFor(() => expect(onMonthChange).toHaveLastReturnedWith({ month: 6, year: 2018 }), { timeout: 25000 });
  }, 30000);

  it('should set langCode', () => {
    render(
      <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
        <Calendar value="12.06.2022" />
      </LocaleContext.Provider>,
    );

    expect(screen.getByText(CalendarLocaleHelper.get(LangCodes.en_GB).months?.[6] as string)).toBeInTheDocument();
  });

  it('should rename months using locale', () => {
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
      <LocaleContext.Provider value={{ locale: { Calendar: { months: renamedMonths } } }}>
        <Calendar value="12.06.2022" />
      </LocaleContext.Provider>,
    );

    expect(screen.getByText(renamedMonths[6])).toBeInTheDocument();
  });

  it('scrollToMonth method scrolls to correct month', async () => {
    const month = 5;
    const year = 2024;

    const refCalendar = React.createRef<Calendar>();
    const onMonthChange = vi.fn(({ month, year }) => ({ month, year }));

    render(<Calendar value="02.06.2017" onValueChange={vi.fn()} onMonthChange={onMonthChange} ref={refCalendar} />);

    await act(async () => {
      await refCalendar.current?.scrollToMonth(month, year);
    });

    await waitFor(() => expect(onMonthChange).toHaveReturnedWith({ month, year }), { timeout: 5000 });
  });

  it('does not retry scrolling to a boundary when minDate is after maxDate', async () => {
    const ref = React.createRef<Calendar>();
    render(<Calendar ref={ref} value="15.08.2025" minDate="15.08.2025" maxDate="15.06.2025" />);

    const calendar = ref.current!;
    const originalScrollToMonth = calendar.scrollToMonth;
    const scrollToMonth = vi
      .spyOn(calendar, 'scrollToMonth')
      .mockImplementationOnce(originalScrollToMonth)
      .mockResolvedValue(undefined);

    await act(async () => calendar.scrollToMonth(6, 2025));

    expect(scrollToMonth).toHaveBeenCalledTimes(1);
  });

  it('should have correct firstInYear and lastInYear months', async () => {
    const firstInYearMonths = new Set<number>();
    const lastInYearMonths = new Set<number>();
    const checkMonths = (months?: MonthViewModel[]) => {
      if (!months) {
        return;
      }
      months.forEach((month) => {
        if (month.isFirstInYear) {
          firstInYearMonths.add(month.month);
        }
        if (month.isLastInYear) {
          lastInYearMonths.add(month.month);
        }
      });
    };

    const refCalendar = React.createRef<Calendar>();
    render(<Calendar value="01.01.2026" onValueChange={vi.fn()} ref={refCalendar} />);

    checkMonths(refCalendar.current?.state.months);
    for (let newYear = 2026; newYear < 2028; newYear++) {
      for (let newMonth = 1; newMonth < 13; newMonth++) {
        await act(async () => refCalendar.current?.scrollToMonth(newMonth, newYear));
        checkMonths(refCalendar.current?.state.months);
      }
    }

    await waitFor(() => expect(firstInYearMonths).toEqual(new Set([0])), { timeout: 30000 });
    await waitFor(() => expect(lastInYearMonths).toEqual(new Set([11])), { timeout: 30000 });
  });

  describe('a11y', () => {
    it('month selector has correct aria-label attribute (ru)', () => {
      const date = '1.2.2021';
      render(<Calendar value={date} />);

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());
      expect(monthButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesRu.selectChosenAriaLabel} ${DateSelectLocalesRu.selectMonthAriaLabel} Февраль`,
      );
    });

    it('month selector has correct aria-label attribute (en)', () => {
      const date = '1.2.2021';
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <Calendar value={date} />
        </LocaleContext.Provider>,
      );

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());
      expect(monthButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesEn.selectChosenAriaLabel} ${DateSelectLocalesEn.selectMonthAriaLabel} February`,
      );
    });

    it('year selector has correct aria-label attribute (ru)', () => {
      const date = '1.2.2021';
      render(<Calendar value={date} />);

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesRu.selectChosenAriaLabel} ${DateSelectLocalesRu.selectYearAriaLabel} 2021`,
      );
    });

    it('year selector has correct aria-label attribute (en)', () => {
      const date = '1.2.2021';
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <Calendar value={date} />
        </LocaleContext.Provider>,
      );

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesEn.selectChosenAriaLabel} ${DateSelectLocalesEn.selectYearAriaLabel} 2021`,
      );
    });

    it('sets custom value for `selectMonthAriaLabel` locale', () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { Calendar: { selectMonthAriaLabel: customAriaLabel } } }}>
          <Calendar value={'1.2.2021'} />
        </LocaleContext.Provider>,
      );

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());
      expect(monthButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesRu.selectChosenAriaLabel} ${customAriaLabel} Февраль`,
      );
    });

    it('sets custom value for `selectYearAriaLabel` locale', () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { Calendar: { selectYearAriaLabel: customAriaLabel } } }}>
          <Calendar value={'1.2.2021'} />
        </LocaleContext.Provider>,
      );

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute(
        'aria-label',
        `${DateSelectLocalesRu.selectChosenAriaLabel} ${customAriaLabel} 2021`,
      );
    });

    it('sets custom value for `selectChosenAriaLabel` locale', () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { Calendar: { selectChosenAriaLabel: customAriaLabel } } }}>
          <Calendar value={'1.2.2021'} />
        </LocaleContext.Provider>,
      );

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute(
        'aria-label',
        `${customAriaLabel} ${DateSelectLocalesRu.selectYearAriaLabel} 2021`,
      );
    });

    it('month selector sets correct value for aria-expanded', async () => {
      render(<Calendar value={'1.2.2021'} />);

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());

      expect(monthButton).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(monthButton);

      expect(monthButton).toHaveAttribute('aria-expanded', 'true');
    });

    it('year selector sets correct value for aria-expanded', async () => {
      render(<Calendar value={'1.2.2021'} />);

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(yearButton);

      expect(yearButton).toHaveAttribute('aria-expanded', 'true');
    });

    const ariaControlsTests = (label: string, headerTid: string) => {
      it.each([
        [false, 'button', SelectDataTids.menu, SelectDataTids.menu],
        [true, 'combobox', MenuDataTids.root, SelectDataTids.menuListbox],
      ] as const)(
        `${label} selector has aria-controls attribute (enableDropdownsA11y=%s)`,
        async (enableDropdownsA11y, role, targetTestId, idPrefix) => {
          renderWithReactUIFeatureFlags(<Calendar value={'1.2.2021'} />, { enableDropdownsA11y });

          const button = within(screen.getAllByTestId(headerTid)[0]).getByRole(role);
          await userEvent.click(button);

          expect(button).toHaveAttribute('aria-controls', expect.stringContaining(SelectDataTids.menu));
          await waitFor(() => {
            expect(screen.getByTestId(targetTestId)).toHaveAttribute('id', expect.stringContaining(idPrefix));
          });
        },
      );
    };

    ariaControlsTests('month', CalendarDataTids.headerMonth);
    ariaControlsTests('year', CalendarDataTids.headerYear);

    it('month selector renders button when active', () => {
      render(<Calendar value={'31.12.2021'} />);

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[0]).getByRole(getTriggerRole());
      expect(monthButton).toBeInTheDocument();
    });

    it('year selector renders button when active', () => {
      render(<Calendar value={'31.12.2021'} />);

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[0]).getByRole(getTriggerRole());
      expect(yearButton).toBeInTheDocument();
    });

    it('month selector renders span when disabled', () => {
      render(<Calendar value={'31.12.2021'} />);

      const monthButton = within(screen.getAllByTestId(CalendarDataTids.headerMonth)[1]).queryByRole('button'); //с помощью RTL нельзя проверить, что есть спан. Но мы можем проверить, что это не кнопка
      expect(monthButton).not.toBeInTheDocument();
    });

    it('year selector renders span when disabled', () => {
      render(<Calendar value={'31.12.2021'} />);

      const yearButton = within(screen.getAllByTestId(CalendarDataTids.headerYear)[1]).queryByRole('button'); //с помощью RTL нельзя проверить, что есть спан. Но мы можем проверить, что это не кнопка
      expect(yearButton).not.toBeInTheDocument();
    });
  });
});
