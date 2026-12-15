import { act, render, screen } from '@testing-library/react';
import React from 'react';

import { convertScrollbarXScrollState, convertScrollbarYScrollState } from '../ScrollContainer.helpers.js';
import { ScrollContainer, ScrollContainerDataTids } from '../ScrollContainer.js';

it('reflows scrollbars after external layout changes', () => {
  const ref = React.createRef<ScrollContainer>();
  render(<ScrollContainer ref={ref}>Content</ScrollContainer>);
  const viewport = screen.getByTestId(ScrollContainerDataTids.inner);
  let contentWidth = 400;
  Object.defineProperty(viewport, 'offsetWidth', { configurable: true, get: () => 200 });
  Object.defineProperty(viewport, 'scrollWidth', { configurable: true, get: () => contentWidth });

  act(() => ref.current?.reflow());
  expect(screen.getByTestId('ScrollContainer__ScrollBar-x')).toHaveStyle({ width: '50%' });

  contentWidth = 200;
  act(() => ref.current?.reflow());
  expect(screen.queryByTestId('ScrollContainer__ScrollBar-x')).not.toBeInTheDocument();
});

describe('convertScrollbarXScrollState', () => {
  test('begin position left', () => {
    expect(convertScrollbarXScrollState('begin')).toBe('left');
  });

  test('middle position scroll', () => {
    expect(convertScrollbarXScrollState('middle')).toBe('scroll');
  });

  test('end position right', () => {
    expect(convertScrollbarXScrollState('end')).toBe('right');
  });
});

describe('convertScrollbarYScrollState', () => {
  test('begin position top', () => {
    expect(convertScrollbarYScrollState('begin')).toBe('top');
  });

  test('middle position scroll', () => {
    expect(convertScrollbarYScrollState('middle')).toBe('scroll');
  });

  test('end position bottom', () => {
    expect(convertScrollbarYScrollState('end')).toBe('bottom');
  });
});
