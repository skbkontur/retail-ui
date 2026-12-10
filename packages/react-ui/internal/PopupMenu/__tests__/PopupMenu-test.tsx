import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { MenuItem } from '../../../components/MenuItem/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { MenuDataTids } from '../../Menu/index.js';
import { PopupIds } from '../../Popup/index.js';
import { PopupMenu } from '../PopupMenu.js';
import type { PopupMenuCaptionProps } from '../PopupMenu.js';

describe('PopupMenu', () => {
  it('should open menu on caption click', async () => {
    const captionContent = 'caption content';
    const menuItemContent = 'menu item content';

    render(
      <PopupMenu
        caption={<button>{captionContent}</button>}
        positions={['bottom left', 'bottom right', 'top left', 'top right']}
      >
        <MenuItem>{menuItemContent}</MenuItem>
      </PopupMenu>,
    );

    // When the menu is closed we should not see its contents
    const menuItem = screen.queryByText(menuItemContent);
    expect(menuItem).not.toBeInTheDocument();

    // The menu should open on caption click
    const button = screen.getByRole('button', { name: captionContent });
    await userEvent.click(button);

    // Now the contents of the menu should be visible
    const visibleMenuItem = screen.queryByText(menuItemContent);
    expect(visibleMenuItem).toBeInTheDocument();
  });

  it.each([true, false])(
    'prefers aria-label and aria-labelledby from the caption element (enableDropdownsA11y=%s)',
    (enabled) => {
      const popupMenu = (
        <PopupMenu
          aria-label="popup-label"
          aria-labelledby="popup-labelledby"
          caption={
            <button aria-label="caption-label" aria-labelledby="caption-labelledby">
              caption content
            </button>
          }
        >
          <MenuItem>menu item content</MenuItem>
        </PopupMenu>
      );

      renderWithReactUIFeatureFlags(popupMenu, { enableDropdownsA11y: enabled });

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'caption-label');
      expect(button).toHaveAttribute('aria-labelledby', 'caption-labelledby');
    },
  );

  it('uses PopupMenu aria-label and aria-labelledby when caption has none', () => {
    render(
      <PopupMenu aria-label="popup-label" aria-labelledby="popup-labelledby" caption={<button>caption content</button>}>
        <MenuItem>menu item content</MenuItem>
      </PopupMenu>,
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'popup-label');
    expect(button).toHaveAttribute('aria-labelledby', 'popup-labelledby');
  });

  it('should accept function as the caption', async () => {
    const captionContent = 'caption content';
    const menuItemContent = 'menu item content';

    const Caption = (captionProps: PopupMenuCaptionProps) => {
      return <button onClick={() => captionProps.openMenu(true)}>{captionContent}</button>;
    };

    render(
      <PopupMenu caption={Caption} positions={['bottom left', 'bottom right', 'top left', 'top right']}>
        <MenuItem>{menuItemContent}</MenuItem>
      </PopupMenu>,
    );

    // When the menu is closed we should not see its contents
    const menuItem = screen.queryByText(menuItemContent);
    expect(menuItem).not.toBeInTheDocument();

    // The menu should open on caption click
    const button = screen.getByRole('button', { name: captionContent });
    await userEvent.click(button);

    // Now the contents of the menu should be visible
    const visibleMenuItem = screen.queryByText(menuItemContent);
    expect(visibleMenuItem).toBeInTheDocument();
  });

  it('should call `onOpen` callback after opening of the menu', async () => {
    const onOpenCallback = vi.fn();
    const captionContent = 'caption content';
    const outsideButtonContent = 'outside button content';

    render(
      <>
        <PopupMenu caption={<button>{captionContent}</button>} onOpen={onOpenCallback} />
        <button>{outsideButtonContent}</button>
      </>,
    );

    // Before we open menu the `onOpenCallback` should not be called
    expect(onOpenCallback).toHaveBeenCalledTimes(0);

    const button = screen.getByRole('button', { name: captionContent });
    await userEvent.click(button);
    // After we open menu the `onOpenCallback` should be called once
    expect(onOpenCallback).toHaveBeenCalledTimes(1);

    const outsideButton = screen.getByRole('button', { name: outsideButtonContent });
    await userEvent.click(outsideButton);
    // After we close menu the `onOpenCallback` should still be called once
    expect(onOpenCallback).toHaveBeenCalledTimes(1);
  });

  it('should call `onClose` callback after closing of the menu', async () => {
    const onCloseCallback = vi.fn();
    const captionContent = 'caption content';
    const outsideButtonContent = 'outside button content';

    render(
      <>
        <PopupMenu caption={<button>{captionContent}</button>} onClose={onCloseCallback} />
        <button>{outsideButtonContent}</button>
      </>,
    );

    // Before we open menu the `onCloseCallback` should not be called
    expect(onCloseCallback).toHaveBeenCalledTimes(0);

    const button = screen.getByRole('button', { name: captionContent });
    await userEvent.click(button);
    // After we open menu the `onCloseCallback` should still not be called
    expect(onCloseCallback).toHaveBeenCalledTimes(0);

    const outsideButton = screen.getByRole('button', { name: outsideButtonContent });
    await userEvent.click(outsideButton);
    // After we close menu the `onCloseCallback` should be called once
    expect(onCloseCallback).toHaveBeenCalledTimes(1);
  });

  describe('a11y', () => {
    setupAxeChecks({
      exceptions: [
        {
          reason: 'With enableDropdownsA11y=false, aria-controls remains on a closed menu.',
          rule: 'aria-valid-attr-value',
          html: /^<button(?![^>]*aria-haspopup)[^>]*aria-controls="Popup__root/,
        },
      ],
    });
    it('sets accessible attributes on caption and menu', async () => {
      const ariaLabel = 'aria-label';
      const captionId = 'captionId';
      const popupMenuId = 'popupMenuId';

      renderWithReactUIFeatureFlags(
        <PopupMenu aria-label={ariaLabel} id={captionId} popupMenuId={popupMenuId} caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: true },
      );

      const button = screen.getByRole('button');

      expect(button).toHaveAttribute('id', captionId);
      expect(button).toHaveAttribute('aria-haspopup', 'menu');
      expect(button).toHaveAttribute('aria-label', ariaLabel);
      expect(button).toHaveAttribute('aria-controls', popupMenuId);

      await userEvent.click(button);

      const menu = screen.getByRole('menu');
      expect(menu).toHaveAttribute('id', popupMenuId);
      expect(menu).toHaveAttribute('aria-labelledby', captionId);
    });

    it('uses generated ids for caption and menu when popupMenuId is not passed', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: true },
      );

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-controls', expect.stringContaining(PopupIds.root));

      const menu = screen.getByRole('menu');
      expect(menu).toHaveAttribute('id', button.getAttribute('aria-controls'));
      expect(menu).toHaveAttribute('aria-labelledby', button.getAttribute('id'));
    });

    it('does not generate caption id without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: false },
      );

      const button = screen.getByRole('button');
      await userEvent.click(button);

      const controls = button.getAttribute('aria-controls') as string;
      expect(button).not.toHaveAttribute('id');
      expect(screen.getByTestId(MenuDataTids.root)).not.toHaveAttribute('id', controls);
    });

    it('does not set menu role and related attributes without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu popupMenuId="popupMenuId" caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: false },
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-controls', 'popupMenuId');
      expect(button).not.toHaveAttribute('aria-haspopup');

      await userEvent.click(button);

      const menu = screen.getByTestId(MenuDataTids.root);
      expect(menu).not.toHaveAttribute('role');
      expect(menu).not.toHaveAttribute('aria-labelledby');
    });

    it('should change value of aria-expanded when opening and closing', async () => {
      render(<PopupMenu caption={<button>test</button>} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('should close menu and move focus to caption on Escape', async () => {
      render(
        <PopupMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
      );
      const button = screen.getByRole('button', { name: 'test' });
      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-expanded', 'true');

      await userEvent.keyboard('{Escape}');

      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(button).toHaveFocus();
    });

    it('should move focus inside menu on open', async () => {
      render(
        <PopupMenu caption={<button>test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
      );
      const button = screen.getByRole('button', { name: 'test' });
      await userEvent.click(button);

      const menu = screen.getByTestId(MenuDataTids.root);
      expect(menu.contains(document.activeElement)).toBe(true);
    });

    it('should apply a11y attributes and make focusable if caption is a primitive', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption="Primitive Caption">
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: true },
      );

      const caption = screen.getByText('Primitive Caption');

      expect(caption).toHaveAttribute('role', 'button');
      expect(caption).toHaveAttribute('tabindex', '0');
      expect(caption).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(caption);

      expect(caption).toHaveAttribute('aria-expanded', 'true');
    });

    it.each([
      ['Enter', '{Enter}'],
      ['Space', ' '],
    ] as const)('opens menu with %s when function caption returns a primitive', async (_keyName, key) => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption={() => 'Primitive Caption'}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: true },
      );

      const caption = screen.getByRole('button', { name: 'Primitive Caption' });
      caption.focus();
      await userEvent.keyboard(key);

      expect(caption).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText('Item')).toBeInTheDocument();
    });

    it.each([
      ['Enter', '{Enter}'],
      ['Space', ' '],
    ] as const)(
      'does not make a function caption focusable without enableDropdownsA11y (%s)',
      async (_keyName, key) => {
        renderWithReactUIFeatureFlags(
          <PopupMenu caption={() => 'Primitive Caption'}>
            <MenuItem>Item</MenuItem>
          </PopupMenu>,
          { enableDropdownsA11y: false },
        );

        const caption = screen.getByText('Primitive Caption');

        expect(caption).not.toHaveAttribute('role');
        expect(caption).not.toHaveAttribute('tabindex');

        await userEvent.keyboard(key);
        expect(screen.queryByText('Item')).not.toBeInTheDocument();
      },
    );

    it('does not apply a11y attributes if caption is a primitive without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption="Primitive Caption">
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: false },
      );

      const caption = screen.getByText('Primitive Caption');

      expect(caption).not.toHaveAttribute('role');
      expect(caption).not.toHaveAttribute('tabindex');
      expect(caption).not.toHaveAttribute('aria-expanded');

      await userEvent.click(caption);

      expect(caption).not.toHaveAttribute('aria-expanded');
    });

    it('preserves user-provided id on the caption element and passes it to menu', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption={<button id="custom-caption-id">test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: true },
      );

      const button = screen.getByRole('button');

      expect(button).toHaveAttribute('id', 'custom-caption-id');

      await userEvent.click(button);

      const menu = screen.getByRole('menu');
      expect(menu).toHaveAttribute('aria-labelledby', 'custom-caption-id');
    });

    it('does not preserve user-provided id without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption={<button id="custom-caption-id">test</button>}>
          <MenuItem>Item</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: false },
      );

      const button = screen.getByRole('button');
      expect(button).not.toHaveAttribute('id');

      await userEvent.click(button);

      expect(screen.getByTestId(MenuDataTids.root)).not.toHaveAttribute('aria-labelledby');
    });

    it.each([
      ['ArrowDown', '{ArrowDown}', 'Item 1'],
      ['ArrowUp', '{ArrowUp}', 'Item 3'],
    ] as const)(
      'opens menu and activates the %s item when %s is pressed',
      async (_arrowName, arrowKey, expectedItemText) => {
        renderWithReactUIFeatureFlags(
          <PopupMenu caption={<button>test</button>}>
            <MenuItem id="item1">Item 1</MenuItem>
            <MenuItem id="item2">Item 2</MenuItem>
            <MenuItem id="item3">Item 3</MenuItem>
          </PopupMenu>,
          { enableDropdownsA11y: true },
        );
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

    it('highlights the first item on ArrowUp without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <PopupMenu caption={<button>test</button>}>
          <MenuItem id="item1">Item 1</MenuItem>
          <MenuItem id="item2">Item 2</MenuItem>
          <MenuItem id="item3">Item 3</MenuItem>
        </PopupMenu>,
        { enableDropdownsA11y: false },
      );
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('{ArrowUp}');

      const menu = screen.getByTestId(MenuDataTids.root);
      expect(menu).toHaveFocus();
      expect(menu).not.toHaveAttribute('aria-activedescendant');
      expect(screen.getByText('Item 1').closest('[data-visual-state-hover]')).not.toBeNull();
    });
  });
});
