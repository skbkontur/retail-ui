import { IconChildBabyRegular16 } from '@skbkontur/icons/IconChildBabyRegular16';
import { IconPlusLight16 } from '@skbkontur/icons/IconPlusLight16';
import { IconPlusLight20 } from '@skbkontur/icons/IconPlusLight20';
import { IconPlusRegular16 } from '@skbkontur/icons/IconPlusRegular16';
import { IconPlusRegular24 } from '@skbkontur/icons/IconPlusRegular24';
import React, { type JSX } from 'react';

import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import type { Meta, Story } from '../../../typings/stories.js';
import { Button } from '../../Button/index.js';
import { Gapped } from '../../Gapped/index.js';
import { MenuHeader } from '../../MenuHeader/index.js';
import { MenuItem } from '../../MenuItem/index.js';
import { Dropdown } from '../Dropdown.js';

const meta: Meta = {
  title: 'Dropdown',
  component: Dropdown,
  decorators: [
    (Story: () => JSX.Element) => (
      <div className="dropdown-test-container" style={{ minHeight: 150, minWidth: 400, padding: 4, overflow: 'auto' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const SimpleDropdown: Story = () => (
  <Dropdown caption="Items">
    <MenuItem>Menu item</MenuItem>
  </Dropdown>
);

const buttonSpacingIcons = {
  small: <IconPlusLight16 />,
  medium: <IconPlusLight20 />,
  large: <IconPlusRegular24 />,
};

export const ButtonSpacing: Story = () => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(5, max-content)',
      gap: 16,
      alignItems: 'center',
      justifyItems: 'start',
    }}
  >
    {(['small', 'medium', 'large'] as const).map((size) => (
      <React.Fragment key={size}>
        <Dropdown size={size} caption="Текст" icon={buttonSpacingIcons[size]} />
        <Dropdown size={size} caption="Текст" />
        <Dropdown size={size} caption="" icon={buttonSpacingIcons[size]} />
        <Dropdown size={size} caption="Длинный текст кнопки" width={160} icon={buttonSpacingIcons[size]} />
        <Dropdown size={size} caption="Длинный текст кнопки" icon={buttonSpacingIcons[size]} />
      </React.Fragment>
    ))}
  </div>
);

export const WithFixedWidth: Story = () => (
  <Dropdown caption="Items" width={300}>
    <MenuItem>Menu item</MenuItem>
  </Dropdown>
);
WithFixedWidth.storyName = 'With fixed width';
WithFixedWidth.parameters = { creevey: { captureElement: '.dropdown-test-container' } };

export const WithOverflow = () => (
  <Dropdown caption="Lorem ipsum dollar all mubarak ibn ahmed" width={100}>
    <MenuItem>Menu item</MenuItem>
  </Dropdown>
);
WithOverflow.storyName = 'With overflow';
WithOverflow.parameters = { creevey: { captureElement: '.dropdown-test-container' } };

export const WithIcon = () => (
  <Dropdown caption="Care" icon={<IconChildBabyRegular16 />}>
    <MenuItem>Menu item</MenuItem>
  </Dropdown>
);
WithIcon.storyName = 'With icon';
WithIcon.parameters = { creevey: { captureElement: '.dropdown-test-container' } };

export const WithMenuItemIcon: Story = () => (
  <Dropdown caption="Care" icon={<IconChildBabyRegular16 />}>
    <MenuItem icon={<IconPlusRegular16 />}>Menu item</MenuItem>
    <MenuItem>Another item</MenuItem>
  </Dropdown>
);
WithMenuItemIcon.storyName = 'With MenuItem icon';

export const WithIconAndOverflow = () => (
  <Dropdown icon={<IconPlusRegular16 />} caption="Lorem ipsum dollar all mubarak ibn ahmed" width="100px">
    <MenuItem>Menu item</MenuItem>
  </Dropdown>
);
WithIconAndOverflow.storyName = 'With icon and overflow';
WithIconAndOverflow.parameters = { creevey: { captureElement: '.dropdown-test-container' } };

export const InsideScrollableContainer: Story = () => (
  <div style={{ height: '150px' }}>
    <div style={{ height: 'calc(200% + 4px)' }}>
      <Dropdown caption="Menu">
        <MenuItem>Menu item</MenuItem>
      </Dropdown>
    </div>
  </div>
);

export const WithCustomSelectTheme: Story = () => {
  return (
    <ThemeContext.Consumer>
      {(theme) => {
        return (
          <ThemeContext.Provider
            value={ThemeFactory.create({ dropdownButtonBorderRadiusSmall: '12px', btnBorderRadiusSmall: '3px' }, theme)}
          >
            <Dropdown caption="Открыть">
              <Button>Кнопка</Button>
            </Dropdown>
          </ThemeContext.Provider>
        );
      }}
    </ThemeContext.Consumer>
  );
};
WithCustomSelectTheme.storyName = 'with custom select theme';

export const WithManualPosition: Story = () => {
  const [menuPos, setMenuPos] = React.useState<'top' | 'bottom'>('top');
  const [isPortalDisabled, setIsPortalDisabled] = React.useState(false);

  return (
    <div style={{ marginTop: '50px' }}>
      <Dropdown disablePortal={isPortalDisabled} menuPos={menuPos} caption="Открыть">
        <MenuItem>Menu item</MenuItem>
      </Dropdown>
      <button data-tid="pos" onClick={() => setMenuPos(menuPos === 'top' ? 'bottom' : 'top')}>
        change pos to {menuPos === 'top' ? 'bottom' : 'top'}
      </button>
      <button data-tid="portal" onClick={() => setIsPortalDisabled(!isPortalDisabled)}>
        {isPortalDisabled ? 'enable' : 'disable'} portal
      </button>
    </div>
  );
};
WithManualPosition.storyName = 'with manual position';

export const Size: Story = () => {
  const items = [<MenuItem key={1}>one</MenuItem>, 'two', <MenuItem key={3}>three</MenuItem>];
  let small: Dropdown | null = null;
  let medium: Dropdown | null = null;
  let large: Dropdown | null = null;
  const handleClick = () => {
    if (small) {
      small.open();
    }
    if (medium) {
      medium.open();
    }
    if (large) {
      large.open();
    }
  };
  return (
    <div>
      <Button onClick={handleClick} data-tid="open-all">
        Open All
      </Button>
      <Gapped style={{ height: '250px' }}>
        <Dropdown
          size={'small'}
          caption="Items small"
          ref={(element) => {
            small = element;
          }}
        >
          <MenuHeader>This is header</MenuHeader>
          {items}
        </Dropdown>
        <Dropdown
          size={'medium'}
          caption="Items medium"
          ref={(element) => {
            medium = element;
          }}
        >
          <MenuHeader>This is header</MenuHeader>
          {items}
        </Dropdown>
        <Dropdown
          size={'large'}
          caption="Items large"
          ref={(element) => {
            large = element;
          }}
        >
          <MenuHeader>This is header</MenuHeader>
          {items}
        </Dropdown>
      </Gapped>
    </div>
  );
};
Size.storyName = 'size';

export const PreventIconsOffset: Story = () => (
  <Dropdown caption="Меню" preventIconsOffset>
    <MenuItem icon={<IconPlusRegular16 />}>Первый</MenuItem>
    <MenuItem>Второй</MenuItem>
    <MenuItem>Третий</MenuItem>
  </Dropdown>
);
PreventIconsOffset.storyName = 'with preventIconsOffset';
