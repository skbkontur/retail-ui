import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { MenuDataTids } from '../../../internal/Menu/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import * as scrollDom from '../../../lib/dom/scrollYCenterIntoNearestScrollable.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import {
  reactUIFeatureFlagsDefault,
  ReactUIFeatureFlagsContext,
} from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { defaultLangCode } from '../../../lib/locale/constants.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { DARK_THEME_6_8 } from '../../../lib/theming/themes/DarkTheme.js';
import { LIGHT_THEME_6_3, LIGHT_THEME_6_8 } from '../../../lib/theming/themes/LightTheme.js';
import { InputDataTids } from '../../Input/index.js';
import { MenuItemDataTids } from '../../MenuItem/index.js';
import { Modal } from '../../Modal/index.js';
import * as ResponsiveLayoutHooks from '../../ResponsiveLayout/useResponsiveLayout.js';
import { ScrollContainer } from '../../ScrollContainer/index.js';
import { SidePage } from '../../SidePage/index.js';
import { SelectLocaleHelper } from '../locale/index.js';
import { Select, SelectDataTids, SelectIds, type SelectUse } from '../Select.js';

const itemsObject = {
  first: 'One',
  second: 'Not selectable',
  third: 'Two',
  fourth: '3',
  fifth: 'Four',
  sixth: 'Five',
  seventh: 'Six',
  eighth: 'Seven',
  ninth: 'Seenv',
};

const getInputRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'textbox');
const getTriggerRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'button');
const getMenuItemRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'button');

describe('Select', () => {
  describe('use', () => {
    it('defaults to outline without rendering Button', () => {
      const { container, rerender } = render(<Select items={['One']} />);
      const defaultClassName = screen.getByRole('button').className;

      expect(Select.defaultProps.use).toBe('outline');
      expect(container.querySelector('[data-tid="Button__root"]')).toBeNull();
      expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
      expect(screen.getByRole('button')).not.toHaveAttribute('size');

      rerender(<Select use="outline" items={['One']} />);
      expect(screen.getByRole('button').className).toBe(defaultClassName);
    });

    it.each(['outline', 'text'] as const)('supports selection and focus with use="%s"', async (use) => {
      const onValueChange = vi.fn();
      const selectRef = React.createRef<Select<string>>();
      const { container } = render(
        <Select ref={selectRef} use={use} items={['One', 'Two']} onValueChange={onValueChange} />,
      );
      expect(container.querySelector('[data-tid="Button__root"]')).toBeNull();

      const button = screen.getByRole('button');
      act(() => selectRef.current?.focus());
      expect(button).toHaveFocus();
      await userEvent.keyboard('{arrowdown}');
      expect(button).toHaveAttribute('aria-expanded', 'true');
      await userEvent.click(screen.getByText('Two'));

      expect(onValueChange).toHaveBeenCalledWith('Two');
      expect(screen.getByRole('button')).toHaveTextContent('Two');
      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
      expect(screen.getByRole('button')).toHaveFocus();
    });

    it.each(['small', 'medium', 'large'] as const)('renders size="%s" without Button', (size) => {
      const { container } = render(<Select size={size} use="outline" items={['One']} />);
      expect(screen.getByRole('button')).toBeInTheDocument();
      expect(container.querySelector('[data-tid="Button__root"]')).toBeNull();
    });

    it.each([
      ['small', '2px', 'selectBorderRadiusSmall'],
      ['medium', '3px', 'selectBorderRadiusMedium'],
      ['large', '4px', 'selectBorderRadiusLarge'],
    ] as const)('uses and overrides border radius for size="%s"', (size, radius, variable) => {
      const { rerender } = render(<Select size={size} theme={LIGHT_THEME_6_8} />);
      expect(screen.getByRole('button')).toHaveStyle({ borderRadius: radius });

      rerender(<Select size={size} theme={DARK_THEME_6_8} />);
      expect(screen.getByRole('button')).toHaveStyle({ borderRadius: radius });

      rerender(
        <ThemeContext.Provider value={LIGHT_THEME_6_3}>
          <Select size={size} />
        </ThemeContext.Provider>,
      );
      expect(screen.getByRole('button')).toHaveStyle({ borderRadius: '2px' });

      rerender(<Select size={size} theme={{ [variable]: '16px' }} />);
      expect(screen.getByRole('button')).toHaveStyle({ borderRadius: '16px' });
    });

    it.each(['outline', 'text'] as const)('does not open when disabled with use="%s"', async (use) => {
      const onOpen = vi.fn();
      render(<Select use={use} disabled items={['One']} onOpen={onOpen} />);
      expect(screen.getByRole('button')).toBeDisabled();
      await userEvent.click(screen.getByRole('button'));
      expect(onOpen).not.toHaveBeenCalled();
    });

    it.each<SelectUse>(['default', 'fill', 'accent', 'danger', 'success', 'pay', 'link', 'backless', 'primary'])(
      'preserves deprecated use="%s" and warns about it',
      (use) => {
        const warningSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        try {
          const { container } = render(<Select use={use} items={['One']} />);
          expect(container.querySelector('[data-tid="Button__root"]')).not.toBeNull();
          expect(warningSpy).toHaveBeenCalledWith(expect.stringContaining(`[Select]: use="${use}"`));
        } finally {
          warningSpy.mockRestore();
        }
      },
    );
  });

  it('uses areValuesEqual for comparing value with item in menu', async () => {
    interface ValueType {
      id: number;
      name: string;
      group: {
        id: number;
        name: string;
      };
    }

    const currentValue: ValueType = {
      id: 1,
      name: 'John',
      group: { id: 1, name: 'Red group' },
    };
    const objectItems: ValueType[] = [
      { id: 1, name: 'John', group: { id: 1, name: 'Red group' } },
      { id: 2, name: 'Bill', group: { id: 2, name: 'Blue group' } },
      { id: 3, name: 'Sam', group: { id: 1, name: 'Red group' } },
    ];

    const SelectExample = Select;

    render(
      <SelectExample<ValueType>
        value={currentValue}
        items={objectItems}
        renderItem={(x) => x.name}
        renderValue={(x) => x?.name}
        areValuesEqual={(x1, x2) => x1.id === x2.id}
      />,
    );
    const currentValueText = currentValue.name;

    await userEvent.click(screen.getByRole(getTriggerRole()));
    expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();

    const menuItems = screen.getAllByTestId(MenuItemDataTids.root);
    const selectedMenuItem = menuItems.find((element) => element.getAttribute('data-visual-state-selected') === '');
    expect(selectedMenuItem).toBeInTheDocument();
    expect(selectedMenuItem).toHaveTextContent(currentValueText);
  });

  it('has id attribute', () => {
    const selectId = 'selectId';
    const result = render(<Select id={selectId} />);
    expect(result.container.querySelector(`button#${selectId}`)).not.toBeNull();
  });

  it('calls onKeyDown', () => {
    const onKeyDown = vi.fn();
    render(<Select onKeyDown={onKeyDown} />);

    fireEvent.keyDown(screen.getByRole(getTriggerRole()), { key: 'k' });

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'k' }));
  });

  it('should execute `onFocus` with default button', async () => {
    const onFocus = vi.fn();
    render(<Select onFocus={onFocus} />);

    await userEvent.click(screen.getByRole(getTriggerRole()));

    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('should execute `onBlur` with default button', async () => {
    const onBlur = vi.fn();
    render(<Select onFocus={onBlur} />);

    await userEvent.click(screen.getByRole(getTriggerRole()));

    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('should clear the value when null passed', async () => {
    const Comp = () => {
      const items = ['One'];

      const [value, setValue] = useState<string | null>('One');

      return (
        <>
          <Select<string | null> items={items} value={value} onValueChange={setValue} />
          <button onClick={() => setValue(null)}>Clear</button>
        </>
      );
    };

    render(<Comp />);

    const input = screen.getByText('One');
    expect(input).toHaveTextContent(/^One$/);

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    const placeholderRegExp = new RegExp(`^${SelectLocaleHelper.get(defaultLangCode).placeholder}$`);
    expect(input).toHaveTextContent(placeholderRegExp);
  });

  it('should has placeholder when passed', async () => {
    render(<Select placeholder={'placeholder text'} />);

    expect(screen.getByRole(getTriggerRole()).textContent).toBe('placeholder text');
  });

  it('should has empty placeholder when "" passed', async () => {
    render(<Select placeholder={''} />);

    expect(screen.getByRole(getTriggerRole()).textContent).toBe('');
  });

  it('should pass generic type without type errors', () => {
    function SelectGeneric<T>() {
      return <Select<T> />;
    }

    expect(() => render(<SelectGeneric />)).not.toThrow();
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('should change value of aria-expanded when opening and closing', async () => {
      render(<Select />);

      const button = screen.getByRole(getTriggerRole());

      expect(button).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should connect dropdown with button through aria-controls', async () => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" items={['one', 'two', 'three']} />, {
        enableDropdownsA11y: true,
      });

      const button = screen.getByRole('combobox');

      expect(button).toHaveAttribute('aria-controls', expect.stringContaining(SelectIds.menuListbox));

      await userEvent.click(button);

      expect(screen.getByRole('listbox')).toHaveAttribute('id', expect.stringContaining(SelectIds.menuListbox));
    });

    it('should connect dropdown with button through aria-controls without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select items={['one', 'two', 'three']} />, { enableDropdownsA11y: false });

      const button = screen.getByRole('button');

      expect(button).toHaveAttribute('aria-controls', expect.stringContaining(SelectIds.menu));

      await userEvent.click(button);

      const controls = button.getAttribute('aria-controls') as string;
      expect(controls).not.toContain(SelectIds.menuListbox);
      expect(document.getElementById(controls)).toBeInTheDocument();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('props aria-describedby applied correctly', () => {
      render(
        <div>
          <Select aria-describedby="elementId" />
          <p id="elementId">Description</p>
        </div>,
      );
      const select = screen.getByRole(getTriggerRole());
      expect(select).toHaveAttribute('aria-describedby', 'elementId');
      expect(select).toHaveAccessibleDescription('Description');
    });

    it('sets value for aria-label attribute', () => {
      const ariaLabel = 'aria-label';
      render(<Select aria-label={ariaLabel} />);

      expect(screen.getByRole(getTriggerRole())).toHaveAttribute('aria-label', ariaLabel);
    });

    it('should set aria-labelledby on menu to button id', async () => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" items={['one', 'two', 'three']} />, {
        enableDropdownsA11y: true,
      });

      const button = screen.getByRole('combobox');
      expect(button).toHaveAttribute('id');
      const buttonId = button.getAttribute('id');

      await userEvent.click(button);

      const menu = screen.getByRole('listbox');
      expect(menu).toHaveAttribute('aria-labelledby', buttonId);
    });

    it('should not set aria-labelledby on menu without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select items={['one', 'two', 'three']} />, { enableDropdownsA11y: false });

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(button).not.toHaveAttribute('id');
      expect(screen.getByTestId(MenuDataTids.root)).not.toHaveAttribute('aria-labelledby');
    });

    it('keeps the id of the custom button and links the menu to it', async () => {
      renderWithReactUIFeatureFlags(
        <Select
          aria-label="Select"
          _renderButton={(params) => (
            <button {...params} id="custom-button-id">
              test
            </button>
          )}
          items={['one', 'two']}
        />,
        { enableDropdownsA11y: true },
      );

      const button = screen.getByRole('combobox');
      expect(button).toHaveAttribute('id', 'custom-button-id');

      await userEvent.click(button);

      const menu = screen.getByRole('listbox');
      expect(menu).toHaveAttribute('aria-labelledby', 'custom-button-id');
    });

    it('keeps the id of the custom button without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Select
          _renderButton={(params) => (
            <button {...params} id="custom-button-id">
              test
            </button>
          )}
          items={['one', 'two']}
        />,
        { enableDropdownsA11y: false },
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('id', 'custom-button-id');

      await userEvent.click(button);

      expect(screen.getByTestId(MenuDataTids.root)).not.toHaveAttribute('aria-labelledby');
    });

    it('sets value for aria-label attribute when `_renderButton` is passed', () => {
      const ariaLabel = 'aria-label';
      render(<Select _renderButton={(params) => <button {...params}>test</button>} aria-label={ariaLabel} />);

      expect(screen.getByRole(getTriggerRole())).toHaveAttribute('aria-label', ariaLabel);
    });

    it('aria-label passed to `_renderButton` overrides aria-label on `Select`', () => {
      const ariaLabel = 'aria-label';
      render(
        <Select
          _renderButton={(params) => (
            <button {...params} aria-label={ariaLabel}>
              test
            </button>
          )}
          aria-label={'test'}
        />,
      );

      expect(screen.getByRole(getTriggerRole())).toHaveAttribute('aria-label', ariaLabel);
    });

    it('passes user role to the default button', () => {
      const userRole = 'button';

      render(<Select role={userRole} items={['one', 'two']} />);

      expect(screen.getByRole('button')).toHaveAttribute('role', 'button');
    });

    it('passes user id and role to `_renderButton`', () => {
      const userRole = 'button';

      render(
        <Select
          _renderButton={(params) => <button {...params}>test</button>}
          id="custom-select-id"
          role={userRole}
          items={['one', 'two']}
        />,
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('id', 'custom-select-id');
      expect(button).toHaveAttribute('role', 'button');
    });

    it('merges aria-describedby of `_renderButton` with the `Select` prop', () => {
      render(
        <Select
          _renderButton={(params) => (
            <button {...params} aria-describedby="button-description">
              test
            </button>
          )}
          aria-describedby="select-description"
          items={['one', 'two']}
        />,
      );

      expect(screen.getByRole(getTriggerRole())).toHaveAttribute(
        'aria-describedby',
        'button-description select-description',
      );
    });

    it('sets value disabled `_renderButton` is passed', () => {
      render(<Select disabled _renderButton={(params) => <button {...params}>test</button>} />);

      expect(screen.getByRole(getTriggerRole())).toBeDisabled();
    });

    it.each([true, false])('trigger role, tabIndex and aria-autocomplete (enableDropdownsA11y=%s)', (enabled) => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" />, { enableDropdownsA11y: enabled });
      const button = screen.getByRole(enabled ? 'combobox' : 'button');
      expect(button).toHaveAttribute('tabindex', '0');

      if (enabled) {
        expect(button).toHaveAttribute('aria-autocomplete', 'none');
      } else {
        expect(button).not.toHaveAttribute('aria-autocomplete');
      }
    });

    it.each([true, false])('tabIndex when disabled (enableDropdownsA11y=%s)', (enabled) => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" disabled />, { enableDropdownsA11y: enabled });
      const button = screen.getByRole(enabled ? 'combobox' : 'button');
      expect(button).toHaveAttribute('tabindex', '-1');
    });

    it('updates aria-activedescendant when using ArrowDown/ArrowUp', async () => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" items={['one', 'two', 'three']} />, {
        enableDropdownsA11y: true,
      });
      const button = screen.getByRole('combobox');

      button.focus();
      await userEvent.keyboard('{ArrowDown}');

      const activeDescendant = button.getAttribute('aria-activedescendant');
      expect(activeDescendant).toBeTruthy();

      const activeItem = document.getElementById(activeDescendant as string);
      expect(activeItem).toHaveTextContent('one');

      await userEvent.keyboard('{ArrowDown}');
      const nextActiveDescendant = button.getAttribute('aria-activedescendant');
      if (!nextActiveDescendant) {
        throw Error('nextActiveDescendant is not defined');
      }
      const nextActiveItem = document.getElementById(nextActiveDescendant);
      expect(nextActiveItem).toHaveTextContent('two');
    });

    it('does not set aria-activedescendant without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select items={['one', 'two', 'three']} />, { enableDropdownsA11y: false });
      const button = screen.getByRole('button');
      const isHighlighted = (text: string) => screen.getByText(text).closest('[data-visual-state-hover]') !== null;

      button.focus();
      await userEvent.keyboard('{ArrowDown}');

      expect(button).not.toHaveAttribute('aria-activedescendant');
      expect(screen.getByText('one')).toBeInTheDocument();
      expect(isHighlighted('one')).toBe(false);

      await userEvent.keyboard('{ArrowDown}');

      expect(isHighlighted('one')).toBe(true);
    });

    it('opens menu and focuses first/last item on Home/End', async () => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" items={['one', 'two', 'three']} />, {
        enableDropdownsA11y: true,
      });
      const button = screen.getByRole('combobox');

      button.focus();
      await userEvent.keyboard('{Home}');
      let activeDescendant = button.getAttribute('aria-activedescendant');
      expect(activeDescendant).toBeTruthy();
      expect(document.getElementById(activeDescendant as string)).toHaveTextContent('one');

      await userEvent.keyboard('{Escape}');
      button.focus();
      await userEvent.keyboard('{End}');
      activeDescendant = button.getAttribute('aria-activedescendant');
      expect(activeDescendant).toBeTruthy();
      expect(document.getElementById(activeDescendant as string)).toHaveTextContent('three');
    });

    it('does not open menu on Home/End without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select items={['one', 'two', 'three']} />, { enableDropdownsA11y: false });
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('{Home}');
      expect(screen.queryByText('one')).not.toBeInTheDocument();

      await userEvent.keyboard('{End}');
      expect(screen.queryByText('three')).not.toBeInTheDocument();
    });

    it('scrolls menu on Home/End when list is taller than menu', async () => {
      const items: React.ComponentProps<typeof Select>['items'] = Array.from({ length: 100 }, (_, i) => [
        i + 1,
        `Item ${i + 1}`,
      ]);
      const scrollToSpy = vi.spyOn(ScrollContainer.prototype, 'scrollTo').mockImplementation(() => undefined);

      renderWithReactUIFeatureFlags(<Select aria-label="Select" items={items} maxMenuHeight={100} />, {
        enableDropdownsA11y: true,
      });
      const button = screen.getByRole('combobox');
      button.focus();

      await userEvent.keyboard('{End}');
      let activeDescendant = button.getAttribute('aria-activedescendant');
      expect(document.getElementById(activeDescendant as string)).toHaveTextContent('Item 100');
      expect(scrollToSpy).toHaveBeenCalled();

      scrollToSpy.mockClear();

      await userEvent.keyboard('{Home}');
      activeDescendant = button.getAttribute('aria-activedescendant');
      expect(document.getElementById(activeDescendant as string)).toHaveTextContent('Item 1');
      expect(scrollToSpy).toHaveBeenCalled();

      scrollToSpy.mockRestore();
    });

    it('does not open menu or scroll on Home/End without enableDropdownsA11y', async () => {
      const items: React.ComponentProps<typeof Select>['items'] = Array.from({ length: 100 }, (_, i) => [
        i + 1,
        `Item ${i + 1}`,
      ]);
      const scrollToSpy = vi.spyOn(ScrollContainer.prototype, 'scrollTo').mockImplementation(() => undefined);

      renderWithReactUIFeatureFlags(<Select items={items} maxMenuHeight={100} />, { enableDropdownsA11y: false });
      const button = screen.getByRole('button');
      button.focus();

      await userEvent.keyboard('{End}');
      expect(screen.queryByText('Item 100')).not.toBeInTheDocument();

      await userEvent.keyboard('{Home}');
      expect(screen.queryByText('Item 1')).not.toBeInTheDocument();

      expect(scrollToSpy).not.toHaveBeenCalled();
      scrollToSpy.mockRestore();
    });

    it('keeps focus on button after opening and pressing Escape', async () => {
      render(<Select items={['one', 'two']} />);
      const button = screen.getByRole(getTriggerRole());

      button.focus();
      await userEvent.keyboard('{Enter}');
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(button).toHaveFocus();

      await userEvent.keyboard('{Escape}');
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(button).toHaveFocus();
    });

    it('sets role="button" when role prop is "button" and passes menu roles', async () => {
      renderWithReactUIFeatureFlags(<Select role={'button'} items={['one', 'two']} />, { enableDropdownsA11y: true });
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-haspopup', 'menu');
      expect(button).not.toHaveAttribute('aria-autocomplete');

      await userEvent.click(button);
      const menu = screen.getByRole('menu');
      expect(menu).toBeInTheDocument();

      const menuItems = screen.getAllByRole('menuitem');
      expect(menuItems).toHaveLength(2);
      expect(menuItems[0]).not.toHaveAttribute('aria-selected');
    });

    it('does not set menu roles without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select role={'button'} items={['one', 'two']} />, {
        enableDropdownsA11y: false,
      });
      const button = screen.getByRole('button');
      expect(button).not.toHaveAttribute('aria-haspopup');
      expect(button).not.toHaveAttribute('aria-autocomplete');

      await userEvent.click(button);

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
      expect(screen.getByText('one')).toBeInTheDocument();
    });

    it.each([
      ['ArrowDown', '{ArrowDown}', 'one'],
      ['ArrowUp', '{ArrowUp}', 'two'],
    ] as const)(
      'opens menu as a button and activates the %s item when %s is pressed',
      async (_arrowName, arrowKey, expectedItemText) => {
        renderWithReactUIFeatureFlags(<Select role={'button'} items={['one', 'two']} />, { enableDropdownsA11y: true });
        const button = screen.getByRole('button');

        button.focus();
        await userEvent.keyboard(arrowKey);

        const menu = screen.getByRole('menu');
        expect(menu).toHaveFocus();

        const activeDescendant = menu.getAttribute('aria-activedescendant');
        expect(activeDescendant).toBeTruthy();
        const activeItem = document.getElementById(activeDescendant as string);
        expect(activeItem).toHaveTextContent(expectedItemText);
      },
    );

    it('does not activate menu items on ArrowUp without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select role={'button'} items={['one', 'two']} />, {
        enableDropdownsA11y: false,
      });
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('{ArrowUp}');

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(screen.getByText('two')).toBeInTheDocument();
      expect(screen.getByText('two').closest('[data-visual-state-hover]')).toBeNull();
    });

    it('sets value and closes on Tab', async () => {
      const onValueChange = vi.fn();
      renderWithReactUIFeatureFlags(
        <Select aria-label="Select" items={['one', 'two']} onValueChange={onValueChange} />,
        {
          enableDropdownsA11y: true,
        },
      );
      const button = screen.getByRole('combobox');

      button.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Tab}');

      expect(onValueChange).toHaveBeenCalledWith('one');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('does not set value on Tab without enableDropdownsA11y', async () => {
      const onValueChange = vi.fn();
      renderWithReactUIFeatureFlags(<Select items={['one', 'two']} onValueChange={onValueChange} />, {
        enableDropdownsA11y: false,
      });
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Tab}');

      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('sets value and closes on Space with enableDropdownsA11y', async () => {
      const onValueChange = vi.fn();
      renderWithReactUIFeatureFlags(
        <Select aria-label="Select" items={['one', 'two']} onValueChange={onValueChange} />,
        {
          enableDropdownsA11y: true,
        },
      );
      const button = screen.getByRole('combobox');

      button.focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard(' ');

      expect(onValueChange).toHaveBeenCalledWith('one');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('opens on typing character', async () => {
      renderWithReactUIFeatureFlags(<Select aria-label="Select" items={['one', 'two']} />, {
        enableDropdownsA11y: true,
      });
      const button = screen.getByRole('combobox');

      button.focus();
      await userEvent.keyboard('o');

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('does not open on typing character without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<Select items={['one', 'two']} />, { enableDropdownsA11y: false });
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('o');

      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByText('one')).not.toBeInTheDocument();
    });

    it('sets aria-label on items using getItemAriaLabel', async () => {
      render(<Select items={['one', 'two']} getItemAriaLabel={(item) => `Label for ${item}`} />);
      await userEvent.click(screen.getByRole(getTriggerRole()));

      const items = screen.getAllByTestId(MenuItemDataTids.root);
      expect(items[0]).toHaveAttribute('aria-label', 'Label for one');
      expect(items[1]).toHaveAttribute('aria-label', 'Label for two');
    });
  });

  describe('Locale', () => {
    it('render without LocaleProvider', () => {
      render(<Select />);
      const expectedText = SelectLocaleHelper.get(defaultLangCode)?.placeholder as string;
      expect(screen.getByRole(getTriggerRole())).toHaveTextContent(expectedText);
    });

    it('render default locale', () => {
      render(
        <LocaleContext.Provider value={{}}>
          <Select />
        </LocaleContext.Provider>,
      );
      const expectedText = SelectLocaleHelper.get(defaultLangCode).placeholder as string;

      expect(screen.getByRole(getTriggerRole())).toHaveTextContent(expectedText);
    });

    it('render correct locale when set langCode', () => {
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <Select />
        </LocaleContext.Provider>,
      );
      const expectedText = SelectLocaleHelper.get(LangCodes.en_GB).placeholder as string;

      expect(screen.getByRole(getTriggerRole())).toHaveTextContent(expectedText);
    });

    it('render custom locale', () => {
      const customPlaceholder = 'custom loading';
      render(
        <LocaleContext.Provider
          value={{
            locale: { Select: { placeholder: customPlaceholder } },
          }}
        >
          <Select />
        </LocaleContext.Provider>,
      );
      expect(screen.getByRole(getTriggerRole())).toHaveTextContent(customPlaceholder);
    });

    it('updates when langCode changes', () => {
      const { rerender } = render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <Select />
        </LocaleContext.Provider>,
      );
      const expectedText = SelectLocaleHelper.get(LangCodes.ru_RU).placeholder as string;

      rerender(
        <LocaleContext.Provider value={{ langCode: LangCodes.ru_RU }}>
          <Select />
        </LocaleContext.Provider>,
      );

      expect(screen.getByRole(getTriggerRole())).toHaveTextContent(expectedText);
    });
  });

  describe('open/close/focus methods', () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    const selectRef = React.createRef<Select>();
    const testItems = ['One', 'Two', 'Three', 'Four'];

    beforeEach(() => {
      render(<Select ref={selectRef} items={testItems} onOpen={onOpen} onClose={onClose} />);
      onClose.mockClear();
      onOpen.mockClear();
    });

    it('should open menu by method', () => {
      act(() => {
        selectRef.current?.open();
      });
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
    });

    it('should handel onOpen event when open() method has been called', () => {
      act(() => {
        selectRef.current?.open();
      });
      expect(onOpen).toHaveBeenCalled();
    });

    it('should close menu by method', () => {
      act(() => {
        selectRef.current?.open();
      });
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
      act(() => {
        selectRef.current?.close();
      });
      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
    });

    it('should handel onClose event when close() method has been called', () => {
      act(() => {
        selectRef.current?.open();
      });
      act(() => {
        selectRef.current?.close();
      });

      expect(onClose).toHaveBeenCalled();
    });

    it('should not call onClose event when menu wasn`t open', () => {
      act(() => {
        selectRef.current?.close();
      });
      expect(onClose).not.toHaveBeenCalled();
    });

    it('should focus by method', () => {
      act(() => {
        selectRef.current?.focus();
      });
      expect(screen.getByRole(getTriggerRole())).toHaveFocus();
    });
  });

  describe('handleKey with search', () => {
    const testItems = ['One', 'Two', 'Three'];

    it('types space in search input without closing menu', async () => {
      render(<Select items={testItems} search />);

      await userEvent.click(screen.getByRole(getTriggerRole()));
      await userEvent.keyboard('Tw ');

      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
    });

    it('moves caret on Home and End', async () => {
      render(<Select items={testItems} search />);
      await userEvent.click(screen.getByRole(getTriggerRole()));

      const searchInputWrapper = screen.getByTestId(InputDataTids.root);
      const searchInput = within(searchInputWrapper).getByRole(getInputRole()) as HTMLInputElement;

      await userEvent.type(searchInput, 'hello');
      expect(searchInput).toHaveValue('hello');

      await userEvent.keyboard('{Home}');
      expect(searchInput.selectionStart).toBe(0);

      await userEvent.keyboard('{End}');
      expect(searchInput.selectionStart).toBe(5);
    });

    it('highlights the first enabled item on search when the first found item is disabled', async () => {
      const items: React.ComponentProps<typeof Select>['items'] = [
        [
          1,
          <Select.Item isNotSelectable key="1">
            Item 1
          </Select.Item>,
        ],
        [2, 'Item 2'],
      ];
      render(<Select items={items} search />);

      await userEvent.click(screen.getByRole(getTriggerRole()));
      await userEvent.keyboard('Item');

      expect(screen.getByText('Item 1').closest('button')).not.toHaveAttribute('data-visual-state-hover');
      expect(screen.getByText('Item 2').closest('button')).toHaveAttribute('data-visual-state-hover');
    });
  });

  describe('handleKey', () => {
    const testItems = ['One', 'Two', 'Three', 'Four'];

    const Comp = () => {
      const [value, setValue] = useState('');
      return <Select items={testItems} onValueChange={setValue} value={value} />;
    };

    beforeEach(() => {
      render(<Comp />);
    });

    it('should choose item when pressing enter key', async () => {
      await userEvent.click(screen.getByRole(getTriggerRole()));
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
      await userEvent.keyboard('{arrowdown}');
      await userEvent.keyboard('{arrowdown}');

      await userEvent.keyboard('{enter}');

      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByRole(getTriggerRole())).toHaveTextContent(testItems[1]);
    });

    it('should move highligted item when pressing arrow down key', async () => {
      await userEvent.click(screen.getByRole(getTriggerRole()));
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
      const menuItems = screen.getAllByTestId(MenuItemDataTids.root);

      expect(menuItems.find((element) => element.getAttribute('data-visual-state-hover') === '')).toBeFalsy();
      await userEvent.keyboard('{arrowdown}');

      expect(menuItems.find((element) => element.getAttribute('data-visual-state-hover') === '')).toHaveTextContent(
        testItems[0],
      );

      await userEvent.keyboard('{arrowdown}');
      expect(menuItems.find((element) => element.getAttribute('data-visual-state-hover') === '')).toHaveTextContent(
        testItems[1],
      );
    });

    it('should move highligted item when pressing arrow up key', async () => {
      await userEvent.click(screen.getByRole(getTriggerRole()));

      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
      const menuItems = screen.getAllByTestId(MenuItemDataTids.root);

      expect(menuItems.find((element) => element.getAttribute('data-visual-state-hover') === '')).toBeFalsy();
      await userEvent.keyboard('{arrowup}');

      expect(menuItems.find((element) => element.getAttribute('data-visual-state-hover') === '')).toHaveTextContent(
        testItems[testItems.length - 1],
      );
    });

    it('does not choose item when pressing space key without enableDropdownsA11y', async () => {
      cleanup();
      renderWithReactUIFeatureFlags(<Comp />, { enableDropdownsA11y: false });

      await userEvent.click(screen.getByRole('button'));
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
      await userEvent.keyboard('{arrowdown}');
      await userEvent.keyboard('{arrowdown}');

      await userEvent.keyboard(' ');

      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByRole('button')).not.toHaveTextContent(testItems[1]);
    });

    it('highlights first and last enabled items on Home and End keys', async () => {
      const items: React.ComponentProps<typeof Select>['items'] = [
        [
          1,
          <Select.Item isNotSelectable key="1">
            Item 1
          </Select.Item>,
        ],
        [2, 'Item 2'],
        [3, 'Item 3'],
        [
          4,
          <Select.Item isNotSelectable key="4">
            Item 4
          </Select.Item>,
        ],
      ];
      cleanup();
      renderWithReactUIFeatureFlags(<Select items={items} />, { enableDropdownsA11y: true });

      const button = screen.getByRole('combobox');
      button.focus();

      await userEvent.keyboard('{ArrowDown}');

      await userEvent.keyboard('{End}');
      let activeDescendant = button.getAttribute('aria-activedescendant');
      expect(document.getElementById(activeDescendant as string)).toHaveTextContent('Item 3');

      await userEvent.keyboard('{Home}');
      activeDescendant = button.getAttribute('aria-activedescendant');
      expect(document.getElementById(activeDescendant as string)).toHaveTextContent('Item 2');
    });

    it('does not highlight items on Home and End without enableDropdownsA11y', async () => {
      const items: React.ComponentProps<typeof Select>['items'] = [
        [
          1,
          <Select.Item isNotSelectable key="1">
            Item 1
          </Select.Item>,
        ],
        [2, 'Item 2'],
        [3, 'Item 3'],
        [
          4,
          <Select.Item isNotSelectable key="4">
            Item 4
          </Select.Item>,
        ],
      ];
      cleanup();
      renderWithReactUIFeatureFlags(<Select items={items} />, { enableDropdownsA11y: false });

      const button = screen.getByRole('button');
      button.focus();

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{End}');
      await userEvent.keyboard('{Home}');

      expect(document.querySelector('[data-visual-state-hover]')).toBeNull();
    });
  });

  describe('Escape key', () => {
    it.each([false, true])('closes only the opened menu inside Modal when `search` is %s', async (search) => {
      const onClose = vi.fn();

      render(
        <Modal onClose={onClose}>
          <Modal.Body>
            <Select items={['One', 'Two']} search={search} />
          </Modal.Body>
        </Modal>,
      );

      const select = screen.getByTestId(SelectDataTids.root);
      await userEvent.click(within(select).getByRole('button'));
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
    });

    it('closes only the opened menu inside SidePage', async () => {
      const onClose = vi.fn();

      render(
        <SidePage onClose={onClose}>
          <SidePage.Body>
            <Select items={['One', 'Two']} search />
          </SidePage.Body>
        </SidePage>,
      );

      const select = screen.getByTestId(SelectDataTids.root);
      await userEvent.click(within(select).getByRole('button'));
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
    });

    it('closes Modal on Escape when the menu is closed', async () => {
      const onClose = vi.fn();

      render(
        <Modal onClose={onClose}>
          <Modal.Body>
            <Select items={['One', 'Two']} />
          </Modal.Body>
        </Modal>,
      );

      await userEvent.keyboard('{Escape}');

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('with item of any type', () => {
    beforeEach(() => {
      render(
        <Select
          items={[
            itemsObject.first,
            Select.staticElement(() => <Select.Item>{itemsObject.second}</Select.Item>),
            itemsObject.third,
            +itemsObject.fourth,
            Select.SEP,
            itemsObject.fifth,
            <Select.Item key="random_key">{itemsObject.sixth}</Select.Item>,
            [6, itemsObject.seventh],
            [7, itemsObject.eighth, 777],
            itemsObject.ninth,
          ]}
          search
          disablePortal
          aria-label={SelectLocaleHelper.get(defaultLangCode).placeholder as string}
        />,
      );
    });
    it('should not show any items when `Select` is closed.', () => {
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.first })).not.toBeInTheDocument();
      expect(screen.queryByText(itemsObject.second)).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.third })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fourth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fifth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.sixth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.seventh })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.eighth })).not.toBeInTheDocument();
      expect(screen.queryByText(itemsObject.eighth)).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.ninth })).not.toBeInTheDocument();
    });
    it('should show all items when `Select` is opened', async () => {
      const button = screen.getByRole(getTriggerRole(), {
        name: SelectLocaleHelper.get(defaultLangCode).placeholder as string,
      });
      await userEvent.click(button);

      // All items should be presented when `Select` is opened.
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.first })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.second)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.third })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.fourth })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.fifth })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.sixth })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.seventh })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.eighth)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.ninth })).toBeInTheDocument();
    });

    it('should correctly filter items on input change', async () => {
      const button = screen.getByRole(getTriggerRole(), {
        name: SelectLocaleHelper.get(defaultLangCode).placeholder as string,
      });
      await userEvent.click(button);
      const input = within(screen.getByTestId(InputDataTids.root)).getByRole(getInputRole());

      await userEvent.type(input, 'e');
      // After entering 'e' only `first`, `second`, `sixth`, `eighth` and `ninth` items should be presented.
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.first })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.second)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.sixth })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.eighth)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.ninth })).toBeInTheDocument();
      // All other items should not be presented
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.third })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fourth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fifth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.seventh })).not.toBeInTheDocument();

      await userEvent.type(input, 'v');
      // After entering 'ev' only `seventh` item should be presented.
      expect(screen.getByText(itemsObject.eighth)).toBeInTheDocument();
      // All other items should not be presented.
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.first })).not.toBeInTheDocument();
      expect(screen.queryByText(itemsObject.second)).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.third })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fourth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fifth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.sixth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.seventh })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.ninth })).not.toBeInTheDocument();

      await userEvent.clear(input);
      // After clearing the input all items should be presented again.
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.first })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.second)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.third })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.fourth })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.fifth })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.sixth })).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.seventh })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.eighth)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.ninth })).toBeInTheDocument();
    });
    it('should correctly filter items on input change (more cases)', async () => {
      const button = screen.getByRole(getTriggerRole(), {
        name: SelectLocaleHelper.get(defaultLangCode).placeholder as string,
      });
      await userEvent.click(button);
      const input = within(screen.getByTestId(InputDataTids.root)).getByRole(getInputRole());

      await userEvent.type(input, 's');
      // After entering 's' only `second` and `seventh` items should be presented.
      expect(screen.getByText(itemsObject.second)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.seventh })).toBeInTheDocument();
      expect(screen.getByText(itemsObject.eighth)).toBeInTheDocument();
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.ninth })).toBeInTheDocument();
      // All other items should not be presented.
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.first })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.third })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fourth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fifth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.sixth })).not.toBeInTheDocument();

      await userEvent.clear(input);

      await userEvent.type(input, '3');
      // After entering '3' only `fourth` item should be presented.
      expect(screen.getByRole(getMenuItemRole(), { name: itemsObject.fourth })).toBeInTheDocument();
      // All other items should not be presented.
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.first })).not.toBeInTheDocument();
      expect(screen.queryByText(itemsObject.second)).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.third })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.fifth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.sixth })).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.seventh })).not.toBeInTheDocument();
      expect(screen.queryByText(itemsObject.eighth)).not.toBeInTheDocument();
      expect(screen.queryByRole(getMenuItemRole(), { name: itemsObject.ninth })).not.toBeInTheDocument();
    });
  });
});

describe('selectAutoScrollToSelectedItem', () => {
  const flushAnimationFrames = async () => {
    await act(async () => {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      });
    });
  };

  it('scrolls menu without document scroll on open', async () => {
    const scrollIntoViewSpy = vi.spyOn(scrollDom, 'scrollYCenterIntoNearestScrollable');
    document.documentElement.scrollTo = vi.fn();
    const documentScrollTo = vi.spyOn(document.documentElement, 'scrollTo');
    const scrollContainerScrollTo = vi.spyOn(ScrollContainer.prototype, 'scrollTo');

    const items = Array.from({ length: 20 }, (_, index) => `item-${index + 1}`);

    render(
      <ReactUIFeatureFlagsContext.Provider value={{ selectAutoScrollToSelectedItem: true }}>
        <Select value="item-20" items={items} maxMenuHeight={100} />
      </ReactUIFeatureFlagsContext.Provider>,
    );

    await act(async () => {
      await userEvent.click(screen.getByRole(getTriggerRole()));
    });
    await flushAnimationFrames();

    expect(scrollIntoViewSpy).not.toHaveBeenCalled();
    expect(documentScrollTo).not.toHaveBeenCalled();
    expect(scrollContainerScrollTo).toHaveBeenCalled();

    scrollIntoViewSpy.mockRestore();
    documentScrollTo.mockRestore();
    scrollContainerScrollTo.mockRestore();
  });

  it('scrolls mobile popup to selected item on open', async () => {
    const responsiveLayoutSpy = vi
      .spyOn(ResponsiveLayoutHooks, 'useResponsiveLayout')
      .mockReturnValue({ isMobile: true });
    const scrollIntoViewSpy = vi.spyOn(scrollDom, 'scrollYCenterIntoNearestScrollable');
    const scrollContainerScrollTo = vi.spyOn(ScrollContainer.prototype, 'scrollTo');

    const items = Array.from({ length: 20 }, (_, index) => `item-${index + 1}`);

    render(
      <ReactUIFeatureFlagsContext.Provider value={{ selectAutoScrollToSelectedItem: true }}>
        <Select value="item-20" items={items} />
      </ReactUIFeatureFlagsContext.Provider>,
    );

    await act(async () => {
      await userEvent.click(screen.getByRole(getTriggerRole()));
    });
    await flushAnimationFrames();

    expect(scrollIntoViewSpy).toHaveBeenCalled();
    expect(scrollContainerScrollTo).not.toHaveBeenCalled();

    responsiveLayoutSpy.mockRestore();
    scrollIntoViewSpy.mockRestore();
    scrollContainerScrollTo.mockRestore();
  });
});
