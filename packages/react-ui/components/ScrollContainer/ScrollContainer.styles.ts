import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles, prefix } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';

export const globalClasses = prefix('scroll-container')({
  scrollbarX: 'scrollbar-x',
  scrollbarY: 'scrollbar-y',
  scrollbarDragging: 'scrollbar-dragging',
  scrollbarContainerX: 'scrollbar-container-x',
  scrollbarContainerY: 'scrollbar-container-y',
  inner: 'inner',
});

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  root() {
    return css`
      height: 100%;
      overflow: hidden;
      position: relative;
    `;
  },

  inner() {
    return css`
      position: relative;
      overflow: scroll;
      height: 100%;
      width: 100%;

      /* Hide scrobars without losing functionality */
      scrollbar-width: none;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        width: 0;
        height: 0;
      }
    `;
  },

  scrollBar(t: Theme) {
    return css`
      position: absolute;
      z-index: 200;
      border-radius: 5px;
      background: ${t.scrollContainerScrollBarColor};
      opacity: 0;
      transition:
        opacity 0.3s ease-out,
        width 0.2s,
        height 0.2s;
    `;
  },

  visibleScrollBar() {
    return css`
      opacity: 1;
      transition:
        opacity 0.1s ease-out,
        width 0.2s,
        height 0.2s;
    `;
  },

  scrollBarInvert(t: Theme) {
    return css`
      background: #ccc;
      background: ${t.scrollContainerScrollBarInvertColor};
    `;
  },

  scrollBarContainerY() {
    return css`
      position: absolute;
      right: 2px;
      top: 1px;
      bottom: 1px;
      width: 0;
    `;
  },

  scrollBarY(t: Theme) {
    return css`
      right: 0;
      width: ${t.scrollContainerScrollBarSize};
    `;
  },

  scrollBarYHover(t: Theme) {
    return css`
      width: ${t.scrollContainerScrollBarHoverSize};
    `;
  },

  scrollBarContainerX(t: Theme) {
    return css`
      position: absolute;
      right: 1px;
      bottom: 1px;
      left: 1px;
      height: 0;

      .${globalClasses.scrollbarContainerY} ~ & {
        margin-right: calc(${t.scrollContainerScrollBarHoverSize} + 3px) !important;
      }

      & ~ .${globalClasses.inner} {
        &::after {
          content: ' ';
          width: 100%;
          display: block;
          height: calc(${t.scrollContainerScrollBarHoverSize} + 2px);
        }
      }
    `;
  },

  scrollBarX(t: Theme) {
    return css`
      bottom: 0;
      height: ${t.scrollContainerScrollBarSize};
    `;
  },

  scrollBarXHover(t: Theme) {
    return css`
      height: ${t.scrollContainerScrollBarHoverSize};
    `;
  },
}));
