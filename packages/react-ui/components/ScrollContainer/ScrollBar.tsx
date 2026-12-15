import type { Emotion } from '@emotion/css/create-instance';
import React from 'react';

import type { GlobalObject } from '../../lib/globalObject.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { Nullable } from '../../typings/utility-types.js';
import { defaultScrollbarState, scrollSizeParametersNames } from './ScrollContainer.constants.js';
import { getScrollSizeParams } from './ScrollContainer.helpers.js';
import type { ScrollContainerProps } from './ScrollContainer.js';
import { getStyles, globalClasses } from './ScrollContainer.styles.js';

export type ScrollAxis = 'x' | 'y';
export type ScrollBarScrollState = 'begin' | 'middle' | 'end';

export interface ScrollBarState {
  active: boolean;
  hover: boolean;
  scrollingByMouseDrag: boolean;
  size: number; // in percentages
  pos: number; // in percentages
  scrollState: ScrollBarScrollState;
}

export interface ScrollBarProps {
  /** Инвертирует цвет полосы прокрутки. */
  invert: boolean;

  /** Ось полосы прокрутки. */
  axis: ScrollAxis;

  /** Задает HTML-атрибут class. */
  className?: string;

  /** Задает функцию, которая вызывается при скролле.
   * `isUserScroll` — offset сдвинулся при неизменной длине прокрутки. */
  onScroll?: (
    axis: ScrollAxis,
    state: ScrollBarScrollState,
    prevState: ScrollBarScrollState,
    isUserScroll: boolean,
  ) => void;

  /** Отступ от края экрана. */
  offset: ScrollContainerProps['offsetY'] | ScrollContainerProps['offsetX'];

  /** Отключает анимацию. */
  disableAnimations?: boolean;

  /** Определяет, видна ли полоса прокрутки. */
  isVisible: boolean;
}

@withRenderEnvironment
export class ScrollBar extends React.Component<ScrollBarProps, ScrollBarState> {
  private inner: Nullable<HTMLElement>;
  // Scroll offset and scrollable extent seen by the previous reflow; `null` means no baseline yet.
  private lastScrollOffset: number | null = null;
  private lastScrollExtent = 0;
  private containerRef = React.createRef<HTMLDivElement>();
  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;

  public node: Nullable<HTMLElement>;
  public state: ScrollBarState = {
    ...defaultScrollbarState,
  };

  public componentDidMount() {
    this.reflow();
  }

  public componentDidUpdate() {
    this.reflow();
  }

  public render(): React.JSX.Element {
    this.styles = getStyles(this.emotion);

    return (
      <ThemeContext.Consumer>
        {(theme) => {
          this.theme = theme;
          return this.renderMain();
        }}
      </ThemeContext.Consumer>
    );
  }

  private renderMain = () => {
    const state = this.state;
    const props = this.props;

    if (!state.active) {
      return null;
    }

    const { customScrollPos, customScrollSize } = scrollSizeParametersNames[this.props.axis];

    const classNames = this.cx(props.className, this.styles.scrollBar(this.theme), this.scrollBarStyles, {
      [globalClasses.scrollbarDragging]: state.scrollingByMouseDrag,
      [this.styles.scrollBarInvert(this.theme)]: props.invert,
      [this.styles.visibleScrollBar()]: props.isVisible,
    });

    const inlineStyles: React.CSSProperties = {
      [customScrollPos]: `${state.pos}%`,
      [customScrollSize]: `${state.size}%`,
    };

    return (
      <div ref={this.containerRef} className={this.scrollBarContainerClassNames} style={props.offset}>
        <div
          ref={this.refScroll}
          style={inlineStyles}
          className={classNames}
          onMouseDown={this.handleScrollMouseDown}
          data-tid={`ScrollContainer__ScrollBar-${props.axis}`}
        />
      </div>
    );
  };

  public reflow = (): void => {
    if (!this.inner) {
      return;
    }

    const props = this.props;
    const state = this.state;

    const { scrollSize, scrollPos, scrollActive, scrollOffset, scrollExtent } = getScrollSizeParams(
      this.inner,
      props.axis,
    );

    // Update the baseline before the early returns, so it never goes stale on an inactive scrollbar.
    const prevScrollOffset = this.lastScrollOffset;
    const prevScrollExtent = this.lastScrollExtent;
    this.lastScrollOffset = scrollOffset;
    this.lastScrollExtent = scrollExtent;

    if (!scrollActive && !state.active) {
      return;
    }

    if (state.active !== scrollActive || state.size !== scrollSize || state.pos !== scrollPos) {
      const scrollState = this.getImmediateScrollState();

      if (state.pos !== scrollPos) {
        // Resizing and shrink-clamping move `pos` too; only an offset change on a stable extent is a scroll.
        const isUserScroll =
          prevScrollOffset !== null && prevScrollOffset !== scrollOffset && prevScrollExtent === scrollExtent;

        this.props.onScroll?.(props.axis, scrollState, state.scrollState, isUserScroll);
      }

      this.setState({
        ...this.state,
        active: scrollActive,
        size: scrollSize,
        pos: scrollPos,
        scrollState,
      });
    }
  };

  public setInnerElement = (inner: Nullable<HTMLElement>): void => {
    this.inner = inner;
    this.reflow();
  };

  public setHover(hover: boolean): void {
    if (this.state.active && this.state.hover !== hover) {
      this.setState({ ...this.state, hover });
    }
  }

  public getHover(): boolean {
    return this.state.hover;
  }

  public get scrollBarState(): ScrollBarScrollState {
    return this.state.scrollState;
  }

  private get scrollBarStyles() {
    const state = this.state;

    if (this.props.axis === 'x') {
      return this.cx(this.styles.scrollBarX(this.theme), globalClasses.scrollbarX, {
        [this.styles.scrollBarXHover(this.theme)]: state.hover || state.scrollingByMouseDrag,
      });
    }

    return this.cx(this.styles.scrollBarY(this.theme), globalClasses.scrollbarY, {
      [this.styles.scrollBarYHover(this.theme)]: state.hover || state.scrollingByMouseDrag,
    });
  }

  private get scrollBarContainerClassNames() {
    const { axis } = this.props;

    if (axis === 'x') {
      return this.cx(globalClasses.scrollbarContainerX, this.styles.scrollBarContainerX(this.theme));
    }

    return this.cx(globalClasses.scrollbarContainerY, this.styles.scrollBarContainerY());
  }

  private refScroll = (element: HTMLElement | null) => {
    const handleScrollWheel = (event: Event) => this.handleScrollWheel(event, this.props.axis);

    if (!this.node && element) {
      element.addEventListener('wheel', handleScrollWheel, { passive: false });
    }
    if (this.node && !element) {
      this.node.removeEventListener('wheel', handleScrollWheel);
    }
    this.node = element;
  };

  private handleScrollMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!this.inner) {
      return;
    }

    const { offset, size, pos, coord } = scrollSizeParametersNames[this.props.axis];

    const initialCoord = event[coord];
    const target = this.globalObject.document;
    const initialScrollPos = this.inner[pos];
    const state = this.state;

    const mouseMove = (mouseMoveEvent: MouseEvent) => {
      if (!this.inner || !this.containerRef.current) {
        return;
      }

      const remainingScrollingContent = this.inner[size] - this.inner[offset];
      const remainingScrollingSpace = (this.containerRef.current[offset] / 100) * (100 - state.size);

      const ratio = remainingScrollingContent / remainingScrollingSpace;
      const delta = (mouseMoveEvent[coord] - initialCoord) * ratio;

      this.inner[pos] = initialScrollPos + delta;

      if (mouseMoveEvent.preventDefault) {
        mouseMoveEvent.preventDefault();
      }

      if (Object.prototype.hasOwnProperty.call(mouseMoveEvent, 'returnValue')) {
        (
          mouseMoveEvent as MouseEvent & {
            returnValue: boolean;
          }
        ).returnValue = false;
      }
    };

    const mouseUp = () => {
      target?.removeEventListener('mousemove', mouseMove);
      target?.removeEventListener('mouseup', mouseUp);
      this.setState({ ...this.state, scrollingByMouseDrag: false });
    };

    target?.addEventListener('mousemove', mouseMove);
    target?.addEventListener('mouseup', mouseUp);
    this.setState({ ...this.state, scrollingByMouseDrag: true });

    event.preventDefault();
  };

  private handleScrollWheel = (event: Event, axis: ScrollAxis) => {
    if (!this.inner || !isInstanceOf(event, this.globalObject.WheelEvent) || (axis === 'x' && !event.shiftKey)) {
      return;
    }

    const { offset, size, pos } = scrollSizeParametersNames[axis];

    const scrollSize = this.inner[size];
    const scrollPos = this.inner[pos];
    const offsetHeight = this.inner[offset];

    if (event.deltaY > 0 && scrollSize <= scrollPos + offsetHeight) {
      return;
    }
    if (event.deltaY < 0 && scrollPos <= 0) {
      return;
    }

    this.inner[pos] += event.deltaY;

    event.preventDefault();
  };

  private getImmediateScrollState = (): ScrollBarScrollState => {
    const { pos, size, clientSize } = scrollSizeParametersNames[this.props.axis];

    if (!this.inner || this.inner[pos] === 0) {
      return 'begin';
    }
    // Zoom in Chrome causes problems
    // https://github.com/skbkontur/retail-ui/pull/2705#issue-806286945
    const maxScrollPos = this.inner[size] - this.inner[clientSize];
    if (Math.abs(maxScrollPos - this.inner[pos]) <= 1) {
      return 'end';
    }

    return 'middle';
  };
}
