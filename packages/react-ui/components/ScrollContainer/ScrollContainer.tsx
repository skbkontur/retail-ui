import type { Emotion } from '@emotion/css/create-instance';
import debounce from 'lodash.debounce';
import React from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { callChildRef } from '../../lib/callChildRef/callChildRef.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { isTestEnv } from '../../lib/currentEnvironment.js';
import { getDOMRect } from '../../lib/dom/getDOMRect.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import * as LayoutEvents from '../../lib/LayoutEvents.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { isElement } from '../../lib/utils.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { ScrollAxis, ScrollBarScrollState } from './ScrollBar.js';
import { ScrollBar } from './ScrollBar.js';
import { scrollSizeParametersNames } from './ScrollContainer.constants.js';
import {
  convertScrollbarXScrollState,
  convertScrollbarYScrollState,
  getScrollYOffset,
} from './ScrollContainer.helpers.js';
import { getStyles, globalClasses } from './ScrollContainer.styles.js';

export type ScrollContainerScrollStateX = 'left' | 'scroll' | 'right';
export type ScrollContainerScrollStateY = 'top' | 'scroll' | 'bottom';
export type ScrollBehaviour = 'auto' | 'smooth';

type OffsetCSSPropsY = 'top' | 'right' | 'bottom';
type OffsetCSSPropsX = 'right' | 'bottom' | 'left';

export interface ScrollContainerProps extends CommonProps {
  /** Инвертирует цвет полосы прокрутки.
   * @default false */
  invert?: boolean;

  /** Максимальная высота скролл-контейнера. */
  maxHeight?: React.CSSProperties['maxHeight'];

  /** Максимальная ширина скролл-контейнера. */
  maxWidth?: React.CSSProperties['maxWidth'];

  /** Отключает скролл окна, когда меню открыто.
   * @default false */
  preventWindowScroll?: boolean;

  /** Поведение скролла. (https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-behavior)
   * @default 'auto' */
  scrollBehaviour?: ScrollBehaviour;

  /** Вызывается, когда меняется состояние скролла по горизонтали ('left', 'scroll', 'right').
   * Это бывает и при прокрутке, и при изменении размеров контента. */
  onScrollStateChangeX?: (scrollState: ScrollContainerScrollStateX) => void;

  /** Вызывается, когда меняется состояние скролла по вертикали ('top', 'scroll', 'bottom').
   * Это бывает и при прокрутке, и при изменении размеров контента. */
  onScrollStateChangeY?: (scrollState: ScrollContainerScrollStateY) => void;

  /** Событие скролла. */
  onScroll?: (e: React.UIEvent<HTMLDivElement>) => void;

  /** Отключает кастомный скролл. */
  disabled?: boolean;

  /** Смещение вертикальной полосы прокрутки. */
  offsetY?: Partial<Record<OffsetCSSPropsY, React.CSSProperties[OffsetCSSPropsY]>>;

  /** Смещение горизонтальной полосы прокрутки. */
  offsetX?: Partial<Record<OffsetCSSPropsX, React.CSSProperties[OffsetCSSPropsX]>>;

  /** Определяет, нужно ли показывать полосу прокрутки. */
  showScrollBar?: 'always' | 'scroll' | 'hover' | 'never';

  /** Устанавливает задержку в миллисекундах перед скрытием полосы прокрутки.
   * Работает только при hideScrollBar = true или showScrollBar = 'scroll' | 'hover'. */
  hideScrollBarDelay?: number;

  /** Отключает анимацию. */
  disableAnimations?: boolean;
  scrollRef?: React.Ref<HTMLDivElement | null>;
}

export const ScrollContainerDataTids = {
  root: 'ScrollContainer__root',
  inner: 'ScrollContainer__inner',
} as const;

type DefaultProps = Required<
  Pick<
    ScrollContainerProps,
    'invert' | 'scrollBehaviour' | 'preventWindowScroll' | 'disableAnimations' | 'hideScrollBarDelay' | 'showScrollBar'
  >
>;

interface ScrollContainerState {
  isScrollBarXVisible: boolean;
  isScrollBarYVisible: boolean;
  isHovered: boolean;
}

/**
 * Контейнер с кастомными полосами прокрутки при скролле.
 */
@withRenderEnvironment
@rootNode
export class ScrollContainer extends React.Component<ScrollContainerProps, ScrollContainerState> {
  public static __KONTUR_REACT_UI__ = 'ScrollContainer';
  public static displayName = 'ScrollContainer';

  public inner: Nullable<HTMLElement>;

  public static defaultProps: DefaultProps = {
    invert: false,
    scrollBehaviour: 'auto',
    preventWindowScroll: false,
    disableAnimations: isTestEnv,
    hideScrollBarDelay: 500,
    showScrollBar: 'always',
  };

  private getProps = createPropsGetter(ScrollContainer.defaultProps);

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private scrollX: Nullable<ScrollBar>;
  private scrollY: Nullable<ScrollBar>;
  private contentResizeObserver: Nullable<ResizeObserver>;
  private childListObserver: Nullable<MutationObserver>;
  private reflowFrameId: number | null = null;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private initialIsScrollBarVisible = this.getProps().showScrollBar === 'always';

  public state: ScrollContainerState = {
    isScrollBarXVisible: this.initialIsScrollBarVisible,
    isScrollBarYVisible: this.initialIsScrollBarVisible,
    isHovered: false,
  };

  public componentDidMount() {
    this.updateInnerElement();
    // `refInner` already observed the viewport, but React 18 StrictMode replays this hook pair
    // without re-running host refs, so the mount hook has to be able to re-establish them.
    if (this.inner && !this.contentResizeObserver) {
      this.observeContent(this.inner);
    }
  }

  public componentWillUnmount() {
    this.unobserveContent();
    this.hideScrollBar.cancel();
  }

  public componentDidUpdate(prevProps: ScrollContainerProps) {
    const preventWindowScroll = this.getProps().preventWindowScroll;
    if (this.inner) {
      if (prevProps.preventWindowScroll && !preventWindowScroll) {
        this.inner.removeEventListener('wheel', this.handleInnerScrollWheel);
      }
      if (!prevProps.preventWindowScroll && preventWindowScroll) {
        this.inner.addEventListener('wheel', this.handleInnerScrollWheel, { passive: false });
      }
    }

    if (prevProps.disabled !== this.props.disabled && !this.props.disabled) {
      this.updateInnerElement();
    }

    if (prevProps.showScrollBar !== this.props.showScrollBar) {
      if (this.props.showScrollBar === 'always') {
        this.setState({ isScrollBarXVisible: true, isScrollBarYVisible: true });
      } else if (this.props.showScrollBar === 'never') {
        this.setState({ isScrollBarXVisible: false, isScrollBarYVisible: false });
      }
    }
  }

  public render(): React.ReactNode {
    this.styles = getStyles(this.emotion);

    const props = this.props;

    if (this.props.disabled) {
      return this.props.children;
    }

    const innerStyle: React.CSSProperties = {
      scrollBehavior: this.getProps().scrollBehaviour,
      maxHeight: props.maxHeight,
      maxWidth: props.maxWidth,
    };

    const scrollbarY = this.renderScrollbar('y');
    const scrollbarX = this.renderScrollbar('x');

    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
        <div
          data-tid={ScrollContainerDataTids.root}
          className={this.styles.root()}
          onMouseMove={this.handleMouseMove}
          onMouseLeave={this.handleMouseLeave}
        >
          {scrollbarY}
          {scrollbarX}
          <div
            style={innerStyle}
            ref={this.refInner}
            className={this.cx(this.styles.inner(), globalClasses.inner)}
            data-tid={ScrollContainerDataTids.inner}
            onScroll={this.handleNativeScroll}
          >
            {props.children}
          </div>
        </div>
      </CommonWrapper>
    );
  }

  /**
   * Прокручивает контейнер так, чтобы указанный элемент оказался в видимой области.
   * @public
   * @param {Element} element
   */
  public scrollTo(element: Nullable<HTMLElement>): void {
    if (!element || !this.inner) {
      return;
    }

    this.inner.scrollLeft = element.offsetLeft;
    this.inner.scrollTop = getScrollYOffset(element, this.inner);
  }

  /**
   * Прокручивает содержимое контейнера к верхнему краю.
   * @public
   */
  public scrollToTop(): void {
    if (!this.inner) {
      return;
    }
    this.inner.scrollTop = 0;
  }

  /**
   * Прокручивает содержимое контейнера к нижнему краю (максимальной вертикальной позиции).
   * @public
   */
  public scrollToBottom(): void {
    if (!this.inner) {
      return;
    }
    this.inner.scrollTop = this.inner.scrollHeight - this.inner.offsetHeight;
  }

  /**
   * Прокручивает содержимое контейнера к левому краю.
   * @public
   */
  public scrollToLeft(): void {
    if (!this.inner) {
      return;
    }
    this.inner.scrollLeft = 0;
  }

  /**
   * Прокручивает содержимое контейнера к правому краю (максимальной горизонтальной позиции).
   * @public
   */
  public scrollToRight(): void {
    if (!this.inner) {
      return;
    }

    this.inner.scrollLeft = this.inner.scrollWidth - this.inner.offsetWidth;
  }

  public hasScrollBar(axis: ScrollAxis): boolean {
    if (!this.inner) {
      return false;
    }

    return axis === 'x'
      ? this.inner.offsetWidth < this.inner.scrollWidth
      : this.inner.offsetHeight < this.inner.scrollHeight;
  }

  /** Обновляет размеры и положение полос прокрутки после изменения содержимого или контейнера. */
  public reflow = (): void => {
    this.scrollY?.reflow();
    this.scrollX?.reflow();
  };

  private renderScrollbar = (axis: ScrollAxis) => {
    const { offsetY, offsetX, invert, disableAnimations } = this.getProps();
    const isAxisX = axis === 'x';
    const refScrollBar = isAxisX ? this.refScrollBarX : this.refScrollBarY;
    const offset = isAxisX ? offsetX : offsetY;
    const isVisible = isAxisX ? this.state.isScrollBarXVisible : this.state.isScrollBarYVisible;

    return (
      <ScrollBar
        axis={axis}
        ref={refScrollBar}
        invert={invert}
        onScroll={this.handleScroll}
        offset={offset}
        disableAnimations={disableAnimations}
        isVisible={isVisible}
      />
    );
  };

  private handleScrollStateChange = (scrollState: ScrollBarScrollState, axis: ScrollAxis) => {
    if (!this.scrollY || !this.scrollX) {
      return;
    }

    if (axis === 'x') {
      const scrollXState = convertScrollbarXScrollState(scrollState);

      this.props.onScrollStateChangeX?.(scrollXState);
      return;
    }

    const scrollYState = convertScrollbarYScrollState(scrollState);

    this.props.onScrollStateChangeY?.(scrollYState);
  };

  private handleScroll = (
    axis: ScrollAxis,
    scrollState: ScrollBarScrollState,
    prevScrollState: ScrollBarScrollState,
    isUserScroll: boolean,
  ) => {
    if (scrollState !== prevScrollState) {
      this.handleScrollStateChange(scrollState, axis);
    }
    const { showScrollBar } = this.getProps();
    // Growing content also moves the scrollbar, but flashing it there would be noise, not feedback.
    showScrollBar === 'scroll' && isUserScroll && this.showScrollBarOnMouseWheel(axis);
  };

  private refScrollBarY = (scrollbar: Nullable<ScrollBar>) => {
    this.scrollY = scrollbar;
  };

  private refScrollBarX = (scrollbar: Nullable<ScrollBar>) => {
    this.scrollX = scrollbar;
  };

  private refInner = (element: HTMLElement | null) => {
    const prevInner = this.inner;

    // Handle replacement, not just attach/detach, so nothing stays bound to the previous node.
    if (prevInner !== element) {
      if (prevInner) {
        prevInner.removeEventListener('wheel', this.handleInnerScrollWheel);
        this.unobserveContent();
      }

      this.inner = element;

      if (element) {
        if (this.getProps().preventWindowScroll) {
          element.addEventListener('wheel', this.handleInnerScrollWheel, { passive: false });
        }
        this.observeContent(element);
      }
    }

    if (this.props.scrollRef) {
      callChildRef(this.props.scrollRef, element);
    }
  };

  private handleNativeScroll = (event: React.UIEvent<HTMLDivElement>) => {
    this.reflow();

    this.props.onScroll?.(event);
    if (this.getProps().preventWindowScroll) {
      event.preventDefault();
      return;
    }
    LayoutEvents.emit();
  };

  private showScrollBarOnMouseWheel = (axis: ScrollAxis) => {
    const isScrollBarVisible = axis === 'x' ? this.state.isScrollBarXVisible : this.state.isScrollBarYVisible;
    if (!isScrollBarVisible) {
      axis === 'x' ? this.setState({ isScrollBarXVisible: true }) : this.setState({ isScrollBarYVisible: true });
    }
    this.hideScrollBar(axis);
  };

  private readonly hideScrollBar = debounce((axis: ScrollAxis | 'both') => {
    if (this.state.isHovered) {
      return;
    }
    const isScrollBarXHovered = this.scrollX?.getHover();
    const isScrollBarYHovered = this.scrollY?.getHover();
    if (axis === 'both') {
      !isScrollBarXHovered && !isScrollBarYHovered
        ? this.setState({ isScrollBarXVisible: false, isScrollBarYVisible: false })
        : this.hideScrollBar('both');
    } else if (axis === 'x') {
      !isScrollBarXHovered ? this.setState({ isScrollBarXVisible: false }) : this.hideScrollBar('x');
    } else {
      !isScrollBarYHovered ? this.setState({ isScrollBarYVisible: false }) : this.hideScrollBar('y');
    }
  }, this.getProps().hideScrollBarDelay);

  private handleInnerScrollWheel = (event: Event) => {
    if (!this.inner || !isInstanceOf(event, this.globalObject.WheelEvent)) {
      return;
    }

    const axis: ScrollAxis = event.shiftKey ? 'x' : 'y';

    if (this.hasScrollBar(axis)) {
      const { pos, size, offset } = scrollSizeParametersNames[axis];

      if (event.deltaY > 0 && this.inner[size] <= this.inner[pos] + this.inner[offset]) {
        event.preventDefault();
        return false;
      }
      if (event.deltaY < 0 && this.inner[pos] <= 0) {
        event.preventDefault();
        return false;
      }
    }
  };

  private handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const right = getDOMRect(event.currentTarget).right - event.pageX;
    const bottom = getDOMRect(event.currentTarget).bottom - event.pageY;

    this.scrollY?.setHover(right <= 12);
    this.scrollX?.setHover(right >= 12 && bottom <= 12);

    this.getProps().showScrollBar === 'hover' &&
      !this.state.isHovered &&
      this.setState({ isScrollBarXVisible: true, isScrollBarYVisible: true, isHovered: true });
  };

  private handleMouseLeave = () => {
    this.scrollY?.setHover(false);
    this.scrollX?.setHover(false);
    if (this.getProps().showScrollBar === 'hover') {
      this.setState({ isHovered: false });
      this.hideScrollBar('both');
    }
  };

  private updateInnerElement = () => {
    this.scrollX?.setInnerElement(this.inner);
    this.scrollY?.setInnerElement(this.inner);
  };

  // The viewport has a fixed size, so watch `inner` and its direct children instead.
  // No `subtree` on purpose: heavy content like an editor would wake us on every edit,
  // so growth inside a fixed-size or inline child is missed.
  private observeContent = (inner: HTMLElement) => {
    this.unobserveContent();

    const { ResizeObserver, MutationObserver } = this.globalObject;

    if (ResizeObserver) {
      this.contentResizeObserver = new ResizeObserver(this.scheduleReflow);
      this.syncObservedContent();
    }

    if (MutationObserver) {
      this.childListObserver = new MutationObserver(this.handleContentChildListChange);
      this.childListObserver.observe(inner, { childList: true });
    }

    this.scheduleReflow();
  };

  private unobserveContent = () => {
    this.contentResizeObserver?.disconnect();
    this.contentResizeObserver = null;
    this.childListObserver?.disconnect();
    this.childListObserver = null;

    if (this.reflowFrameId !== null) {
      this.globalObject.cancelAnimationFrame?.(this.reflowFrameId);
      this.reflowFrameId = null;
    }
  };

  private handleContentChildListChange = (records: MutationRecord[]) => {
    const observer = this.contentResizeObserver;

    if (observer) {
      // Records are chronological, so a node that was moved ends up observed again.
      // Text nodes come through `addedNodes` too, and `observe` rejects them.
      for (const record of records) {
        record.removedNodes.forEach((node) => {
          isElement(node) && observer.unobserve(node);
        });
        record.addedNodes.forEach((node) => {
          isElement(node) && observer.observe(node);
        });
      }
    }

    this.scheduleReflow();
  };

  private syncObservedContent = () => {
    const observer = this.contentResizeObserver;
    const inner = this.inner;
    if (!observer || !inner) {
      return;
    }

    observer.disconnect();
    observer.observe(inner);
    for (const child of Array.from(inner.children)) {
      observer.observe(child);
    }
  };

  // The reflow waits for a frame instead of running inside the observers: it can make consumers
  // re-render through `onScrollStateChange` and resize the nodes being observed, which inside a
  // ResizeObserver callback trips its loop limit. The frame also folds a burst into one reflow.
  private scheduleReflow = () => {
    if (this.reflowFrameId !== null) {
      return;
    }

    const requestFrame = this.globalObject.requestAnimationFrame;
    if (!requestFrame) {
      this.reflowScrollBars();
      return;
    }

    this.reflowFrameId = requestFrame(() => {
      this.reflowFrameId = null;
      this.reflowScrollBars();
    });
  };

  private reflowScrollBars = () => {
    this.scrollX?.reflow();
    this.scrollY?.reflow();
  };
}
