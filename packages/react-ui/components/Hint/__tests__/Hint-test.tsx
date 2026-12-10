import { act, fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { forwardRef, useState } from 'react';

import { PopupDataTids } from '../../../internal/Popup/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { RenderEnvironmentProvider } from '../../../lib/renderEnvironment/index.js';
import { CalendarDay } from '../../Calendar/index.js';
import { Hint } from '../Hint.js';
import { HINT_DEFAULT_DELAY_BEFORE_SHOW, HINT_SKIP_DELAY_DURATION, resetForTests } from '../HintDelayController.js';

describe('Hint', () => {
  describe('hover series', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      resetForTests(window);
    });

    afterEach(() => {
      vi.clearAllTimers();
      vi.useRealTimers();
      resetForTests(window);
    });

    it('opens the next hint instantly after the previous one was shown', () => {
      render(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint A')).toBeInTheDocument();

      fireEvent.mouseLeave(screen.getByText('Anchor A'));
      fireEvent.mouseEnter(screen.getByText('Anchor B'));

      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('keeps hover series isolated between render environments', () => {
      const firstIframe = document.body.appendChild(document.createElement('iframe'));
      const secondIframe = document.body.appendChild(document.createElement('iframe'));
      const firstRoot = firstIframe.contentDocument?.body;
      const secondRoot = secondIframe.contentDocument?.body;

      if (!firstRoot || !secondRoot) {
        throw new Error('Iframe document is not available');
      }

      const firstRender = render(
        <RenderEnvironmentProvider rootNode={firstRoot}>
          <Hint text="Hint A" delayBeforeShow={0}>
            Anchor A
          </Hint>
        </RenderEnvironmentProvider>,
        { container: firstRoot },
      );
      const secondRender = render(
        <RenderEnvironmentProvider rootNode={secondRoot}>
          <Hint text="Hint B">Anchor B</Hint>
        </RenderEnvironmentProvider>,
        { container: secondRoot },
      );

      fireEvent.mouseEnter(firstRender.getByText('Anchor A'));
      expect(firstRender.getByText('Hint A')).toBeInTheDocument();

      fireEvent.mouseEnter(secondRender.getByText('Anchor B'));
      expect(secondRender.queryByText('Hint B')).not.toBeInTheDocument();

      firstRender.unmount();
      secondRender.unmount();
      firstIframe.remove();
      secondIframe.remove();
    });

    it('does not open before default delay on first hover', () => {
      render(<Hint text="Hint A">Anchor A</Hint>);

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW - 1);
      });

      expect(screen.queryByText('Hint A')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });

      expect(screen.getByText('Hint A')).toBeInTheDocument();
    });

    it('respects custom delayBeforeShow', () => {
      const customDelay = 800;
      render(
        <Hint text="Hint A" delayBeforeShow={customDelay}>
          Anchor A
        </Hint>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(customDelay - 1);
      });
      expect(screen.queryByText('Hint A')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.getByText('Hint A')).toBeInTheDocument();
    });

    it('does not warm up series if mouse leaves before opening', () => {
      render(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW - 1);
      });
      fireEvent.mouseLeave(screen.getByText('Anchor A'));

      expect(screen.queryByText('Hint A')).not.toBeInTheDocument();

      fireEvent.mouseEnter(screen.getByText('Anchor B'));
      expect(screen.queryByText('Hint B')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('applies full delay again after skip-delay window expires', () => {
      render(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint A')).toBeInTheDocument();

      fireEvent.mouseLeave(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_SKIP_DELAY_DURATION);
      });

      fireEvent.mouseEnter(screen.getByText('Anchor B'));
      expect(screen.queryByText('Hint B')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('applies full delay again after closing by Escape', () => {
      renderWithReactUIFeatureFlags(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
        { enableDropdownsA11y: true },
      );

      fireEvent.focus(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint A')).toBeInTheDocument();

      act(() => {
        fireEvent.keyDown(document, { key: 'Escape' });
      });
      expect(screen.queryByText('Hint A')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_SKIP_DELAY_DURATION);
      });

      fireEvent.mouseEnter(screen.getByText('Anchor B'));
      expect(screen.queryByText('Hint B')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('opens subsequent hint instantly even with a larger delayBeforeShow', () => {
      render(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B" delayBeforeShow={2000}>
            Anchor B
          </Hint>
        </>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint A')).toBeInTheDocument();

      fireEvent.mouseLeave(screen.getByText('Anchor A'));
      fireEvent.mouseEnter(screen.getByText('Anchor B'));

      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('does not warm up series from manual mode', () => {
      render(
        <>
          <Hint text="Hint A" manual opened>
            Anchor A
          </Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
      );

      expect(screen.getByText('Hint A')).toBeInTheDocument();

      fireEvent.mouseEnter(screen.getByText('Anchor B'));
      expect(screen.queryByText('Hint B')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('clears pending open timer on unmount without warming the series', () => {
      const { unmount } = render(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      expect(screen.queryByText('Hint A')).not.toBeInTheDocument();

      unmount();

      render(<Hint text="Hint B">Anchor B</Hint>);
      fireEvent.mouseEnter(screen.getByText('Anchor B'));
      expect(screen.queryByText('Hint B')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });

    it('does not keep skip-delay window after unmount of an opened hint', () => {
      const { unmount } = render(
        <>
          <Hint text="Hint A">Anchor A</Hint>
          <Hint text="Hint B">Anchor B</Hint>
        </>,
      );

      fireEvent.mouseEnter(screen.getByText('Anchor A'));
      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint A')).toBeInTheDocument();

      unmount();

      render(<Hint text="Hint B">Anchor B</Hint>);
      fireEvent.mouseEnter(screen.getByText('Anchor B'));
      expect(screen.queryByText('Hint B')).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(HINT_DEFAULT_DELAY_BEFORE_SHOW);
      });
      expect(screen.getByText('Hint B')).toBeInTheDocument();
    });
  });

  it('should render without crash', () => {
    const hintChildrenText = 'Hello';
    render(<Hint text="world">{hintChildrenText}</Hint>);

    const hintChildren = screen.getByText(hintChildrenText);
    expect(hintChildren).toBeInTheDocument();
  });

  it('should render with empty hint content', () => {
    expect(() => render(<Hint text={null}>Test</Hint>)).not.toThrow();
  });

  it('should not open be controlled manually without `manual` prop passed', () => {
    const hintText = 'world';
    render(
      <Hint opened text={hintText}>
        Hello
      </Hint>,
    );

    const hintContent = screen.queryByText(hintText);
    expect(hintContent).not.toBeInTheDocument();
  });

  it('should open hint manually', async () => {
    const hintText = 'world';
    const Component = () => {
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <Hint opened={isOpen} manual text="world">
            Hello
          </Hint>
          <button onClick={() => setIsOpen(true)}>open manually</button>
        </>
      );
    };

    render(<Component />);

    const hintContent = screen.queryByText(hintText);
    expect(hintContent).not.toBeInTheDocument();

    const openButton = screen.getByRole('button');
    await userEvent.click(openButton);

    const hintContentUpdated = screen.getByText(hintText);
    expect(hintContentUpdated).toBeInTheDocument();
  });

  it('handles onMouseEnter event', async () => {
    const onMouseEnter = vi.fn();
    const hintChildrenText = 'Hello';
    render(
      <Hint text="world" onMouseEnter={onMouseEnter}>
        {hintChildrenText}
      </Hint>,
    );

    await userEvent.hover(screen.getByText(hintChildrenText));

    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  it('handles onMouseLeave event', async () => {
    const onMouseLeave = vi.fn();
    const hintChildrenText = 'Hello';
    render(
      <Hint text="world" onMouseLeave={onMouseLeave}>
        {hintChildrenText}
      </Hint>,
    );
    await userEvent.unhover(screen.getByText(hintChildrenText));

    expect(onMouseLeave).toHaveBeenCalledTimes(1);
  });

  it('clears timer after unmount', async () => {
    vi.spyOn(window, 'setTimeout');
    vi.spyOn(window, 'clearTimeout');

    const hintRef = React.createRef<Hint>();

    const { unmount } = render(
      <Hint text="Hello" ref={hintRef}>
        Anchor
      </Hint>,
    );

    // @ts-expect-error: Use of private property.
    expect(hintRef.current.timer).toBeUndefined();

    await userEvent.hover(screen.getByText('Anchor'));

    // @ts-expect-error: Use of private property.
    const { timer } = hintRef.current;

    expect(timer).toBeDefined();

    unmount();

    expect(clearTimeout).toHaveBeenCalledWith(timer);
  });

  it('should work with calendarDay', async () => {
    const onMouseEnter = vi.fn();
    render(
      <Hint text="Hint" onMouseEnter={onMouseEnter}>
        <CalendarDay date="01.01.2021" onDayClick={vi.fn()} />
      </Hint>,
    );

    await userEvent.hover(screen.getByRole('button'));
    expect(await screen.findByText('Hint')).toBeInTheDocument();
  });

  it('should work with memoized component', async () => {
    const MemoizedComponent = React.memo(
      forwardRef((props, ref: React.Ref<HTMLButtonElement>) => (
        <button {...props} ref={ref}>
          Button
        </button>
      )),
    );
    const onMouseEnter = vi.fn();
    render(
      <Hint text="Hint" onMouseEnter={onMouseEnter}>
        <MemoizedComponent />
      </Hint>,
    );

    await userEvent.hover(screen.getByRole('button'));
    expect(await screen.findByText('Hint')).toBeInTheDocument();
  });

  describe('a11y', () => {
    setupAxeChecks();
    it('sets accessible attributes on anchor and popup', () => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content" id="my-custom-id" manual opened>
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: true },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });
      const tooltip = screen.getByRole('tooltip');

      expect(tooltip).toHaveAttribute('id', 'my-custom-id');
      expect(tooltip).toHaveAttribute('role', 'tooltip');
      expect(tooltip).toContainElement(screen.getByText('Hint Content'));
      expect(anchor).toHaveAttribute('aria-describedby', tooltip.id);
    });

    it('does not set tooltip attributes without enableDropdownsA11y', () => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content" id="my-custom-id" manual opened>
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: false },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });
      const popup = screen.getByTestId(PopupDataTids.root);

      expect(popup).toHaveAttribute('id', 'my-custom-id');
      expect(popup).toContainElement(screen.getByText('Hint Content'));
      expect(popup).not.toHaveAttribute('role');
      expect(anchor).not.toHaveAttribute('aria-describedby');
    });

    it.each([true, false])('focus and blur handling (enableDropdownsA11y=%s)', async (enabled) => {
      renderWithReactUIFeatureFlags(
        <>
          <Hint text="Hint Content">
            <button>Anchor</button>
          </Hint>
          <button>Other</button>
        </>,
        { enableDropdownsA11y: enabled },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      await userEvent.tab();
      expect(anchor).toHaveFocus();

      if (enabled) {
        expect(await screen.findByText('Hint Content')).toBeVisible();
      } else {
        expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();
      }

      await userEvent.tab();
      expect(anchor).not.toHaveFocus();
      expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();
    });

    it('closes on escape key without losing focus', async () => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content">
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: true },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      await userEvent.tab();
      expect(await screen.findByText('Hint Content')).toBeVisible();

      await userEvent.keyboard('{Escape}');
      expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();

      expect(anchor).toHaveFocus();
    });

    it('does not close on escape key without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content">
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: false },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      await userEvent.hover(anchor);
      expect(await screen.findByText('Hint Content')).toBeVisible();

      anchor.focus();
      await userEvent.keyboard('{Escape}');

      expect(screen.getByText('Hint Content')).toBeVisible();
      expect(anchor).toHaveFocus();
    });

    it.each([true, false])('generated popup id (enableDropdownsA11y=%s)', (enabled) => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content" manual opened>
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: enabled },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      if (enabled) {
        const tooltip = screen.getByRole('tooltip');
        expect(tooltip.id).toMatch(/^Hint-/);
        expect(anchor).toHaveAttribute('aria-describedby', tooltip.id);
      } else {
        expect(screen.getByTestId(PopupDataTids.root).id).not.toMatch(/^Hint-/);
        expect(anchor).not.toHaveAttribute('aria-describedby');
      }
    });

    it('removes aria-describedby from the anchor when the hint is closed', async () => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content">
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: true },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });
      expect(anchor).not.toHaveAttribute('aria-describedby');

      await userEvent.tab();
      expect(await screen.findByText('Hint Content')).toBeVisible();
      expect(anchor).toHaveAttribute('aria-describedby');

      await userEvent.tab();
      expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();
      expect(anchor).not.toHaveAttribute('aria-describedby');
    });

    it('does not set aria-describedby when the hint is open without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(
        <Hint text="Hint Content">
          <button>Anchor</button>
        </Hint>,
        { enableDropdownsA11y: false },
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });
      expect(anchor).not.toHaveAttribute('aria-describedby');

      await userEvent.hover(anchor);
      expect(await screen.findByText('Hint Content')).toBeVisible();
      expect(anchor).not.toHaveAttribute('aria-describedby');

      await userEvent.unhover(anchor);
      expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();
      expect(anchor).not.toHaveAttribute('aria-describedby');
    });

    it('closes on mouse leave from the anchor', async () => {
      render(
        <Hint text="Hint Content">
          <button>Anchor</button>
        </Hint>,
      );

      const anchor = screen.getByRole('button', { name: 'Anchor' });

      await userEvent.hover(anchor);
      expect(await screen.findByText('Hint Content')).toBeVisible();

      await userEvent.unhover(anchor);
      expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();
    });

    it.each([
      { enableDropdownsA11y: false, isHintOpen: true },
      { enableDropdownsA11y: true, isHintOpen: false },
    ])(
      'hover-opened hint after blur with enableDropdownsA11y=$enableDropdownsA11y is open: $isHintOpen',
      async ({ enableDropdownsA11y, isHintOpen }) => {
        renderWithReactUIFeatureFlags(
          <>
            <Hint text="Hint Content">
              <button>Anchor</button>
            </Hint>
            <button>Other</button>
          </>,
          { enableDropdownsA11y },
        );

        const anchor = screen.getByRole('button', { name: 'Anchor' });

        await userEvent.hover(anchor);
        expect(await screen.findByText('Hint Content')).toBeVisible();

        await userEvent.tab();
        await userEvent.tab();
        expect(anchor).not.toHaveFocus();

        if (isHintOpen) {
          expect(screen.getByText('Hint Content')).toBeVisible();
        } else {
          expect(screen.queryByText('Hint Content')).not.toBeInTheDocument();
        }
      },
    );
  });
});
