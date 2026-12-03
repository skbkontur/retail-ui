import { act, fireEvent, render } from '@testing-library/react';
import React from 'react';

import { ScrollContainer, ScrollContainerDataTids } from '../ScrollContainer.js';

class MockResizeObserver {
  public static instances: MockResizeObserver[] = [];
  public observed: Element[] = [];
  public disconnectCount = 0;

  constructor(private readonly callback: () => void) {
    MockResizeObserver.instances.push(this);
  }

  public observe = (element: Element) => {
    this.observed.push(element);
  };

  public unobserve = (element: Element) => {
    this.observed = this.observed.filter((observed) => observed !== element);
  };

  public disconnect = () => {
    this.observed = [];
    this.disconnectCount += 1;
  };

  public emit() {
    this.callback();
  }
}

class MockMutationObserver {
  public static instances: MockMutationObserver[] = [];
  public target: Node | null = null;
  public init: MutationObserverInit | undefined;
  public disconnectCount = 0;

  constructor(private readonly callback: (records: MutationRecord[]) => void) {
    MockMutationObserver.instances.push(this);
  }

  public observe = (target: Node, init?: MutationObserverInit) => {
    this.target = target;
    this.init = init;
  };

  public disconnect = () => {
    this.disconnectCount += 1;
  };

  public takeRecords = () => [];

  public emit(records: MutationRecord[]) {
    this.callback(records);
  }
}

// Arrays are close enough to a NodeList for the `forEach` the component does.
const mutationRecord = ({ added = [], removed = [] }: { added?: Node[]; removed?: Node[] }) =>
  ({ addedNodes: added, removedNodes: removed }) as unknown as MutationRecord;

describe('ScrollContainer content-resize reflow', () => {
  let rafCallbacks: FrameRequestCallback[] = [];
  let requestAnimationFrameMock: ReturnType<typeof vi.fn>;
  let cancelAnimationFrameMock: ReturnType<typeof vi.fn>;

  // Reflow lands in a frame callback and updates state, so flushing has to go through `act`.
  const flushFrames = () => {
    const callbacks = rafCallbacks;
    rafCallbacks = [];
    act(() => {
      callbacks.forEach((callback) => callback(0));
    });
  };

  const lastResizeObserver = () => MockResizeObserver.instances[MockResizeObserver.instances.length - 1];
  const lastMutationObserver = () => MockMutationObserver.instances[MockMutationObserver.instances.length - 1];
  const innerOf = (container: HTMLElement) =>
    container.querySelector<HTMLElement>(`[data-tid="${ScrollContainerDataTids.inner}"]`);

  interface LifecycleHooks {
    componentDidMount: () => void;
    componentWillUnmount: () => void;
  }
  const instanceRef = React.createRef<ScrollContainer>();
  const instance = () => instanceRef.current as unknown as LifecycleHooks;

  beforeEach(() => {
    MockResizeObserver.instances = [];
    MockMutationObserver.instances = [];
    rafCallbacks = [];

    let nextFrameId = 0;
    requestAnimationFrameMock = vi.fn((callback: FrameRequestCallback) => {
      rafCallbacks.push(callback);
      return ++nextFrameId;
    });
    cancelAnimationFrameMock = vi.fn();

    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    vi.stubGlobal('MutationObserver', MockMutationObserver);
    vi.stubGlobal('requestAnimationFrame', requestAnimationFrameMock);
    vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrameMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('observes the scroll viewport and its content on mount', () => {
    const { container } = render(
      <ScrollContainer>
        <div data-tid="content">content</div>
      </ScrollContainer>,
    );

    const observed = lastResizeObserver().observed;
    expect(observed).toContain(innerOf(container));
    expect(observed).toContain(container.querySelector('[data-tid="content"]'));
  });

  test('routes a content resize through a single coalesced animation frame', () => {
    render(
      <ScrollContainer>
        <div />
      </ScrollContainer>,
    );
    flushFrames();
    requestAnimationFrameMock.mockClear();

    const observer = lastResizeObserver();
    observer.emit();
    observer.emit();

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1);

    flushFrames();
    observer.emit();

    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(2);
  });

  test('watches the child list of the scroll viewport', () => {
    const { container } = render(
      <ScrollContainer>
        <div />
      </ScrollContainer>,
    );

    expect(lastMutationObserver().target).toBe(innerOf(container));
    expect(lastMutationObserver().init).toEqual({ childList: true });
  });

  test('observes an added child without re-observing the rest', () => {
    const { container } = render(
      <ScrollContainer>
        <div data-tid="content" />
      </ScrollContainer>,
    );
    flushFrames();

    const resizeObserver = lastResizeObserver();
    const observedBefore = [...resizeObserver.observed];
    const disconnectsBefore = resizeObserver.disconnectCount;
    requestAnimationFrameMock.mockClear();

    const added = document.createElement('div');
    innerOf(container)?.appendChild(added);
    lastMutationObserver().emit([mutationRecord({ added: [added] })]);

    expect(resizeObserver.observed).toEqual([...observedBefore, added]);
    expect(resizeObserver.disconnectCount).toBe(disconnectsBefore);
    expect(requestAnimationFrameMock).toHaveBeenCalledTimes(1);
  });

  test('unobserves a removed child and keeps the rest observed', () => {
    const { container } = render(
      <ScrollContainer>
        <div data-tid="first" />
        <div data-tid="second" />
      </ScrollContainer>,
    );
    flushFrames();

    const resizeObserver = lastResizeObserver();
    const inner = innerOf(container);
    const removed = container.querySelector('[data-tid="first"]') as HTMLElement;
    const kept = container.querySelector('[data-tid="second"]');

    inner?.removeChild(removed);
    lastMutationObserver().emit([mutationRecord({ removed: [removed] })]);

    expect(resizeObserver.observed).not.toContain(removed);
    expect(resizeObserver.observed).toContain(inner);
    expect(resizeObserver.observed).toContain(kept);
  });

  test('skips non-element nodes, which a ResizeObserver cannot observe', () => {
    const { container } = render(
      <ScrollContainer>
        <div />
      </ScrollContainer>,
    );
    flushFrames();

    const resizeObserver = lastResizeObserver();
    const observedBefore = [...resizeObserver.observed];
    const text = document.createTextNode('text');
    innerOf(container)?.appendChild(text);

    lastMutationObserver().emit([mutationRecord({ added: [text] })]);

    expect(resizeObserver.observed).toEqual(observedBefore);
  });

  test('re-observes content when the scroll viewport node is replaced', () => {
    const { container, rerender } = render(
      <ScrollContainer>
        <div />
      </ScrollContainer>,
    );

    const firstResizeObserver = lastResizeObserver();
    const firstMutationObserver = lastMutationObserver();
    // Syncing on mount already disconnects once, so compare against the snapshot.
    const resizeDisconnectsBefore = firstResizeObserver.disconnectCount;
    const mutationDisconnectsBefore = firstMutationObserver.disconnectCount;

    // Toggling `disabled` unmounts the viewport, re-enabling mounts a fresh one.
    rerender(
      <ScrollContainer disabled>
        <div />
      </ScrollContainer>,
    );
    rerender(
      <ScrollContainer>
        <div />
      </ScrollContainer>,
    );

    expect(firstResizeObserver.disconnectCount).toBeGreaterThan(resizeDisconnectsBefore);
    expect(firstMutationObserver.disconnectCount).toBeGreaterThan(mutationDisconnectsBefore);
    expect(lastResizeObserver()).not.toBe(firstResizeObserver);
    expect(lastResizeObserver().observed).toContain(innerOf(container));
    expect(lastMutationObserver().target).toBe(innerOf(container));
  });

  test('re-establishes observers when the lifecycle hook pair is replayed', () => {
    const { container } = render(
      <ScrollContainer ref={instanceRef}>
        <div />
      </ScrollContainer>,
    );
    const inner = innerOf(container);

    act(() => {
      instance().componentWillUnmount();
      instance().componentDidMount();
    });

    expect(lastResizeObserver().observed).toContain(inner);
    expect(lastMutationObserver().target).toBe(inner);
  });

  test('disconnects observers and cancels a pending frame on unmount', () => {
    const { unmount } = render(
      <ScrollContainer>
        <div />
      </ScrollContainer>,
    );

    const resizeObserver = lastResizeObserver();
    const mutationObserver = lastMutationObserver();
    const resizeDisconnectsBefore = resizeObserver.disconnectCount;
    const mutationDisconnectsBefore = mutationObserver.disconnectCount;

    unmount();

    expect(resizeObserver.disconnectCount).toBe(resizeDisconnectsBefore + 1);
    expect(mutationObserver.disconnectCount).toBe(mutationDisconnectsBefore + 1);
    expect(cancelAnimationFrameMock).toHaveBeenCalled();
  });

  describe('when the content grows', () => {
    const VIEWPORT_SIZE = 100;

    const AXES = [
      {
        axis: 'y',
        offsetProp: 'offsetHeight',
        clientProp: 'clientHeight',
        sizeProp: 'scrollHeight',
        posProp: 'scrollTop',
      },
      {
        axis: 'x',
        offsetProp: 'offsetWidth',
        clientProp: 'clientWidth',
        sizeProp: 'scrollWidth',
        posProp: 'scrollLeft',
      },
    ] as const;

    type AxisSpec = (typeof AXES)[number];

    // jsdom has no layout, so the sizes the scrollbar math reads have to be faked.
    const stubLayout = (inner: HTMLElement, { offsetProp, clientProp, sizeProp }: AxisSpec, getSize: () => number) => {
      Object.defineProperty(inner, offsetProp, { configurable: true, value: VIEWPORT_SIZE });
      Object.defineProperty(inner, clientProp, { configurable: true, value: VIEWPORT_SIZE });
      Object.defineProperty(inner, sizeProp, { configurable: true, get: getSize });
    };

    describe.each(AXES)('on the $axis axis', (spec) => {
      const scrollBarOf = (container: HTMLElement) =>
        container.querySelector(`[data-tid="ScrollContainer__ScrollBar-${spec.axis}"]`);

      test('shows the scrollbar that was not there before', () => {
        let contentSize = VIEWPORT_SIZE;

        const { container } = render(
          <ScrollContainer>
            <div />
          </ScrollContainer>,
        );

        const inner = innerOf(container) as HTMLElement;
        stubLayout(inner, spec, () => contentSize);
        flushFrames();

        expect(scrollBarOf(container)).toBeNull();

        contentSize = 4 * VIEWPORT_SIZE;
        lastResizeObserver().emit();
        flushFrames();

        expect(scrollBarOf(container)).not.toBeNull();
      });

      // `isUserScroll` is covered in ScrollBar-test.tsx: debounce is mocked sync, so the DOM can't show the flash.
      test('still reports the new scroll state when already scrolled', () => {
        let contentSize = 2 * VIEWPORT_SIZE;
        const onScrollStateChange = vi.fn();
        const stateProp = spec.axis === 'x' ? 'onScrollStateChangeX' : 'onScrollStateChangeY';

        const { container } = render(
          <ScrollContainer {...{ [stateProp]: onScrollStateChange }}>
            <div />
          </ScrollContainer>,
        );

        const inner = innerOf(container) as HTMLElement;
        stubLayout(inner, spec, () => contentSize);

        inner[spec.posProp] = VIEWPORT_SIZE;
        fireEvent.scroll(inner);
        onScrollStateChange.mockClear();

        contentSize = 4 * VIEWPORT_SIZE;
        lastResizeObserver().emit();
        flushFrames();

        expect(onScrollStateChange).toHaveBeenCalledWith('scroll');
      });
    });
  });
});
