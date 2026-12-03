import { act, render } from '@testing-library/react';
import React from 'react';

import type { ScrollAxis } from '../ScrollBar.js';
import { ScrollBar } from '../ScrollBar.js';

const VIEWPORT_SIZE = 100;

interface AxisSpec {
  axis: ScrollAxis;
  offsetProp: 'offsetHeight' | 'offsetWidth';
  clientProp: 'clientHeight' | 'clientWidth';
  sizeProp: 'scrollHeight' | 'scrollWidth';
  posProp: 'scrollTop' | 'scrollLeft';
}

const AXES: AxisSpec[] = [
  { axis: 'y', offsetProp: 'offsetHeight', clientProp: 'clientHeight', sizeProp: 'scrollHeight', posProp: 'scrollTop' },
  { axis: 'x', offsetProp: 'offsetWidth', clientProp: 'clientWidth', sizeProp: 'scrollWidth', posProp: 'scrollLeft' },
];

// jsdom has no layout, so every size the scrollbar math reads has to be faked.
const createInner = ({ offsetProp, clientProp, sizeProp, posProp }: AxisSpec) => {
  const inner = document.createElement('div');
  let contentSize = 2 * VIEWPORT_SIZE;
  let scrollOffset = 0;

  Object.defineProperty(inner, offsetProp, { configurable: true, value: VIEWPORT_SIZE });
  Object.defineProperty(inner, clientProp, { configurable: true, value: VIEWPORT_SIZE });
  Object.defineProperty(inner, sizeProp, { configurable: true, get: () => contentSize });
  Object.defineProperty(inner, posProp, {
    configurable: true,
    get: () => scrollOffset,
    set: (value: number) => {
      scrollOffset = value;
    },
  });

  return {
    inner,
    setContentSize: (value: number) => {
      contentSize = value;
    },
    setScrollOffset: (value: number) => {
      scrollOffset = value;
    },
  };
};

describe.each(AXES)('ScrollBar reflow on the $axis axis', (spec) => {
  const { axis } = spec;

  const setup = () => {
    const onScroll = vi.fn();
    const ref = React.createRef<ScrollBar>();
    const { inner, setContentSize, setScrollOffset } = createInner(spec);

    render(<ScrollBar ref={ref} axis={axis} invert={false} offset={undefined} isVisible onScroll={onScroll} />);

    const scrollBar = ref.current as ScrollBar;
    // Baseline: scrollable content, scrolled to the start.
    act(() => scrollBar.setInnerElement(inner));

    return { onScroll, scrollBar, setContentSize, setScrollOffset };
  };

  test('reports scrolling as a user scroll', () => {
    const { onScroll, scrollBar, setScrollOffset } = setup();

    setScrollOffset(VIEWPORT_SIZE);
    act(() => scrollBar.reflow());

    expect(onScroll).toHaveBeenCalledWith(axis, 'end', 'begin', true);
  });

  test('reports content growth as something other than a user scroll', () => {
    const { onScroll, scrollBar, setContentSize, setScrollOffset } = setup();

    setScrollOffset(VIEWPORT_SIZE);
    act(() => scrollBar.reflow());
    onScroll.mockClear();

    // The scrollbar shrinks and slides back because the content grew, not because anything scrolled.
    setContentSize(4 * VIEWPORT_SIZE);
    act(() => scrollBar.reflow());

    expect(onScroll).toHaveBeenCalledWith(axis, 'middle', 'end', false);
  });

  test('reports a clamped offset after content shrink as something other than a user scroll', () => {
    const { onScroll, scrollBar, setContentSize, setScrollOffset } = setup();

    setContentSize(4 * VIEWPORT_SIZE);
    setScrollOffset(3 * VIEWPORT_SIZE);
    act(() => scrollBar.reflow());
    onScroll.mockClear();

    // Content shrank, so the browser clamps the offset down to the new maximum. The offset moved,
    // but nobody scrolled — the scrollable extent moved with it.
    setContentSize(1.5 * VIEWPORT_SIZE);
    setScrollOffset(0.5 * VIEWPORT_SIZE);
    act(() => scrollBar.reflow());

    expect(onScroll).toHaveBeenCalledWith(axis, 'end', 'end', false);
  });

  test('stays quiet when the content grows while scrolled to the start', () => {
    const { onScroll, scrollBar, setContentSize } = setup();
    onScroll.mockClear();

    setContentSize(4 * VIEWPORT_SIZE);
    act(() => scrollBar.reflow());

    // The scroll offset is 0, so the scrollbar position stays at 0 too.
    expect(onScroll).not.toHaveBeenCalled();
  });
});
