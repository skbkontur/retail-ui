import type { PopupMenuCaptionProps } from '@skbkontur/react-ui';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { MenuDataTids } from '../../../internal/Menu/index.js';
import { PopupDataTids } from '../../../internal/Popup/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { MenuItem, MenuItemDataTids } from '../../MenuItem/index.js';
import { TooltipMenuDataTids } from '../index.js';
import { TooltipMenu } from '../TooltipMenu.js';

describe('<TooltipMenu />', () => {
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  beforeEach(() => {
    window.scrollTo = vi.fn();
    consoleSpy.mockClear();
  });

  afterAll(() => {
    consoleSpy.mockRestore();
  });

  test('Render without crashes', () => {
    render(<TooltipMenu caption={<span />} />);

    expect(screen.getByTestId(TooltipMenuDataTids.root)).toBeInTheDocument();
  });

  test('should log a warning if caption is not passed', () => {
    // @ts-expect-error: `caption` prop is purposefully not provided.
    render(<TooltipMenu />);

    expect(consoleSpy).toHaveBeenCalledWith('Warning: Prop "caption" is required!!!');
  });

  test('Contains <Menu /> after clicking on caption', async () => {
    render(
      <TooltipMenu caption={<button id="captionForTest">Test</button>}>
        <MenuItem>First MenuItem</MenuItem>
      </TooltipMenu>,
    );

    expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));

    expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
  });

  test("Contains <MenuItem />'s after clicking on caption", async () => {
    render(
      <TooltipMenu caption={<button id="captionForTest">Test</button>}>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
      </TooltipMenu>,
    );

    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));

    expect(screen.queryAllByTestId(MenuItemDataTids.root)).toHaveLength(3);
  });

  test('Render without crashes if passed expected positions', () => {
    render(<TooltipMenu caption={<span />} positions={['top left', 'top right']} />);

    expect(screen.getByTestId(TooltipMenuDataTids.root)).toBeInTheDocument();
  });

  test('Click handler on menu item should be called before closing', async () => {
    let testText = 'Foo bar';
    render(
      <TooltipMenu caption={<button id="captionForTest">Test</button>}>
        <MenuItem
          onClick={() => {
            testText = 'Bar foo';
          }}
        >
          Test
        </MenuItem>
      </TooltipMenu>,
    );

    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));

    const menuItem = screen.getByTestId(MenuItemDataTids.root);
    expect(menuItem).toBeInTheDocument();

    await userEvent.click(menuItem);
    expect(testText).toBe('Bar foo');
  });

  it('accepts function as caption', async () => {
    const captionFunc = ({ toggleMenu }: PopupMenuCaptionProps) => {
      return (
        <button data-tid="caption-func" onClick={toggleMenu}>
          Caption
        </button>
      );
    };
    render(
      <TooltipMenu caption={captionFunc}>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
      </TooltipMenu>,
    );
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();

    await userEvent.click(screen.getByTestId('caption-func'));

    expect(screen.getAllByTestId(MenuItemDataTids.root)).toHaveLength(3);
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('sets value for aria-label attribute', () => {
      const ariaLabel = 'aria-label';
      render(<TooltipMenu aria-label={ariaLabel} caption={<button>test</button>} />);

      expect(screen.getByRole('button')).toHaveAttribute('aria-label', ariaLabel);
    });

    it('sets aria-haspopup="menu" on caption with enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(<TooltipMenu caption={<button>test</button>} />, {
        enableDropdownsA11y: true,
      });
      expect(screen.getByRole('button')).toHaveAttribute('aria-haspopup', 'menu');
    });

    it('sets no aria-haspopup on caption without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(<TooltipMenu caption={<button>test</button>} />, {
        enableDropdownsA11y: false,
      });
      expect(screen.getByRole('button')).not.toHaveAttribute('aria-haspopup');
    });

    it.each([
      ['ArrowDown', '{ArrowDown}', true, 'Item 1'],
      ['ArrowDown', '{ArrowDown}', false, 'Item 1'],
      ['ArrowUp', '{ArrowUp}', true, 'Item 3'],
      ['ArrowUp', '{ArrowUp}', false, 'Item 1'],
    ] as const)(
      'opens menu and activates the %s item when %s is pressed (enableDropdownsA11y=%s)',
      async (_arrowName, arrowKey, enabled, expectedItemText) => {
        renderWithReactUIFeatureFlags(
          <TooltipMenu caption={<button>test</button>}>
            <MenuItem id="item1">Item 1</MenuItem>
            <MenuItem id="item2">Item 2</MenuItem>
            <MenuItem id="item3">Item 3</MenuItem>
          </TooltipMenu>,
          { enableDropdownsA11y: enabled },
        );
        const button = screen.getByRole('button');

        button.focus();
        await userEvent.keyboard(arrowKey);

        expect(screen.getByText(expectedItemText).closest('[data-visual-state-hover]')).not.toBeNull();

        if (enabled) {
          const menu = screen.getByRole('menu');
          const activeDescendant = menu.getAttribute('aria-activedescendant');
          expect(activeDescendant).toBeTruthy();
          expect(document.getElementById(activeDescendant as string)).toHaveTextContent(expectedItemText);
        }
      },
    );
    it('passes id to caption', () => {
      render(<TooltipMenu id="test-id" caption={<button>test</button>} />);

      expect(screen.getByRole('button')).toHaveAttribute('id', 'test-id');
    });

    it.each([true, false])('passes popupMenuId and aria-controls (enableDropdownsA11y=%s)', async (enabled) => {
      renderWithReactUIFeatureFlags(
        <TooltipMenu popupMenuId="test-menu-id" caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </TooltipMenu>,
        { enableDropdownsA11y: enabled },
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-controls', 'test-menu-id');

      await userEvent.click(button);

      if (enabled) {
        expect(screen.getByRole('menu')).toHaveAttribute('id', 'test-menu-id');
      } else {
        expect(screen.getByTestId(MenuDataTids.root)).not.toHaveAttribute('id', 'test-menu-id');
        expect(screen.getByTestId(PopupDataTids.root)).toHaveAttribute('id', 'test-menu-id');
      }
    });

    it.each([true, false])('returns focus to caption on escape press (enableDropdownsA11y=%s)', async (enabled) => {
      renderWithReactUIFeatureFlags(
        <TooltipMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </TooltipMenu>,
        { enableDropdownsA11y: enabled },
      );

      const button = screen.getByRole('button');
      await userEvent.click(button);

      const menu = enabled ? screen.getByRole('menu') : screen.getByTestId(MenuDataTids.root);
      expect(menu).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
      expect(button).toHaveFocus();
    });
  });
});
