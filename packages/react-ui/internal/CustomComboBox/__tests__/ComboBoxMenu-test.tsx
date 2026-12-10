import { render, screen } from '@testing-library/react';
import React from 'react';

import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { MenuDataTids } from '../../Menu/index.js';
import { ComboBoxMenu, ComboBoxMenuDataTids } from '../ComboBoxMenu.js';
import { ComboBoxRequestStatus } from '../CustomComboBoxTypes.js';

interface ItemType {
  value: number;
  label: string;
}

describe('a11y', () => {
  setupAxeChecks();
  it.each([true, false])('role="listbox" on Menu in items state (enableDropdownsA11y=%s)', (enabled) => {
    renderWithReactUIFeatureFlags(
      <ComboBoxMenu<ItemType>
        aria-label="ComboBox menu"
        opened
        items={[{ value: 1, label: 'one' }]}
        renderItem={(item) => item.label}
        onValueChange={() => {}}
      />,
      { enableDropdownsA11y: enabled },
    );

    if (enabled) {
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    } else {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    }
  });

  it.each([true, false])('does not set role="listbox" in loading state (enableDropdownsA11y=%s)', (enabled) => {
    renderWithReactUIFeatureFlags(
      <ComboBoxMenu<ItemType>
        aria-label="ComboBox menu"
        opened
        loading
        items={[]}
        renderItem={(item) => item.label}
        onValueChange={() => {}}
      />,
      { enableDropdownsA11y: enabled },
    );

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it.each([true, false])('role="listbox" on Menu in failed state (enableDropdownsA11y=%s)', (enabled) => {
    renderWithReactUIFeatureFlags(
      <ComboBoxMenu<ItemType>
        aria-label="ComboBox menu"
        opened
        items={null}
        requestStatus={ComboBoxRequestStatus.Failed}
        renderItem={(item) => item.label}
        onValueChange={() => {}}
      />,
      { enableDropdownsA11y: enabled },
    );

    if (enabled) {
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    } else {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    }
  });

  it.each([true, false])('does not set role="listbox" in notFound state (enableDropdownsA11y=%s)', (enabled) => {
    renderWithReactUIFeatureFlags(
      <ComboBoxMenu<ItemType>
        aria-label="ComboBox menu"
        opened
        items={[]}
        renderItem={(item) => item.label}
        onValueChange={() => {}}
      />,
      { enableDropdownsA11y: enabled },
    );

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('passes menuId to Menu as id', () => {
    render(
      <ComboBoxMenu<ItemType>
        aria-label="ComboBox menu"
        opened
        items={[{ value: 1, label: 'one' }]}
        renderItem={(item) => item.label}
        onValueChange={() => {}}
        menuId="test-menu-id"
      />,
    );
    expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toHaveAttribute(
      'id',
      'test-menu-id',
    );
  });

  it.each([true, false])('role="option" on MenuItem (enableDropdownsA11y=%s)', (enabled) => {
    renderWithReactUIFeatureFlags(
      <ComboBoxMenu<ItemType>
        aria-label="ComboBox menu"
        opened
        items={[{ value: 1, label: 'one' }]}
        renderItem={(item) => item.label}
        onValueChange={() => {}}
      />,
      { enableDropdownsA11y: enabled },
    );

    if (enabled) {
      expect(screen.getByRole('option')).toHaveTextContent('one');
    } else {
      expect(screen.queryByRole('option')).not.toBeInTheDocument();
      expect(screen.getByText('one')).toBeInTheDocument();
    }
  });
});
