import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { globalClasses as scrollClasses } from '../ScrollContainer/ScrollContainer.styles.js';

const indicatorAnimationTiming = '0.2s cubic-bezier(0.2, 0, 0, 1)';

export const getStyles = memoizeGetStyles(({ css, keyframes }: Emotion) => ({
  root() {
    return css`
      display: flex;
      align-items: center;
      line-height: normal;
    `;
  },

  root6_6() {
    return css`
      width: fit-content;
      max-width: 100%;
      min-width: 0;
    `;
  },

  rootCustomWidth() {
    return css`
      max-width: none;
    `;
  },

  wrap() {
    return css`
      display: inline-block;
      vertical-align: middle;
    `;
  },

  wrap6_6(t: Theme) {
    return css`
      display: inline-flex;
      min-width: 0;
      max-width: 100%;
      overflow: hidden;
      border-radius: ${t.switcherBorderRadius};
      background: ${t.switcherBg};
      box-shadow: 0 0 0 ${t.switcherBorderWidth} ${t.switcherBorderColor};
      outline: none;
    `;
  },

  wrapSmall6_6(t: Theme) {
    return css`
      height: ${t.switcherHeightSmall};
      border-radius: ${t.switcherBorderRadiusSmall};
    `;
  },

  wrapMedium6_6(t: Theme) {
    return css`
      height: ${t.switcherHeightMedium};
      border-radius: ${t.switcherBorderRadiusMedium};
    `;
  },

  wrapLarge6_6(t: Theme) {
    return css`
      height: ${t.switcherHeightLarge};
      border-radius: ${t.switcherBorderRadiusLarge};
    `;
  },

  wrapCustomWidth() {
    return css`
      flex-grow: 1;
    `;
  },

  scrollContainer(t: Theme) {
    return css`
      flex: 1;
      min-width: 0;

      && > .${scrollClasses.inner} {
        overflow-x: auto;
        overflow-y: hidden;
        overscroll-behavior-x: contain;
        outline: none;

        /* Keep the scrollbar in the existing padding instead of adding content height. */
        &::after {
          display: none;
        }
      }

      & > .${scrollClasses.scrollbarContainerX} > .${scrollClasses.scrollbarX} {
        height: ${t.scrollContainerScrollBarSize};

        &:hover,
        &.${scrollClasses.scrollbarDragging} {
          height: ${t.scrollContainerScrollBarHoverSize};
        }
      }
    `;
  },

  items(t: Theme) {
    return css`
      position: relative;
      display: flex;
      box-sizing: border-box;
      width: max-content;
      min-width: 100%;
      height: 100%;
      padding: ${t.switcherPadding};
    `;
  },

  indicator(t: Theme) {
    return css`
      position: absolute;
      top: ${t.switcherPadding};
      bottom: ${t.switcherPadding};
      left: 0;
      background: ${t.switcherItemSelectedBg};
      transition:
        left ${indicatorAnimationTiming},
        width ${indicatorAnimationTiming},
        background-color ${indicatorAnimationTiming};
    `;
  },

  indicatorSmall(t: Theme) {
    return css`
      border-radius: ${t.switcherItemBorderRadiusSmall};
    `;
  },

  indicatorMedium(t: Theme) {
    return css`
      border-radius: ${t.switcherItemBorderRadiusMedium};
    `;
  },

  indicatorLarge(t: Theme) {
    return css`
      border-radius: ${t.switcherItemBorderRadiusLarge};
    `;
  },

  indicatorDisabled(t: Theme) {
    return css`
      background: ${t.switcherItemSelectedDisabledBg};
    `;
  },

  indicatorHidden() {
    return css`
      opacity: 0;
    `;
  },

  indicatorStatic() {
    return css`
      transition: none;
    `;
  },

  indicatorAppearing() {
    const fadeIn = keyframes`
      from { opacity: 0; }
      to { opacity: 1; }
    `;

    return css`
      animation: ${fadeIn} ${indicatorAnimationTiming};
    `;
  },

  item(t: Theme) {
    return css`
      position: relative;
      display: inline-flex;
      flex-shrink: 0;

      &:not(:last-child) {
        margin-right: ${t.switcherItemGap};
      }

      /* Negative offsets extend edge buttons' hit areas into the switcher's positive outer padding. */
      &:first-of-type {
        --switcher-item-hit-area-left: calc(-1 * ${t.switcherPadding});
      }

      &:last-of-type {
        --switcher-item-hit-area-right: calc(-1 * ${t.switcherPadding});
      }
    `;
  },

  itemStretch() {
    return css`
      flex: 1 1 0;
      min-width: max-content;
    `;
  },

  separator(t: Theme) {
    return css`
      &::after {
        position: absolute;
        z-index: 1;
        pointer-events: none;
        left: 100%;
        width: 1px;
        background: ${t.switcherSeparatorColor};
        content: '';
        opacity: 1;
        transition: opacity 0.2s cubic-bezier(0.2, 0, 0, 1);
      }
    `;
  },

  separatorHidden() {
    return css`
      &::after {
        opacity: 0;
      }
    `;
  },

  separatorSmall(t: Theme) {
    return css`
      &::after {
        height: ${t.switcherSeparatorHeightSmall};
        top: calc(50% - ${t.switcherSeparatorHeightSmall} / 2);
      }
    `;
  },

  separatorMedium(t: Theme) {
    return css`
      &::after {
        height: ${t.switcherSeparatorHeightMedium};
        top: calc(50% - ${t.switcherSeparatorHeightMedium} / 2);
      }
    `;
  },

  separatorLarge(t: Theme) {
    return css`
      &::after {
        height: ${t.switcherSeparatorHeightLarge};
        top: calc(50% - ${t.switcherSeparatorHeightLarge} / 2);
      }
    `;
  },

  input() {
    return css`
      height: 0;
      opacity: 0;
      outline: none;
      position: absolute;
      width: 0;
    `;
  },

  caption(t: Theme) {
    return css`
      color: ${t.switcherTextColor};
      vertical-align: middle;
      display: inline-block;
    `;
  },

  captionSmall(t: Theme) {
    return css`
      margin-right: ${t.switcherCaptionGapSmall};
      font-size: ${t.switcherCaptionFontSizeSmall};
      line-height: ${t.switcherCaptionLineHeightSmall};
    `;
  },

  captionMedium(t: Theme) {
    return css`
      margin-right: ${t.switcherCaptionGapMedium};
      font-size: ${t.switcherCaptionFontSizeMedium};
      line-height: ${t.switcherCaptionLineHeightMedium};
    `;
  },

  captionLarge(t: Theme) {
    return css`
      margin-right: ${t.switcherCaptionGapLarge};
      font-size: ${t.switcherCaptionFontSizeLarge};
      line-height: ${t.switcherCaptionLineHeightLarge};
    `;
  },

  error(t: Theme) {
    return css`
      position: relative;

      &:before {
        content: '';
        position: absolute;
        pointer-events: none;
        top: 1px;
        right: 1px;
        bottom: 1px;
        left: 1px;
        z-index: 1;
        border-radius: ${t.switcherBorderRadius};
        box-shadow: 0 0 0 ${t.switcherOutlineWidth} ${t.borderColorError};
      }
    `;
  },

  error6_6(t: Theme) {
    return css`
      & {
        box-shadow:
          0 0 0 ${t.switcherBorderWidth} ${t.borderColorError},
          0 0 0 ${t.switcherBorderWidth} ${t.borderColorError} inset;
      }
    `;
  },

  warning6_6(t: Theme) {
    return css`
      & {
        box-shadow:
          0 0 0 ${t.switcherBorderWidth} ${t.borderColorWarning},
          0 0 0 ${t.switcherBorderWidth} ${t.borderColorWarning} inset;
      }
    `;
  },
}));
