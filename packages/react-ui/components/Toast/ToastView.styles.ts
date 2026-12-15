import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';

const getVerticalPaddings = (theme: Theme) => {
  const { toastPaddingY } = theme;
  const paddingY = parseInt(toastPaddingY);

  return [`${paddingY}px`, `${paddingY}px`];
};

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  root(t: Theme) {
    const [paddingTop, paddingBottom] = getVerticalPaddings(t);
    return css`
      border-radius: ${t.toastBorderRadius};
      border: ${t.toastBorder};
      display: inline-flex;
      font-size: ${t.toastFontSize};
      font-weight: ${t.toastFontWeight};
      line-height: ${t.toastLineHeight};
      opacity: 1;
      padding: ${paddingTop} ${t.toastPaddingX} ${paddingBottom};
      position: relative;
      top: ${t.toastTop};
    `;
  },

  root6_1(t: Theme) {
    const [paddingTop, paddingBottom] = getVerticalPaddings(t);
    const minHeight = parseInt(paddingTop) + parseInt(paddingBottom) + parseInt(t.toastLineHeight);

    return css`
      /*
       * В версии 6.1 вертикальные паддинги переехали на контент, поэтому высота тоста стала
       * зависеть от наличия строки в нём. Контент без строки (например, пробел) схлопывал тост.
       */
      min-height: ${minHeight}px;
      padding: 0;
    `;
  },

  root6_8(t: Theme) {
    return css`
      padding: 0 ${t.toastContentPaddingX};

      & > button {
        position: relative;
      }

      & > button:focus-visible,
      & > span > button:focus-visible {
        outline: none;
        box-shadow: none;

        &::after {
          content: '';
          position: absolute;
          inset: 4px 0;
          border-radius: ${t.btnBorderRadiusMedium};
          box-shadow: inset 0 0 0 ${t.controlOutlineWidth} ${t.toastFocusColor};
          pointer-events: none;
        }
      }
    `;
  },

  rootMobile(t: Theme) {
    return css`
      top: ${t.mobileToastTop};
      font-size: ${t.mobileToastFontSize};
    `;
  },

  default(t: Theme) {
    return css`
      background: ${t.toastBg};
      color: ${t.toastColor};
    `;
  },

  error(t: Theme) {
    return css`
      background: ${t.toastErrorBg};
      color: ${t.toastColorError};
    `;
  },

  wrapper(t: Theme) {
    return css`
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 0;
      text-align: center;
      border-radius: ${t.toastBorderRadius};
    `;
  },

  wrapper6_1(t: Theme) {
    return css`
      padding: 0 ${t.toastPaddingX};
    `;
  },

  content(t: Theme) {
    const [paddingTop, paddingBottom] = getVerticalPaddings(t);
    return css`
      padding: ${paddingTop} ${t.toastContentPaddingX} ${paddingBottom};
    `;
  },

  content6_8() {
    return css`
      padding-left: 0;
      padding-right: 0;
    `;
  },

  text(t: Theme) {
    return css`
      padding: 0 ${t.toastTextPaddingX};
    `;
  },

  controlMargin(t: Theme) {
    return css`
      margin-left: ${t.toastGapToControl};
    `;
  },

  closeFlush(t: Theme) {
    return css`
      margin-right: -${t.toastContentPaddingX};

      && > button {
        box-sizing: border-box;
        padding-right: calc(${t.toastContentPaddingX} - ${t.toastLinkPadding});

        &:focus-visible::after {
          right: calc(${t.toastContentPaddingX} - ${t.toastLinkPadding});
        }
      }
    `;
  },

  ellipsisContent() {
    return css`
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      text-align: start;
    `;
  },

  closeWrapper(t: Theme) {
    const [paddingTop, paddingBottom] = getVerticalPaddings(t);
    return css`
      display: flex;
      margin: -${paddingTop} -${t.toastPaddingX} -${paddingBottom} 0;
    `;
  },

  closeWrapper6_1() {
    return css`
      margin: 0;
    `;
  },

  link(t: Theme) {
    const [paddingTop, paddingBottom] = getVerticalPaddings(t);
    const padding = `${paddingTop} ${t.toastLinkPadding}`;

    return css`
      border: none;
      font: inherit;
      font-weight: ${t.toastActionFontWeight};
      color: ${t.toastLinkColor};
      cursor: pointer;
      display: inline-block;
      background-color: transparent;

      margin: -${paddingTop} 0 -${paddingBottom} ${t.toastPaddingX};

      padding: ${padding};
      transition:
        background ${t.transitionDuration} ${t.transitionTimingFunction},
        color ${t.transitionDuration} ${t.transitionTimingFunction};
      &:hover {
        background: ${t.toastLinkBgHover};
        text-decoration: ${t.toastLinkTextDecorationHover};
      }
      padding: ${padding};
    `;
  },

  link6_1(t: Theme) {
    return css`
      margin: 0;
      padding: 0 ${t.toastLinkPadding};
    `;
  },

  toastActionErrorColor(t: Theme) {
    return css`
      color: ${t.toastLinkColorError};

      &:hover {
        background: ${t.toastLinkBgHoverError};
        text-decoration: ${t.toastLinkTextDecorationHover};
      }

      &:active {
        background: ${t.toastLinkBgActiveError};
        color: ${t.toastLinkColorActiveError};
      }
    `;
  },

  toastActionDefaultColor(t: Theme) {
    return css`
      color: ${t.toastLinkColor};

      &:hover {
        color: ${t.toastLinkColorHover};
        background: ${t.toastLinkBgHover};
        text-decoration: ${t.toastLinkTextDecorationHover};
      }

      &:active {
        color: ${t.toastLinkColorActive};
        background: ${t.toastLinkBgActive};
      }
    `;
  },

  contentWithIcon() {
    return css`
      display: flex;
      align-items: center;
    `;
  },

  iconRow() {
    return css`
      display: flex;
      align-items: center;
    `;
  },

  iconWrapper(t: Theme) {
    return css`
      display: flex;
      flex: none;
      margin-right: calc(${t.toastIconGap} - ${t.toastTextPaddingX});
    `;
  },
}));
