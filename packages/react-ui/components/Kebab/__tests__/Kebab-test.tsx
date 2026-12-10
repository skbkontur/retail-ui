import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { PopupDataTids, PopupIds } from '../../../internal/Popup/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { delay } from '../../../lib/utils.js';
import { MenuItem } from '../../MenuItem/index.js';
import { Kebab, KebabDataTids } from '../Kebab.js';

describe('Kebab', () => {
  it.each([false, true])(
    'prop `popupMenuId` sets an `id` for root of the popup (enableDropdownsA11y=%s)',
    async (enabled) => {
      const menuId = 'menu';
      renderWithReactUIFeatureFlags(
        <Kebab popupMenuId={menuId}>
          <p>test</p>
        </Kebab>,
        { enableDropdownsA11y: enabled },
      );
      await userEvent.click(screen.getByTestId(KebabDataTids.caption));

      const menu = enabled ? screen.getByRole('menu') : screen.getByTestId(PopupDataTids.root);
      expect(menu).toHaveAttribute('id', menuId);
    },
  );

  it('has id attribute', () => {
    const kebabId = 'kebabId';
    const result = render(<Kebab id={kebabId} />);
    expect(result.container.querySelector(`#${kebabId}[role="button"]`)).not.toBeNull();
  });

  it('should focus by pressing tab', async () => {
    render(<Kebab />);
    await userEvent.tab();

    const kebab = screen.getByTestId(KebabDataTids.caption);
    expect(kebab).toHaveFocus();
  });

  it('should handle blur by pressing tab', async () => {
    render(<Kebab />);
    await userEvent.tab();

    const kebab = screen.getByTestId(KebabDataTids.caption);
    expect(kebab).toHaveFocus();

    await userEvent.tab();
    expect(kebab).not.toHaveFocus();
  });

  it('should close by pressing escape', async () => {
    const content = 'Kebab content';
    render(<Kebab>{content}</Kebab>);

    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText(content)).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    const kebab = screen.getByTestId(KebabDataTids.caption);
    await delay(1000);
    expect(kebab).toHaveFocus();

    expect(screen.queryByText(content)).not.toBeInTheDocument();
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('passes value to aria-describedby prop', () => {
      const id = 'id';
      const description = 'description';
      render(
        <>
          <Kebab aria-label="Kebab" aria-describedby={id} />
          <p id={id}>description</p>
        </>,
      );

      const caption = screen.getByTestId(KebabDataTids.caption);
      expect(caption).toHaveAttribute('aria-describedby', id);
      expect(caption).toHaveAccessibleDescription(description);
    });

    it('should have an element with role="button"', () => {
      render(<Kebab aria-label="Kebab" />);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('should connect dropdown with button through aria-controls', async () => {
      render(
        <Kebab aria-label="Kebab">
          <MenuItem>test</MenuItem>
        </Kebab>,
      );

      const button = screen.getByRole('button');
      await userEvent.click(button);

      expect(button).toHaveAttribute('aria-controls', expect.stringContaining(PopupIds.root));
      expect(screen.getByTestId(PopupDataTids.root)).toHaveAttribute('id', expect.stringContaining(PopupIds.root));
    });

    it('sets value for aria-label attribute', () => {
      const ariaLabel = 'custom-label';
      render(
        <Kebab aria-label={ariaLabel}>
          <MenuItem>test</MenuItem>
        </Kebab>,
      );

      expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'custom-label');
    });

    it('has tabIndex="0" on trigger, and "-1" when disabled', () => {
      const { rerender } = render(<Kebab aria-label="Kebab" />);
      expect(screen.getByRole('button')).toHaveAttribute('tabindex', '0');

      rerender(<Kebab aria-label="Kebab" disabled />);
      expect(screen.getByRole('button')).toHaveAttribute('tabindex', '-1');
    });

    it('opens menu on Enter, Space, ArrowUp, ArrowDown', async () => {
      render(
        <Kebab aria-label="Kebab">
          <MenuItem>Item</MenuItem>
        </Kebab>,
      );
      const button = screen.getByRole('button');

      const keys = ['{Enter}', ' ', '{ArrowUp}', '{ArrowDown}'];
      for (const key of keys) {
        button.focus();
        await userEvent.keyboard(key);
        expect(button).toHaveAttribute('aria-expanded', 'true');
        await userEvent.keyboard('{Escape}');
      }
    });

    it('has aria-haspopup attribute with enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(<Kebab aria-label="Kebab" />, { enableDropdownsA11y: true });

      expect(screen.getByRole('button')).toHaveAttribute('aria-haspopup', 'menu');
    });

    it('has no aria-haspopup attribute without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(<Kebab aria-label="Kebab" />, { enableDropdownsA11y: false });

      expect(screen.getByRole('button')).not.toHaveAttribute('aria-haspopup');
    });

    it('has aria-expanded attribute', async () => {
      render(
        <Kebab aria-label="Kebab">
          <MenuItem>Item</MenuItem>
        </Kebab>,
      );

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('does not open when disabled', async () => {
      render(
        <Kebab aria-label="Kebab" disabled>
          <MenuItem>Item</MenuItem>
        </Kebab>,
      );

      const button = screen.getByRole('button');

      await userEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'false');

      await userEvent.keyboard('{Enter}');
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it.each([
      ['ArrowDown', '{ArrowDown}', 'Item 1'],
      ['ArrowUp', '{ArrowUp}', 'Item 3'],
    ] as const)(
      'opens menu and activates the %s item when %s is pressed',
      async (_arrowName, arrowKey, expectedItemText) => {
        renderWithReactUIFeatureFlags(
          <Kebab aria-label="Kebab">
            <MenuItem id="item1">Item 1</MenuItem>
            <MenuItem id="item2">Item 2</MenuItem>
            <MenuItem id="item3">Item 3</MenuItem>
          </Kebab>,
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
        <Kebab aria-label="Kebab">
          <MenuItem id="item1">Item 1</MenuItem>
          <MenuItem id="item2">Item 2</MenuItem>
          <MenuItem id="item3">Item 3</MenuItem>
        </Kebab>,
        { enableDropdownsA11y: false },
      );
      const button = screen.getByRole('button');

      button.focus();
      await userEvent.keyboard('{ArrowUp}');

      expect(screen.getByText('Item 1').closest('[data-visual-state-hover]')).not.toBeNull();
    });
  });
});
