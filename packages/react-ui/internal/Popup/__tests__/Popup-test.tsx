import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { type JSX } from 'react';

import { eventListenersMap } from '../../../components/ResponsiveLayout/ResponsiveLayoutEvents.js';
import * as ResponsiveLayoutHooks from '../../../components/ResponsiveLayout/useResponsiveLayout.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import type { InstanceWithRootNode } from '../../../lib/rootNode/rootNodeDecorator.js';
import { LIGHT_THEME } from '../../../lib/theming/themes/LightTheme.js';
import { delay } from '../../../lib/utils.js';
import { MobilePopupDataTids } from '../../MobilePopup/index.js';
import { PopupDataTids } from '../index.js';
import { Popup } from '../Popup.js';
import type { PopupProps } from '../Popup.js';
import { PopupHelper } from '../PopupHelper.js';

describe('Popup', () => {
  vi.setConfig({ testTimeout: 10000 });

  it('opens in the first passed position by default', async () => {
    const anchor = document.createElement('button');

    const { rerender } = render(
      <Popup positions={['bottom right', 'top left', 'top right', 'bottom left']} opened={false} anchorElement={anchor}>
        Test content
      </Popup>,
    );

    act(() => {
      rerender(
        <Popup positions={['bottom right', 'top left', 'top right', 'bottom left']} opened anchorElement={anchor}>
          Test content
        </Popup>,
      );
    });
    await delay(100);
    expect(screen.getByTestId(PopupDataTids.root)).toHaveAttribute('data-visual-state-position-bottom-right');
  });

  it('uses the same position on every open', async () => {
    const anchor = document.createElement('button');

    anchor.id = 'test-id';
    anchor.innerHTML = 'test';
    anchor.style.setProperty('margin', '0 0 100px 0');

    const { rerender } = render(
      <Popup
        positions={['top left', 'top right', 'bottom left', 'bottom right']}
        opened={false}
        anchorElement={anchor}
        popupOffset={20}
      >
        Test content
      </Popup>,
    );

    expect(screen.queryByTestId(PopupDataTids.root)).not.toBeInTheDocument();

    const check = async () => {
      act(() => {
        rerender(
          <Popup
            positions={['top left', 'top right', 'bottom left', 'bottom right']}
            opened
            anchorElement={anchor}
            popupOffset={20}
          >
            Test content
          </Popup>,
        );
      });
      await delay(100);
      expect(screen.getByTestId(PopupDataTids.root)).toHaveAttribute('data-visual-state-position-bottom-right');
      act(() => {
        rerender(
          <Popup
            positions={['top left', 'top right', 'bottom left', 'bottom right']}
            opened={false}
            anchorElement={anchor}
            popupOffset={20}
          >
            Test content
          </Popup>,
        );
      });
    };

    const checkLocation = async () => {
      for (let i = 0; i < 11; i++) {
        await check();
      }
    };

    await checkLocation();
  });

  it('resolves anchor DOM node for a refable element', () => {
    const RefableAnchor = React.forwardRef<HTMLButtonElement>((props, ref) => (
      <button {...props} ref={ref}>
        Anchor
      </button>
    ));

    const popupRef = React.createRef<Popup>();

    render(
      <Popup ref={popupRef} opened anchorElement={<RefableAnchor />}>
        content
      </Popup>,
    );

    expect(popupRef.current?.anchorElement).toBe(screen.getByRole('button'));
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('is semantically transparent without role', () => {
      render(
        <Popup opened anchorElement={<button aria-label="Anchor" />}>
          content
        </Popup>,
      );
      const root = screen.getByTestId(PopupDataTids.root);
      expect(root).not.toHaveAttribute('role');
      expect(root).not.toHaveAttribute('aria-modal');
      expect(root).not.toHaveAttribute('aria-label');
      expect(root).not.toHaveAttribute('aria-labelledby');
    });

    it('does not trap focus', async () => {
      render(
        <div>
          <button data-tid="outside">Outside</button>
          <Popup opened role="tooltip" anchorElement={<div />}>
            <button data-tid="inside">Inside</button>
          </Popup>
        </div>,
      );
      const outside = screen.getByTestId('outside');

      await userEvent.tab();
      expect(outside).toHaveFocus();
      expect(screen.getByTestId(PopupDataTids.root)).toBeInTheDocument();
    });

    it('sets accessible attributes on tooltip', () => {
      render(
        <Popup
          opened
          role="tooltip"
          aria-label="label"
          aria-labelledby="labelId"
          id="popupId"
          anchorElement={<button aria-label="Anchor" />}
        >
          content
        </Popup>,
      );
      const root = screen.getByTestId(PopupDataTids.root);
      expect(root).toHaveAttribute('role', 'tooltip');
      expect(root).toHaveAttribute('id', 'popupId');
      expect(root).not.toHaveAttribute('aria-modal');
      expect(root).not.toHaveAttribute('aria-label');
      expect(root).not.toHaveAttribute('aria-labelledby');
    });

    it('sets accessible attributes on dialog', () => {
      render(
        <Popup
          opened
          role="dialog"
          aria-label="label"
          aria-labelledby="labelId"
          id="popupId"
          anchorElement={<button aria-label="Anchor" />}
        >
          content
        </Popup>,
      );
      const root = screen.getByTestId(PopupDataTids.root);
      expect(root).toHaveAttribute('role', 'dialog');
      expect(root).toHaveAttribute('aria-label', 'label');
      expect(root).toHaveAttribute('aria-labelledby', 'labelId');
      expect(root).toHaveAttribute('id', 'popupId');
      expect(root).not.toHaveAttribute('aria-modal');
    });

    it('dialog allows focus inside via Tab key', async () => {
      render(
        <>
          <button>Before</button>
          <Popup opened role="dialog" aria-label="Dialog" anchorElement={<div />}>
            <button>Inside Dialog</button>
          </Popup>
        </>,
      );

      const beforeButton = screen.getByRole('button', { name: /before/i });
      const insideButton = screen.getByRole('button', { name: /inside dialog/i });

      beforeButton.focus();
      expect(beforeButton).toHaveFocus();

      await userEvent.tab();

      expect(insideButton).toHaveFocus();
      expect(screen.getByTestId(PopupDataTids.root)).not.toHaveAttribute('inert');
    });

    it('applies anchor attributes to the anchor element with useWrapper', () => {
      renderWithReactUIFeatureFlags(
        <Popup
          opened
          useWrapper
          anchorAttributes={{ 'aria-describedby': 'popup-description' }}
          anchorElement={<button>Anchor</button>}
        >
          content
        </Popup>,
        { enableDropdownsA11y: true },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      expect(anchor).toHaveAttribute('aria-describedby', 'popup-description');
      expect(anchor.parentElement).not.toHaveAttribute('aria-describedby');
    });

    it('does not apply anchor attributes to the anchor element with useWrapper without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <Popup
          opened
          useWrapper
          anchorAttributes={{ 'aria-describedby': 'popup-description' }}
          anchorElement={<button>Anchor</button>}
        >
          content
        </Popup>,
        { enableDropdownsA11y: false },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      expect(anchor).not.toHaveAttribute('aria-describedby');
      expect(anchor.parentElement).not.toHaveAttribute('aria-describedby');
    });

    it.each([true, false])('aria-describedby merging and anchor props (enableDropdownsA11y=%s)', (enabled) => {
      renderWithReactUIFeatureFlags(
        <Popup
          opened
          anchorAttributes={{ 'aria-describedby': 'popup-description', id: 'popup-id' }}
          anchorElement={
            <button id="anchor-id" aria-describedby="anchor-description">
              Anchor
            </button>
          }
        >
          content
        </Popup>,
        { enableDropdownsA11y: enabled },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      if (enabled) {
        expect(anchor).toHaveAttribute('aria-describedby', 'anchor-description popup-description');
      } else {
        expect(anchor).toHaveAttribute('aria-describedby', 'anchor-description');
      }
      expect(anchor).toHaveAttribute('id', 'anchor-id');
    });
  });
});

describe('Popup fallback position logic', () => {
  const mountPopup = (props: Partial<PopupProps> = {}) => {
    const anchorElement = document.createElement('button');
    const popupRef = React.createRef<Popup>();

    render(
      <Popup anchorElement={anchorElement} opened={false} disableAnimations ref={popupRef} {...props}>
        Test content
      </Popup>,
    );

    if (!popupRef.current) {
      throw new Error('Popup ref is not set');
    }

    return { popup: popupRef.current, anchorElement };
  };

  afterEach(() => {
    cleanup();
    eventListenersMap.clear();
    vi.restoreAllMocks();
  });

  it.each([false, true])(
    'replays appearance only on position changes with disableAnimations=%s',
    async (disableAnimations) => {
      const popupRef = React.createRef<Popup>();
      const { rerender } = render(
        <Popup ref={popupRef} opened anchorElement={<button>Anchor</button>} disableAnimations={disableAnimations}>
          <input aria-label="Popup input" defaultValue="Initial" />
        </Popup>,
      );
      const popup = popupRef.current!;
      const root = screen.getByTestId(PopupDataTids.root);
      const input = screen.getByRole('textbox', { name: 'Popup input' });
      input.focus();
      fireEvent.change(input, { target: { value: 'Edited' } });

      await waitFor(() => expect(window.getComputedStyle(root).opacity).not.toBe('0.01'));
      const getAnimation = () => window.getComputedStyle(root).animation;
      expect(getAnimation()).toBe('');
      const initialClasses = root.className;
      let location = { ...popup.state.location! };
      const getLocation = vi.spyOn(popup as any, 'getLocation').mockImplementation(() => location);
      location = { ...location, coordinates: { top: 100, left: 100 } };
      act(() => popup['updateLocation']());
      expect(getAnimation()).toBe('');
      expect(root.className).toBe(initialClasses);

      location = { ...location, position: 'bottom left' };
      act(() => popup['updateLocation']());
      const animation = getAnimation();
      expect(animation.includes('popup-enter-bottom-left')).toBe(!disableAnimations);
      root.removeAttribute('data-visual-state-position-bottom-left');
      expect(getAnimation()).toBe(animation);

      getLocation.mockReturnValue({ ...location, position: 'bottom right' });
      act(() => popup['updateLocation']());
      if (disableAnimations) {
        expect(getAnimation()).toBe(animation);
      } else {
        expect(getAnimation()).not.toBe(animation);
      }
      expect(screen.getByRole('textbox', { name: 'Popup input' })).toBe(input);
      expect(input).toHaveValue('Edited');
      expect(input).toHaveFocus();

      getLocation.mockReturnValue(location);
      act(() => popup['updateLocation']());
      expect(getAnimation()).toBe(animation);

      getLocation.mockReturnValue({ ...location, position: 'right middle' });
      act(() => popup['updateLocation']());
      expect(getAnimation() === animation).toBe(disableAnimations);
      expect(screen.getByRole('textbox', { name: 'Popup input' })).toBe(input);

      rerender(
        <Popup
          ref={popupRef}
          opened={false}
          anchorElement={<button>Anchor</button>}
          disableAnimations={disableAnimations}
        >
          <input aria-label="Popup input" defaultValue="Initial" />
        </Popup>,
      );
      if (!disableAnimations) {
        expect(getAnimation()).toBe('');
      }
      await waitFor(() => expect(screen.queryByTestId(PopupDataTids.root)).not.toBeInTheDocument());
      rerender(
        <Popup ref={popupRef} opened anchorElement={<button>Anchor</button>} disableAnimations={disableAnimations}>
          <input aria-label="Popup input" defaultValue="Initial" />
        </Popup>,
      );
      expect(window.getComputedStyle(screen.getByTestId(PopupDataTids.root)).animation).toBe('');
    },
  );

  it('only replays appearance on a new position change after animations are re-enabled', async () => {
    const popupRef = React.createRef<Popup>();
    const renderPopup = (disableAnimations: boolean) => (
      <Popup
        ref={popupRef}
        opened
        positions={['top left']}
        anchorElement={<button>Anchor</button>}
        disableAnimations={disableAnimations}
      >
        Content
      </Popup>
    );
    const { rerender } = render(renderPopup(false));
    const popup = popupRef.current!;
    const root = screen.getByTestId(PopupDataTids.root);
    const getAnimation = () => window.getComputedStyle(root).animation;
    await waitFor(() => expect(window.getComputedStyle(root).opacity).toBe('1'));
    expect(getAnimation()).toBe('');

    const location = { ...popup.state.location!, position: 'bottom left' as const };
    const getLocation = vi.spyOn(popup as any, 'getLocation').mockReturnValue(location);
    act(() => popup['updateLocation']());
    expect(getAnimation()).toContain('popup-enter-bottom-left');

    rerender(renderPopup(true));
    expect(getAnimation()).toBe('');
    getLocation.mockReturnValue({ ...location, position: 'bottom right' });
    act(() => popup['updateLocation']());
    expect(getAnimation()).toBe('');

    rerender(renderPopup(false));
    expect(getAnimation()).toBe('');

    getLocation.mockReturnValue({ ...location, position: 'right middle' });
    act(() => popup['updateLocation']());
    expect(getAnimation()).toContain('popup-enter-right-middle');
  });

  describe('on mobile', () => {
    const oldMatchMedia = window.matchMedia;
    const matchMediaMock = vi.fn().mockImplementation((query) => ({
      matches: query === LIGHT_THEME.mobileMediaQuery,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    beforeAll(() => {
      eventListenersMap.clear();
      window.matchMedia = matchMediaMock;
    });

    beforeEach(() => {
      eventListenersMap.clear();
    });

    afterEach(() => {
      cleanup();
      eventListenersMap.clear();
    });

    afterAll(() => {
      eventListenersMap.clear();
      window.matchMedia = oldMatchMedia;
    });

    const setupMobileTopBottomMocks = (popup: unknown, anchorElement: HTMLElement) => {
      vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) =>
        element === anchorElement
          ? { top: 50, left: 50, width: 100, height: 30 }
          : { top: 0, left: 0, width: 200, height: 120 },
      );
      vi.spyOn(popup as any, 'getCoordinates').mockImplementation((_anchorRect, _popupRect, position) => {
        switch (position) {
          case 'top center':
            return { top: -50, left: 16 };
          case 'bottom center':
            return { top: 90, left: 16 };
          default:
            return { top: 0, left: 0 };
        }
      });
      vi.spyOn(PopupHelper, 'isFullyVisible').mockImplementation((coordinates) => coordinates.top >= 16);
    };

    it.each([
      [
        'uses bottom position when top does not fit in viewport',
        { pos: 'top center' as const, withPreviousLocation: false },
        {
          coordinates: { top: 90, left: 16 },
          position: 'bottom center',
          isFullyVisible: true,
          pinOffset: 0,
        },
      ],
      [
        'repositions from top to bottom instead of keeping scrollable top position',
        { withPreviousLocation: true },
        'bottom center',
      ],
    ])('%s', (_label, mountOptions, expected) => {
      const popupElement = document.createElement('div');
      const { popup, anchorElement } = mountPopup({
        positions: ['top center', 'bottom center'],
        tryPreserveFirstRenderedPosition: true,
        ...('pos' in mountOptions ? { pos: mountOptions.pos } : {}),
      });

      setupMobileTopBottomMocks(popup, anchorElement);

      const previousLocation = mountOptions.withPreviousLocation
        ? {
            position: 'top center' as const,
            coordinates: { top: -50, left: 16 },
            isFullyVisible: false,
            pinOffset: 0,
          }
        : undefined;

      const result = (popup as any).getLocation(popupElement, previousLocation);

      if (typeof expected === 'string') {
        expect(result?.position).toBe(expected);
      } else {
        expect(result).toEqual(expected);
      }
    });

    const themePinOffsetX = parseInt(LIGHT_THEME.popupPinOffsetX);

    it.each([
      ['shifts popup left', -14, themePinOffsetX - 14],
      ['shifts popup right', 50, themePinOffsetX + 50],
    ])('compensates pin offset for left align when viewport clamp %s', (_label, pinOffset, expectedOffset) => {
      const { popup } = mountPopup();

      (popup as any).layout = { isMobile: true };
      (popup as any).state = {
        location: {
          position: 'bottom left',
          coordinates: { top: 100, left: 16 },
          isFullyVisible: true,
          pinOffset,
        },
      };

      expect((popup as any).getPinOffset('left')).toBe(expectedOffset);
    });

    it('selects bottom left with positive pinOffset for wide mobile tooltip below anchor', () => {
      const popupElement = document.createElement('div');
      const mobilePositions = [
        'top right',
        'top center',
        'top left',
        'bottom left',
        'bottom center',
        'bottom right',
      ] as const;
      const { popup, anchorElement } = mountPopup({
        positions: [...mobilePositions],
        pos: 'top',
        tryPreserveFirstRenderedPosition: true,
      });

      (popup as any).layout = { isMobile: true };
      vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) => {
        if (element === anchorElement) {
          return { top: 50, left: 8, width: 120, height: 36 };
        }

        return { top: 0, left: 0, width: 343, height: 300 };
      });
      vi.spyOn(PopupHelper, 'getViewportAbsoluteRect').mockReturnValue({ top: 0, left: 0, width: 375, height: 812 });
      vi.spyOn(popup as any, 'getViewportSidePadding').mockReturnValue(16);
      vi.spyOn(popup as any, 'getCoordinates').mockImplementation((_anchorRect, _popupRect, position) => {
        switch (position) {
          case 'top right':
          case 'top center':
          case 'top left':
            return { top: -100, left: 8 };
          case 'bottom left':
            return { top: 94, left: 8 };
          case 'bottom center':
            return { top: 94, left: -53 };
          case 'bottom right':
            return { top: 94, left: 100 };
          default:
            return { top: 0, left: 0 };
        }
      });
      vi.spyOn(PopupHelper, 'isFullyVisible').mockImplementation((coordinates) => coordinates.top >= 16);

      const result = (popup as any).getLocation(popupElement);

      expect(result?.position).toBe('bottom left');
      expect(result?.pinOffset).toBeGreaterThan(0);
    });
  });

  it('returns zero pin offset for center align on desktop', () => {
    const { popup } = mountPopup();

    (popup as any).isMobileLayout = false;
    (popup as any).state = {
      location: {
        position: 'top center',
        coordinates: { top: 10, left: 20 },
        isFullyVisible: true,
        pinOffset: 50,
      },
    };

    expect((popup as any).getPinOffset('center') === 0).toBe(true);
  });

  it('keeps current position when it can become fully visible after scroll', () => {
    const popupElement = document.createElement('div');
    const { popup, anchorElement } = mountPopup({
      positions: ['bottom left', 'top left'],
      tryPreserveFirstRenderedPosition: true,
    });

    vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) =>
      element === anchorElement
        ? { top: 0, left: 0, width: 100, height: 20 }
        : { top: 0, left: 0, width: 120, height: 60 },
    );
    // Outside the current viewport, but within the scrollable document.
    vi.spyOn(popup as any, 'getCoordinates').mockReturnValue({ top: 20, left: 10 });
    vi.spyOn(PopupHelper, 'isFullyVisible').mockReturnValue(false);
    const pickFallbackPositionSpy = vi.spyOn(popup as any, 'pickBestFallbackPosition');

    const result = (popup as any).getLocation(popupElement, {
      position: 'top left',
      coordinates: { top: 0, left: 0 },
      isFullyVisible: false,
    });

    expect(result).toEqual({
      coordinates: { top: 20, left: 10 },
      position: 'top left',
      isFullyVisible: true,
      pinOffset: 0,
    });
    expect(pickFallbackPositionSpy).not.toHaveBeenCalled();
  });

  it.each([
    { scrollTop: 0, anchorTop: 20, expandedHeight: 100, expectedPosition: 'bottom left' },
    { scrollTop: 100, anchorTop: 120, expandedHeight: 300, expectedPosition: 'bottom left' },
    { scrollTop: 100, anchorTop: 220, expandedHeight: 100, expectedPosition: 'left middle' },
  ])(
    'recalculates left middle after growth with scrollTop=$scrollTop and anchorTop=$anchorTop',
    ({ scrollTop, anchorTop, expandedHeight, expectedPosition }) => {
      const popupElement = document.createElement('div');
      const { popup, anchorElement } = mountPopup({
        positions: ['left middle', 'bottom left'],
        tryPreserveFirstRenderedPosition: true,
      });
      let popupHeight = 40;
      const originalScrollTop = window.pageYOffset;

      vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) =>
        element === anchorElement
          ? { top: anchorTop, left: 200, width: 20, height: 20 }
          : { top: 0, left: 0, width: 100, height: popupHeight },
      );

      try {
        window.pageYOffset = scrollTop;
        const initialLocation = popup['getLocation'](popupElement);
        expect(initialLocation?.position).toBe('left middle');

        popupHeight = expandedHeight;
        const resizedLocation = popup['getLocation'](popupElement, initialLocation);
        expect(resizedLocation?.position).toBe(expectedPosition);
        expect(resizedLocation?.coordinates.top).toBeGreaterThanOrEqual(scrollTop);
        expect(resizedLocation?.isFullyVisible).toBe(true);
      } finally {
        window.pageYOffset = originalScrollTop;
      }
    },
  );

  it('switches from right middle when growing content extends above the document', () => {
    const popupElement = document.createElement('div');
    const { popup, anchorElement } = mountPopup({
      positions: ['right middle', 'bottom left'],
      tryPreserveFirstRenderedPosition: true,
    });
    let popupHeight = 40;

    vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) =>
      element === anchorElement
        ? { top: 20, left: 200, width: 20, height: 20 }
        : { top: 0, left: 0, width: 100, height: popupHeight },
    );
    // Use the real coordinate and visibility helpers: the enlarged side popup
    // starts above the document, while the bottom position fits in the viewport.
    const initialLocation = popup['getLocation'](popupElement);
    expect(initialLocation?.position).toBe('right middle');
    expect(initialLocation?.coordinates.top).toBe(10);

    popupHeight = 100;
    const resizedLocation = popup['getLocation'](popupElement, initialLocation);

    expect(resizedLocation?.position).toBe('bottom left');
    expect(resizedLocation?.coordinates.top).toBeGreaterThanOrEqual(0);
    expect(resizedLocation?.isFullyVisible).toBe(true);
  });

  it('returns to the preferred position after shrinking and expanding the viewport', () => {
    const popupElement = document.createElement('div');
    const { popup, anchorElement } = mountPopup({
      positions: ['right middle', 'left middle'],
      tryPreserveFirstRenderedPosition: true,
    });
    let viewportWidth = 200;

    vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) =>
      element === anchorElement
        ? { top: 50, left: 50, width: 20, height: 20 }
        : { top: 0, left: 0, width: 80, height: 30 },
    );
    vi.spyOn(popup as any, 'getCoordinates').mockImplementation((_anchorRect, _popupRect, position) => ({
      // The preferred position must be unreachable by scrolling to force a fallback.
      top: position === 'right middle' && viewportWidth < 200 ? -10 : 40,
      left: position === 'right middle' ? 100 : 10,
    }));
    vi.spyOn(PopupHelper, 'isFullyVisible').mockImplementation(
      (coordinates, rect) => coordinates.top >= 0 && coordinates.left + rect.width < viewportWidth,
    );

    const initialLocation = (popup as any).getLocation(popupElement);
    expect(initialLocation?.position).toBe('right middle');

    viewportWidth = 100;
    const fallbackLocation = (popup as any).getLocation(popupElement, initialLocation);
    expect(fallbackLocation?.position).toBe('left middle');
    expect((popup as any).getLocation(popupElement, fallbackLocation)?.position).toBe('left middle');

    viewportWidth = 200;
    // При изменении содержимого или скролле сохраняем запасную позицию.
    expect((popup as any).getLocation(popupElement, fallbackLocation)?.position).toBe('left middle');
    expect((popup as any).getLocation(popupElement, fallbackLocation, true)?.position).toBe('right middle');
  });

  it('only detects a viewport resize when its dimensions change', () => {
    const { popup } = mountPopup();
    const popupElement = document.createElement('div');
    (popup as any).lastPopupContentElement = popupElement;
    (popup as any).viewportSize = null;
    let width = 200;
    let left = 0;
    vi.spyOn(PopupHelper, 'getViewportAbsoluteRect').mockImplementation(() => ({
      top: 0,
      left,
      width,
      height: 100,
    }));
    const getLocation = vi.spyOn(popup as any, 'getLocation').mockReturnValue(null);

    (popup as any).updateLocation();
    expect(getLocation).toHaveBeenLastCalledWith(popupElement, popup.state.location, false);
    left = 10; // Прокрутка меняет положение, но не размер вьюпорта.
    (popup as any).updateLocation();
    expect(getLocation).toHaveBeenLastCalledWith(popupElement, popup.state.location, false);
    width = 250;
    (popup as any).updateLocation();
    expect(getLocation).toHaveBeenLastCalledWith(popupElement, popup.state.location, true);
    (popup as any).updateLocation();
    expect(getLocation).toHaveBeenLastCalledWith(popupElement, popup.state.location, false);
  });

  it('measures an anchor offset once per position in each update', () => {
    const getAnchorOffsetY = vi.fn().mockReturnValueOnce(undefined).mockReturnValue(10);
    const { popup } = mountPopup({ positions: ['right top'], getAnchorOffsetY });
    (popup as any).lastPopupContentElement = document.createElement('div');
    vi.spyOn(PopupHelper, 'isFullyVisible').mockReturnValue(false);

    act(() => popup['updateLocation']());
    expect(getAnchorOffsetY).toHaveBeenCalledTimes(1);

    act(() => popup['updateLocation']());
    expect(getAnchorOffsetY).toHaveBeenCalledTimes(2);
  });

  it('picks first fully visible position before fallback heuristic', () => {
    const popupElement = document.createElement('div');
    const { popup, anchorElement } = mountPopup({
      positions: ['bottom left', 'top left', 'bottom right'],
    });

    vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) =>
      element === anchorElement
        ? { top: 0, left: 0, width: 100, height: 20 }
        : { top: 0, left: 0, width: 120, height: 60 },
    );
    vi.spyOn(popup as any, 'getCoordinates').mockImplementation((_anchorRect, _popupRect, position) => {
      switch (position) {
        case 'bottom left':
          return { top: 10, left: 10 };
        case 'top left':
          return { top: 20, left: 20 };
        default:
          return { top: 30, left: 30 };
      }
    });
    vi.spyOn(PopupHelper, 'isFullyVisible').mockImplementation((coordinates) => coordinates.top === 20);
    const pickFallbackPositionSpy = vi.spyOn(popup as any, 'pickBestFallbackPosition');

    const result = (popup as any).getLocation(popupElement);

    expect(result).toEqual({
      coordinates: { top: 20, left: 20 },
      position: 'top left',
      isFullyVisible: true,
      pinOffset: 0,
    });
    expect(pickFallbackPositionSpy).not.toHaveBeenCalled();
  });

  it('detects location change when only pinOffset changes', () => {
    const { popup } = mountPopup();

    const previousLocation = {
      position: 'top center' as const,
      coordinates: { top: 10, left: 20 },
      isFullyVisible: true,
      pinOffset: 0,
    };
    const nextLocation = {
      position: 'top center' as const,
      coordinates: { top: 10, left: 20 },
      isFullyVisible: true,
      pinOffset: 15,
    };

    expect((popup as any).locationEquals(previousLocation, nextLocation)).toBe(false);
  });

  it('renders pin after desktop fallback from top to bottom', async () => {
    const anchor = document.createElement('button');
    Object.defineProperty(anchor, 'offsetWidth', { configurable: true, value: 100 });
    Object.defineProperty(anchor, 'offsetHeight', { configurable: true, value: 30 });

    vi.spyOn(PopupHelper, 'getElementAbsoluteRect').mockImplementation((element) => {
      if (element === anchor) {
        return { top: 50, left: 50, width: 100, height: 30 };
      }

      const htmlElement = element as HTMLElement;
      return {
        top: 0,
        left: 0,
        width: htmlElement.offsetWidth || 200,
        height: htmlElement.offsetHeight || 120,
      };
    });
    vi.spyOn(PopupHelper, 'isFullyVisible').mockImplementation((coordinates) => coordinates.top >= 0);

    render(
      <Popup
        hasPin
        positions={['top left', 'bottom left']}
        pos="top left"
        tryPreserveFirstRenderedPosition
        opened
        anchorElement={anchor}
        disableAnimations
      >
        Test content
      </Popup>,
    );

    await waitFor(() => {
      expect(screen.getByTestId(PopupDataTids.popupPin)).toBeInTheDocument();
    });
  });

  it.each(['left middle', 'right middle'] as const)(
    'should not call horizontal position helper for side position %s',
    (position) => {
      const { popup } = mountPopup();
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const getHorizontalPositionSpy = vi.spyOn(PopupHelper, 'getHorizontalPosition');
      const margin = parseInt(popup['theme'].popupMargin);

      const result = popup['getCoordinates'](
        { top: 10, left: 20, width: 30, height: 40 },
        { top: 0, left: 0, width: 50, height: 60 },
        position,
      );

      expect(getHorizontalPositionSpy).not.toHaveBeenCalled();
      expect(consoleSpy).not.toHaveBeenCalled();
      expect(result).toEqual(
        position === 'left middle' ? { top: 0, left: 20 - 50 - margin } : { top: 0, left: 20 + 30 + margin },
      );
    },
  );

  it('ignores partially visible left positions among area candidates', () => {
    const { popup } = mountPopup();
    const bestCandidate = (popup as any).pickBestAreaCandidate(
      [
        {
          position: 'left middle',
          coordinates: { top: 0, left: 0 },
          overflowCount: 1,
          visibleArea: 500,
          isFullyVisible: false,
          isAreaEligible: false,
        },
        {
          position: 'top left',
          coordinates: { top: 0, left: 0 },
          overflowCount: 2,
          visibleArea: 300,
          isFullyVisible: false,
          isAreaEligible: true,
        },
      ],
      new Set(['top left']),
    );

    expect(bestCandidate?.position).toBe('top left');
  });

  it('prefers position from original positions when visible area is equal', () => {
    const { popup } = mountPopup();
    const bestCandidate = (popup as any).pickBestAreaCandidate(
      [
        {
          position: 'bottom center',
          coordinates: { top: 0, left: 0 },
          overflowCount: 1,
          visibleArea: 300,
          isFullyVisible: false,
          isAreaEligible: true,
        },
        {
          position: 'top left',
          coordinates: { top: 0, left: 0 },
          overflowCount: 1,
          visibleArea: 300,
          isFullyVisible: false,
          isAreaEligible: true,
        },
      ],
      new Set(['top left']),
    );

    expect(bestCandidate?.position).toBe('top left');
  });

  it('picks area-based fallback when there is visible area', () => {
    const { popup } = mountPopup();
    const candidateByPosition = {
      'bottom center': {
        position: 'bottom center',
        coordinates: { top: 0, left: 0 },
        overflowCount: 3,
        visibleArea: 0,
        isFullyVisible: false,
        isAreaEligible: true,
      },
      'top left': {
        position: 'top left',
        coordinates: { top: 0, left: 0 },
        overflowCount: 2,
        visibleArea: 400,
        isFullyVisible: false,
        isAreaEligible: true,
      },
      'right middle': {
        position: 'right middle',
        coordinates: { top: 0, left: 0 },
        overflowCount: 1,
        visibleArea: 200,
        isFullyVisible: false,
        isAreaEligible: true,
      },
    };

    vi.spyOn(popup as any, 'getCoordinates').mockReturnValue({ top: 0, left: 0 });
    vi.spyOn(PopupHelper, 'getOverflowEdges').mockReturnValue({
      top: false,
      bottom: true,
      left: false,
      right: false,
    });
    vi.spyOn(PopupHelper, 'getPreferredDirection').mockReturnValue('top');
    vi.spyOn(PopupHelper, 'getOrderedFallbackCandidates').mockReturnValue([
      'bottom center',
      'top left',
      'right middle',
    ]);
    vi.spyOn(PopupHelper, 'getViewportAbsoluteRect').mockReturnValue({ top: 0, left: 0, width: 1000, height: 1000 });
    vi.spyOn(popup as any, 'evaluateFallbackCandidate').mockImplementation(
      (position) => candidateByPosition[position as keyof typeof candidateByPosition],
    );

    const bestPosition = (popup as any).pickBestFallbackPosition(
      ['top left', 'right middle'],
      { top: 0, left: 0, width: 10, height: 10 },
      { top: 0, left: 0, width: 20, height: 20 },
    );

    expect(bestPosition).toBe('top left');
  });

  it('falls back to minimum overflowCount when there is no visible area', () => {
    const { popup } = mountPopup();
    const candidateByPosition = {
      'bottom center': {
        position: 'bottom center',
        coordinates: { top: 0, left: 0 },
        overflowCount: 3,
        visibleArea: 0,
        isFullyVisible: false,
        isAreaEligible: true,
      },
      'top left': {
        position: 'top left',
        coordinates: { top: 0, left: 0 },
        overflowCount: 2,
        visibleArea: 0,
        isFullyVisible: false,
        isAreaEligible: true,
      },
      'right middle': {
        position: 'right middle',
        coordinates: { top: 0, left: 0 },
        overflowCount: 1,
        visibleArea: 0,
        isFullyVisible: false,
        isAreaEligible: true,
      },
    };

    vi.spyOn(popup as any, 'getCoordinates').mockReturnValue({ top: 0, left: 0 });
    vi.spyOn(PopupHelper, 'getOverflowEdges').mockReturnValue({
      top: true,
      bottom: true,
      left: false,
      right: false,
    });
    vi.spyOn(PopupHelper, 'getPreferredDirection').mockReturnValue('bottom');
    vi.spyOn(PopupHelper, 'getOrderedFallbackCandidates').mockReturnValue([
      'bottom center',
      'top left',
      'right middle',
    ]);
    vi.spyOn(PopupHelper, 'getViewportAbsoluteRect').mockReturnValue({ top: 0, left: 0, width: 1000, height: 1000 });
    vi.spyOn(popup as any, 'evaluateFallbackCandidate').mockImplementation(
      (position) => candidateByPosition[position as keyof typeof candidateByPosition],
    );

    const bestPosition = (popup as any).pickBestFallbackPosition(
      ['top left', 'right middle'],
      { top: 0, left: 0, width: 10, height: 10 },
      { top: 0, left: 0, width: 20, height: 20 },
    );

    expect(bestPosition).toBe('right middle');
  });
});

describe('rootNode', () => {
  const popupRef = React.createRef<Popup & InstanceWithRootNode>();

  const TestPopup = ({ opened }: Pick<PopupProps, 'opened'>) => {
    const anchor = <button />;

    return (
      <Popup
        positions={['bottom left', 'bottom right', 'top left', 'top right']}
        opened={opened}
        anchorElement={anchor}
        disableAnimations
        ref={popupRef}
      >
        Test content
      </Popup>
    );
  };

  const testRootNode = (
    Component: ({ opened }: Pick<PopupProps, 'opened'>) => JSX.Element,
    popupRef: React.RefObject<(Popup & InstanceWithRootNode) | null>,
    dataTid: string,
  ) => {
    it('is null by default when closed and getRootNode is defined', () => {
      render(<Component opened={false} />);

      expect(popupRef.current?.getRootNode).toBeDefined();

      const rootNode = popupRef.current?.getRootNode();
      expect(popupRef.current).not.toBeNull();
      expect(rootNode).toBeNull();
    });

    it('is content container when opened and is null when closed', async () => {
      const { rerender } = render(<Component opened />);

      await waitFor(() => {
        const rootNode = popupRef.current?.getRootNode();

        expect(popupRef.current).not.toBeNull();
        expect(rootNode).toBeInstanceOf(HTMLElement);

        if (rootNode instanceof HTMLElement) {
          expect(rootNode.dataset.tid).toBe(dataTid);
        }
      });

      rerender(<Component opened={false} />);

      await waitFor(() => {
        const rootNode = popupRef.current?.getRootNode();
        expect(popupRef.current).not.toBeNull();
        expect(rootNode).toBeNull();
      });
    });
  };

  describe('on desktop', () => {
    testRootNode(TestPopup, popupRef, PopupDataTids.root);
  });
  describe('on mobile', () => {
    beforeEach(() => {
      vi.spyOn(ResponsiveLayoutHooks, 'useResponsiveLayout').mockReturnValue({ isMobile: true });
    });

    afterEach(() => {
      cleanup();
      vi.restoreAllMocks();
    });

    testRootNode(TestPopup, popupRef, MobilePopupDataTids.container);

    it('closes on backdrop click', () => {
      const onCloseRequest = vi.fn();
      const anchor = document.createElement('button');

      render(
        <Popup opened anchorElement={anchor} disableAnimations mobileOnCloseRequest={onCloseRequest}>
          Test content
        </Popup>,
      );

      fireEvent.click(screen.getByTestId(MobilePopupDataTids.backdrop));

      expect(onCloseRequest).toHaveBeenCalledTimes(1);
    });

    it('calls onCloseRequest once for a single backdrop click sequence', () => {
      const onCloseRequest = vi.fn();
      const anchor = document.createElement('button');

      render(
        <Popup opened anchorElement={anchor} disableAnimations mobileOnCloseRequest={onCloseRequest}>
          Test content
        </Popup>,
      );

      const backdrop = screen.getByTestId(MobilePopupDataTids.backdrop);
      fireEvent.mouseDown(backdrop);
      fireEvent.click(backdrop);

      expect(onCloseRequest).toHaveBeenCalledTimes(1);
    });

    it('does not bubble backdrop click outside', () => {
      const onCloseRequest = vi.fn();
      const onOuterClick = vi.fn();
      const anchor = document.createElement('button');

      render(
        <div onClick={onOuterClick}>
          <Popup opened anchorElement={anchor} disableAnimations mobileOnCloseRequest={onCloseRequest}>
            Test content
          </Popup>
        </div>,
      );

      fireEvent.click(screen.getByTestId(MobilePopupDataTids.backdrop));

      expect(onCloseRequest).toHaveBeenCalledTimes(1);
      expect(onOuterClick).not.toHaveBeenCalled();
    });
  });

  describe('properly renders opened/closed states', () => {
    const popupText = 'Test content';
    const popupRef = React.createRef<Popup & InstanceWithRootNode>();
    const TestPopup = ({ opened }: Pick<PopupProps, 'opened'>) => {
      const anchor = <button />;
      return (
        <Popup opened={opened} anchorElement={anchor} disableAnimations ref={popupRef}>
          {popupText}
        </Popup>
      );
    };

    it('initially closed - then opened - closed again', async () => {
      const { rerender } = render(<TestPopup opened={false} />);
      expect(screen.queryByText(popupText)).not.toBeInTheDocument();
      rerender(<TestPopup opened />);
      expect(screen.queryByText(popupText)).toBeInTheDocument();
      rerender(<TestPopup opened={false} />);
      expect(screen.queryByText(popupText)).not.toBeInTheDocument();
    });
  });
});

describe('hover bridge', () => {
  const renderOpenedPopup = async (props: Partial<PopupProps> = {}) => {
    const anchor = document.createElement('button');
    document.body.appendChild(anchor);

    const { rerender, unmount } = render(
      <Popup opened={false} anchorElement={anchor} disableAnimations positions={['top center']} {...props}>
        Content
      </Popup>,
    );

    act(() => {
      rerender(
        <Popup opened anchorElement={anchor} disableAnimations positions={['top center']} {...props}>
          Content
        </Popup>,
      );
    });
    await delay(100);

    return {
      unmount: () => {
        unmount();
        anchor.remove();
      },
    };
  };

  it.each([
    ['top center', 'bottom'],
    ['bottom center', 'top'],
    ['left middle', 'right'],
    ['right middle', 'left'],
  ] as const)('renders bridge toward anchor for %s', async (position, expectedSide) => {
    const { unmount } = await renderOpenedPopup({ positions: [position] });

    const bridge = screen.getByTestId(PopupDataTids.hoverBridge);
    expect(bridge).toHaveAttribute('data-side', expectedSide);

    unmount();
  });

  it('does not render bridge when margin is 0', async () => {
    const { unmount } = await renderOpenedPopup({ margin: 0 });

    expect(screen.queryByTestId(PopupDataTids.hoverBridge)).not.toBeInTheDocument();

    unmount();
  });
});
