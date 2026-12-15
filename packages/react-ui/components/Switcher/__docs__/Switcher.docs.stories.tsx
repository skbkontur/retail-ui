import { IconTechScreenMonitorLight16 } from '@skbkontur/icons/IconTechScreenMonitorLight16';
import { IconWeatherMoonLight16 } from '@skbkontur/icons/IconWeatherMoonLight16';
import { IconWeatherSunLight16 } from '@skbkontur/icons/IconWeatherSunLight16';
import type { ButtonProps, SwitcherItems } from '@skbkontur/react-ui';
import { Gapped, Hint, Switcher, Tooltip } from '@skbkontur/react-ui';
import React from 'react';

import type { Meta, Story } from '../../../typings/stories.js';

const meta: Meta = {
  title: 'Button/Switcher',
  component: Switcher,
  parameters: { creevey: { skip: true } },
};

export default meta;

export const ExampleBasic: Story = () => {
  const [value, setValue] = React.useState('');

  return (
    <Switcher caption="Выбери вариант" items={['Первый', 'Второй', 'Третий']} value={value} onValueChange={setValue} />
  );
};
ExampleBasic.storyName = 'Базовый пример';

/** Проп `size` задаёт размер свитчера. */
export const ExampleSize: Story = () => {
  const [valueFirst, setValueFirst] = React.useState('');
  const [valueSecond, setValueSecond] = React.useState('');
  const [valueThird, setValueThird] = React.useState('');
  const items = ['Первый', 'Второй', 'Третий'];

  return (
    <Gapped vertical gap={16}>
      <Switcher size="small" items={items} value={valueFirst} onValueChange={setValueFirst} />
      <Switcher size="medium" items={items} value={valueSecond} onValueChange={setValueSecond} />
      <Switcher size="large" items={items} value={valueThird} onValueChange={setValueThird} />
    </Gapped>
  );
};
ExampleSize.storyName = 'Размер';

/** Проп `width` задаёт ширину свитчера. */
export const ExampleWidth: Story = () => {
  const [valueFirst, setValueFirst] = React.useState('');
  const [valueSecond, setValueSecond] = React.useState('');
  const [valueThird, setValueThird] = React.useState('');
  const items = ['Первый', 'Второй', 'Третий'];

  return (
    <Gapped vertical gap={16}>
      <Switcher width={250} items={items} value={valueFirst} onValueChange={setValueFirst} />
      <Switcher width="50%" items={items} value={valueSecond} onValueChange={setValueSecond} />
      <Switcher width="100%" items={items} value={valueThird} onValueChange={setValueThird} />
    </Gapped>
  );
};
ExampleWidth.storyName = 'Ширина';

/** Проп `disabled` блокирует свитчер. */
export const ExampleDisabled: Story = () => {
  const [value, setValue] = React.useState('');

  return (
    <Switcher
      caption="Выбери вариант"
      items={['Первый', 'Второй', 'Третий']}
      value={value}
      onValueChange={setValue}
      disabled
    />
  );
};
ExampleDisabled.storyName = 'Состояние блокировки';

/** Проп `warning` переводит свитчер в состояние предупреждения. */
export const ExampleWarning: Story = () => {
  const [value, setValue] = React.useState('');

  return (
    <Switcher
      caption="Выбери вариант"
      items={['Первый', 'Второй', 'Третий']}
      value={value}
      onValueChange={setValue}
      warning
    />
  );
};
ExampleWarning.storyName = 'Состояние предупреждения';

/** Проп `error` переводит свитчер в состояние ошибки. */
export const ExampleError: Story = () => {
  const [value, setValue] = React.useState('');

  return (
    <Switcher
      caption="Выбери вариант"
      items={['Первый', 'Второй', 'Третий']}
      value={value}
      onValueChange={setValue}
      error
    />
  );
};
ExampleError.storyName = 'Состояние ошибки';

/** В примере задан случай, когда `items` принимает объект типа `{ label: string, value: string }`. */
export const ExampleWithItemsAsObjects: Story = () => {
  const [value, setValue] = React.useState('');
  const items: SwitcherItems[] = [
    {
      label: '1',
      value: '1',
    },
    {
      label: '2',
      value: '2',
    },
    {
      label: '3',
      value: '3',
    },
    {
      label: '4',
      value: '4',
    },
  ];

  return (
    <Gapped gap={8} vertical>
      <Switcher caption="Отчет за" items={items} value={value} onValueChange={setValue} />
      <div>value: {value}</div>
    </Gapped>
  );
};
ExampleWithItemsAsObjects.storyName = 'items в виде объектов';

/** Пример с `items` с полем `buttonProps`, который позволяет кастомизировать кнопку. */
export const ExampleWithCustomButtonProps: Story = () => {
  const [iconValue, setIconValue] = React.useState('system');
  const [iconTextValue, setIconTextValue] = React.useState('system');
  const iconItems: SwitcherItems[] = [
    {
      label: '',
      value: 'light',
      buttonProps: {
        icon: <IconWeatherSunLight16 />,
      },
    },
    {
      label: '',
      value: 'system',
      buttonProps: {
        icon: <IconTechScreenMonitorLight16 />,
      },
    },
    {
      label: '',
      value: 'dark',
      buttonProps: {
        icon: <IconWeatherMoonLight16 />,
      },
    },
  ];
  const iconTextItems: SwitcherItems[] = [
    {
      label: 'Светлая',
      value: 'light',
      buttonProps: {
        icon: <IconWeatherSunLight16 />,
      },
    },
    {
      label: 'Системная',
      value: 'system',
      buttonProps: {
        icon: <IconTechScreenMonitorLight16 />,
      },
    },
    {
      label: 'Тёмная',
      value: 'dark',
      buttonProps: {
        icon: <IconWeatherMoonLight16 />,
      },
    },
  ];

  return (
    <Gapped vertical gap={16}>
      <Switcher items={iconItems} value={iconValue} onValueChange={setIconValue} />
      <Switcher items={iconTextItems} value={iconTextValue} onValueChange={setIconTextValue} />
    </Gapped>
  );
};
ExampleWithCustomButtonProps.storyName = 'Кастомизация кнопки';

/** Пример с методом `renderItem` для кастомизации `items`. */
export const ExampleWithCustomRenderItem: Story = () => {
  const [value, setValue] = React.useState('');
  const items = ['Самовывоз', 'Постамат', 'Курьер'];

  const renderItem = (label: string, value: string, buttonProps: ButtonProps, renderDefault: () => React.ReactNode) => {
    if (value === 'Постамат') {
      return (
        <Hint pos="bottom" text="Доставим в удобный пункт выдачи">
          {renderDefault()}
        </Hint>
      );
    }
    if (value === 'Курьер') {
      return (
        <Tooltip
          pos="top left"
          trigger="click"
          render={() => (
            <div>
              Из-за повышенного объема заказов
              <br />
              возможно длительное ожидание
            </div>
          )}
        >
          {renderDefault()}
        </Tooltip>
      );
    }
    return renderDefault();
  };

  return (
    <Switcher caption="Способ получения" items={items} value={value} onValueChange={setValue} renderItem={renderItem} />
  );
};
ExampleWithCustomRenderItem.storyName = 'Кастомизация items';
