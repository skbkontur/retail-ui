import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { PopupDataTids } from '../../../internal/Popup/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { defaultLangCode } from '../../../lib/locale/constants.js';
import { LIGHT_THEME } from '../../../lib/theming/themes/LightTheme.js';
import { clickOutside, delay } from '../../../lib/utils.js';
import { Button } from '../../Button/index.js';
import { createMobileLayoutMock } from '../../TimePicker/__tests__/mobileLayoutMock.js';
import { TooltipLocaleHelper } from '../locale/index.js';
import { Tooltip, TooltipDataTids } from '../Tooltip.js';
import type { TooltipProps } from '../Tooltip.js';

/** Wraps test and runs it twice with external and child anchor */
const withVariousAnchors = (testFn: (render: (props: Partial<TooltipProps>) => { anchor: HTMLElement }) => void) => {
  const childAnchorRef = React.createRef<HTMLButtonElement>();
  const externalAnchor = document.createElement('button');

  const getExternalAnchor = () => externalAnchor;
  const getChildAnchor = () => {
    const anchor = childAnchorRef.current;
    if (anchor === null) {
      // eliminate null from anchor type
      throw new Error('childAnchor is null');
    }
    return anchor;
  };

  describe.each([
    ['external anchor', getExternalAnchor, { anchorElement: externalAnchor }],
    ['child anchor', getChildAnchor, { children: <button ref={childAnchorRef} /> }],
  ])('%s', (_, getAnchor, tooltipProps) => {
    const renderTooltip = (props: Partial<TooltipProps>) => {
      render(<Tooltip render={() => <div />} {...tooltipProps} {...props} />);
      return { anchor: getAnchor() };
    };

    beforeEach(() => {
      document.body.appendChild(externalAnchor);
    });

    afterEach(() => {
      externalAnchor?.parentNode?.removeChild(externalAnchor);
    });

    testFn(renderTooltip);
  });
};

describe('Tooltip', () => {
  const renderTooltip = () => '';

  describe('triggers', () => {
    describe('click', () => {
      withVariousAnchors((renderTooltip) => {
        it('opens after click by anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'click' });

          await userEvent.click(anchor);
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('contains close button', async () => {
          const { anchor } = renderTooltip({ trigger: 'click' });

          await userEvent.click(anchor);
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toContainHTML('<svg');
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('keeps open after second click by anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'click' });

          await userEvent.click(anchor);
          const content = screen.getByTestId(TooltipDataTids.content);

          await userEvent.click(anchor);
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('keeps open after click by content', async () => {
          const { anchor } = renderTooltip({ trigger: 'click' });

          await userEvent.click(anchor);
          const content = screen.getByTestId(TooltipDataTids.content);

          await userEvent.click(content);
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('closes after click outside', async () => {
          const { anchor } = renderTooltip({ trigger: 'click' });

          await userEvent.click(anchor);
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();

          await userEvent.click(document.body);
          expect(content).not.toBeInTheDocument();
        });
      });
    });

    describe('focus', () => {
      withVariousAnchors((renderTooltip) => {
        it('opens by focus on anchor', () => {
          const { anchor } = renderTooltip({ trigger: 'focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('does not contain close button', async () => {
          const { anchor } = renderTooltip({ trigger: 'focus' });

          await userEvent.click(anchor);
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).not.toContainHTML('viewBox="0 0 10 10"');
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('keeps open after click on anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          await userEvent.click(anchor);
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('closes after click on content', async () => {
          const { anchor } = renderTooltip({ trigger: 'focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();

          await userEvent.click(content);
          expect(content).not.toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('closes after click outside', async () => {
          const { anchor } = renderTooltip({ trigger: 'focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();

          await userEvent.click(document.body);
          expect(content).not.toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('closes after blur', () => {
          const { anchor } = renderTooltip({ trigger: 'focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();
          act(() => {
            anchor.blur();
          });
          expect(content).not.toBeInTheDocument();
        });
      });
    });

    describe('hover&focus', () => {
      withVariousAnchors((renderTooltip) => {
        it('opens by hover on anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });

          await userEvent.hover(anchor);

          await waitFor(() => {
            const content = screen.getByTestId(TooltipDataTids.content);
            expect(content).toBeInTheDocument();
          });
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('opens by focus on anchor', () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('openes by hover and keeps open after click on anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });

          await userEvent.hover(anchor);
          await waitFor(async () => {
            const content = screen.getByTestId(TooltipDataTids.content);
            expect(content).toBeInTheDocument();

            await userEvent.click(anchor);
            expect(content).toBeInTheDocument();
          });
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('openes by hover and keeps open after click on content', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });

          await userEvent.hover(anchor);
          await waitFor(async () => {
            const content = screen.getByTestId(TooltipDataTids.content);
            expect(content).toBeInTheDocument();

            await userEvent.click(content);
            expect(content).toBeInTheDocument();
          });
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('openes by focus and keeps open after click on anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });

          anchor.focus();
          await waitFor(async () => {
            const content = screen.getByTestId(TooltipDataTids.content);
            expect(content).toBeInTheDocument();

            await userEvent.click(anchor);
            expect(content).toBeInTheDocument();
          });
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('openes by focus and keeps open after click on content', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });

          anchor.focus();
          await waitFor(async () => {
            const content = screen.getByTestId(TooltipDataTids.content);
            expect(content).toBeInTheDocument();

            await userEvent.click(content);
            expect(content).toBeInTheDocument();
          });
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('closes after click outside', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });

          await userEvent.hover(anchor);
          await waitFor(async () => {
            const content = screen.getByTestId(TooltipDataTids.content);
            expect(content).toBeInTheDocument();

            await userEvent.click(document.body);
            expect(content).not.toBeInTheDocument();
          });
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('closes after blur', async () => {
          const { anchor } = renderTooltip({ trigger: 'hover&focus' });
          act(() => {
            anchor.focus();
          });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();
          act(() => {
            anchor.blur();
          });
          expect(content).not.toBeInTheDocument();
        });
      });
    });

    describe('opened', () => {
      withVariousAnchors((renderTooltip) => {
        it('opened by default', async () => {
          renderTooltip({ trigger: 'opened' });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('keeps open after click on anchor', async () => {
          const { anchor } = renderTooltip({ trigger: 'opened' });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();

          await userEvent.click(anchor);
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('keeps open after click on content', async () => {
          renderTooltip({ trigger: 'opened' });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();

          await userEvent.click(content);
          expect(content).toBeInTheDocument();
        });
      });

      withVariousAnchors((renderTooltip) => {
        it('keeps open after click outside', async () => {
          renderTooltip({ trigger: 'opened' });
          const content = screen.getByTestId(TooltipDataTids.content);

          expect(content).toBeInTheDocument();

          await userEvent.click(document.body);
          expect(content).toBeInTheDocument();
        });
      });
    });
  });

  it('keeps child ref', () => {
    interface CompProps {
      refFn: (element: HTMLDivElement) => void;
    }
    const Comp = ({ refFn }: CompProps) => {
      return (
        <Tooltip render={renderTooltip}>
          <div ref={refFn} />
        </Tooltip>
      );
    };
    const refFn1 = vi.fn();
    const refFn2 = vi.fn();

    const { rerender } = render(<Comp refFn={refFn1} />);

    rerender(<Comp refFn={refFn2} />);

    expect(refFn1.mock.calls).toHaveLength(2);
    expect(refFn1.mock.calls[0][0]).toBeTruthy();
    expect(refFn1.mock.calls[1][0]).toBeNull();

    expect(refFn2.mock.calls).toHaveLength(1);
  });

  it('does not show tooltip in render func returned false', () => {
    render(
      <div id="bar">
        <Tooltip trigger="opened" render={() => null}>
          bar
        </Tooltip>
      </div>,
    );
    expect(screen.queryByTestId(TooltipDataTids.root)).not.toBeInTheDocument();
  });

  it('calls `onCloseClick` when click on the cross', async () => {
    const onClose = vi.fn();
    render(
      <Tooltip trigger="opened" render={renderTooltip} onCloseClick={onClose}>
        <div />
      </Tooltip>,
    );
    await userEvent.click(screen.getByTestId(TooltipDataTids.crossIcon));
    expect(onClose.mock.calls).toHaveLength(1);
  });

  describe('calls `onOpen`', () => {
    it('with "opened" trigger', () => {
      const onOpen = vi.fn();
      render(
        <Tooltip trigger="opened" render={renderTooltip} onOpen={onOpen}>
          <div />
        </Tooltip>,
      );
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
      expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it('with "focus" trigger', async () => {
      const onOpen = vi.fn();
      render(
        <Tooltip trigger="focus" render={renderTooltip} onOpen={onOpen}>
          <button />
        </Tooltip>,
      );

      expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();

      await userEvent.tab();
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();

      await waitFor(() => {
        expect(onOpen.mock.calls).toHaveLength(1);
      });
    });
  });

  describe('calls `onClose`', () => {
    const onClose = vi.fn();

    beforeEach(() => {
      onClose.mockClear();
    });

    it('with "click" trigger', async () => {
      render(
        <Tooltip trigger="click" render={renderTooltip} onClose={onClose}>
          <button />
        </Tooltip>,
      );
      await userEvent.click(screen.getByRole('button'));
      act(() => {
        clickOutside();
      });

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('when trigger changes to "closed"', () => {
      const { rerender } = render(
        <Tooltip trigger="opened" onClose={onClose} render={renderTooltip}>
          <div />
        </Tooltip>,
      );

      rerender(
        <Tooltip trigger="closed" onClose={onClose} render={renderTooltip}>
          <div />
        </Tooltip>,
      );

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('calls `show/hide` functions', () => {
    const Content = () => <div />;

    it('when trigger is "manual"', () => {
      const tooltipRef = React.createRef<Tooltip>();

      render(
        <Tooltip trigger="manual" render={() => <Content />} ref={tooltipRef}>
          <div />
        </Tooltip>,
      );
      act(() => {
        tooltipRef.current?.show();
      });

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
      act(() => {
        tooltipRef.current?.hide();
      });
      expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
    });

    it('when trigger is "opened"', () => {
      const tooltipRef = React.createRef<Tooltip>();

      render(
        <Tooltip trigger="opened" render={() => <Content />} ref={tooltipRef}>
          <div />
        </Tooltip>,
      );

      tooltipRef.current?.hide();

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });

    it('when trigger is "closed"', () => {
      const tooltipRef = React.createRef<Tooltip>();

      render(
        <Tooltip trigger="closed" render={() => <Content />} ref={tooltipRef}>
          <div />
        </Tooltip>,
      );
      tooltipRef.current?.show();

      expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
    });
  });

  it('renders stateless children component without errors', () => {
    function PureComponent() {
      return <div>i&apos;m pure component!</div>;
    }

    render(
      <Tooltip trigger="opened" render={renderTooltip}>
        <PureComponent />
      </Tooltip>,
    );
    expect(screen.getByText("i'm pure component!")).toBeInTheDocument();
  });

  it('renders stateful children component without errors', () => {
    class StatefulComponent extends React.Component {
      public render() {
        return <div>Stateful Component!</div>;
      }
    }

    render(
      <Tooltip trigger="opened" render={renderTooltip}>
        <StatefulComponent />
      </Tooltip>,
    );
    expect(screen.getByText('Stateful Component!')).toBeInTheDocument();
  });

  it('reset opened state by `tigger="closed"` prop', () => {
    const Content = () => <div />;

    const { rerender } = render(
      <Tooltip trigger="click" disableAnimations render={() => <Content />}>
        <Button>Click me</Button>
      </Tooltip>,
    );

    expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
    act(() => {
      screen.getByRole('button').click();
    });

    expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();

    rerender(
      <Tooltip trigger="closed" disableAnimations render={() => <Content />}>
        <Button>Click me</Button>
      </Tooltip>,
    );

    expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();

    rerender(
      <Tooltip trigger="hover" disableAnimations render={() => <Content />}>
        <Button>Click me</Button>
      </Tooltip>,
    );

    expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
  });

  describe('calls onCloseRequest on clickOutside when tooltip is opened', () => {
    const Content = () => <div />;
    const onCloseRequest = vi.fn();

    beforeEach(() => {
      onCloseRequest.mockClear();
    });

    it('with "click" trigger', async () => {
      render(
        <Tooltip trigger="click" disableAnimations render={() => <Content />} onCloseRequest={onCloseRequest}>
          <button>Anchor</button>
        </Tooltip>,
      );

      await userEvent.click(screen.getByRole('button'));

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
      clickOutside();

      expect(onCloseRequest).toHaveBeenCalledTimes(1);
    });

    it('with "opened" trigger', () => {
      render(
        <Tooltip trigger="opened" disableAnimations render={() => <Content />} onCloseRequest={onCloseRequest}>
          <button>Anchor</button>
        </Tooltip>,
      );
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();

      clickOutside();

      expect(onCloseRequest).toHaveBeenCalledTimes(1);
    });

    it('should be called with event', async () => {
      render(
        <Tooltip trigger="click" disableAnimations render={() => <Content />} onCloseRequest={onCloseRequest}>
          <button>Anchor</button>
        </Tooltip>,
      );
      await userEvent.click(screen.getByRole('button'));
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();

      clickOutside();

      const event = document.createEvent('HTMLEvents');
      expect(onCloseRequest).toHaveBeenCalledWith(event);
    });
  });

  describe('with custom showDelay prop value', () => {
    const showDelay = 400;
    const renderContent = () => <div>Content</div>;

    const TooltipWithCustomDelay = () => (
      <Tooltip render={renderContent} delayBeforeShow={showDelay} pos="right top">
        <button>Show</button>
      </Tooltip>
    );

    it('renders correctly after delay', async () => {
      render(<TooltipWithCustomDelay />);

      await userEvent.hover(screen.getByRole('button', { name: 'Show' }));

      await delay(showDelay);

      expect(await screen.findByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });
    it(`doesn't render prematurely`, async () => {
      render(<TooltipWithCustomDelay />);

      await userEvent.hover(screen.getByRole('button', { name: 'Show' }));

      await waitFor(() => {
        expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
      });
    });
  });

  describe('allowedPositions', () => {
    let mobileLayout: ReturnType<typeof createMobileLayoutMock>;

    beforeEach(() => {
      mobileLayout = createMobileLayoutMock(true);
      mobileLayout.install();
    });

    afterEach(() => {
      mobileLayout.restore();
    });

    it('falls back to mobile positions when custom allowedPositions has no available positions', () => {
      render(
        <Tooltip
          trigger="opened"
          allowedPositions={['left middle', 'right middle']}
          pos="left"
          render={() => <div>Content</div>}
        >
          <button type="button">Anchor</button>
        </Tooltip>,
      );

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
      expect(screen.getByTestId(TooltipDataTids.root).className).toMatch(/popup-position-(top|bottom)-/);
    });

    it('keeps custom allowedPositions on desktop and falls back to mobile positions after layout change', async () => {
      mobileLayout.setMobileLayout(false);

      render(
        <Tooltip
          trigger="opened"
          allowedPositions={['left middle', 'right middle']}
          pos="left"
          render={() => <div>Content</div>}
        >
          <button type="button">Anchor</button>
        </Tooltip>,
      );

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
      expect(screen.getByTestId(TooltipDataTids.root)).toHaveClass('popup-position-left-middle');

      mobileLayout.setMobileLayout(true);

      await waitFor(() => {
        expect(screen.getByTestId(TooltipDataTids.root).className).toMatch(/popup-position-(top|bottom)-/);
      });
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });
  });

  it('keeps hover trigger in a narrow viewport when the device supports hover', async () => {
    const oldMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === LIGHT_THEME.mobileMediaQuery || query === '(hover: hover)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));

    try {
      render(
        <Tooltip trigger="hover" disableAnimations render={() => <div>Content</div>}>
          <button type="button">Anchor</button>
        </Tooltip>,
      );

      await userEvent.hover(screen.getByRole('button', { name: 'Anchor' }));
      expect(await screen.findByTestId(TooltipDataTids.content)).toBeInTheDocument();
      expect(screen.getByTestId(TooltipDataTids.crossIcon)).toBeInTheDocument();
    } finally {
      window.matchMedia = oldMatchMedia;
    }
  });

  it('clears hoverTimeout timer after unmount', async () => {
    vi.spyOn(window, 'setTimeout');
    vi.spyOn(window, 'clearTimeout');

    const tooltipRef = React.createRef<Tooltip>();

    const { unmount } = render(
      <Tooltip disableAnimations render={() => <div />} ref={tooltipRef}>
        <Button>Anchor</Button>
      </Tooltip>,
    );

    // @ts-expect-error: Use of private property.
    expect(tooltipRef.current.hoverTimeout).toBeUndefined();

    await userEvent.hover(screen.getByRole('button'));

    // @ts-expect-error: Use of private property.
    const { hoverTimeout } = tooltipRef.current;

    expect(hoverTimeout).toBeDefined();

    unmount();

    expect(clearTimeout).toHaveBeenCalledWith(hoverTimeout);
  });

  describe('hover bridge keeps tooltip open', () => {
    it('stays open when mouse leaves anchor onto hover bridge', async () => {
      render(
        <Tooltip trigger="hover" disableAnimations render={() => <div>Content</div>} pos="top center">
          <button type="button">Anchor</button>
        </Tooltip>,
      );

      const anchor = screen.getByRole('button');
      await userEvent.hover(anchor);
      await delay(Tooltip.delay);

      expect(await screen.findByTestId(TooltipDataTids.content)).toBeInTheDocument();
      const bridge = await screen.findByTestId(PopupDataTids.hoverBridge);

      // Direct move onto bridge: relatedTarget is bridge — must not schedule close.
      fireEvent.mouseLeave(anchor, { relatedTarget: bridge });
      await delay(Tooltip.delay);

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });

    it('stays open when mouse enters popup after leaving anchor', async () => {
      render(
        <Tooltip trigger="hover" disableAnimations render={() => <div>Content</div>} pos="top center">
          <button type="button">Anchor</button>
        </Tooltip>,
      );

      const anchor = screen.getByRole('button');
      await userEvent.hover(anchor);
      await delay(Tooltip.delay);

      expect(await screen.findByTestId(TooltipDataTids.content)).toBeInTheDocument();
      const popupRoot = await screen.findByTestId(TooltipDataTids.root);
      await screen.findByTestId(PopupDataTids.hoverBridge);

      fireEvent.mouseLeave(anchor, { relatedTarget: document.body });
      fireEvent.mouseEnter(popupRoot);
      await delay(Tooltip.delay);

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });

    it('closes after leave when mouse does not enter popup', async () => {
      render(
        <Tooltip trigger="hover" disableAnimations render={() => <div>Content</div>} pos="top center">
          <button type="button">Anchor</button>
        </Tooltip>,
      );

      const anchor = screen.getByRole('button');
      await userEvent.hover(anchor);
      await delay(Tooltip.delay);

      expect(await screen.findByTestId(TooltipDataTids.content)).toBeInTheDocument();

      fireEvent.mouseLeave(anchor, { relatedTarget: document.body });
      await delay(Tooltip.delay);

      await waitFor(() => {
        expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
      });
    });
  });

  describe('a11y', () => {
    setupAxeChecks();
    it.each([true, false])(
      'aria-describedby on the anchor linking to tooltip content (enableDropdownsA11y=%s)',
      (enabled) => {
        renderWithReactUIFeatureFlags(
          <Tooltip render={() => 'Tooltip Content'} trigger="opened">
            <button>Anchor</button>
          </Tooltip>,
          { enableDropdownsA11y: enabled },
        );
        const anchor = screen.getByRole('button', { name: 'Anchor' });
        const tooltip = screen.getByTestId(TooltipDataTids.root);

        if (enabled) {
          expect(anchor).toHaveAttribute('aria-describedby', tooltip.id);
        } else {
          expect(anchor).not.toHaveAttribute('aria-describedby');
        }
      },
    );

    it('sets accessible name on the close button', () => {
      render(
        <Tooltip render={() => 'Tooltip Content'} trigger="opened">
          <button>Anchor</button>
        </Tooltip>,
      );

      const closeButton = within(screen.getByTestId(TooltipDataTids.crossIcon)).getByRole('button');
      expect(closeButton).toHaveAttribute(
        'aria-label',
        TooltipLocaleHelper.get(defaultLangCode).closeButtonAriaLabel as string,
      );
    });

    it('makes the close button tabbable in dialog with enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="opened" role="dialog" aria-label="Tooltip dialog">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: true },
      );

      const closeButton = within(screen.getByTestId(TooltipDataTids.crossIcon)).getByRole('button');
      expect(closeButton).toHaveAttribute('tabindex', '0');
    });

    it('keeps the close button out of tab order in dialog without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="opened" role="dialog" aria-label="Tooltip dialog">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: false },
      );

      const closeButton = within(screen.getByTestId(TooltipDataTids.crossIcon)).getByRole('button');
      expect(closeButton).toHaveAttribute('tabindex', '-1');
    });

    it('keeps the close button out of tab order for tooltip role with enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="opened">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: true },
      );

      const closeButton = within(screen.getByTestId(TooltipDataTids.crossIcon)).getByRole('button');
      expect(closeButton).toHaveAttribute('tabindex', '-1');
    });

    it('hides tooltip on Escape', async () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="click">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: true },
      );
      const anchor = screen.getByRole('button', { name: 'Anchor' });
      await userEvent.click(anchor);

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
    });

    it('does not hide tooltip on Escape without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="click">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: false },
      );
      const anchor = screen.getByRole('button', { name: 'Anchor' });
      await userEvent.click(anchor);

      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });

    it('moves focus into the dialog on open and closes it when focus leaves', async () => {
      render(
        <>
          <Tooltip render={() => <button>Inside</button>} trigger="click" role="dialog">
            <button>Anchor</button>
          </Tooltip>
          <button>Outside</button>
        </>,
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });
      await userEvent.click(anchor);

      const content = screen.getByTestId(TooltipDataTids.content);
      expect(content).toBeInTheDocument();
      await waitFor(() => {
        expect(content).toContainElement(document.activeElement as HTMLElement);
      });

      await userEvent.tab();
      expect(anchor).toHaveFocus();
      expect(content).toBeInTheDocument();

      act(() => {
        screen.getByRole('button', { name: 'Outside' }).focus();
      });

      await waitFor(() => {
        expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
      });
    });

    it('moves focus into the dialog on open and closes it when focus leaves with manual trigger', async () => {
      const tooltipRef = React.createRef<Tooltip>();

      render(
        <>
          <Tooltip render={() => <button>Inside</button>} trigger="manual" role="dialog" ref={tooltipRef}>
            <button>Anchor</button>
          </Tooltip>
          <button>Outside</button>
        </>,
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      act(() => {
        tooltipRef.current?.show();
      });

      const content = screen.getByTestId(TooltipDataTids.content);
      expect(content).toBeInTheDocument();
      await waitFor(() => {
        expect(content).toContainElement(document.activeElement as HTMLElement);
      });

      await userEvent.tab();
      expect(anchor).toHaveFocus();
      expect(content).toBeInTheDocument();

      act(() => {
        screen.getByRole('button', { name: 'Outside' }).focus();
      });

      await waitFor(() => {
        expect(screen.queryByTestId(TooltipDataTids.content)).not.toBeInTheDocument();
      });
    });

    it('does not call onCloseRequest on focus outside when manual dialog is closed', () => {
      const onCloseRequest = vi.fn();

      render(
        <>
          <Tooltip
            render={() => <button>Inside</button>}
            trigger="manual"
            role="dialog"
            onCloseRequest={onCloseRequest}
          >
            <button>Anchor</button>
          </Tooltip>
          <button>Outside</button>
        </>,
      );

      act(() => {
        screen.getByRole('button', { name: 'Outside' }).focus();
      });

      expect(onCloseRequest).not.toHaveBeenCalled();
    });

    it('sets aria attributes on anchor for dialog', async () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Content'} trigger="click" role="dialog" aria-label="Tooltip dialog">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: true },
      );
      const anchor = screen.getByRole('button', { name: 'Anchor' });

      expect(anchor).toHaveAttribute('aria-haspopup', 'dialog');
      expect(anchor).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(anchor);
      expect(anchor).toHaveAttribute('aria-expanded', 'true');

      const tooltip = screen.getByTestId(TooltipDataTids.root);
      expect(anchor).toHaveAttribute('aria-controls', tooltip.id);
      expect(anchor).not.toHaveAttribute('aria-describedby');
    });

    it('does not set aria attributes on anchor for dialog without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Content'} trigger="click" role="dialog" aria-label="Tooltip dialog">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: false },
      );
      const anchor = screen.getByRole('button', { name: 'Anchor' });

      expect(anchor).not.toHaveAttribute('aria-haspopup');
      expect(anchor).not.toHaveAttribute('aria-expanded');

      await userEvent.click(anchor);

      expect(anchor).not.toHaveAttribute('aria-expanded');
      expect(anchor).not.toHaveAttribute('aria-controls');
      expect(anchor).not.toHaveAttribute('aria-describedby');
    });

    it('sets role, aria-label and omits tabindex for dialog', async () => {
      render(
        <Tooltip render={() => <button>Inner</button>} trigger="opened" role="dialog" aria-label="My dialog">
          <button>Anchor</button>
        </Tooltip>,
      );
      const tooltip = screen.getByTestId(TooltipDataTids.root);

      expect(tooltip).toHaveAttribute('role', 'dialog');
      expect(tooltip).toHaveAttribute('aria-label', 'My dialog');
      expect(tooltip).not.toHaveAttribute('tabindex');
    });

    it.each([true, false])(
      'sets role="tooltip" and links anchor via aria-describedby (enableDropdownsA11y=%s)',
      (enabled) => {
        renderWithReactUIFeatureFlags(
          <Tooltip render={() => 'Tooltip content'} trigger="opened">
            <button>Anchor</button>
          </Tooltip>,
          { enableDropdownsA11y: enabled },
        );

        const anchor = screen.getByRole('button', { name: 'Anchor' });
        const tooltip = screen.getByTestId(TooltipDataTids.root);

        if (enabled) {
          expect(tooltip).toHaveAttribute('role', 'tooltip');
          expect(tooltip).toHaveAttribute('id');
          expect(anchor).toHaveAttribute('aria-describedby', tooltip.id);
        } else {
          expect(tooltip).not.toHaveAttribute('role');
          expect(anchor).not.toHaveAttribute('aria-describedby');
        }
      },
    );

    it('returns focus to anchor after Escape', async () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="click" role="dialog" aria-label="Tooltip dialog">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: true },
      );
      const anchor = screen.getByRole('button', { name: 'Anchor' });

      await userEvent.tab();
      expect(anchor).toHaveFocus();

      await userEvent.click(anchor);
      expect(screen.getByTestId(TooltipDataTids.root)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByTestId(TooltipDataTids.root)).not.toBeInTheDocument();
      expect(anchor).toHaveFocus();
    });

    it('does not return focus to anchor on Escape without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Tooltip render={() => 'Tooltip Content'} trigger="click" role="dialog" aria-label="Tooltip dialog">
          <button>Anchor</button>
        </Tooltip>,
        { enableDropdownsA11y: false },
      );
      const anchor = screen.getByRole('button', { name: 'Anchor' });

      await userEvent.tab();
      expect(anchor).toHaveFocus();

      await userEvent.click(anchor);
      expect(screen.getByTestId(TooltipDataTids.root)).toBeInTheDocument();

      await userEvent.keyboard('{Escape}');

      expect(screen.getByTestId(TooltipDataTids.root)).toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByTestId(TooltipDataTids.content)).toContainElement(document.activeElement as HTMLElement);
      });
    });

    it('keeps focus on anchor when tooltip opens', async () => {
      render(
        <Tooltip render={() => 'Tooltip Content'} trigger="focus">
          <button data-tid="Anchor">Anchor</button>
        </Tooltip>,
      );

      const anchor = screen.getByTestId('Anchor');

      await userEvent.tab();

      expect(anchor).toHaveFocus();
      expect(screen.getByTestId(TooltipDataTids.content)).toBeInTheDocument();
    });
  });
});
