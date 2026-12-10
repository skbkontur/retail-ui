import { act, fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import { componentsLocales as SidePageLocalesEn } from '../locale/locales/en.js';
import { componentsLocales as SidePageLocalesRu } from '../locale/locales/ru.js';
import { SidePage, SidePageDataTids } from '../SidePage.js';
import { SidePageFooterDataTids } from '../SidePageFooter.js';
import { SidePageHeaderDataTids } from '../SidePageHeader.js';

const mockStickyHeights = ({ header = 0, footer = 0 }: { header?: number; footer?: number }) => {
  const stickyHeights = [
    [SidePageHeaderDataTids.root, header],
    [SidePageFooterDataTids.root, footer],
  ] as const;

  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const rectHeight = stickyHeights.find(([tid]) => this.closest(`[data-tid~="${tid}"]`) !== null)?.[1] ?? 0;

    return {
      width: 0,
      height: rectHeight,
      x: 0,
      y: 0,
      top: 0,
      right: 0,
      bottom: rectHeight,
      left: 0,
      toJSON: () => ({}),
    };
  });
};

describe('SidePage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('onClose event performs an action on click', async () => {
    const onClose = vi.fn();
    render(
      <SidePage onClose={onClose}>
        <SidePage.Header>Title</SidePage.Header>
      </SidePage>,
    );

    const closeButton = screen.getByTestId(SidePageHeaderDataTids.close);

    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(closeButton);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('two sticky headers and scroll do not crash the page', async () => {
    const TestComponent = () => {
      const [innerSidePage, setInnerSidePage] = React.useState(false);
      return (
        <SidePage>
          <SidePage.Header sticky>Outer SidePageHeader</SidePage.Header>
          <SidePage.Body>
            <div style={{ height: 4000 }}>
              <button onClick={() => setInnerSidePage(true)}>open inner SidePage</button>
              {innerSidePage && (
                <SidePage>
                  <SidePage.Header sticky>Inner SidePageHeader</SidePage.Header>
                  <SidePage.Body>
                    <div style={{ height: 4000 }} />
                  </SidePage.Body>
                </SidePage>
              )}
            </div>
          </SidePage.Body>
        </SidePage>
      );
    };

    render(<TestComponent />);

    expect(screen.getByText('Outer SidePageHeader')).toBeInTheDocument();

    const outerScrollContainer = screen.getAllByTestId('SidePage__container').at(0);

    if (outerScrollContainer) {
      outerScrollContainer.scrollTop = 30; // scroll the outer SidePage a little to make its header fixed
    }

    expect(screen.getByText('Outer SidePageHeader')).toBeInTheDocument();

    act(() => {
      screen.getByText('open inner SidePage').click();
    });

    expect(screen.getByText('Inner SidePageHeader')).toBeInTheDocument();

    expect(() => {
      screen.getAllByTestId('SidePage__container')[1].scrollTop = 30; // scroll the inner SidePage a little to make its header fixed
    }).not.toThrow(); // in case of a too many Sticky rerenders this may crash the whole page by the 'Maximum update depth exceeded' error. @see IF-2317

    expect(screen.getByText('Inner SidePageHeader')).toBeInTheDocument();
  });

  it('should remove sticky position only after scrolling down', () => {
    render(
      <SidePage>
        <SidePage.Header>Title</SidePage.Header>
        <SidePage.Body>
          <div style={{ height: '2000px' }} />
        </SidePage.Body>
      </SidePage>,
    );

    const container = screen.getByTestId('SidePage__container');
    const headerRoot = screen.getByTestId(SidePageHeaderDataTids.root);

    expect(headerRoot).toHaveStyle({ position: 'sticky' });
    fireEvent.scroll(container, { target: { scrollTop: 200 } });
    expect(headerRoot).not.toHaveStyle({ position: 'sticky' });
  });

  it('should maintain sticky position when nested element scrolled', () => {
    render(
      <SidePage>
        <SidePage.Header>Title</SidePage.Header>
        <SidePage.Body>
          <div data-tid="scrollableElement" style={{ height: '500px', overflow: 'scroll' }}>
            <div style={{ height: '1000px' }}></div>
          </div>
          <div style={{ height: '2000px' }}></div>
        </SidePage.Body>
      </SidePage>,
    );

    const scrollableElement = screen.getByTestId('scrollableElement');
    const headerRoot = screen.getByTestId(SidePageHeaderDataTids.root);

    expect(headerRoot).toHaveStyle({ position: 'sticky' });
    fireEvent.scroll(scrollableElement, { target: { scrollTop: 200 } });
    expect(headerRoot).toHaveStyle({ position: 'sticky' });
  });

  it('reports the sticky header and footer heights as scroll insets', () => {
    mockStickyHeights({ header: 48, footer: 64 });

    render(
      <SidePage>
        <SidePage.Header sticky>Title</SidePage.Header>
        <SidePage.Body>Content</SidePage.Body>
        <SidePage.Footer sticky>Footer</SidePage.Footer>
      </SidePage>,
    );

    const container = screen.getByTestId(SidePageDataTids.container);

    expect(container).toHaveAttribute('data-scroll-inset-top', '48');
    expect(container).toHaveAttribute('data-scroll-inset-bottom', '64');
  });

  it('does not report scroll insets when the header and footer are not sticky', () => {
    mockStickyHeights({ header: 48, footer: 64 });

    render(
      <SidePage>
        <SidePage.Header sticky={false}>Title</SidePage.Header>
        <SidePage.Body>Content</SidePage.Body>
        <SidePage.Footer sticky={false}>Footer</SidePage.Footer>
      </SidePage>,
    );

    const container = screen.getByTestId(SidePageDataTids.container);

    expect(container).not.toHaveAttribute('data-scroll-inset-top');
    expect(container).not.toHaveAttribute('data-scroll-inset-bottom');
  });

  describe('onOutsideClick', () => {
    const TestComponent = () => {
      const [opened, setOpened] = React.useState(false);

      function open() {
        setOpened(true);
      }

      function close() {
        setOpened(false);
      }

      function handleIgnoredElementClick(e: Event) {
        if (e.target instanceof HTMLElement) {
          const ignoredElement = e.target.closest('#bg-ignore');
          if (ignoredElement) {
            e.preventDefault();
          }
        }
      }

      function renderSidePage() {
        return (
          <SidePage onClose={close} onOutsideClick={handleIgnoredElementClick}>
            <SidePage.Header>Head</SidePage.Header>
            <SidePage.Body>
              <div style={{ padding: 20 }}>Body</div>
            </SidePage.Body>
          </SidePage>
        );
      }

      return (
        <>
          {opened && renderSidePage()}
          <button id="bg-ignore" onClick={open}>
            {opened ? 'Close' : 'Open'}
          </button>
        </>
      );
    };

    it('should not close with a click on an ignoredElement', async () => {
      render(<TestComponent />);
      expect(screen.queryByText('Head')).toBeNull();

      await userEvent.click(screen.getByRole('button', { name: 'Open' }));
      expect(await screen.findByText('Head')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(await screen.findByText('Head')).toBeInTheDocument();
    });
  });

  it('ignoreOutsideClick should prevent closing on outside click', async () => {
    const onClose = vi.fn();
    render(
      <>
        <SidePage onClose={onClose} ignoreOutsideClick>
          <SidePage.Header>Title</SidePage.Header>
        </SidePage>
        <button>Close</button>
      </>,
    );

    const closeButton = screen.getByText('Close');

    await userEvent.click(closeButton);

    expect(onClose).not.toHaveBeenCalled();
  });

  describe('returnFocus', () => {
    it('should return focus to the trigger button after closing via close button', async () => {
      const App = () => {
        const [opened, setOpened] = React.useState(false);
        return (
          <>
            <button data-tid="trigger" onClick={() => setOpened(true)}>
              Open
            </button>
            {opened && (
              <SidePage blockBackground onClose={() => setOpened(false)}>
                <SidePage.Header>Title</SidePage.Header>
              </SidePage>
            )}
          </>
        );
      };

      renderWithReactUIFeatureFlags(<App />, { modalAndSidePageReturnFocusOnClose: true });

      const trigger = screen.getByTestId('trigger');
      trigger.focus();
      expect(document.activeElement).toBe(trigger);

      await userEvent.click(trigger);
      expect(screen.getByTestId(SidePageHeaderDataTids.close)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(SidePageHeaderDataTids.close));
      expect(screen.queryByTestId(SidePageHeaderDataTids.close)).not.toBeInTheDocument();
      expect(document.activeElement).toBe(trigger);
    });

    it('does not return focus after closing when modalAndSidePageReturnFocusOnClose is false', async () => {
      const App = () => {
        const [opened, setOpened] = React.useState(false);
        return (
          <>
            <button data-tid="trigger" onClick={() => setOpened(true)}>
              Open
            </button>
            {opened && (
              <SidePage blockBackground onClose={() => setOpened(false)}>
                <SidePage.Header>Title</SidePage.Header>
              </SidePage>
            )}
          </>
        );
      };

      renderWithReactUIFeatureFlags(<App />, { modalAndSidePageReturnFocusOnClose: false });

      const trigger = screen.getByTestId('trigger');
      trigger.focus();
      await userEvent.click(trigger);
      await userEvent.click(screen.getByTestId(SidePageHeaderDataTids.close));

      expect(document.activeElement).not.toBe(trigger);
    });

    it('does not return focus after closing without blockBackground', async () => {
      const App = () => {
        const [opened, setOpened] = React.useState(false);
        return (
          <>
            <button data-tid="trigger" onClick={() => setOpened(true)}>
              Open
            </button>
            {opened && (
              <SidePage onClose={() => setOpened(false)}>
                <SidePage.Header>Title</SidePage.Header>
              </SidePage>
            )}
          </>
        );
      };

      renderWithReactUIFeatureFlags(<App />, { modalAndSidePageReturnFocusOnClose: true });

      const trigger = screen.getByTestId('trigger');
      trigger.focus();
      await userEvent.click(trigger);
      await userEvent.click(screen.getByTestId(SidePageHeaderDataTids.close));

      expect(document.activeElement).not.toBe(trigger);
    });
  });

  describe('a11y', () => {
    it('should have `aria-modal` attribute set to `true`', () => {
      render(<SidePage />);

      expect(screen.getByTestId(SidePageDataTids.root)).toHaveAttribute('aria-modal', 'true');
    });

    it('should change role to `alertdialog`', () => {
      render(<SidePage role="alertdialog" />);

      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    });

    it('passes correct value to `aria-label` attribute', () => {
      const label = 'label';
      render(<SidePage aria-label={label} />);

      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });

    it('has correct value on close button aria-label attribute (ru)', () => {
      render(
        <SidePage>
          <SidePage.Header />
        </SidePage>,
      );

      expect(screen.getByTestId(SidePageHeaderDataTids.close)).toHaveAttribute(
        'aria-label',
        SidePageLocalesRu.closeButtonAriaLabel,
      );
    });

    it('has correct value on close button aria-label attribute (en)', () => {
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <SidePage>
            <SidePage.Header />
          </SidePage>
        </LocaleContext.Provider>,
      );

      expect(screen.getByTestId(SidePageHeaderDataTids.close)).toHaveAttribute(
        'aria-label',
        SidePageLocalesEn.closeButtonAriaLabel,
      );
    });

    it('sets custom value for `closeButtonAriaLabel` locale', () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { SidePage: { closeButtonAriaLabel: customAriaLabel } } }}>
          <SidePage>
            <SidePage.Header />
          </SidePage>
        </LocaleContext.Provider>,
      );

      expect(screen.getByTestId(SidePageHeaderDataTids.close)).toHaveAttribute('aria-label', customAriaLabel);
    });
  });
});
