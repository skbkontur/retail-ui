import type { StoryFn } from '@storybook/react';
import React from 'react';

import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import type { ThemeIn } from '../../../lib/theming/Theme.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import type { Meta } from '../../../typings/stories.js';
import { Gapped } from '../../Gapped/index.js';
import { Group } from '../../Group/index.js';
import { Tooltip } from '../../Tooltip/index.js';
import { DateRangePicker } from '../DateRangePicker.js';
import { getRelativeDate } from '../helpers/getRelativeDate.js';

const meta: Meta = {
  title: 'DateRangePicker',
  component: DateRangePicker,
  decorators: [
    (Story, { parameters }) => {
      switch (parameters.customSpacing) {
        case 'top':
          return (
            <div style={{ paddingTop: 500 }}>
              <Story />
            </div>
          );

        case 'bottom':
          return (
            <div style={{ paddingBottom: 500 }}>
              <Story />
            </div>
          );

        case 'all':
          return (
            <div style={{ padding: 500 }}>
              <Story />
            </div>
          );
        default:
          return <Story />;
      }
    },
  ],
};

export default meta;

export const Default = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} />
    </DateRangePicker>
  );
};
Default.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const MobilePicker: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} minDate={minDate} />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} maxDate={maxDate} />
    </DateRangePicker>
  );
};
MobilePicker.parameters = { viewport: { defaultViewport: 'iphone' } };

export const Sizes: StoryFn = () => {
  const [valueStartS, setValueStartS] = React.useState('');
  const [valueEndS, setValueEndS] = React.useState('');

  const [valueStartM, setValueStartM] = React.useState('');
  const [valueEndM, setValueEndM] = React.useState('');

  const [valueStartL, setValueStartL] = React.useState('');
  const [valueEndL, setValueEndL] = React.useState('');

  const theme = React.useContext(ThemeContext);
  const createTheme = (tokens: ThemeIn) => ThemeFactory.create(tokens, theme);

  return (
    <Gapped vertical gap={16}>
      <ThemeContext.Provider value={createTheme({ calendarCellWidth: '44px', calendarCellHeight: '44px' })}>
        <DateRangePicker>
          <DateRangePicker.Start value={valueStartL} size="large" onValueChange={setValueStartL} />
          <DateRangePicker.Separator />
          <DateRangePicker.End value={valueEndL} size="large" onValueChange={setValueEndL} />
        </DateRangePicker>
      </ThemeContext.Provider>

      <ThemeContext.Provider value={createTheme({ calendarCellWidth: '36px', calendarCellHeight: '36px' })}>
        <DateRangePicker>
          <DateRangePicker.Start value={valueStartM} size="medium" onValueChange={setValueStartM} />
          <DateRangePicker.Separator />
          <DateRangePicker.End value={valueEndM} size="medium" onValueChange={setValueEndM} />
        </DateRangePicker>
      </ThemeContext.Provider>

      <DateRangePicker>
        <DateRangePicker.Start value={valueStartS} onValueChange={setValueStartS} size="small" />
        <DateRangePicker.Separator />
        <DateRangePicker.End value={valueEndS} onValueChange={setValueEndS} size="small" />
      </DateRangePicker>
    </Gapped>
  );
};
Sizes.parameters = {};

export const WrapperWidth: StoryFn = () => {
  return (
    <>
      {renderPicker('400px')}
      {renderPicker('100%')}
      {renderPicker('80%')}
    </>
  );

  function renderPicker(width: string) {
    return (
      <>
        <h2>{width}</h2>
        <DateRangePicker width={width}>
          <DateRangePicker.Start />
          <DateRangePicker.Separator />
          <DateRangePicker.End />
        </DateRangePicker>
      </>
    );
  }
};
WrapperWidth.parameters = {};

export const MinMax: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} minDate={minDate} />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} maxDate={maxDate} />
    </DateRangePicker>
  );
};
MinMax.parameters = { customSpacing: 'bottom' };

/** У каждого поля собственные минимальная и максимальная даты. */
export const IndependentMinMax: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const [limits] = React.useState(() => ({
    minStart: getRelativeDate(-10),
    maxStart: getRelativeDate(-1),
    minEnd: getRelativeDate(1),
    maxEnd: getRelativeDate(10),
  }));

  return (
    <Gapped vertical gap={12}>
      <div>
        Start: {limits.minStart} — {limits.maxStart}. End: {limits.minEnd} — {limits.maxEnd}.
      </div>
      <DateRangePicker>
        <DateRangePicker.Start
          value={valueStart}
          onValueChange={setValueStart}
          minDate={limits.minStart}
          maxDate={limits.maxStart}
        />
        <DateRangePicker.Separator />
        <DateRangePicker.End
          value={valueEnd}
          onValueChange={setValueEnd}
          minDate={limits.minEnd}
          maxDate={limits.maxEnd}
        />
      </DateRangePicker>
    </Gapped>
  );
};
IndependentMinMax.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const ScrollToEndMonth: StoryFn = () => {
  const [start, setStart] = React.useState('');
  const [end, setEnd] = React.useState('');

  return (
    <Gapped vertical gap={12}>
      <div>
        Выберите дату начала в январе 2025 года. Календарь автоматически покажет июнь для выбора даты окончания.
      </div>
      <DateRangePicker>
        <DateRangePicker.Start value={start} onValueChange={setStart} minDate="01.01.2025" maxDate="31.01.2025" />
        <DateRangePicker.Separator />
        <DateRangePicker.End value={end} onValueChange={setEnd} minDate="01.06.2025" maxDate="30.06.2025" />
      </DateRangePicker>
    </Gapped>
  );
};
ScrollToEndMonth.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

/** Для начала периода задана только максимальная дата, для конца — только минимальная. */
export const StartMaxEndMin: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const [limits] = React.useState(() => ({
    maxStart: getRelativeDate(-1),
    minEnd: getRelativeDate(1),
  }));

  return (
    <Gapped vertical gap={12}>
      <div>
        Start: ... — {limits.maxStart}. End: {limits.minEnd} — ...
      </div>
      <DateRangePicker>
        <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} maxDate={limits.maxStart} />
        <DateRangePicker.Separator />
        <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} minDate={limits.minEnd} />
      </DateRangePicker>
    </Gapped>
  );
};
StartMaxEndMin.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

/** Более ранняя дата, выбранная в End, становится новым Start; выбор End продолжается. */
export const EndSelectionOutsideStartRange: StoryFn = () => {
  const [limits] = React.useState(() => ({
    start: '',
    end: '',
    minStart: getRelativeDate(-5),
    maxStart: getRelativeDate(5),
    minEnd: getRelativeDate(-14),
    maxEnd: getRelativeDate(15),
  }));
  const [valueStart, setValueStart] = React.useState(limits.start);
  const [valueEnd, setValueEnd] = React.useState(limits.end);

  return (
    <Gapped vertical gap={12}>
      <div>
        Start: {limits.minStart} — {limits.maxStart}. End: {limits.minEnd} — {limits.maxEnd}.
      </div>
      <DateRangePicker>
        <DateRangePicker.Start
          value={valueStart}
          onValueChange={setValueStart}
          minDate={limits.minStart}
          maxDate={limits.maxStart}
        />
        <DateRangePicker.Separator />
        <DateRangePicker.End
          value={valueEnd}
          onValueChange={setValueEnd}
          minDate={limits.minEnd}
          maxDate={limits.maxEnd}
        />
      </DateRangePicker>
    </Gapped>
  );
};
EndSelectionOutsideStartRange.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

/** Дата допустима для Start, но при переносе в End оказывается раньше его minDate. */
export const StartSelectionOutsideEndRange: StoryFn = () => {
  const [limits] = React.useState(() => ({
    start: '',
    end: '',
    minStart: getRelativeDate(-14),
    maxStart: getRelativeDate(15),
    minEnd: getRelativeDate(-5),
    maxEnd: getRelativeDate(5),
  }));
  const [valueStart, setValueStart] = React.useState(limits.start);
  const [valueEnd, setValueEnd] = React.useState(limits.end);

  return (
    <Gapped vertical gap={12}>
      <div>
        Start: {limits.minStart} — {limits.maxStart}. End: {limits.minEnd} — {limits.maxEnd}.
      </div>
      <DateRangePicker>
        <DateRangePicker.Start
          value={valueStart}
          onValueChange={setValueStart}
          minDate={limits.minStart}
          maxDate={limits.maxStart}
        />
        <DateRangePicker.Separator />
        <DateRangePicker.End
          value={valueEnd}
          onValueChange={setValueEnd}
          minDate={limits.minEnd}
          maxDate={limits.maxEnd}
        />
      </DateRangePicker>
    </Gapped>
  );
};
StartSelectionOutsideEndRange.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const Autofocus: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} autoFocus />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} />
    </DateRangePicker>
  );
};
Autofocus.parameters = { creevey: { skip: true } };

export const MenuPos: StoryFn = () => {
  const [valueStartTop, setValueStartTop] = React.useState('');
  const [valueEndTop, setValueEndTop] = React.useState('');

  const [valueStartBottom, setValueStartBottom] = React.useState('');
  const [valueEndBottom, setValueEndBottom] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <Gapped vertical gap={16} style={{ margin: 120 }}>
      <div data-tid="position-top">
        <DateRangePicker menuPos="top">
          <DateRangePicker.Start value={valueStartTop} onValueChange={setValueStartTop} minDate={minDate} />
          <DateRangePicker.Separator />
          <DateRangePicker.End value={valueEndTop} onValueChange={setValueEndTop} maxDate={maxDate} />
        </DateRangePicker>
      </div>

      <div data-tid="position-bottom">
        <DateRangePicker menuPos="bottom">
          <DateRangePicker.Start value={valueStartBottom} onValueChange={setValueStartBottom} minDate={minDate} />
          <DateRangePicker.Separator />
          <DateRangePicker.End value={valueEndBottom} onValueChange={setValueEndBottom} maxDate={maxDate} />
        </DateRangePicker>
      </div>
    </Gapped>
  );
};
MenuPos.parameters = { customSpacing: 'all' };

export const DateRangePickerLocaleProvider = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <div style={{ paddingTop: 200 }}>
      <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
        <DateRangePicker>
          <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} minDate={minDate} />
          <DateRangePicker.Separator />
          <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} maxDate={maxDate} />
        </DateRangePicker>
      </LocaleContext.Provider>
    </div>
  );
};
DateRangePickerLocaleProvider.parameters = { creevey: { skip: true } };

export const Disabled: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} disabled />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} disabled />
    </DateRangePicker>
  );
};
Disabled.parameters = {};

export const DisabledEmptyStart: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} disabled />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} />
    </DateRangePicker>
  );
};
DisabledEmptyStart.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const DisabledEmptyEnd: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} disabled />
    </DateRangePicker>
  );
};
DisabledEmptyEnd.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const DisabledStart: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState(getRelativeDate(-10));
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} disabled />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} />
    </DateRangePicker>
  );
};
DisabledStart.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const DisabledEnd: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState(getRelativeDate(+10));

  return (
    <DateRangePicker>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} disabled />
    </DateRangePicker>
  );
};
DisabledEnd.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const TodayButton: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <DateRangePicker enableTodayLink>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} minDate={minDate} />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} maxDate={maxDate} />
    </DateRangePicker>
  );
};
TodayButton.parameters = { creevey: { skip: true }, customSpacing: 'bottom' };

export const OptionalRange: StoryFn = () => {
  const [valueStartOptionalHalf, setValueStartOptionalHalf] = React.useState('');
  const [valueEndOptionalHalf, setValueEndOptionalHalf] = React.useState('');

  const [valueStartOptional, setValueStartOptional] = React.useState('');
  const [valueEndOptional, setValueEndOptional] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <Gapped vertical gap={16}>
      <DateRangePicker>
        <DateRangePicker.Start
          value={valueStartOptionalHalf}
          onValueChange={setValueStartOptionalHalf}
          minDate={minDate}
          optional
        />
        <DateRangePicker.Separator />
        <DateRangePicker.End
          value={valueEndOptionalHalf}
          onValueChange={setValueEndOptionalHalf}
          maxDate={maxDate}
          optional
        />
      </DateRangePicker>

      <DateRangePicker>
        <DateRangePicker.Start
          value={valueStartOptional}
          onValueChange={setValueStartOptional}
          minDate={minDate}
          optional
        />
        <DateRangePicker.Separator />
        <DateRangePicker.End value={valueEndOptional} onValueChange={setValueEndOptional} maxDate={maxDate} optional />
      </DateRangePicker>
    </Gapped>
  );
};
OptionalRange.parameters = { customSpacing: 'bottom' };

export const OptionalRangeWithTodayButton: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  const minDate = '08.07.2024';
  const maxDate = '18.08.2024';

  return (
    <DateRangePicker enableTodayLink>
      <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} minDate={minDate} optional />
      <DateRangePicker.Separator />
      <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} maxDate={maxDate} optional />
    </DateRangePicker>
  );
};
OptionalRangeWithTodayButton.parameters = { customSpacing: 'bottom' };

export const CustomChildrenWithoutDash: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <Group>
        <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} />
        <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} />
      </Group>
    </DateRangePicker>
  );
};
CustomChildrenWithoutDash.parameters = {};

export const CustomChildrenVertical: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');

  return (
    <DateRangePicker>
      <Gapped gap={4} vertical>
        <DateRangePicker.Start value={valueStart} onValueChange={setValueStart} />
        <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} />
      </Gapped>
    </DateRangePicker>
  );
};
CustomChildrenVertical.parameters = {};

export const Validations: StoryFn = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');
  const [errorStart, setErrorStart] = React.useState(false);
  const [errorEnd, setErrorEnd] = React.useState(false);

  const [limits] = React.useState(() => ({
    startMinDate: getRelativeDate(-10),
    startMaxDate: getRelativeDate(5),
    endMinDate: getRelativeDate(-5),
    endMaxDate: getRelativeDate(10),
  }));

  const validate = () => {
    if (!valueStart || !valueEnd) {
      return;
    }
    const [isStartValid, isEndValid] = DateRangePicker.validate(valueStart, valueEnd, limits);
    setErrorStart(!isStartValid);
    setErrorEnd(!isEndValid);
  };

  const unvalidate = () => {
    setErrorStart(false);
    setErrorEnd(false);
  };

  return (
    <Gapped vertical gap={12}>
      <div>
        Start: {limits.startMinDate} — {limits.startMaxDate}. End: {limits.endMinDate} — {limits.endMaxDate}.
      </div>
      <DateRangePicker>
        <Tooltip
          trigger={errorStart && !errorEnd ? 'opened' : 'closed'}
          pos="top left"
          closeButton={false}
          render={() => (
            <div style={{ maxWidth: '200px' }}>
              Укажите дату начала от {limits.startMinDate} до {limits.startMaxDate} в формате ДД.ММ.ГГГГ.
              <br />
              Начало периода не должно быть позже конца.
            </div>
          )}
        >
          <DateRangePicker.Start
            value={valueStart}
            minDate={limits.startMinDate}
            maxDate={limits.startMaxDate}
            error={errorStart}
            onValueChange={setValueStart}
            onFocus={unvalidate}
            onBlur={validate}
          />
        </Tooltip>
        <DateRangePicker.Separator />
        <Tooltip
          trigger={errorEnd ? 'opened' : 'closed'}
          pos="bottom left"
          closeButton={false}
          render={() => (
            <div style={{ maxWidth: '200px' }}>
              Укажите дату конца от {limits.endMinDate} до {limits.endMaxDate} в формате ДД.ММ.ГГГГ.
              <br />
              Конец периода не должен быть раньше начала.
            </div>
          )}
        >
          <DateRangePicker.End
            value={valueEnd}
            minDate={limits.endMinDate}
            maxDate={limits.endMaxDate}
            error={errorEnd}
            onValueChange={setValueEnd}
            onFocus={unvalidate}
            onBlur={validate}
          />
        </Tooltip>
      </DateRangePicker>
    </Gapped>
  );
};
Validations.parameters = { creevey: { skip: true } };

export const CustomMenuAnchorElement: StoryFn = () => {
  const customRef = React.createRef<HTMLDivElement>();

  const [valueStart, setValueStart] = React.useState<string>('');
  const [valueEnd, setValueEnd] = React.useState<string>('');

  return (
    <Gapped vertical style={{ width: 800, height: 700, paddingRight: 200 }} gap={100}>
      <div>
        menuAnchorElement="focused" меню для выбора даты будет открываться у зафокусированного элемента
        <DateRangePicker menuAnchorElement="focused">
          <DateRangePicker.Start data-tid="StartFocused" value={valueStart} onValueChange={setValueStart} />
          <DateRangePicker.Separator />
          <DateRangePicker.End
            data-tid="EndFocused"
            value={valueEnd}
            onValueChange={setValueEnd}
            maxDate="30.10.2024"
          />
        </DateRangePicker>
      </div>

      <Gapped gap={100}>
        <div>
          <div>menuAnchorElement="customRef" меню для выбора даты будет открываться у элемента "customRef"</div>
          <DateRangePicker menuAnchorElement={customRef}>
            <DateRangePicker.Start data-tid="Custom" value={valueStart} onValueChange={setValueStart} />
            <DateRangePicker.Separator />
            <DateRangePicker.End value={valueEnd} onValueChange={setValueEnd} maxDate="30.10.2024" />
          </DateRangePicker>
        </div>
        <div ref={customRef}>customRef</div>
      </Gapped>
    </Gapped>
  );
};
