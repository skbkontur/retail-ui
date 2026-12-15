import { act, fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import debounce from 'lodash.debounce';
import React from 'react';

import { SizeControlContext } from '../../../lib/size/SizeControlContext.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { LIGHT_THEME_6_5, LIGHT_THEME_6_8 } from '../../../lib/theming/themes/LightTheme.js';
import { ButtonDataTids } from '../../Button/index.js';
import type { ButtonProps } from '../../Button/index.js';
import { ScrollContainerDataTids } from '../../ScrollContainer/ScrollContainer.js';
import { Switcher, SwitcherDataTids } from '../Switcher.js';
import type { SwitcherProps } from '../Switcher.js';
import { SwitcherItem } from '../SwitcherItem.js';

const warningMock = vi.hoisted(() => vi.fn());

vi.mock('warning', () => ({
  default: (...args: unknown[]) => warningMock(...args),
}));

describe('Switcher', () => {
  const switchDefaultRole = 'switch';

  const items = [
    {
      label: 'One',
      value: '111',
    },
    {
      label: 'Two',
      value: '222',
    },
    {
      label: 'Three',
      value: '333',
      buttonProps: {
        disabled: true,
      },
    },
    {
      label: 'Four',
      value: '444',
    },
  ];

  const Comp = (props: Partial<SwitcherProps> = {}) => {
    const [value, setValue] = React.useState<string>();
    return <Switcher items={items} value={value} onValueChange={setValue} {...props} />;
  };

  beforeEach(() => {
    warningMock.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it.each([undefined, 'hover', 'always', 'scroll', 'never'] as const)(
    'controls scrollbar visibility with showScrollBar=%s',
    async (showScrollBar) => {
      const { default: realDebounce } = await vi.importActual<{ default: typeof debounce }>('lodash.debounce');
      vi.useFakeTimers();
      vi.mocked(debounce).mockImplementationOnce(realDebounce);
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
      vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(300);
      render(
        <ThemeContext.Provider value={LIGHT_THEME_6_8}>
          <Switcher items={['One', 'Two']} width={100} showScrollBar={showScrollBar} />
        </ThemeContext.Provider>,
      );

      const thumb = screen.getByTestId('ScrollContainer__ScrollBar-x');
      expect(thumb).toHaveStyle({ opacity: showScrollBar === 'always' ? '1' : '0' });

      const viewport = screen.getByTestId(ScrollContainerDataTids.inner);
      viewport.scrollLeft = 20;
      fireEvent.scroll(viewport);
      expect(thumb).toHaveStyle({ opacity: showScrollBar === 'always' || showScrollBar === 'scroll' ? '1' : '0' });

      fireEvent.mouseMove(screen.getByTestId(ScrollContainerDataTids.root));
      expect(thumb).toHaveStyle({ opacity: showScrollBar === 'never' ? '0' : '1' });

      fireEvent.mouseLeave(screen.getByTestId(ScrollContainerDataTids.root));
      act(() => vi.advanceTimersByTime(500));
      expect(thumb).toHaveStyle({ opacity: showScrollBar === 'always' ? '1' : '0' });
    },
  );

  describe('size / SizeControlContext', () => {
    const getCaptionFontSize = () => getComputedStyle(screen.getByText('Caption')).fontSize;

    const renderCaption = (node: React.ReactElement) =>
      render(<ThemeContext.Provider value={LIGHT_THEME_6_8}>{node}</ThemeContext.Provider>);

    it('applies size from SizeControlContext', () => {
      const { unmount: unmountProp } = renderCaption(<Switcher caption="Caption" size="medium" items={['One']} />);
      const fromProp = getCaptionFontSize();
      unmountProp();

      const { unmount: unmountContext } = renderCaption(
        <SizeControlContext.Provider value={{ size: 'medium' }}>
          <Switcher caption="Caption" items={['One']} />
        </SizeControlContext.Provider>,
      );
      const fromContext = getCaptionFontSize();
      unmountContext();

      expect(fromContext).toBe(fromProp);
    });

    it('prefers explicit size prop over SizeControlContext', () => {
      const { unmount: unmountProp } = renderCaption(<Switcher caption="Caption" size="small" items={['One']} />);
      const fromPropOnly = getCaptionFontSize();
      unmountProp();

      const { unmount: unmountBoth } = renderCaption(
        <SizeControlContext.Provider value={{ size: 'large' }}>
          <Switcher caption="Caption" size="small" items={['One']} />
        </SizeControlContext.Provider>,
      );
      const withContextAndProp = getCaptionFontSize();
      unmountBoth();

      expect(withContextAndProp).toBe(fromPropOnly);
    });
  });

  it('sizes the root to content and scrolls inside a narrower parent', () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={['One', 'Two']} />
      </ThemeContext.Provider>,
    );

    const root = screen.getByTestId(SwitcherDataTids.root);
    const rootStyle = getComputedStyle(root);
    const wrapStyle = getComputedStyle(root.firstElementChild as HTMLElement);

    expect(rootStyle.display).toBe('flex');
    expect(rootStyle.width).toBe('fit-content');
    expect(rootStyle.maxWidth).toBe('100%');
    expect(wrapStyle.overflow).toBe('hidden');
    expect(getComputedStyle(screen.getByTestId(ScrollContainerDataTids.inner)).overflowX).toBe('auto');

    const { unmount } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_5}>
        <Switcher items={['One', 'Two']} />
      </ThemeContext.Provider>,
    );
    expect(getComputedStyle(screen.getAllByTestId(SwitcherDataTids.root)[1]).width).not.toBe('fit-content');
    unmount();
  });

  it('should render default Switcher', () => {
    const renderSwitcher = () => render(<Switcher items={['One', 'Two', 'Three']} />);
    expect(renderSwitcher).not.toThrow();
  });

  it('renders native buttons instead of Button in theme 6.8+', () => {
    const { container } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={['One', 'Two']} />
      </ThemeContext.Provider>,
    );

    expect(container.querySelectorAll(`[data-tid="${SwitcherDataTids.item}"]`)).toHaveLength(2);
    expect(container.querySelector(`[data-tid="${ButtonDataTids.root}"]`)).not.toBeInTheDocument();
  });

  it('forwards DOM buttonProps to the native item in theme 6.8+', () => {
    const onMouseDown = vi.fn();

    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher
          items={[
            {
              label: 'One',
              value: 'one',
              buttonProps: {
                autoFocus: true,
                name: 'segment',
                'aria-describedby': 'hint',
                onMouseDown,
                active: true,
                width: 80,
              },
            },
          ]}
        />
      </ThemeContext.Provider>,
    );

    const item = screen.getByRole(switchDefaultRole, { name: 'One' });
    expect(item).toHaveFocus();
    expect(item).toHaveAttribute('name', 'segment');
    expect(item).toHaveAttribute('aria-describedby', 'hint');
    expect(item).toHaveAttribute('type', 'button');
    expect(item).not.toHaveAttribute('active');
    expect(item).toHaveStyle({ width: '80px' });

    fireEvent.mouseDown(item);
    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(onMouseDown.mock.calls[0][0].defaultPrevented).toBe(true);
  });

  it('passes item props to renderItem and the native default item', () => {
    const icon = <span data-testid="switcher-icon" />;
    let renderedButtonProps: ButtonProps | undefined;
    let defaultItemType: unknown;

    const { container } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher
          items={[
            {
              label: 'One',
              value: 'one',
              'aria-label': 'Item label',
              buttonProps: {
                icon,
                disabled: true,
                width: 120,
                className: 'custom-item',
                'data-tid': 'CustomSwitcherItem',
              },
            },
          ]}
          renderItem={(_label, _value, buttonProps, renderDefault) => {
            renderedButtonProps = buttonProps;
            const defaultItem = renderDefault();
            if (React.isValidElement(defaultItem)) {
              defaultItemType = defaultItem.type;
            }
            return defaultItem;
          }}
        />
      </ThemeContext.Provider>,
    );

    const item = screen.getByRole('switch');
    expect(renderedButtonProps).toMatchObject({
      icon,
      disabled: true,
      width: 120,
      className: 'custom-item',
      'data-tid': 'CustomSwitcherItem',
    });
    expect(defaultItemType).toBe(SwitcherItem);
    expect(item.tagName).toBe('BUTTON');
    expect(item).toHaveClass('custom-item');
    expect(item).toHaveAttribute('data-tid', 'CustomSwitcherItem');
    expect(item).toHaveAttribute('aria-label', 'Item label');
    expect(item).toHaveStyle({ width: '120px' });
    expect(item).toBeDisabled();
    expect(container.querySelector('[data-testid="switcher-icon"]')).toBeInTheDocument();
  });

  it('hides dividers next to a selected item and keeps them on hover', async () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={['One', 'Two', 'Three', 'Four']} value="Four" />
      </ThemeContext.Provider>,
    );

    const item = (name: string) => screen.getByRole(switchDefaultRole, { name }).parentElement as HTMLElement;
    const one = item('One');
    const two = item('Two');
    const three = item('Three');

    const oneWithDivider = one.className;
    const twoWithDivider = two.className;

    expect(three.className).not.toBe(oneWithDivider);

    await userEvent.hover(screen.getByRole(switchDefaultRole, { name: 'Two' }));

    expect(one.className).toBe(oneWithDivider);
    expect(two.className).toBe(twoWithDivider);
    expect(three.className).not.toBe(oneWithDivider);
  });

  it('keeps dividers when hovering a disabled item', async () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher
          items={['One', { label: 'Two', value: 'Two', buttonProps: { disabled: true } }, 'Three']}
          value="Three"
        />
      </ThemeContext.Provider>,
    );

    const one = screen.getByRole(switchDefaultRole, { name: 'One' }).parentElement as HTMLElement;
    const disabledItem = screen.getByRole(switchDefaultRole, { name: 'Two' }).parentElement as HTMLElement;
    const withDivider = one.className;

    await userEvent.hover(disabledItem);

    expect(one.className).toBe(withDivider);
  });

  it('moves focus with arrows after clicking an item', async () => {
    const { container } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={['One', 'Two', 'Three']} value="One" />
      </ThemeContext.Provider>,
    );

    const buttons = screen.getAllByRole(switchDefaultRole);
    await userEvent.click(buttons[0]);

    expect(container.querySelector('input')).toHaveFocus();
    expect(getComputedStyle(buttons[0]).boxShadow).not.toContain('inset');

    await userEvent.keyboard('{ArrowRight}');

    expect(getComputedStyle(buttons[0]).boxShadow).not.toContain('inset');
    expect(getComputedStyle(buttons[1]).boxShadow).toContain('inset');
  });

  it('should select item', async () => {
    render(<Comp />);

    const buttons = screen.getAllByRole(switchDefaultRole);
    expect(buttons[1]).not.toBeChecked();

    await userEvent.click(buttons[1]);
    expect(buttons[1]).toBeChecked();
  });

  it('fades in the first selection and slides subsequent selections with the same timing', async () => {
    const { rerender } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Comp />
      </ThemeContext.Provider>,
    );

    const scroller = screen.getByTestId(SwitcherDataTids.items);
    const buttons = screen.getAllByRole(switchDefaultRole);
    const indicator = () => scroller.querySelector(':scope > span') as HTMLElement | null;

    buttons.forEach((button, index) => {
      Object.defineProperty(button.parentElement, 'offsetLeft', { configurable: true, get: () => index * 100 });
      Object.defineProperty(button.parentElement, 'offsetWidth', { configurable: true, get: () => 100 });
    });

    expect(indicator()).toBeNull();

    await userEvent.click(buttons[1]);

    expect(indicator()).toHaveStyle({ left: '100px', width: '100px' });
    expect(getComputedStyle(indicator()!).transition).toBe('none');
    const appearanceAnimation = getComputedStyle(indicator()!).animation;
    expect(appearanceAnimation).toContain('0.2s cubic-bezier(0.2, 0, 0, 1)');

    await userEvent.click(buttons[0]);

    expect(indicator()).toHaveStyle({ left: '0px', width: '100px' });
    expect(getComputedStyle(indicator()!).transition).toContain('0.2s cubic-bezier(0.2, 0, 0, 1)');
    expect(getComputedStyle(indicator()!).animation).not.toBe(appearanceAnimation);

    rerender(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Comp value={undefined} />
      </ThemeContext.Provider>,
    );
    expect(indicator()).toBeNull();

    rerender(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Comp value="222" />
      </ThemeContext.Provider>,
    );
    expect(indicator()).toHaveStyle({ left: '100px', width: '100px' });
    expect(getComputedStyle(indicator()!).transition).toBe('none');
    expect(getComputedStyle(indicator()!).animation).toBe(appearanceAnimation);
  });

  it('should select item if enter key is pressed and not buttonProps.disabled', async () => {
    render(<Comp />);
    const buttons = screen.getAllByRole(switchDefaultRole);

    expect(buttons[0]).not.toBeChecked();

    buttons[0].focus();
    await userEvent.keyboard('{enter}');

    expect(buttons[0]).toBeChecked();
  });

  it('should not select item if enter key is pressed and buttonProps.disabled', async () => {
    render(<Comp />);
    const buttons = screen.getAllByRole(switchDefaultRole);

    expect(buttons[2]).not.toBeChecked();

    buttons[2].focus();
    await userEvent.keyboard('{enter}');

    expect(buttons[2]).not.toBeChecked();
  });

  it('does not focus a disabled switcher', async () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <button>before</button>
        <Switcher disabled items={['One', 'Two']} value="One" />
        <button>after</button>
      </ThemeContext.Provider>,
    );

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'before' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
    expect(screen.getByRole(switchDefaultRole, { name: 'One' })).not.toHaveFocus();
  });

  it('keeps scroll containers out of the tab order', () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={['One', 'Two']} value="One" />
      </ThemeContext.Provider>,
    );

    const root = screen.getByTestId(SwitcherDataTids.root);
    const wrap = root.firstElementChild;
    const scroller = screen.getByTestId(ScrollContainerDataTids.inner);

    expect(wrap).toHaveAttribute('tabindex', '-1');
    expect(scroller).toHaveAttribute('tabindex', '-1');
  });

  it('should handle focus', () => {
    render(<Comp />);
    const buttons = screen.getAllByRole(switchDefaultRole);
    buttons[0].focus();
    expect(buttons[0]).toHaveFocus();
  });

  it('should handle blur', () => {
    render(<Comp />);
    const buttons = screen.getAllByRole(switchDefaultRole);
    buttons[0].focus();
    expect(buttons[0]).toHaveFocus();
    buttons[0].blur();
    expect(buttons[0]).not.toHaveFocus();
  });

  it('warns once per item and ignores buttonProps.use in theme 6.8+', () => {
    const itemsWithUse = [{ label: 'One', value: 'one', buttonProps: { use: 'danger' as const } }];
    let renderedButtonProps: ButtonProps | undefined;
    const renderItem = (
      _label: string,
      _value: string,
      buttonProps: ButtonProps,
      renderDefault: () => React.ReactNode,
    ) => {
      renderedButtonProps = buttonProps;
      return renderDefault();
    };

    const { rerender } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={itemsWithUse} renderItem={renderItem} />
      </ThemeContext.Provider>,
    );

    rerender(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={itemsWithUse} renderItem={renderItem} />
      </ThemeContext.Provider>,
    );

    expect(renderedButtonProps?.use).toBeUndefined();
    expect(
      warningMock.mock.calls.filter(([condition, message]) => {
        return (
          condition === false &&
          message === '[Switcher]: Button `use` variants are not supported on Switcher items in theme 6.8+.'
        );
      }),
    ).toHaveLength(1);
  });

  it('applies buttonProps.use without warning in older themes', () => {
    let renderedButtonProps: ButtonProps | undefined;

    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_5}>
        <Switcher
          items={[{ label: 'One', value: 'one', buttonProps: { use: 'danger' } }]}
          renderItem={(_label, _value, buttonProps, renderDefault) => {
            renderedButtonProps = buttonProps;
            return renderDefault();
          }}
        />
      </ThemeContext.Provider>,
    );

    expect(renderedButtonProps?.use).toBe('danger');
    expect(screen.getByRole('switch').closest(`[data-tid="${ButtonDataTids.root}"]`)).toBeInTheDocument();
    expect(
      warningMock.mock.calls.some(([condition, message]) => {
        return condition === false && String(message).startsWith('[Switcher]');
      }),
    ).toBe(false);
  });

  it('scrolls the selected item into view when value changes', () => {
    const overflowItems = ['Day', 'Month', 'Year', 'Five years', 'Decade', 'Century'];
    const { rerender } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={overflowItems} value="Day" width={320} />
      </ThemeContext.Provider>,
    );

    const buttons = screen.getAllByRole('switch');
    const lastItem = buttons[buttons.length - 1].parentElement as HTMLElement;
    const scroller = screen.getByTestId(ScrollContainerDataTids.inner);

    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, get: () => 500 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, get: () => 200 });
    Object.defineProperty(lastItem, 'offsetLeft', { configurable: true, get: () => 400 });
    Object.defineProperty(lastItem, 'offsetWidth', { configurable: true, get: () => 100 });

    let scrollLeft = 0;
    Object.defineProperty(scroller, 'scrollLeft', {
      configurable: true,
      get: () => scrollLeft,
      set: (value: number) => {
        scrollLeft = value;
      },
    });

    rerender(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={overflowItems} value="Century" width={320} />
      </ThemeContext.Provider>,
    );

    expect(scrollLeft).toBe(304);
  });

  it('scrolls the focused item into view when moving with arrows', async () => {
    const overflowItems = ['Day', 'Month', 'Year', 'Five years', 'Decade', 'Century'];
    const { container } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={overflowItems} value="Day" width={320} />
      </ThemeContext.Provider>,
    );

    const buttons = screen.getAllByRole('switch');
    const focusedItem = buttons[1].parentElement as HTMLElement;
    const scroller = screen.getByTestId(ScrollContainerDataTids.inner);

    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, get: () => 500 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, get: () => 200 });
    Object.defineProperty(focusedItem, 'offsetLeft', { configurable: true, get: () => 300 });
    Object.defineProperty(focusedItem, 'offsetWidth', { configurable: true, get: () => 100 });

    let scrollLeft = 0;
    Object.defineProperty(scroller, 'scrollLeft', {
      configurable: true,
      get: () => scrollLeft,
      set: (value: number) => {
        scrollLeft = value;
      },
    });

    const input = container.querySelector('input') as HTMLInputElement;
    act(() => {
      input.focus();
    });
    await userEvent.keyboard('{ArrowRight}');

    expect(scrollLeft).toBe(204);
  });

  it('refreshes the scrollbar on container resize without a selected item and disconnects on unmount', () => {
    let onResize = () => {};
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          onResize = callback;
        }
        observe = observe;
        unobserve = vi.fn();
        disconnect = disconnect;
      },
    );

    const { unmount } = render(
      <ThemeContext.Provider value={LIGHT_THEME_6_8}>
        <Switcher items={['One', 'Two']} width="100%" showScrollBar="always" />
      </ThemeContext.Provider>,
    );
    const viewport = screen.getByTestId(ScrollContainerDataTids.inner);
    expect(observe).toHaveBeenCalledWith(viewport);
    expect(observe).toHaveBeenCalledWith(screen.getByTestId(SwitcherDataTids.items));

    let viewportWidth = 100;
    Object.defineProperty(viewport, 'offsetWidth', { configurable: true, get: () => viewportWidth });
    Object.defineProperty(viewport, 'scrollWidth', { configurable: true, get: () => 300 });
    act(onResize);
    expect(screen.getByTestId('ScrollContainer__ScrollBar-x')).toHaveStyle({ opacity: '1' });
    expect(screen.queryByTestId('ScrollContainer__ScrollBar-y')).not.toBeInTheDocument();

    viewportWidth = 300;
    act(onResize);
    expect(screen.queryByTestId('ScrollContainer__ScrollBar-x')).not.toBeInTheDocument();

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('does not add a ScrollContainer in older themes', () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME_6_5}>
        <Switcher items={['One', 'Two']} width={100} />
      </ThemeContext.Provider>,
    );
    expect(screen.queryByTestId(ScrollContainerDataTids.root)).not.toBeInTheDocument();
  });

  describe('a11y', () => {
    it('has correct default role', () => {
      render(<Switcher items={['One']} />);

      expect(screen.getByRole(switchDefaultRole)).toBeInTheDocument();
    });

    it('passes correct value to `role` attribute', () => {
      const role = 'link';
      render(<Switcher items={['One']} role={role} />);

      expect(screen.getByRole(role)).toBeInTheDocument();
    });

    it('sets value for aria-label attribute', () => {
      const firstAriaLabel = 'one';
      const secondAriaLabel = 'two';
      render(
        <Switcher
          items={[
            { label: 'One', value: 'One', 'aria-label': firstAriaLabel },
            { label: 'Two', value: 'Two', 'aria-label': secondAriaLabel },
          ]}
        />,
      );

      expect(screen.getAllByRole('switch')[0]).toHaveAttribute('aria-label', firstAriaLabel);
      expect(screen.getAllByRole('switch')[1]).toHaveAttribute('aria-label', secondAriaLabel);
    });
  });
});
