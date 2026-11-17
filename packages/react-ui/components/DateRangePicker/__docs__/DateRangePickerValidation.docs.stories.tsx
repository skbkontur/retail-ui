import { DateRangePicker, Gapped, Tooltip } from '@skbkontur/react-ui';
import React from 'react';

import type { Meta, Story } from '../../../typings/stories.js';

const meta: Meta = {
  title: 'Date Components/DateRangePicker',
  component: DateRangePicker,
  parameters: { creevey: { skip: true } },
};

export default meta;

export const ExampleValidations: Story = () => {
  const [valueStart, setValueStart] = React.useState('');
  const [valueEnd, setValueEnd] = React.useState('');
  const [errorStart, setErrorStart] = React.useState(false);
  const [errorEnd, setErrorEnd] = React.useState(false);

  const limits = {
    startMinDate: '15.06.2026',
    startMaxDate: '20.06.2026',
    endMinDate: '25.06.2026',
    endMaxDate: '30.06.2026',
  };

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
ExampleValidations.storyName = 'Валидации';
