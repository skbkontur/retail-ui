import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { Tab, TabDataTids } from '../Tab.js';
import { Tabs } from '../Tabs.js';

describe('Tab', () => {
  it('should pass generic type without type errors', () => {
    function TabGeneric<T extends string>() {
      return <Tab<T> />;
    }
    expect(() => render(<TabGeneric />)).not.toThrow();
  });

  it('should render icon before the text', () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji" icon={<span data-tid="my-icon" />}>
          Fuji
        </Tabs.Tab>
      </Tabs>,
    );

    expect(screen.getByTestId(TabDataTids.icon)).toContainElement(screen.getByTestId('my-icon'));
  });

  it('only renders explicitly supplied icons on disabled tabs', () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat" disabled>
          Tahat
        </Tabs.Tab>
        <Tabs.Tab id="alps" disabled icon={<span data-tid="custom-icon" />}>
          Alps
        </Tabs.Tab>
      </Tabs>,
    );

    expect(screen.getByTestId(TabDataTids.icon)).toContainElement(screen.getByTestId('custom-icon'));
  });

  it('should not render icon wrapper without icon', () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
      </Tabs>,
    );

    expect(screen.queryByTestId(TabDataTids.icon)).not.toBeInTheDocument();
  });

  it('should handle OnClick event', async () => {
    const onClick = vi.fn();
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat" onClick={onClick}>
          Tahat
        </Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );

    const tabs = screen.getAllByTestId(TabDataTids.root);
    await userEvent.click(tabs[1]);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should handle onKeyDown event', async () => {
    const onKeyDown = vi.fn();
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat" onKeyDown={onKeyDown}>
          Tahat
        </Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );
    await userEvent.type(screen.getAllByTestId(TabDataTids.root)[1], '{enter}');

    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('should not call onKeyDown event on disabled tab', async () => {
    const onKeyDown = vi.fn();
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat" disabled onKeyDown={onKeyDown}>
          Tahat
        </Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );
    await userEvent.type(screen.getAllByTestId(TabDataTids.root)[1], '{enter}');

    expect(onKeyDown).not.toHaveBeenCalled();
  });

  it('should focus by tab', async () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
      </Tabs>,
    );
    expect(screen.getByTestId(TabDataTids.root)).not.toHaveFocus();

    await userEvent.tab();
    expect(screen.getByTestId(TabDataTids.root)).toHaveFocus();
  });

  it('should pass focus by arrowright press', async () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );
    const tabs = screen.getAllByTestId(TabDataTids.root);
    expect(tabs[0]).not.toHaveFocus();
    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

    await userEvent.type(tabs[0], '{arrowright}');
    expect(tabs[0]).not.toHaveFocus();
    expect(tabs[1]).toHaveFocus();
  });

  it('should focus by arrowleft', async () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );
    const tabs = screen.getAllByTestId(TabDataTids.root);
    expect(tabs[0]).not.toHaveFocus();
    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

    await userEvent.type(tabs[0], '{arrowright}');
    expect(tabs[0]).not.toHaveFocus();

    await userEvent.type(tabs[0], '{arrowleft}');
    expect(tabs[0]).toHaveFocus();
  });

  it('should not focus on disabled tab by pressing tab', async () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat" disabled>
          Tahat
        </Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );

    const tabs = screen.getAllByTestId(TabDataTids.root);

    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

    await userEvent.tab();
    expect(tabs[0]).not.toHaveFocus();
    expect(tabs[1]).not.toHaveFocus();
    expect(tabs[2]).toHaveFocus();
  });

  it('activates a tab on Enter and Space even with a non-interactive component', async () => {
    const onClick = vi.fn();
    renderWithReactUIFeatureFlags(
      <Tabs value="fuji">
        <Tabs.Tab component={'div'} id="fuji" onClick={onClick}>
          Fuji
        </Tabs.Tab>
      </Tabs>,
      { tabsFocusOnlyActiveTab: true },
    );

    const tab = screen.getByTestId(TabDataTids.root);

    await userEvent.tab();
    expect(tab).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);

    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('does not activate a tab on Enter and Space without tabsFocusOnlyActiveTab', async () => {
    const onClick = vi.fn();
    renderWithReactUIFeatureFlags(
      <Tabs value="fuji">
        <Tabs.Tab component={'div'} id="fuji" onClick={onClick}>
          Fuji
        </Tabs.Tab>
      </Tabs>,
      { tabsFocusOnlyActiveTab: false },
    );

    const tab = screen.getByTestId(TabDataTids.root);

    await userEvent.tab();
    expect(tab).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('moves focus to the active tab content', async () => {
    renderWithReactUIFeatureFlags(
      <div>
        <Tabs value="fuji">
          <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
          <Tabs.Tab id="alps">Alps</Tabs.Tab>
          <Tabs.Tab id="tahat">Tahat</Tabs.Tab>
        </Tabs>
        <div data-tid={'fuji-content'} tabIndex={0}>
          Fuji content
        </div>
      </div>,
      { tabsFocusOnlyActiveTab: true },
    );

    const tabs = screen.getAllByTestId(TabDataTids.root);
    const content = screen.getByTestId('fuji-content');

    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

    await userEvent.tab();
    expect(tabs[0]).not.toHaveFocus();
    expect(tabs[1]).not.toHaveFocus();
    expect(tabs[2]).not.toHaveFocus();
    expect(content).toHaveFocus();
  });

  it('focuses the first tab by tab key when no tab is active and tabsFocusOnlyActiveTab is enabled', async () => {
    renderWithReactUIFeatureFlags(
      <div>
        <button>Button before tabs</button>
        <Tabs value="">
          <Tabs.Tab id="first">First</Tabs.Tab>
          <Tabs.Tab id="second">Second</Tabs.Tab>
          <Tabs.Tab id="third">Third</Tabs.Tab>
        </Tabs>
        <button>Button after tabs</button>
      </div>,
      { tabsFocusOnlyActiveTab: true },
    );

    const tabs = screen.getAllByTestId(TabDataTids.root);
    const buttonBefore = screen.getByRole('button', { name: 'Button before tabs' });
    const buttonAfter = screen.getByRole('button', { name: 'Button after tabs' });

    await userEvent.tab();
    expect(buttonBefore).toHaveFocus();

    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();
    expect(buttonAfter).not.toHaveFocus();
  });

  it('skips disabled tab on arrow navigation', async () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat" disabled>
          Tahat
        </Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );

    const tabs = screen.getAllByTestId(TabDataTids.root);
    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

    await userEvent.type(tabs[0], '{arrowright}');
    expect(tabs[0]).not.toHaveFocus();
    expect(tabs[1]).not.toHaveFocus();
    expect(tabs[2]).toHaveFocus();
  });

  describe('a11y', () => {
    it('sets value for aria-label attribute', () => {
      const ariaLabel = 'test';
      render(
        <Tabs value="">
          <Tabs.Tab aria-label={ariaLabel} />
        </Tabs>,
      );

      expect(screen.getByTestId(TabDataTids.root)).toHaveAttribute('aria-label', ariaLabel);
    });
  });
});
