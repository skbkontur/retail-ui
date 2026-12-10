import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { Menu } from '../../../internal/Menu/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { reactUIFeatureFlagsDefault } from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { SizeControlContext } from '../../../lib/size/SizeControlContext.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import { MenuItem, MenuItemDataTids } from '../MenuItem.js';
import type { MenuItemState } from '../MenuItem.js';

const getItemRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'button');
const getLinkRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'link');

describe('MenuItem', () => {
  it('renders multiple children', () => {
    render(
      <MenuItem state="hover">
        a<i>b</i>
      </MenuItem>,
    );
    expect(screen.getByTestId(MenuItemDataTids.root)).toHaveTextContent('ab');
  });

  it('has id attribute', () => {
    const menuItemId = 'menuItemId';
    const result = render(<MenuItem id={menuItemId} />);
    expect(result.container.querySelector(`#${menuItemId}`)).not.toBeNull();
  });

  it('without href does not has a rel attribute', () => {
    render(<MenuItem rel={'noopener'}>Test</MenuItem>);
    expect(screen.getByRole(getItemRole())).not.toHaveAttribute('rel');
  });

  it('with href has a rel attribute', () => {
    render(
      <MenuItem href={'#'} rel={'noopener'}>
        Test
      </MenuItem>,
    );
    expect(screen.getByRole(getLinkRole())).toHaveAttribute('rel');
  });

  it('with external link has rel attribute', () => {
    render(<MenuItem href={'https://www.google.com/'}>Test</MenuItem>);
    expect(screen.getByRole(getLinkRole())).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('with external link can rewrite default rel attribute', () => {
    render(
      <MenuItem href={'https://www.google.com/'} rel={'alternate'}>
        Test
      </MenuItem>,
    );
    expect(screen.getByRole(getLinkRole())).toHaveAttribute('rel', 'alternate');
  });

  it('calls children function', () => {
    render(<MenuItem state="hover">{(state) => state?.toString()}</MenuItem>);
    expect(screen.getByTestId(MenuItemDataTids.root)).toHaveTextContent('hover');
  });

  it('keeps selected state when hovered', async () => {
    render(
      <Menu>
        <MenuItem state="selected">{(state) => state?.toString()}</MenuItem>
      </Menu>,
    );

    await userEvent.hover(screen.getByRole(getItemRole()));

    const menuItem = screen.getByTestId(MenuItemDataTids.root);
    expect(menuItem).toHaveTextContent('selected');
    expect(menuItem).toHaveAttribute('data-visual-state-selected', '');
    expect(menuItem).not.toHaveAttribute('data-visual-state-hover');
  });

  it('renders button tag', () => {
    render(<MenuItem>Test item</MenuItem>);
    expect(screen.getByRole(getItemRole())).toBeInTheDocument();
  });

  it('pass component', () => {
    const FakeRouterLink = ({ to }: { to: string }) => <span>{to}</span>;

    const Component = ({ href }: { href: string }) => <FakeRouterLink to={href} />;
    render(
      <MenuItem href="http:test.href" component={Component}>
        Testing component
      </MenuItem>,
    );
    expect(document.body).toContainHTML('<span>http:test.href</span>');
  });

  it('should render disabled <button/>', () => {
    render(<MenuItem disabled />);

    expect(screen.getByRole(getItemRole())).toBeInTheDocument();
    expect(screen.getByRole(getItemRole())).toBeDisabled();
  });

  it('should render disabled <button/> when `component` prop passed', () => {
    render(<MenuItem component={(props) => <button {...props} />} disabled />);

    expect(screen.getByRole(getItemRole())).toBeInTheDocument();
    expect(screen.getByRole(getItemRole())).toBeDisabled();
  });

  it('uses disabled color for comment', () => {
    const theme = ThemeFactory.create({
      menuItemCommentColor: 'rgb(1, 2, 3)',
      menuItemDisabledColor: 'rgb(4, 5, 6)',
    });

    render(
      <ThemeContext.Provider value={theme}>
        <MenuItem comment="Comment" disabled>
          Menu item
        </MenuItem>
      </ThemeContext.Provider>,
    );

    expect(getComputedStyle(screen.getByTestId(MenuItemDataTids.comment)).color).toBe(theme.menuItemDisabledColor);
  });

  it('does not call onClick when disabled and rendered as a custom non-button element', async () => {
    const onClick = vi.fn();
    render(
      <MenuItem component={(props) => <div {...props} />} disabled onClick={onClick}>
        Custom Div
      </MenuItem>,
    );

    await userEvent.click(screen.getByText('Custom Div'));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('does not call onClick and onItemClick, and prevents navigation when clicked on a disabled link', async () => {
    const onClick = vi.fn();
    const onItemClick = vi.fn();
    render(
      <Menu onItemClick={onItemClick}>
        <MenuItem href="https://example.com" disabled onClick={onClick}>
          Disabled Link
        </MenuItem>
      </Menu>,
    );

    await userEvent.click(screen.getByText('Disabled Link'));

    expect(onClick).not.toHaveBeenCalled();
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it('does not call onClick and onItemClick, and prevents navigation when clicked on an isNotSelectable link', async () => {
    const onClick = vi.fn();
    const onItemClick = vi.fn();
    render(
      <Menu onItemClick={onItemClick}>
        <MenuItem href="https://example.com" isNotSelectable onClick={onClick}>
          Not Selectable Link
        </MenuItem>
      </Menu>,
    );

    await userEvent.click(screen.getByText('Not Selectable Link'));

    expect(onClick).not.toHaveBeenCalled();
    expect(onItemClick).not.toHaveBeenCalled();
  });

  it('has correct data-tid', () => {
    const customDataTid = 'custom-data-tid';
    render(<MenuItem data-tid={customDataTid} />);

    expect(screen.getByTestId(customDataTid)).toBeInTheDocument();
  });

  describe('size / SizeControlContext', () => {
    const getRootFontSize = () => getComputedStyle(screen.getByTestId(MenuItemDataTids.root)).fontSize;

    it('applies size from SizeControlContext', () => {
      const { unmount: unmountProp } = render(<MenuItem size="medium">x</MenuItem>);
      const fromProp = getRootFontSize();
      unmountProp();

      const { unmount: unmountContext } = render(
        <SizeControlContext.Provider value={{ size: 'medium' }}>
          <MenuItem>x</MenuItem>
        </SizeControlContext.Provider>,
      );
      const fromContext = getRootFontSize();
      unmountContext();

      expect(fromContext).toBe(fromProp);
    });

    it('prefers explicit size prop over SizeControlContext', () => {
      const { unmount: unmountProp } = render(<MenuItem size="small">x</MenuItem>);
      const fromPropOnly = getRootFontSize();
      unmountProp();

      const { unmount: unmountBoth } = render(
        <SizeControlContext.Provider value={{ size: 'large' }}>
          <MenuItem size="small">x</MenuItem>
        </SizeControlContext.Provider>,
      );
      const withContextAndProp = getRootFontSize();
      unmountBoth();

      expect(withContextAndProp).toBe(fromPropOnly);
    });
  });

  it('should pass state to functional children when highlighted by Menu', () => {
    const renderChild = vi.fn((state: MenuItemState) => <div>{`${state}`}</div>);
    render(
      <Menu initialSelectedItemIndex={0}>
        <MenuItem>{renderChild}</MenuItem>
      </Menu>,
    );

    expect(renderChild).toHaveBeenCalledWith('hover');
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('props aria-describedby applied correctly', () => {
      render(
        <div>
          <MenuItem aria-describedby="elementId">Item</MenuItem>
          <p id="elementId">Description</p>
        </div>,
      );
      const menuItem = screen.getByRole(getItemRole());
      expect(menuItem).toHaveAttribute('aria-describedby', 'elementId');
      expect(menuItem).toHaveAccessibleDescription('Description');
    });

    it('sets value for aria-label attribute', () => {
      const ariaLabel = 'aria-label';
      render(<MenuItem aria-label={ariaLabel} />);

      expect(screen.getByRole(getItemRole())).toHaveAttribute('aria-label', ariaLabel);
    });

    it.each([true, false])('role, id, tabIndex and aria-selected from props (enableDropdownsA11y=%s)', (enabled) => {
      const { rerender } = renderWithReactUIFeatureFlags(
        <Menu role="listbox">
          <MenuItem state="selected" role={'option'} disabled>
            Option
          </MenuItem>
        </Menu>,
        { enableDropdownsA11y: enabled },
      );
      const item = screen.getByRole('option');
      expect(item).toHaveAttribute('tabindex', '-1');
      expect(item).toBeDisabled();

      if (enabled) {
        expect(item).toHaveAttribute('id');
        expect(item).toHaveAttribute('aria-selected', 'true');
      } else {
        expect(item).not.toHaveAttribute('id');
        expect(item).not.toHaveAttribute('aria-selected');
      }

      rerender(
        <Menu role="menu">
          <MenuItem role="menuitem">Menuitem</MenuItem>
        </Menu>,
      );
      const menuitem = screen.getByRole('menuitem');
      expect(menuitem).not.toHaveAttribute('aria-selected');
    });

    it('sets aria-selected="false" when role="option" and state is not selected', () => {
      renderWithReactUIFeatureFlags(
        <Menu role="listbox" aria-label="Menu">
          <MenuItem state="hover">Option</MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );

      const item = screen.getByRole('option');
      expect(item).toHaveAttribute('aria-selected', 'false');
    });

    it('does not set aria-selected without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(<MenuItem state="hover">Item</MenuItem>, { enableDropdownsA11y: false });

      const item = screen.getByRole('button');
      expect(item).not.toHaveAttribute('aria-selected');
    });

    it('sets aria-disabled="true" when disabled is true', () => {
      renderWithReactUIFeatureFlags(
        <Menu role="listbox" aria-label="Menu">
          <MenuItem href="#" disabled>
            Option
          </MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );

      const item = screen.getByRole('option');
      expect(item).toHaveAttribute('aria-disabled', 'true');
    });

    it('does not set aria-disabled without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <MenuItem href="#" disabled>
          Item
        </MenuItem>,
        { enableDropdownsA11y: false },
      );

      const item = screen.getByRole('button');
      expect(item).not.toHaveAttribute('aria-disabled');
    });

    it('synchronizes role with Menu context', () => {
      const { rerender } = renderWithReactUIFeatureFlags(
        <Menu role="menu" aria-label="Menu">
          <MenuItem>Menu Item</MenuItem>
        </Menu>,
        { enableDropdownsA11y: true },
      );

      expect(screen.getByRole('menuitem')).toBeInTheDocument();
      expect(screen.queryByRole('option')).not.toBeInTheDocument();

      rerender(
        <Menu role="listbox" aria-label="Menu">
          <MenuItem>Listbox Option</MenuItem>
        </Menu>,
      );

      expect(screen.getByRole('option')).toBeInTheDocument();
      expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
    });

    it('does not set roles from Menu context without enableDropdownsA11y', () => {
      const { rerender } = renderWithReactUIFeatureFlags(
        <Menu role="group">
          <MenuItem>Menu Item</MenuItem>
        </Menu>,
        { enableDropdownsA11y: false },
      );

      expect(screen.getByRole('group')).toBeInTheDocument();
      expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
      expect(screen.getByText('Menu Item')).toBeInTheDocument();

      rerender(
        <Menu role="toolbar">
          <MenuItem>Listbox Option</MenuItem>
        </Menu>,
      );

      expect(screen.getByRole('toolbar')).toBeInTheDocument();
      expect(screen.queryByRole('option')).not.toBeInTheDocument();
      expect(screen.getByText('Listbox Option')).toBeInTheDocument();
    });
  });

  describe('onMouseEnter', () => {
    it('calls once', async () => {
      const onMouseEnter = vi.fn();
      render(
        <MenuItem onMouseEnter={onMouseEnter}>
          <span>MenuItem</span>
        </MenuItem>,
      );

      await userEvent.hover(screen.getByRole(getItemRole()));
      await userEvent.hover(screen.getByText('MenuItem'));
      await userEvent.hover(screen.getByRole(getItemRole()));

      expect(onMouseEnter).toHaveBeenCalledTimes(1);
    });

    it('calls again after onMouseLeave', async () => {
      const onMouseEnter = vi.fn();
      render(<MenuItem onMouseEnter={onMouseEnter}>MenuItem</MenuItem>);

      await userEvent.hover(screen.getByRole(getItemRole()));
      await userEvent.unhover(screen.getByRole(getItemRole()));
      await userEvent.hover(screen.getByRole(getItemRole()));

      expect(onMouseEnter.mock.calls).toHaveLength(2);
    });
  });
});
