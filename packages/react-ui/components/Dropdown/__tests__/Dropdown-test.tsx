import { act, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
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
