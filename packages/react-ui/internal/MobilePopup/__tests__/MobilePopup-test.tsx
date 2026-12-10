import { render, screen, fireEvent } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { MobilePopup, MobilePopupDataTids } from '../MobilePopup.js';

describe('MobilePopup a11y', () => {
  it('sets role and aria-modal', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened />, { enableDropdownsA11y: true });

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('does not set role and aria-modal without enableDropdownsA11y', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened />, { enableDropdownsA11y: false });

    const container = screen.getByTestId(MobilePopupDataTids.container);
    expect(container).not.toHaveAttribute('role');
    expect(container).not.toHaveAttribute('aria-modal');
  });

  it('sets aria-label', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened aria-label="custom label" />, { enableDropdownsA11y: true });

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'custom label');
  });

  it('does not set aria-label without enableDropdownsA11y', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened aria-label="custom label" />, {
      enableDropdownsA11y: false,
    });

    expect(screen.getByTestId(MobilePopupDataTids.container)).not.toHaveAttribute('aria-label');
  });

  it('sets aria-labelledby', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened aria-labelledby="custom-id" />, { enableDropdownsA11y: true });

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'custom-id');
  });

  it('does not set aria-labelledby without enableDropdownsA11y', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened aria-labelledby="custom-id" />, {
      enableDropdownsA11y: false,
    });

    expect(screen.getByTestId(MobilePopupDataTids.container)).not.toHaveAttribute('aria-labelledby');
  });

  it('links caption to aria-labelledby', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened caption="Popup caption" />, { enableDropdownsA11y: true });

    const dialog = screen.getByRole('dialog');
    const labelId = dialog.getAttribute('aria-labelledby');

    expect(labelId).toBeTruthy();

    const captionElement = document.getElementById(labelId as string);
    expect(captionElement).toHaveTextContent('Popup caption');
  });

  it('does not link caption to aria-labelledby without enableDropdownsA11y', () => {
    renderWithReactUIFeatureFlags(<MobilePopup opened caption="Popup caption" />, { enableDropdownsA11y: false });

    expect(screen.getByTestId(MobilePopupDataTids.container)).not.toHaveAttribute('aria-labelledby');
  });

  it('closes on Escape', async () => {
    const onCloseRequest = vi.fn();
    renderWithReactUIFeatureFlags(
      <MobilePopup opened onCloseRequest={onCloseRequest}>
        <button>Content</button>
      </MobilePopup>,
      { enableDropdownsA11y: true },
    );

    await userEvent.keyboard('{Escape}');

    expect(onCloseRequest).toHaveBeenCalledTimes(1);
  });

  it('does not close on Escape without enableDropdownsA11y', async () => {
    const onCloseRequest = vi.fn();
    renderWithReactUIFeatureFlags(
      <MobilePopup opened onCloseRequest={onCloseRequest}>
        <button>Content</button>
      </MobilePopup>,
      { enableDropdownsA11y: false },
    );

    screen.getByRole('button', { name: 'Content' }).focus();
    await userEvent.keyboard('{Escape}');

    expect(onCloseRequest).toHaveBeenCalledTimes(0);
  });

  it('closes on backdrop click', async () => {
    const onCloseRequest = vi.fn();
    render(<MobilePopup opened onCloseRequest={onCloseRequest} />);

    const backdrop = screen.getByTestId(MobilePopupDataTids.backdrop);
    fireEvent.click(backdrop);

    expect(onCloseRequest).toHaveBeenCalledTimes(1);
  });

  it('traps focus', async () => {
    renderWithReactUIFeatureFlags(
      <>
        <button data-tid="outside" />
        <MobilePopup opened>
          <button data-tid="inside1" />
          <button data-tid="inside2" />
        </MobilePopup>
      </>,
      { enableDropdownsA11y: true },
    );

    expect(screen.getByTestId('inside1')).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByTestId('inside2')).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByTestId('inside1')).toHaveFocus();
  });

  it('does not trap focus without enableDropdownsA11y', async () => {
    renderWithReactUIFeatureFlags(
      <>
        <button data-tid="outside" />
        <MobilePopup opened>
          <button data-tid="inside1" />
          <button data-tid="inside2" />
        </MobilePopup>
      </>,
      { enableDropdownsA11y: false },
    );

    const inside1 = screen.getByTestId('inside1');
    const inside2 = screen.getByTestId('inside2');

    expect(inside1).not.toHaveFocus();

    inside1.focus();
    await userEvent.tab();
    expect(inside2).toHaveFocus();

    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });
});
