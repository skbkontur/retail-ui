import type { PopupMenuCaptionProps } from '@skbkontur/react-ui';
import { act, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { MenuDataTids } from '../../../internal/Menu/index.js';
import { PopupDataTids } from '../../../internal/Popup/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { delay } from '../../../lib/utils.js';
import { MenuItem, MenuItemDataTids } from '../../MenuItem/index.js';
import { DropdownMenu } from '../DropdownMenu.js';

describe('<DropdownMenu />', () => {
  const captionDatatid = 'captionForTest';
  const caption = <button data-tid={captionDatatid}>Test</button>;
  const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

  beforeEach(() => {
    window.scrollTo = vi.fn();
    consoleSpy.mockClear();
  });

  afterAll(() => {
    consoleSpy.mockRestore();
  });

  it('Render without crashes', () => {
    const renderDropdownMenu = () => render(<DropdownMenu caption={caption} />);
    expect(renderDropdownMenu).not.toThrow();
  });

  it('has id attribute', () => {
    const dropdownMenuId = 'dropdownMenuId';
    const result = render(<DropdownMenu id={dropdownMenuId} caption={caption} />);
    expect(result.container.querySelector(`button#${dropdownMenuId}`)).not.toBeNull();
  });

  it('should log a warning if caption is not passed', () => {
    render(<DropdownMenu caption={undefined} />);
    expect(consoleSpy).toHaveBeenCalledWith('Warning: Prop "caption" is required!!!');
  });

  it('Contains <Menu /> after clicking on caption', async () => {
    render(
      <DropdownMenu caption={caption}>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );
    expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId(captionDatatid));

    expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
  });

  it("Contains <MenuItem />'s after clicking on caption", async () => {
    render(
      <DropdownMenu caption={caption}>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();

    await userEvent.click(screen.getByTestId(captionDatatid));

    expect(screen.getAllByTestId(MenuItemDataTids.root)).toHaveLength(3);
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
      <DropdownMenu caption={captionFunc}>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();

    await userEvent.click(screen.getByTestId('caption-func'));

    expect(screen.getAllByTestId(MenuItemDataTids.root)).toHaveLength(3);
  });

  it('Click handler on menu item should be called before closing', async () => {
    const onClick = vi.fn();

    render(
      <DropdownMenu caption={caption}>
        <MenuItem onClick={onClick}>Test</MenuItem>
      </DropdownMenu>,
    );
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
    await userEvent.click(screen.getByTestId(captionDatatid));

    expect(screen.getByTestId(MenuItemDataTids.root)).toBeInTheDocument();
    await userEvent.click(screen.getByTestId(MenuItemDataTids.root));
    expect(onClick).toHaveBeenCalled();
  });

  it('Fire onOpen and onClose when open and close dropdown', async () => {
    const onOpen = vi.fn();
    const onClose = vi.fn();
    render(
      <DropdownMenu caption={caption} onOpen={onOpen} onClose={onClose}>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );

    // open
    await userEvent.click(screen.getByTestId(captionDatatid));
    expect(onOpen.mock.calls).toHaveLength(1);

    // close
    await userEvent.click(screen.getByTestId(MenuItemDataTids.root));
    expect(onClose.mock.calls).toHaveLength(1);
  });

  it('Renders header', async () => {
    const testHeader = 'testHeader';
    render(
      <DropdownMenu caption={caption} header={<div data-tid={testHeader}>Test header</div>}>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );

    await userEvent.click(screen.getByTestId(captionDatatid));
    expect(screen.getByTestId(testHeader)).toBeInTheDocument();
  });

  it('Renders footer', async () => {
    const testFooter = 'testFooter';
    render(
      <DropdownMenu caption={caption} footer={<div data-tid={testFooter}>Test header</div>}>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );

    await userEvent.click(screen.getByTestId(captionDatatid));

    expect(screen.getByTestId(testFooter)).toBeInTheDocument();
  });

  it('Public method open() works', () => {
    const dropdownMenuRef = React.createRef<DropdownMenu>();

    render(
      <DropdownMenu caption={caption} ref={dropdownMenuRef}>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );
    act(() => {
      dropdownMenuRef.current?.open();
    });
    expect(screen.getByTestId(MenuItemDataTids.root)).toBeInTheDocument();
  });

  it('Public method close() works', async () => {
    const dropdownMenuRef = React.createRef<DropdownMenu>();

    render(
      <DropdownMenu caption={caption} ref={dropdownMenuRef}>
        <MenuItem>Test</MenuItem>
      </DropdownMenu>,
    );
    await userEvent.click(screen.getByTestId(captionDatatid));

    act(() => {
      dropdownMenuRef.current?.close();
    });
    expect(screen.queryByTestId(MenuItemDataTids.root)).not.toBeInTheDocument();
  });

  it.each([false, true])(
    'prop `popupMenuId` sets an `id` for root of the popup (enableDropdownsA11y=%s)',
    async (enabled) => {
      const menuId = 'menu';
      renderWithReactUIFeatureFlags(
        <DropdownMenu caption={<button>test</button>} popupMenuId={menuId}>
          <p>test</p>
        </DropdownMenu>,
        { enableDropdownsA11y: enabled },
      );
      await userEvent.click(screen.getByRole('button'));

      const menu = enabled ? screen.getByTestId(MenuDataTids.root) : screen.getByTestId(PopupDataTids.root);
      expect(menu).toHaveAttribute('id', menuId);
    },
  );

  describe('a11y', () => {
    setupAxeChecks();
    it('passes id and aria-label to PopupMenu', () => {
      render(
        <DropdownMenu id="testId" aria-label="testLabel" caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </DropdownMenu>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('id', 'testId');
      expect(button).toHaveAttribute('aria-label', 'testLabel');
    });

    it('sets aria-controls and aria-expanded on caption', async () => {
      render(
        <DropdownMenu popupMenuId="test-menu-id" caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </DropdownMenu>,
      );

      const caption = screen.getByRole('button', { name: 'test' });

      expect(caption).toHaveAttribute('aria-expanded', 'false');
      expect(caption).toHaveAttribute('aria-controls', 'test-menu-id');

      await userEvent.click(caption);

      expect(caption).toHaveAttribute('aria-expanded', 'true');
    });

    it.each([true, false])('aria-haspopup on caption (enableDropdownsA11y=%s)', (enabled) => {
      renderWithReactUIFeatureFlags(
        <DropdownMenu popupMenuId="test-menu-id" caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </DropdownMenu>,
        { enableDropdownsA11y: enabled },
      );

      const button = screen.getByRole('button', { name: 'test' });

      if (enabled) {
        expect(button).toHaveAttribute('aria-haspopup', 'menu');
      } else {
        expect(button).not.toHaveAttribute('aria-haspopup');
      }
    });

    it.each([true, false])('id and role on Menu (enableDropdownsA11y=%s)', async (enabled) => {
      renderWithReactUIFeatureFlags(
        <DropdownMenu popupMenuId="test-menu-id" caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </DropdownMenu>,
        { enableDropdownsA11y: enabled },
      );

      await userEvent.click(screen.getByRole('button', { name: 'test' }));

      const menu = screen.getByTestId(MenuDataTids.root);

      if (enabled) {
        expect(menu).toHaveAttribute('role', 'menu');
        expect(menu).toHaveAttribute('id', 'test-menu-id');
      } else {
        expect(menu).not.toHaveAttribute('role');
        expect(menu).not.toHaveAttribute('id', 'test-menu-id');
        expect(screen.getByTestId(PopupDataTids.root)).toHaveAttribute('id', 'test-menu-id');
      }
    });

    it('moves focus to Menu on open', async () => {
      render(
        <DropdownMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </DropdownMenu>,
      );

      await userEvent.click(screen.getByRole('button', { name: 'test' }));

      expect(screen.getByTestId(MenuDataTids.root)).toHaveFocus();
    });

    it('returns focus to caption on Escape', async () => {
      render(
        <DropdownMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </DropdownMenu>,
      );

      const caption = screen.getByRole('button', { name: 'test' });
      await userEvent.click(caption);

      expect(screen.getByTestId(MenuDataTids.root)).toHaveFocus();

      await userEvent.keyboard('{Escape}');

      expect(caption).toHaveFocus();
      expect(screen.queryByTestId(MenuDataTids.root)).not.toBeInTheDocument();
    });

    it.each([
      ['ArrowDown', '{ArrowDown}', 'Item 1'],
      ['ArrowUp', '{ArrowUp}', 'Item 3'],
    ] as const)(
      'opens menu and activates the %s item when %s is pressed',
      async (_arrowName, arrowKey, expectedItemText) => {
        renderWithReactUIFeatureFlags(
          <DropdownMenu caption={<button>test</button>}>
            <MenuItem id="item1">Item 1</MenuItem>
            <MenuItem id="item2">Item 2</MenuItem>
            <MenuItem id="item3">Item 3</MenuItem>
          </DropdownMenu>,
          { enableDropdownsA11y: true },
        );
        const button = screen.getByRole('button');

        button.focus();
        await userEvent.keyboard(arrowKey);

        const menu = screen.getByRole('menu');
        const activeDescendant = menu.getAttribute('aria-activedescendant');
        expect(activeDescendant).toBeTruthy();
        const activeItem = document.getElementById(activeDescendant as string);
        expect(activeItem).toHaveTextContent(expectedItemText);
      },
    );

    it('highlights the first item on ArrowUp without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <DropdownMenu caption={<button>test</button>}>
          <MenuItem id="item1">Item 1</MenuItem>
          <MenuItem id="item2">Item 2</MenuItem>
          <MenuItem id="item3">Item 3</MenuItem>
        </DropdownMenu>,
        { enableDropdownsA11y: false },
      );
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('{ArrowUp}');

      expect(screen.getByText('Item 1').closest('[data-visual-state-hover]')).not.toBeNull();
    });
  });

  describe('with not selectable menu item', () => {
    beforeEach(() =>
      render(
        <DropdownMenu caption={caption}>
          <MenuItem>one</MenuItem>
          <MenuItem data-tid={'menuItem2'} isNotSelectable>
            two
          </MenuItem>
          <MenuItem data-tid={'menuItem3'}>three</MenuItem>
        </DropdownMenu>,
      ),
    );
    it("doesn't highlight a not selectable MenuItem", async () => {
      await userEvent.click(screen.getByTestId(captionDatatid));
      await userEvent.keyboard('{arrowdown}');
      await userEvent.keyboard('{arrowdown}');
      await delay(0);
      expect(screen.getByTestId('menuItem2')).not.toHaveAttribute('data-visual-state-hover');
      expect(screen.getByTestId('menuItem3')).toHaveAttribute('data-visual-state-hover');
    });

    it("doesn't click on a not selectable MenuItem", async () => {
      await userEvent.click(screen.getByTestId(captionDatatid));
      await userEvent.click(screen.getByTestId('menuItem2'));
      await delay(0);
      expect(screen.getByTestId(MenuDataTids.root)).toBeInTheDocument();
    });
  });
});
