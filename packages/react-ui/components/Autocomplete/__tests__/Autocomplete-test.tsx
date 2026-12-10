import { IconCheckARegular16 } from '@skbkontur/icons/IconCheckARegular16';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { MobilePopupDataTids } from '../../../internal/MobilePopup/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { reactUIFeatureFlagsDefault } from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import * as listenFocusOutside from '../../../lib/listenFocusOutside.js';
import { LIGHT_THEME } from '../../../lib/theming/themes/LightTheme.js';
import { clickOutside, delay } from '../../../lib/utils.js';
import { InputDataTids } from '../../Input/index.js';
import { Autocomplete, AutocompleteIds } from '../Autocomplete.js';
import type { AutocompleteProps } from '../Autocomplete.js';

const getInputRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'textbox');

const autocompleteA11yExceptions = [
  {
    reason: 'With enableDropdownsA11y=false, aria-controls remains on a closed menu.',
    rule: 'aria-valid-attr-value',
    html: /^<input(?![^>]*aria-expanded)[^>]*aria-controls="Autocomplete__menu/,
  },
  {
    reason: 'With enableDropdownsA11y=false, label[aria-controls] points to a closed menu.',
    rule: 'aria-valid-attr-value',
    html: /^<label[^>]*aria-controls="Autocomplete__menu/,
  },
  {
    reason: 'With enableDropdownsA11y=true, role="textbox" is invalid for this control; combobox attributes remain.',
    rule: 'aria-allowed-attr',
    html: /^<input(?=[^>]*role="textbox")(?=[^>]*aria-expanded)/,
  },
];

describe('<Autocomplete />', () => {
  it('renders with given value', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'Hello', onValueChange, source };
    render(<Autocomplete {...props} />);

    expect(screen.getByRole(getInputRole())).toHaveValue('Hello');
  });

  it('triggers onValueChange on input change', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source };
    render(<Autocomplete {...props} />);

    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'world' } });
    const [value] = onValueChange.mock.calls[0];
    expect(value).toBe('world');
  });

  it('resolves sources as arrays', async () => {
    const onValueChange = vi.fn();
    const source = ['One', 'Two'];
    const props = { source, onValueChange };
    render(<UncontrolledAutocomplete {...props} />);
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'two' } });

    await new Promise((resolve) => setTimeout(resolve));

    const menuItems = screen.getByTestId('MenuItem__root');
    expect(menuItems).toBeInTheDocument();
    expect(menuItems).toHaveTextContent('Two');
  });

  it('resolves sources as promises', async () => {
    const onValueChange = vi.fn();
    const source = () => Promise.resolve(['One', 'Two']);
    const props = { source, onValueChange };
    render(<UncontrolledAutocomplete {...props} />);
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'two' } });

    // wait for react batch updates
    await new Promise((resolve) => setTimeout(resolve));

    const menuItems = screen.getAllByTestId('MenuItem__root');

    expect(menuItems).toHaveLength(2);
    expect(menuItems[0]).toHaveTextContent('One');
    expect(menuItems[1]).toHaveTextContent('Two');
  });

  it('passes pattern to source', async () => {
    const onValueChange = vi.fn();
    const source = vi.fn(() => Promise.resolve([]));
    const props = { source, onValueChange };
    render(<UncontrolledAutocomplete {...props} />);
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'two' } });

    // wait for react batch updates
    await new Promise((resolve) => setTimeout(resolve));

    expect(source).toHaveBeenCalledWith('two');
  });

  it('uses renderItem prop to render items', async () => {
    const onValueChange = vi.fn();
    const source = () => Promise.resolve(['One', 'Two']);
    const props = { source, renderItem: (x: string) => x.toUpperCase(), onValueChange };
    render(<UncontrolledAutocomplete {...props} />);
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'two' } });

    // wait for react batch updates
    await new Promise((resolve) => setTimeout(resolve));

    const menuItems = screen.getAllByTestId('MenuItem__root');

    expect(menuItems).toHaveLength(2);
    expect(menuItems[0]).toHaveTextContent('ONE');
    expect(menuItems[1]).toHaveTextContent('TWO');
  });

  it('passes value prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hel', onValueChange, source };

    render(<Autocomplete {...props} />);
    expect(screen.getByRole(getInputRole())).toHaveValue('hel');
  });

  it('passes type prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, type: 'text' as AutocompleteProps['type'] };

    render(<Autocomplete {...props} />);
    expect(screen.getByRole(getInputRole())).toHaveProperty('type', 'text');
  });

  it('passes title prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, title: 'some title' };

    render(<Autocomplete {...props} />);
    expect(screen.getByTitle('some title')).toBeInTheDocument();
  });

  it('passes placeholder prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, placeholder: 'SomePlaceholder' };

    render(<Autocomplete {...props} />);
    expect(screen.getByPlaceholderText('SomePlaceholder')).toBeInTheDocument();
  });

  it('passes maxLength prop to input and it works', async () => {
    const Comp = () => {
      const [value, setValue] = useState('');

      return (
        <>
          <Autocomplete value={value} onValueChange={setValue} maxLength={5} />
        </>
      );
    };

    render(<Comp />);

    const input = screen.getByRole(getInputRole());
    expect(input).toHaveValue('');

    await userEvent.type(input, '123456');
    expect(input).toHaveValue('12345');
  });

  it('passes leftIcon prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const leftIcon = <IconCheckARegular16 data-tid="my-testy-icon" />;
    const props = { value: 'hello', onValueChange, source, leftIcon };
    render(<Autocomplete {...props} />);
    expect(screen.getByTestId('my-testy-icon')).toBeInTheDocument();
  });

  it('passes rightIcon prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const rightIcon = <IconCheckARegular16 data-tid="my-testy-icon" />;
    const props = { value: 'hello', onValueChange, source, rightIcon };
    render(<Autocomplete {...props} />);
    expect(screen.getByTestId('my-testy-icon')).toBeInTheDocument();
  });

  describe('clear cross', () => {
    const getTextbox = () => screen.getByRole(getInputRole());
    const getClearCross = () => screen.getByTestId(InputDataTids.clearCross);
    const queryClearCross = () => screen.queryByTestId(InputDataTids.clearCross);
    it('default showClearIcon prop', async () => {
      const ControlledAutocomplete = () => {
        const [value, setValue] = useState<string>('');
        return <Autocomplete value={value} onValueChange={setValue} />;
      };
      render(<ControlledAutocomplete />);
      expect(queryClearCross()).toBeNull();
      await userEvent.type(getTextbox(), 'hello');
      expect(queryClearCross()).toBeNull();
    });

    it('passes showClearIcon=never prop to input', async () => {
      const ControlledAutocomplete = () => {
        const [value, setValue] = useState<string>('');
        return <Autocomplete showClearIcon="never" value={value} onValueChange={setValue} />;
      };
      render(<ControlledAutocomplete />);
      expect(queryClearCross()).toBeNull();
      await userEvent.type(getTextbox(), 'hello');
      expect(queryClearCross()).toBeNull();
    });

    it('passes showClearIcon=auto prop to input', async () => {
      const ControlledAutocomplete = () => {
        const [value, setValue] = useState<string>('z');
        return <Autocomplete showClearIcon="auto" value={value} onValueChange={setValue} />;
      };
      render(<ControlledAutocomplete />);
      const autocomplete = getTextbox();

      expect(queryClearCross()).toBeNull();

      await userEvent.hover(autocomplete);
      expect(queryClearCross()).toBeInTheDocument();

      await userEvent.unhover(autocomplete);
      expect(queryClearCross()).toBeNull();

      await userEvent.click(autocomplete);
      await userEvent.unhover(autocomplete);
      expect(queryClearCross()).toBeInTheDocument();

      await userEvent.click(getClearCross());
      expect(queryClearCross()).toBeNull();
    });

    it('passes showClearIcon=always prop to input', async () => {
      const ControlledAutocomplete = () => {
        const [value, setValue] = useState<string>('');
        return <Autocomplete showClearIcon="always" value={value} onValueChange={setValue} />;
      };
      render(<ControlledAutocomplete />);
      const autocomplete = getTextbox();

      expect(queryClearCross()).toBeNull();
      await userEvent.type(autocomplete, 'hello');
      await userEvent.click(document.body);
      await userEvent.unhover(autocomplete);
      expect(autocomplete).not.toHaveFocus();
      const cross = getClearCross();
      expect(cross).toBeInTheDocument();

      await userEvent.click(autocomplete);
      expect(cross).toBeInTheDocument();

      await userEvent.click(cross);
      expect(queryClearCross()).toBeNull();
    });

    it('tests showClearIcon when disabled', async () => {
      const ControlledAutocomplete = () => {
        const [value, setValue] = useState<string>('');
        return <Autocomplete disabled showClearIcon="always" value={value} onValueChange={setValue} />;
      };
      render(<ControlledAutocomplete />);
      expect(queryClearCross()).toBeNull();
      await userEvent.type(getTextbox(), 'hello');
      expect(queryClearCross()).toBeNull();
    });
  });

  it('passes id prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, id: 'someId' };
    render(<Autocomplete {...props} />);
    expect(screen.getByRole(getInputRole())).toHaveAttribute('id', 'someId');
  });

  it('passes disabled prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, disabled: true };
    render(<Autocomplete {...props} />);
    expect(screen.getByRole(getInputRole())).toBeDisabled();
  });

  it('passes alwaysShowMask prop to input', async () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, alwaysShowMask: true, mask: '(999) 999-9999' };
    render(<Autocomplete {...props} />);
    await userEvent.type(screen.getByRole(getInputRole()), '7999999999');
    expect(screen.getByRole(getInputRole())).toHaveValue('(799) 999-9999');
  });

  it('passes align prop to input', () => {
    const onValueChange = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, align: 'center' as AutocompleteProps['align'] };
    render(<Autocomplete {...props} />);
    expect(screen.getByRole(getInputRole())).toHaveStyle('textAlign: center');
  });

  it('passes onCopy prop to input', () => {
    const onCopy = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onCopy };
    render(<Autocomplete {...props} />);

    fireEvent.copy(screen.getByRole(getInputRole()));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  it('passes onCut prop to input', () => {
    const onCut = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onCut };
    render(<Autocomplete {...props} />);

    fireEvent.cut(screen.getByRole(getInputRole()));
    expect(onCut).toHaveBeenCalledTimes(1);
  });

  it('passes onInput prop to input', async () => {
    const onInput = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onInput };
    render(<Autocomplete {...props} />);

    await userEvent.type(screen.getByRole(getInputRole()), 'a');
    expect(onInput).toHaveBeenCalledTimes(1);
  });

  it('passes onKeyUp prop to input', async () => {
    const onKeyUp = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onKeyUp };
    render(<Autocomplete {...props} />);

    await userEvent.type(screen.getByRole(getInputRole()), 'a');
    expect(onKeyUp).toHaveBeenCalledTimes(1);
  });

  it('passes onPaste prop to input', async () => {
    const onPaste = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onPaste };
    render(<Autocomplete {...props} />);

    await userEvent.click(screen.getByRole(getInputRole()));
    await userEvent.paste('text');
    expect(onPaste).toHaveBeenCalledTimes(1);
  });

  it('passes onMouseEnter prop to input', () => {
    const onMouseEnter = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onMouseEnter };
    render(<Autocomplete {...props} />);

    fireEvent.mouseEnter(screen.getByTestId('Input__root'));
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  it('passes onMouseLeave prop to input', () => {
    const onMouseLeave = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onMouseLeave };
    render(<Autocomplete {...props} />);

    fireEvent.mouseLeave(screen.getByTestId('Input__root'));
    expect(onMouseLeave).toHaveBeenCalledTimes(1);
  });

  it('passes onMouseOver prop to input', () => {
    const onMouseOver = vi.fn();
    const onValueChange = () => undefined;
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onMouseOver };

    render(<Autocomplete {...props} />);
    fireEvent.mouseOver(screen.getByTestId('Input__root'));
    expect(onMouseOver).toHaveBeenCalledTimes(1);
  });

  it('handles onKeyDown prop', async () => {
    const onValueChange = () => undefined;
    const onKeyDown = vi.fn();
    const source: any[] = [];
    const props = { value: 'hello', onValueChange, source, onKeyDown };

    render(<Autocomplete {...props} />);
    await userEvent.type(screen.getByRole(getInputRole()), 'a');

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    const [event] = onKeyDown.mock.calls[0];
    expect(event.key).toBe('a');
  });

  it('should clear the value when an empty string passed', async () => {
    const Comp = () => {
      const [value, setValue] = useState('');

      return (
        <>
          <Autocomplete value={value} onValueChange={setValue} />
          <button onClick={() => setValue('')}>Clear</button>
        </>
      );
    };

    render(<Comp />);

    const input = screen.getByRole(getInputRole());
    expect(input).toHaveValue('');

    await userEvent.type(input, 'abc');
    expect(input).toHaveValue('abc');

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');

    await userEvent.type(input, 'a');
    expect(input).toHaveValue('a');
  });

  it('handle concurrent source requests', async () => {
    const items = Array.from({ length: 5 }).map((_, i) => String(i + 1));
    const onValueChange = vi.fn();
    const source = vi.fn(async (query: string) => {
      const diff = items.length - Number(query);
      await delay(Math.max(100, diff * 100));
      return items.slice(0, diff);
    });
    const props = { value: '1', onValueChange, source };
    render(<UncontrolledAutocomplete {...props} />);
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: '' } });
    items.forEach((_, i) => {
      fireEvent.change(screen.getByRole(getInputRole()), { target: { value: String(i) } });
    });
    await delay(500);
    const menuItems = screen.getByTestId('MenuItem__root');
    expect(menuItems).toBeInTheDocument();
    expect(menuItems).toHaveTextContent('1');
  });

  it('should disable default browser autofill', () => {
    const props = { value: '', source: [], onValueChange: () => '' };
    render(<Autocomplete {...props} />);
    expect(screen.getByRole(getInputRole())).toHaveAttribute('autocomplete', 'off');
  });

  it('passes props to input', async () => {
    const onKeyPress = vi.fn();
    const Comp = () => {
      const [value, setValue] = useState('hello');
      return (
        <>
          <Autocomplete value={value} onValueChange={setValue} onKeyPress={onKeyPress} />
        </>
      );
    };
    render(<Comp />);

    expect(screen.getByRole(getInputRole())).toHaveValue('hello');
    await userEvent.type(screen.getByRole(getInputRole()), ' world!');
    expect(onKeyPress).toHaveBeenCalledTimes(7);
    expect(screen.getByRole(getInputRole())).toHaveValue('hello world!');
  });

  it(`don't call listenFocusOutside method when where is no focus`, () => {
    const focusOutsideListener = vi.spyOn(listenFocusOutside, 'listen');
    const props = { value: '', source: [], onValueChange: () => '' };
    render(<Autocomplete {...props} />);

    clickOutside();

    expect(focusOutsideListener).not.toHaveBeenCalled();
  });

  describe('a11y', () => {
    setupAxeChecks({ exceptions: autocompleteA11yExceptions });
    it.each([true, false])(
      'should connect dropdown with input through aria-controls (enableDropdownsA11y=%s)',
      async (enabled) => {
        const Comp = () => {
          const [value, setValue] = useState('');

          return (
            <Autocomplete
              aria-label="Autocomplete"
              source={['one', 'oneone', 'oneoneone']}
              value={value}
              onValueChange={setValue}
            />
          );
        };
        renderWithReactUIFeatureFlags(<Comp />, { enableDropdownsA11y: enabled });

        const input = screen.getByRole(enabled ? 'combobox' : 'textbox');

        await userEvent.type(input, 'one');

        const menuId = enabled
          ? input.getAttribute('aria-controls')
          : input.closest('label')?.getAttribute('aria-controls');
        expect(menuId).toEqual(expect.stringContaining(AutocompleteIds.menu));
        await waitFor(() => {
          expect(document.getElementById(menuId as string)).toBeInTheDocument();
        });

        if (enabled) {
          expect(screen.getByRole('listbox')).toHaveAttribute('id', menuId);
        } else {
          expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        }
      },
    );

    it('sets accessible attributes on input, menu and items', async () => {
      const ariaLabel = 'aria-label';
      renderWithReactUIFeatureFlags(
        <Autocomplete
          aria-label={ariaLabel}
          source={() => Promise.resolve(['one', 'two'])}
          value="one"
          onValueChange={vi.fn()}
          getItemAriaLabel={(item) => `Label for ${item}`}
        />,
        { enableDropdownsA11y: true },
      );
      const input = screen.getByRole('combobox');

      expect(input).toHaveAttribute('aria-label', ariaLabel);
      expect(input).toHaveAttribute('role', 'combobox');
      expect(input).toHaveAttribute('aria-autocomplete', 'list');
      input.focus();
      await userEvent.keyboard('{ArrowDown}');

      const menu = await screen.findByRole('listbox');
      expect(menu).toBeInTheDocument();

      const options = screen.getAllByRole('option');
      expect(options).toHaveLength(2);
      expect(options[0]).toHaveTextContent('one');
      expect(options[1]).toHaveTextContent('two');
      expect(options[0]).toHaveAttribute('aria-selected', 'true');
      expect(options[0]).toHaveAttribute('aria-label', 'Label for one');
    });

    it('does not set combobox attributes without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <Autocomplete aria-label="Autocomplete" source={['one', 'two']} value="one" onValueChange={vi.fn()} />,
        {
          enableDropdownsA11y: false,
        },
      );
      const input = screen.getByRole('textbox');

      expect(input).not.toHaveAttribute('role');
      expect(input).not.toHaveAttribute('aria-autocomplete');
      expect(input).not.toHaveAttribute('aria-expanded');
      expect(input).not.toHaveAttribute('aria-activedescendant');
    });

    it.each([true, false])('passes user role to the input (enableDropdownsA11y=%s)', (enabled) => {
      const userRole = 'textbox';

      renderWithReactUIFeatureFlags(
        <Autocomplete
          aria-label="Autocomplete"
          role={userRole}
          source={['one', 'two']}
          value="one"
          onValueChange={vi.fn()}
        />,
        { enableDropdownsA11y: enabled },
      );

      expect(screen.getByRole('textbox')).toHaveAttribute('role', 'textbox');
    });

    it.each([true, false])(
      'manages selection in Menu via ArrowUp/ArrowDown, closes on Escape, and applies value on Enter (enableDropdownsA11y=%s)',
      async (enabled) => {
        const onValueChange = vi.fn();
        renderWithReactUIFeatureFlags(
          <UncontrolledAutocomplete aria-label="Autocomplete" source={['one', 'two']} onValueChange={onValueChange} />,
          { enableDropdownsA11y: enabled },
        );
        const input = screen.getByRole(enabled ? 'combobox' : 'textbox');

        input.focus();
        await userEvent.type(input, 'o');

        const menu = await screen.findByTestId(AutocompleteIds.menu);
        expect(menu).toBeInTheDocument();

        await userEvent.keyboard('{ArrowDown}');

        if (enabled) {
          expect(input).toHaveAttribute('aria-activedescendant');
        } else {
          expect(input).not.toHaveAttribute('aria-activedescendant');
        }

        await userEvent.keyboard('{Enter}');
        expect(onValueChange).toHaveBeenCalledWith('one');

        if (enabled) {
          expect(input).toHaveFocus();
        } else {
          await waitFor(() => {
            expect(document.body).toHaveFocus();
          });
        }

        await userEvent.type(input, 't');
        await userEvent.keyboard('{Escape}');
        expect(screen.queryByTestId(AutocompleteIds.menu)).not.toBeInTheDocument();
        expect(input).toHaveFocus();
      },
    );

    it('does not open menu when async source resolves after Escape', async () => {
      let resolveSource: ((items: string[]) => void) | undefined;
      const source = () =>
        new Promise<string[]>((resolve) => {
          resolveSource = resolve;
        });

      render(<UncontrolledAutocomplete aria-label="Autocomplete" source={source} onValueChange={vi.fn()} />);

      const input = screen.getByRole(getInputRole());
      await userEvent.type(input, 'o');
      await waitFor(() => expect(resolveSource).toBeDefined());

      await userEvent.keyboard('{Escape}');
      await act(async () => {
        resolveSource?.(['One']);
        await delay(0);
      });

      expect(screen.queryByTestId(AutocompleteIds.menu)).not.toBeInTheDocument();
      expect(screen.queryByText('One')).not.toBeInTheDocument();
    });

    it.each([true, false])(
      'sets aria-expanded on input when menu is opened and closed (enableDropdownsA11y=%s)',
      async (enabled) => {
        renderWithReactUIFeatureFlags(
          <UncontrolledAutocomplete aria-label="Autocomplete" source={['one', 'two']} onValueChange={vi.fn()} />,
          {
            enableDropdownsA11y: enabled,
          },
        );
        const input = screen.getByRole(enabled ? 'combobox' : 'textbox');

        if (enabled) {
          expect(input).toHaveAttribute('aria-expanded', 'false');
        } else {
          expect(input).not.toHaveAttribute('aria-expanded');
        }

        input.focus();
        await userEvent.type(input, 'o');
        expect(await screen.findByTestId(AutocompleteIds.menu)).toBeInTheDocument();

        if (enabled) {
          expect(input).toHaveAttribute('aria-expanded', 'true');
        } else {
          expect(input).not.toHaveAttribute('aria-expanded');
        }

        await userEvent.keyboard('{Escape}');
        expect(screen.queryByTestId(AutocompleteIds.menu)).not.toBeInTheDocument();

        if (enabled) {
          expect(input).toHaveAttribute('aria-expanded', 'false');
        } else {
          expect(input).not.toHaveAttribute('aria-expanded');
        }
      },
    );

    it('opens menu on ArrowDown and ArrowUp', async () => {
      renderWithReactUIFeatureFlags(
        <Autocomplete aria-label="Autocomplete" source={['one', 'two']} value="one" onValueChange={vi.fn()} />,
        {
          enableDropdownsA11y: true,
        },
      );
      const input = screen.getByRole('combobox');

      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(await screen.findByRole('listbox')).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

      await userEvent.keyboard('{ArrowUp}');
      expect(await screen.findByRole('listbox')).toBeInTheDocument();
    });

    it('does not open menu on ArrowDown and ArrowUp without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Autocomplete aria-label="Autocomplete" source={['one', 'two']} value="one" onValueChange={vi.fn()} />,
        {
          enableDropdownsA11y: false,
        },
      );
      const input = screen.getByRole('textbox');

      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(0);
      expect(screen.queryByTestId(AutocompleteIds.menu)).not.toBeInTheDocument();

      await userEvent.keyboard('{ArrowUp}');
      await delay(0);
      expect(screen.queryByTestId(AutocompleteIds.menu)).not.toBeInTheDocument();
    });
  });
});

describe('mobile Autocomplete', () => {
  const calcMatches = (query: string) => query === LIGHT_THEME.mobileMediaQuery;
  const oldMatchMedia = window.matchMedia;
  const matchMediaMock = vi.fn().mockImplementation((query) => {
    return {
      matches: calcMatches(query),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  });

  beforeEach(() => {
    window.matchMedia = matchMediaMock;
  });

  afterEach(() => {
    window.matchMedia = oldMatchMedia;
  });
  describe('a11y', () => {
    setupAxeChecks({ exceptions: autocompleteA11yExceptions });
    it.each([true, false])(
      'sets aria-expanded on mobile input when popup is opened (enableDropdownsA11y=%s)',
      async (enabled) => {
        renderWithReactUIFeatureFlags(
          <Autocomplete aria-label="Autocomplete" source={['one', 'two']} value="one" onValueChange={vi.fn()} />,
          {
            enableDropdownsA11y: enabled,
          },
        );

        await act(async () => {
          screen.getByRole(enabled ? 'combobox' : 'textbox').focus();
          await delay(0);
        });

        const mobileInput = within(screen.getByTestId(MobilePopupDataTids.container)).getByRole(
          enabled ? 'combobox' : 'textbox',
        );
        if (enabled) {
          expect(mobileInput).toHaveAttribute('aria-expanded', 'true');
        } else {
          expect(mobileInput).not.toHaveAttribute('aria-expanded');
        }
      },
    );
  });
});

type UncontrolledAutocompleteProps = Omit<AutocompleteProps, 'value'>;
class UncontrolledAutocomplete extends React.Component<UncontrolledAutocompleteProps> {
  public static defaultProps = Autocomplete.defaultProps;
  public state = {
    value: '',
  };

  public render() {
    return (
      <Autocomplete
        {...this.props}
        value={this.state.value}
        onValueChange={(value) => {
          this.setState({ value });
          if (this.props.onValueChange) {
            this.props.onValueChange(value);
          }
        }}
      />
    );
  }
}
