import { act, cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import * as LayoutEvents from '../../../lib/LayoutEvents.js';
import { TabDataTids } from '../Tab.js';
import { Tabs, TabsDataTids } from '../Tabs.js';

describe('Tabs', () => {
  it('Should not throw error when previous active tab was unmounted', () => {
    const initialCount = 5;
    const TabsContainer = ({ count }: { count: number }) => (
      <Tabs value={(initialCount - 1).toString()}>
        {Array.from({ length: count }).map((_, i) => (
          <Tabs.Tab key={i} id={String(i)} />
        ))}
      </Tabs>
    );

    const { rerender } = render(<TabsContainer count={initialCount} />);

    expect(() => rerender(<TabsContainer count={2} />)).not.toThrow();
  });

  it('should pass generic type without type errors', () => {
    function TabsGeneric<T extends string>() {
      return <Tabs<T> value={'string' as T} />;
    }
    expect(() => render(<TabsGeneric />)).not.toThrow();
  });

  it('should render vertical tabs', () => {
    render(
      <Tabs value="tahat" vertical>
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat">Tahat</Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );
    expect(screen.getByTestId(TabsDataTids.root)).toBeInTheDocument();
  });

  it('should render divider when divider prop is set', () => {
    render(
      <Tabs value="fuji" divider>
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
      </Tabs>,
    );
    expect(screen.getByTestId(TabsDataTids.divider)).toBeInTheDocument();
  });

  it('should not render divider by default', () => {
    render(
      <Tabs value="fuji">
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
      </Tabs>,
    );
    expect(screen.queryByTestId(TabsDataTids.divider)).not.toBeInTheDocument();
  });

  it('should call onValueChange when switch tabs', async () => {
    const onValueChange = vi.fn();
    render(
      <Tabs value="fuji" onValueChange={onValueChange}>
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat">Tahat</Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>,
    );
    const tabs = screen.getAllByTestId(TabDataTids.root);
    await userEvent.click(tabs[1]);

    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  describe('indicator positioning', () => {
    let hidden = false;
    let tabWidth = 60;

    const getRect = (node: HTMLElement) => {
      if (hidden) {
        return new DOMRect();
      }
      const index = ['Fuji', 'Tahat', 'Alps'].indexOf(node.textContent || '');
      return new DOMRect(Math.max(index, 0) * 100, 0, tabWidth);
    };

    const renderTabs = (value = 'alps') => (
      <Tabs value={value}>
        <Tabs.Tab id="fuji">Fuji</Tabs.Tab>
        <Tabs.Tab id="tahat">Tahat</Tabs.Tab>
        <Tabs.Tab id="alps">Alps</Tabs.Tab>
      </Tabs>
    );

    const reflow = () => {
      act(() => {
        LayoutEvents.emit();
        vi.advanceTimersByTime(100);
      });
    };

    const getTransition = () => {
      const styles = getComputedStyle(screen.getByTestId(TabsDataTids.indicatorRoot));
      return styles.transitionProperty || styles.transition;
    };

    beforeEach(() => {
      hidden = false;
      tabWidth = 60;
      vi.useFakeTimers();
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        return getRect(this);
      });
      vi.spyOn(HTMLElement.prototype, 'getClientRects').mockImplementation(function (this: HTMLElement) {
        return (hidden ? [] : [getRect(this)]) as unknown as DOMRectList;
      });
      vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
        return getRect(this).left;
      });
    });

    afterEach(() => {
      cleanup();
      vi.clearAllTimers();
      vi.useRealTimers();
      vi.restoreAllMocks();
    });

    it('positions the indicator without geometric transition on mount', () => {
      render(renderTabs());
      expect(screen.getByTestId(TabsDataTids.indicatorRoot)).toHaveStyle({ left: '200px', width: '60px' });
      expect(getTransition()).not.toMatch(/\b(all|left|top|width|height)\b/);
    });

    it('positions the indicator without geometric transition after hidden measurements', () => {
      hidden = true;
      render(renderTabs());
      hidden = false;
      reflow();
      expect(screen.getByTestId(TabsDataTids.indicatorRoot)).toHaveStyle({ left: '200px', width: '60px' });
      expect(getTransition()).not.toMatch(/\b(all|left|top|width|height)\b/);
    });

    it('keeps geometric transition when the active tab or its size changes', () => {
      const { rerender } = render(renderTabs());
      act(() => vi.advanceTimersByTime(100));
      rerender(renderTabs('tahat'));
      act(() => vi.advanceTimersByTime(100));

      expect(screen.getByTestId(TabsDataTids.indicatorRoot)).toHaveStyle({ left: '100px', width: '60px' });
      expect(getTransition()).toMatch(/\b(all|left)\b/);
      const styles = getComputedStyle(screen.getByTestId(TabsDataTids.indicatorRoot));
      expect(styles.transitionDuration || styles.transition).toContain('0.2s');
      expect(styles.transitionTimingFunction || styles.transition).toContain('ease-out');

      tabWidth = 90;
      reflow();
      expect(screen.getByTestId(TabsDataTids.indicatorRoot)).toHaveStyle({ left: '100px', width: '90px' });
      expect(getTransition()).toMatch(/\b(all|width)\b/);
    });
  });

  describe('a11y', () => {
    it('props aria-describedby applied correctly', () => {
      render(
        <div>
          <Tabs value="fuji" aria-describedby="elementTabsId">
            <Tabs.Tab id="fuji" aria-describedby="elementTabId">
              Fuji
            </Tabs.Tab>
          </Tabs>
          <p id="elementTabId">Description Tab item</p>
          <p id="elementTabsId">Description Tabs</p>
        </div>,
      );
      const tab = screen.getByTestId(TabDataTids.root);
      expect(tab).toHaveAttribute('aria-describedby', 'elementTabId');
      expect(tab).toHaveAccessibleDescription('Description Tab item');

      const tabs = screen.getByTestId(TabsDataTids.root);
      expect(tabs).toHaveAttribute('aria-describedby', 'elementTabsId');
      expect(tabs).toHaveAccessibleDescription('Description Tabs');
    });
  });
});
