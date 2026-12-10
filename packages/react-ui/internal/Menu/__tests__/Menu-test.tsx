import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { MenuItem } from '../../../components/MenuItem/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { Menu } from '../Menu.js';

describe('Menu', () => {
  it('calls existing refs of children when highlighted', () => {
    const refItem = vi.fn();
    render(
      <Menu>
        <MenuItem ref={refItem} />
      </Menu>,
    );

    // Highlight first item.
    fireEvent.keyDown(document, { key: 'ArrowDown' });

    expect(refItem.mock.calls).toHaveLength(1);
    expect(refItem.mock.calls[0][0]).toBeTruthy();
  });

  it('calls onClick on manually passed MenuItem', () => {
    const onClick = vi.fn();
    render(
      <Menu>
        <MenuItem onClick={onClick}>
          <span data-tid={'data-click'} />
        </MenuItem>
      </Menu>,
    );

    fireEvent.click(screen.getByTestId('data-click'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick on disabled MenuItem', () => {
    const onClick = vi.fn();
    render(
      <Menu>
        <MenuItem onClick={onClick} disabled>
          <span data-tid={'data-click'} />
        </MenuItem>
      </Menu>,
    );

    fireEvent.click(screen.getByTestId('data-click'));

    expect(onClick).toHaveBeenCalledTimes(0);
  });

  it('should set correct data-tid', () => {
    const customDataTid = 'custom-data-tid';
    render(
      <Menu data-tid={customDataTid}>
        <MenuItem>MenuItem</MenuItem>
      </Menu>,
    );

    expect(screen.getByTestId(customDataTid)).toBeInTheDocument();
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('sets role="listbox", tabIndex="-1", id, and handles keyboard navigation', async () => {
      renderWithReactUIFeatureFlags(
        <Menu id={'id'} role="listbox" aria-label="Menu">
          <MenuItem>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );
      const listbox = screen.getByRole('listbox');
      expect(listbox).toHaveAttribute('tabindex', '-1');
      expect(listbox).toHaveAttribute('id');
      expect(listbox).not.toHaveAttribute('aria-activedescendant');

      listbox.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getAllByRole('option')[0]).toHaveAttribute('data-visual-state-hover');
    });

    it('does not set tabIndex -1 or option role without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Menu id={'id'} role="group">
          <MenuItem>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </Menu>,
        { enableDropdownsA11y: false },
      );
      const menu = screen.getByRole('group');
      expect(menu).toHaveAttribute('tabindex', '0');
      expect(menu).toHaveAttribute('id');
      expect(menu).not.toHaveAttribute('aria-activedescendant');

      menu.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByText('Item 1').closest('[data-visual-state-hover]')).not.toBeNull();
    });

    it('sets role="menu", aria-labelledby, aria-activedescendant and handles keyboard navigation', async () => {
      renderWithReactUIFeatureFlags(
        <Menu id={'id'} role="menu" aria-labelledby="labelId">
          <MenuItem>Item 1</MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );
      const menu = screen.getByRole('menu');
      expect(menu).toHaveAttribute('tabindex', '-1');
      expect(menu).toHaveAttribute('id');
      expect(menu).toHaveAttribute('aria-labelledby', 'labelId');

      menu.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(menu).toHaveAttribute('aria-activedescendant');
    });

    it('does not set aria-activedescendant on menu without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Menu id={'id'} role="group" aria-labelledby="labelId">
          <MenuItem>Item 1</MenuItem>
        </Menu>,
        { enableDropdownsA11y: false },
      );
      const menu = screen.getByRole('group');
      expect(menu).toHaveAttribute('tabindex', '0');
      expect(menu).toHaveAttribute('id');
      expect(menu).toHaveAttribute('aria-labelledby', 'labelId');

      menu.focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(menu).not.toHaveAttribute('aria-activedescendant');
    });
    it('handles Enter, ArrowUp, Home and End keys for listbox', async () => {
      const onItemClick = vi.fn();
      renderWithReactUIFeatureFlags(
        <Menu role="listbox" aria-label="Menu" onItemClick={onItemClick}>
          <MenuItem>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
          <MenuItem>Item 3</MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );
      const listbox = screen.getByRole('listbox');
      listbox.focus();

      await userEvent.keyboard('{End}');
      expect(screen.getAllByRole('option')[2]).toHaveAttribute('data-visual-state-hover');

      await userEvent.keyboard('{Home}');
      expect(screen.getAllByRole('option')[0]).toHaveAttribute('data-visual-state-hover');

      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getAllByRole('option')[2]).toHaveAttribute('data-visual-state-hover');

      await userEvent.keyboard('{Enter}');
      expect(onItemClick).toHaveBeenCalledTimes(1);
    });

    it('handles ArrowUp and Enter keys for listbox without enableDropdownsA11y', async () => {
      const onItemClick = vi.fn();
      renderWithReactUIFeatureFlags(
        <Menu role="group" onItemClick={onItemClick}>
          <MenuItem>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
          <MenuItem>Item 3</MenuItem>
        </Menu>,
        { enableDropdownsA11y: false },
      );
      const menu = screen.getByRole('group');
      const isHighlighted = (text: string) => screen.getByText(text).closest('[data-visual-state-hover]') !== null;
      menu.focus();

      await userEvent.keyboard('{End}');
      expect(document.querySelector('[data-visual-state-hover]')).toBeNull();

      await userEvent.keyboard('{Home}');
      expect(document.querySelector('[data-visual-state-hover]')).toBeNull();

      await userEvent.keyboard('{ArrowUp}');
      expect(isHighlighted('Item 3')).toBe(true);

      await userEvent.keyboard('{Enter}');
      expect(onItemClick).toHaveBeenCalledTimes(1);
    });

    it.each([true, false])('handles Space key for listbox (enableDropdownsA11y=%s)', async (enabled) => {
      const onItemClick = vi.fn();
      const role = enabled ? 'listbox' : 'group';
      renderWithReactUIFeatureFlags(
        <Menu role={role} aria-label="Menu" onItemClick={onItemClick}>
          <MenuItem>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </Menu>,
        { enableDropdownsA11y: enabled },
      );
      const menu = screen.getByRole(role);
      menu.focus();

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard(' ');

      if (enabled) {
        expect(onItemClick).toHaveBeenCalledTimes(1);
      } else {
        expect(onItemClick).not.toHaveBeenCalled();
      }
    });

    it.each([true, false])('Enter on a MenuItem with href and target (enableDropdownsA11y=%s)', async (enabled) => {
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
      const role = enabled ? 'listbox' : 'group';

      renderWithReactUIFeatureFlags(
        <Menu role={role} aria-label="Menu">
          <MenuItem href="https://google.com" target="_blank">
            Google
          </MenuItem>
        </Menu>,
        { enableDropdownsA11y: enabled },
      );

      const menu = screen.getByRole(role);
      menu.focus();

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Enter}');

      if (enabled) {
        expect(openSpy).toHaveBeenCalledWith('https://google.com', '_blank');
      } else {
        expect(openSpy).not.toHaveBeenCalled();
      }
      openSpy.mockRestore();
    });

    it('handles ArrowUp, Home, End keys and updates aria-activedescendant for menu', async () => {
      renderWithReactUIFeatureFlags(
        <Menu role="menu">
          <MenuItem id="item1">Item 1</MenuItem>
          <MenuItem id="item2">Item 2</MenuItem>
          <MenuItem id="item3">Item 3</MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );
      const menu = screen.getByRole('menu');
      menu.focus();

      await userEvent.keyboard('{End}');
      expect(menu).toHaveAttribute('aria-activedescendant', 'item3');

      await userEvent.keyboard('{Home}');
      expect(menu).toHaveAttribute('aria-activedescendant', 'item1');

      await userEvent.keyboard('{ArrowUp}');
      expect(menu).toHaveAttribute('aria-activedescendant', 'item3');
    });

    it('does not update aria-activedescendant on menu without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Menu role="group">
          <MenuItem id="item1">Item 1</MenuItem>
          <MenuItem id="item2">Item 2</MenuItem>
          <MenuItem id="item3">Item 3</MenuItem>
        </Menu>,
        { enableDropdownsA11y: false },
      );
      const menu = screen.getByRole('group');
      const isHighlighted = (text: string) => screen.getByText(text).closest('[data-visual-state-hover]') !== null;
      menu.focus();

      await userEvent.keyboard('{ArrowUp}');
      expect(menu).not.toHaveAttribute('aria-activedescendant');
      expect(isHighlighted('Item 3')).toBe(true);

      await userEvent.keyboard('{End}');
      await userEvent.keyboard('{Home}');
      expect(menu).not.toHaveAttribute('aria-activedescendant');
      expect(isHighlighted('Item 3')).toBe(true);
    });

    it.each([true, false])('Home and End keys with disabled edge items (enableDropdownsA11y=%s)', async (enabled) => {
      const role = enabled ? 'listbox' : 'group';
      renderWithReactUIFeatureFlags(
        <Menu role={role} aria-label="Menu">
          <MenuItem disabled>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
          <MenuItem>Item 3</MenuItem>
          <MenuItem disabled>Item 4</MenuItem>
        </Menu>,
        { enableDropdownsA11y: enabled },
      );
      const menu = screen.getByRole(role);
      const isHighlighted = (text: string) => screen.getByText(text).closest('[data-visual-state-hover]') !== null;
      menu.focus();

      if (enabled) {
        await userEvent.keyboard('{End}');
        expect(isHighlighted('Item 3')).toBe(true);

        await userEvent.keyboard('{Home}');
        expect(isHighlighted('Item 2')).toBe(true);
      } else {
        expect(document.querySelector('[data-visual-state-hover]')).toBeNull();
      }
    });
  });
});
