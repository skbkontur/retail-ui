import type { Emotion } from '@emotion/css/create-instance';

import { resetButton, resetText } from '../../lib/styles/Mixins.js';
import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import type { SizeProp } from '../../lib/types/props.js';

export const getStyles = memoizeGetStyles(({ css }: Emotion) => {
  const button = (t: Theme, size: SizeProp) => {
    const sizeStyles = {
      small: [
        t.controlHeightSmall,
        t.selectPaddingXSmall,
        t.selectPaddingYSmall,
        t.selectBorderRadiusSmall,
        t.selectFontSizeSmall,
        t.selectLineHeightSmall,
      ],
      medium: [
        t.controlHeightMedium,
        t.selectPaddingXMedium,
        t.selectPaddingYMedium,
        t.selectBorderRadiusMedium,
        t.selectFontSizeMedium,
        t.selectLineHeightMedium,
      ],
      large: [
        t.controlHeightLarge,
        t.selectPaddingXLarge,
        t.selectPaddingYLarge,
        t.selectBorderRadiusLarge,
        t.selectFontSizeLarge,
        t.selectLineHeightLarge,
      ],
    }[size];
    return css`
      ${resetButton()};
      ${resetText()};
      box-sizing: border-box;
      display: inline-block;
      position: relative;
      width: 100%;
      height: ${sizeStyles[0]};
      padding: ${sizeStyles[2]} ${sizeStyles[1]};
      border: ${t.selectBorderWidth} solid ${t.inputBorderColor};
      border-radius: ${sizeStyles[3]};
      font-size: ${sizeStyles[4]};
      line-height: ${sizeStyles[5]};
      text-align: left;
      color: ${t.inputTextColor};
      background: ${t.selectDefaultBg};
      cursor: pointer;
      transition: background-color ${t.transitionDuration} ${t.transitionTimingFunction};
      &:hover:enabled {
        background: ${t.selectHoverBg};
        border-color: ${t.selectBorderColorHover};
      }
      &:active:enabled,
      &[data-opened]:enabled {
        background: ${t.selectActiveBg};
      }
      &:focus-visible {
        outline: calc(${t.selectOutlineWidth} - ${t.selectBorderWidth}) solid ${t.inputBorderColorFocus};
        border-color: ${t.inputBorderColorFocus};
      }
      &:disabled {
        cursor: default;
        color: ${t.selectTextColorDisabled};
        background: ${t.selectBgDisabled};
        border-color: ${t.selectBorderColorDisabled};
      }
    `;
  };
  const validation = (t: Theme, color: string) => css`
    &&:enabled,
    &&:hover:enabled,
    &&:focus-visible {
      border-color: ${color};
      box-shadow: 0 0 0 calc(${t.selectOutlineWidth} - ${t.selectBorderWidth}) ${color};
    }
  `;
  return {
    buttonSmall(t: Theme) {
      return button(t, 'small');
    },

    buttonMedium(t: Theme) {
      return button(t, 'medium');
    },

    buttonLarge(t: Theme) {
      return button(t, 'large');
    },

    buttonText(t: Theme) {
      return css`
        background: ${t.btnTextBg};
        border-color: transparent;
        &:hover:enabled {
          background: ${t.btnTextHoverBg};
          border-color: transparent;
          ${t.btnTextHoverTextColor && `color: ${t.btnTextHoverTextColor};`}
        }
        &:active:enabled,
        &[data-opened]:enabled {
          background: ${t.btnTextActiveBg};
        }
        &:disabled {
          background: transparent;
          border-color: transparent;
        }
      `;
    },

    buttonWarning(t: Theme) {
      return validation(t, t.inputBorderColorWarning);
    },

    buttonError(t: Theme) {
      return validation(t, t.inputBorderColorError);
    },

    root() {
      return css`
        display: inline-block;
        position: relative;
        line-height: normal;
      `;
    },

    rootMobile(t: Theme) {
      return css`
        width: ${t.selectRootWidthMobile};
        max-width: ${t.mobileSelectMaxWidth};
      `;
    },

    placeholder(t: Theme) {
      return css`
        color: ${t.selectPlaceholderColor};
        text-overflow: ellipsis;
      `;
    },

    placeholderDisabled(t: Theme) {
      return css`
        color: ${t.selectPlaceholderColorDisabled};
      `;
    },

    customUsePlaceholder() {
      return css`
        color: inherit;
        opacity: 0.7;
      `;
    },

    arrowWrap(t: Theme) {
      return css`
        color: ${t.selectMenuArrowColor};
        flex-shrink: 0;
      `;
    },

    arrowDisabled(t: Theme) {
      return css`
        color: ${t.selectMenuArrowColorDisabled};
      `;
    },

    customUseArrow() {
      return css`
        color: inherit;
        opacity: 0.7;
      `;
    },

    label() {
      return css`
        flex: 1 1 auto;
        text-overflow: ellipsis;
        white-space: nowrap;
        overflow: hidden;
      `;
    },

    search() {
      return css`
        margin: 1px 4px 4px;
      `;
    },

    leftIconSmall(t: Theme) {
      return css`
        margin-right: ${t.selectIconGapSmall};
        width: ${t.selectIconSizeSmall};
      `;
    },

    leftIconMedium(t: Theme) {
      return css`
        margin-right: ${t.selectIconGapMedium};
        width: ${t.selectIconSizeMedium};
      `;
    },

    leftIconLarge(t: Theme) {
      return css`
        margin-right: ${t.selectIconGapLarge};
        width: ${t.selectIconSizeLarge};
      `;
    },

    leftIconLink(t: Theme) {
      return css`
        margin-right: ${t.btnLinkIconMarginRight};
      `;
    },

    selectButtonContainer() {
      return css`
        width: 100%;
        display: inline-flex;
        justify-content: space-between;
      `;
    },
  };
});
