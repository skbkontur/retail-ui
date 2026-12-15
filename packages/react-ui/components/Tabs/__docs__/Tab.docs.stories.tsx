import { IconNotificationBellRegular20 } from '@skbkontur/icons/IconNotificationBellRegular20';
import { IconSecurityLockClosedRegular24 } from '@skbkontur/icons/IconSecurityLockClosedRegular24';
import { IconSettingsGearRegular20 } from '@skbkontur/icons/IconSettingsGearRegular20';
import { Button, Gapped, Tab, Tabs, ThemeContext, ThemeFactory } from '@skbkontur/react-ui';
import React from 'react';

import type { Meta, Story } from '../../../typings/stories.js';

const meta: Meta = {
  title: 'Display data/Tabs',
  component: Tab,
  parameters: { creevey: { skip: true } },
};

export default meta;

export const ExampleTabBasic: Story = () => {
  return (
    <Tabs value="tab">
      <Tab id="tab">Tab</Tab>
    </Tabs>
  );
};

/** С помощью пропа `component` можно изменять корневой элемент `<Tab />`.
Проп может принимать компоненты, функции и строки. */
export const ExampleComponentProp: Story = () => {
  const [active, setActive] = React.useState('/fuji');

  const NavLink = (props: React.ComponentProps<'a'>) => <a {...props}>{props.children}</a>;

  return (
    <Tabs value={active} onValueChange={setActive}>
      {/** Кастомный компонент **/}
      <Tabs.Tab component={(props) => <NavLink {...props} />} id="/fuji">
        Кастомный компонент
      </Tabs.Tab>
      {/** Функция **/}
      <Tabs.Tab component={(props) => <a {...props}>{props.children}</a>} id="/tahat">
        Функция
      </Tabs.Tab>
      {/** Строка **/}
      <Tabs.Tab component="a" id="/alps">
        Строка
      </Tabs.Tab>
    </Tabs>
  );
};
ExampleComponentProp.storyName = 'Изменение корневого компонента';

/**
 * Проп `disabled` блокирует таб. Чтобы показать замок, передайте его через `icon`.
 */
export const ExampleDisabled: Story = () => {
  const [active, setActive] = React.useState('tab');
  return (
    <Tabs value={active} onValueChange={setActive}>
      <Tab id="tab">Tab</Tab>
      <Tab id="tab2" disabled icon={<IconSecurityLockClosedRegular24 align="none" />}>
        Tab
      </Tab>
    </Tabs>
  );
};
ExampleDisabled.storyName = 'Блокировка таба';

/**
 * Пропсы `primary` и `success` задают визуальное состояние выбранного таба.
 */
export const ExampleVisualState: Story = () => {
  return (
    <Gapped gap={10}>
      <Tabs value="primary">
        <Tabs.Tab primary id="primary">
          Primary
        </Tabs.Tab>
      </Tabs>
      <Tabs value="success">
        <Tabs.Tab success id="success">
          Success
        </Tabs.Tab>
      </Tabs>
    </Gapped>
  );
};
ExampleVisualState.storyName = 'Визуальные состояния выбранного таба';

/** Переменные `tabColorPrimary` и `tabColorSuccess` задают цвет активного таба. Библиотека автоматически подбирает цвет подчёркивания при наведении. */
export const ExampleCustomization: Story = () => {
  const getRandomColor = () => '#' + Math.random().toString(16).substr(-6);
  const updateColors = () => {
    return {
      tabColorPrimary: getRandomColor(),
      tabColorSuccess: getRandomColor(),
    };
  };

  const [activeRandom, setActiveRandom] = React.useState('primary');
  const [colors, setColors] = React.useState(updateColors());

  return (
    <>
      <p style={{ fontSize: '17px' }}>Случайный цвет активного состояния</p>
      <div
        style={{ display: 'inline-flex', flexDirection: 'column', justifyContent: 'space-between', height: '100px' }}
      >
        <ThemeContext.Consumer>
          {(theme) => (
            <ThemeContext.Provider value={ThemeFactory.create(colors, theme)}>
              <Tabs value={activeRandom} onValueChange={setActiveRandom}>
                <Tabs.Tab primary id="primary">
                  Primary
                </Tabs.Tab>
                <Tabs.Tab success id="success">
                  Success
                </Tabs.Tab>
              </Tabs>
            </ThemeContext.Provider>
          )}
        </ThemeContext.Consumer>
        <Button onClick={() => setColors(updateColors)}>Получить новый набор цветов</Button>
      </div>
    </>
  );
};
ExampleCustomization.storyName = 'Кастомизация: цвет активного состояния';

/**
 * Проп `icon` добавляет иконку слева от текста таба. Цвет иконки совпадает с цветом текста.
 */
export const ExampleIcon: Story = () => {
  const [active, setActive] = React.useState('settings');
  const theme = React.useContext(ThemeContext);

  return (
    <Tabs size="medium" divider value={active} onValueChange={setActive}>
      <Tabs.Tab id="settings" icon={<IconSettingsGearRegular20 align="none" />}>
        Настройки
      </Tabs.Tab>
      <Tabs.Tab id="notifications" icon={<IconNotificationBellRegular20 align="none" />}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          Уведомления
          <span
            style={{
              background: theme.brand,
              color: 'var(--k-color-text-on-brand-original-heavy, rgba(255,255,255,0.96))',
              borderRadius: 16,
              padding: '0 4px',
              fontSize: 12,
              lineHeight: '16px',
              minWidth: 16,
              boxSizing: 'border-box',
              textAlign: 'center',
            }}
          >
            5
          </span>
        </span>
      </Tabs.Tab>
      <Tabs.Tab id="profile" disabled>
        Профиль
      </Tabs.Tab>
    </Tabs>
  );
};
ExampleIcon.storyName = 'Иконка в табе';
