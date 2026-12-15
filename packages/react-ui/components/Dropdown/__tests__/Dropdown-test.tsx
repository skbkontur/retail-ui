import { act, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { SelectDataTids } from '../../../components/Select/tids.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import { DARK_THEME_6_8 } from '../../../lib/theming/themes/DarkTheme.js';
import { LIGHT_THEME_6_5, LIGHT_THEME_6_8 } from '../../../lib/theming/themes/LightTheme.js';
import { globalClasses } from '../../Button/Button.classes.js';
import { Button } from '../../Button/index.js';
import { MenuItem, MenuItemDataTids } from '../../MenuItem/index.js';
import { Dropdown, DropdownDataTids } from '../Dropdown.js';

describe('Dropdown', () => {
  const captionText = 'Open';
  const captionDatatid = 'test-caption';
  const caption = <span data-tid={captionDatatid}>{captionText}</span>;

  const menuItemText = 'Menu item';
  const menuItem = <MenuItem>{menuItemText}</MenuItem>;

  it('renders Dropdown', () => {
    render(
      <Dropdown caption="button">
        <MenuItem>Menu item</MenuItem>
      </Dropdown>,
    );
    expect(screen.getByTestId(DropdownDataTids.root)).toBeInTheDocument();
  });

  it.each([false, true])('respects dropdown padding overrides with a left icon: %s', (withIcon) => {
    render(
      <ThemeContext.Provider value={ThemeFactory.create({ dropdownPaddingXSmall: '23px' }, LIGHT_THEME_6_8)}>
        <Dropdown caption="Текст" icon={withIcon ? <svg width={16} height={16} /> : undefined} />
      </ThemeContext.Provider>,
    );
    expect(screen.getByRole('button')).toHaveStyle({ paddingLeft: 'calc(23px)', paddingRight: 'calc(23px)' });
  });

  it.each([LIGHT_THEME_6_5, LIGHT_THEME_6_8])('applies horizontal padding from the theme', (theme) => {
    render(
      <ThemeContext.Provider value={theme}>
        <Dropdown caption="Текст" icon={<svg width={16} height={16} />} />
      </ThemeContext.Provider>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveStyle({
      paddingLeft: theme.dropdownPaddingXSmall,
      paddingRight: theme.dropdownPaddingXSmall,
    });
  });

  it.each([
    ['small', '20px'],
    ['medium', '21px'],
    ['large', '22px'],
  ] as const)('preserves custom icon spacing for use="link" at size %s', (size, gap) => {
    const theme = ThemeFactory.create(
      { inputIconGapSmall: '20px', inputIconGapMedium: '21px', inputIconGapLarge: '22px' },
      LIGHT_THEME_6_8,
    );
    render(
      <ThemeContext.Provider value={theme}>
        <Dropdown caption="Текст" use="link" size={size} />
      </ThemeContext.Provider>,
    );
    expect(screen.getByTestId(SelectDataTids.label)).toHaveStyle({ paddingRight: gap });
  });

  it.each([LIGHT_THEME_6_8, DARK_THEME_6_8])('hides the empty caption in the new layout', (theme) => {
    render(
      <ThemeContext.Provider value={theme}>
        <Dropdown caption="" aria-label="Действия" icon={<svg width={16} height={16} />} />
      </ThemeContext.Provider>,
    );
    const button = screen.getByRole('button', { name: 'Действия' });
    const label = button.querySelector(`.${globalClasses.text}`)!;
    expect(label).toBeEmptyDOMElement();
    expect(label).toHaveStyle({ display: 'none' });
    expect(button.querySelector(`[data-tid="${SelectDataTids.label}"]`)).toBeNull();
  });

  it.each([
    ['small', '4px', '16'],
    ['medium', '6px', '20'],
    ['large', '8px', '24'],
  ] as const)('puts gaps on the text and keeps the extra chevron gap at size %s', (size, gap, iconSize) => {
    render(<Dropdown size={size} caption="Текст" icon={<svg data-tid="left-icon" />} />);
    const label = screen.getByText('Текст');
    const chevron = label.nextElementSibling!.firstElementChild!;
    expect(label).toHaveStyle({ paddingLeft: gap, paddingRight: gap });
    expect(screen.getByTestId('left-icon').parentElement).toHaveStyle({ marginRight: '0px' });
    expect(chevron.parentElement).toHaveStyle({ marginLeft: '0px' });
    expect(chevron).toHaveStyle({ paddingLeft: gap });
    expect(chevron.querySelector('svg')).toHaveAttribute('width', iconSize);
  });

  it.each(['', 0] as const)('preserves custom padding for caption %s', (caption) => {
    render(
      <ThemeContext.Provider value={ThemeFactory.create({ dropdownPaddingXSmall: '23px' }, LIGHT_THEME_6_8)}>
        <Dropdown caption={caption} aria-label="Действия" icon={<svg />} />
      </ThemeContext.Provider>,
    );
    expect(screen.getByRole('button')).toHaveStyle({ paddingLeft: 'calc(23px)', paddingRight: 'calc(23px)' });
    if (caption === 0) {
      expect(screen.getByText('0')).toHaveStyle({ paddingLeft: '4px', paddingRight: '4px' });
    }
  });

  it('uses Dropdown and Button tokens independently of Select tokens', () => {
    const theme = ThemeFactory.create(
      {
        dropdownPaddingXMedium: '23px',
        dropdownIconSizeMedium: '28px',
        dropdownButtonBorderRadiusMedium: '13px',
        btnIconGapMediumLeft: '7px',
        btnIconGapMediumRight: '11px',
        selectPaddingXMedium: '50px',
        selectIconGapMedium: '60px',
        selectIconSizeMedium: '70px',
        selectBorderRadiusMedium: '80px',
      },
      LIGHT_THEME_6_8,
    );
    render(
      <ThemeContext.Provider value={theme}>
        <Dropdown size="medium" caption="Текст" icon={<svg data-tid="left-icon" />} />
      </ThemeContext.Provider>,
    );
    expect(screen.getByRole('button')).toHaveStyle({
      paddingLeft: 'calc(23px)',
      paddingRight: 'calc(23px)',
      borderRadius: '13px',
    });
    const label = screen.getByText('Текст');
    expect(label).toHaveStyle({ paddingLeft: '7px', paddingRight: '11px' });
    expect(screen.getByTestId('left-icon').parentElement).toHaveStyle({ width: '28px' });
    expect(label.nextElementSibling!.firstElementChild).toHaveStyle({ paddingLeft: '11px' });
  });

  it.each([false, true])('preserves keyboard navigation with a custom trigger: %s', async (customTrigger) => {
    render(
      <Dropdown
        caption="Default trigger"
        _renderButton={
          customTrigger
            ? ({ onClick, onKeyDown }) => (
                <Button onClick={onClick} onKeyDown={onKeyDown}>
                  Custom trigger
                </Button>
              )
            : undefined
        }
      >
        {menuItem}
      </Dropdown>,
    );
    const trigger = screen.getByRole('button', { name: customTrigger ? 'Custom trigger' : 'Default trigger' });
    await userEvent.tab();
    expect(trigger).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(menuItemText)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('has id attribute', () => {
    const dropdownId = 'dropdownId';
    const result = render(
      <Dropdown id={dropdownId} caption="button">
        <MenuItem>Menu item</MenuItem>
      </Dropdown>,
    );
    expect(result.container.querySelector(`button#${dropdownId}`)).not.toBeNull();
  });

  it('Renders caption', () => {
    render(<Dropdown caption={caption}>{menuItem}</Dropdown>);

    expect(screen.getByTestId(DropdownDataTids.root)).toBeInTheDocument();
  });

  it('Renders items', async () => {
    render(<Dropdown caption={caption}>{menuItem}</Dropdown>);

    await userEvent.click(screen.getByTestId(captionDatatid));

    expect(screen.getByText(menuItemText)).toBeInTheDocument();
  });

  it('opens and closes', async () => {
    render(<Dropdown caption={caption}>{menuItem}</Dropdown>);
    //is menu open check
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();

    await userEvent.click(screen.getByTestId(captionDatatid));

    expect(screen.getByTestId(MenuItemDataTids.root)).toBeInTheDocument();

    await userEvent.click(screen.getByTestId(captionDatatid));
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('passes role="button", id, aria-label, aria-describedby, disabled to Select', () => {
      render(
        <>
          <Dropdown id="dropdownId" caption="button" aria-label="label" aria-describedby="descId" disabled>
            <MenuItem>Item</MenuItem>
          </Dropdown>
          <p id="descId">Description</p>
        </>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('id', 'dropdownId');
      expect(button).toHaveAttribute('aria-label', 'label');
      expect(button).toHaveAttribute('aria-describedby', 'descId');
      expect(button).toHaveAccessibleDescription('Description');
      expect(button).toBeDisabled();
    });

    it.each([true, false])('aria-haspopup on trigger (enableDropdownsA11y=%s)', (enabled) => {
      renderWithReactUIFeatureFlags(
        <Dropdown caption="button">
          <MenuItem>Item</MenuItem>
        </Dropdown>,
        { enableDropdownsA11y: enabled },
      );
      const button = screen.getByRole('button');

      if (enabled) {
        expect(button).toHaveAttribute('aria-haspopup', 'menu');
      } else {
        expect(button).not.toHaveAttribute('aria-haspopup');
      }
    });

    it('toggles aria-expanded on click', async () => {
      render(
        <Dropdown caption="button">
          <MenuItem>Item</MenuItem>
        </Dropdown>,
      );
      const button = screen.getByRole('button');

      expect(button).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('method open works', () => {
    const dropdownRef = React.createRef<Dropdown>();

    render(
      <Dropdown caption={caption} ref={dropdownRef}>
        {menuItem}
      </Dropdown>,
    );
    //is menu open check
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();

    act(() => {
      dropdownRef.current?.open();
    });
    expect(screen.getByTestId(MenuItemDataTids.root)).toBeInTheDocument();
  });

  it('method close works', () => {
    const dropdownRef = React.createRef<Dropdown>();

    render(
      <Dropdown caption={caption} ref={dropdownRef}>
        {menuItem}
      </Dropdown>,
    );
    //is menu open check
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
    act(() => {
      dropdownRef.current?.open();
    });
    expect(screen.getByTestId(MenuItemDataTids.root)).toBeInTheDocument();
    act(() => {
      dropdownRef.current?.close();
    });
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
  });
});
