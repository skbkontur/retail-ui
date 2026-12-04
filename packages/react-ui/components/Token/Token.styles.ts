import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles, prefix } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { tokenSizeMixin } from './Token.mixins.js';

export const globalClasses = prefix('token')({
  removeIcon: 'remove-icon',
});

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  token(t: Theme) {
    return css`
      display: inline-flex;
      align-items: ${isThemeGTE(t, '6.7') ? 'baseline' : 'center'};
      border-radius: ${t.tokenBorderRadius};
      border: solid ${t.tokenBorderWidth} transparent;
      min-width: 0;
      word-break: break-all;
      user-select: none;
      transition:
        background-color ${t.transitionDuration} ${t.transitionTimingFunction},
        border-color ${t.transitionDuration} ${t.transitionTimingFunction},
        color ${t.transitionDuration} ${t.transitionTimingFunction};

      &:hover {
        cursor: pointer;
      }
    `;
  },

  tokenSmall(t: Theme) {
    return css`
      ${tokenSizeMixin(
        t.tokenPaddingYSmall,
        t.tokenPaddingXSmall,
        t.tokenLineHeightSmall,
        t.tokenFontSizeSmall,
        t.tokenMarginYSmall,
        t.tokenMarginXSmall,
      )};
    `;
  },

  tokenMedium(t: Theme) {
    return css`
      ${tokenSizeMixin(
        t.tokenPaddingYMedium,
        t.tokenPaddingXMedium,
        t.tokenLineHeightMedium,
        t.tokenFontSizeMedium,
        t.tokenMarginYMedium,
        t.tokenMarginXMedium,
      )};
    `;
  },

  tokenLarge(t: Theme) {
    return css`
      ${tokenSizeMixin(
        t.tokenPaddingYLarge,
        t.tokenPaddingXLarge,
        t.tokenLineHeightLarge,
        t.tokenFontSizeLarge,
        t.tokenMarginYLarge,
        t.tokenMarginXLarge,
      )};
    `;
  },

  tokenIdle(t: Theme) {
    return css`
      color: ${t.tokenColor};
      background: ${t.tokenBg};
      border-color: ${t.tokenBorderColor};
      background-clip: border-box;
    `;
  },

  tokenHover(t: Theme) {
    return css`
      &:hover {
        color: ${t.tokenColorHover};
        background: ${t.tokenBgHover};
        border: solid ${t.tokenBorderWidth} ${t.tokenBorderColorHover};
      }

      &:active {
        color: ${t.tokenColorPressed};
        background: ${t.tokenBgPressed};
      }
    `;
  },

  tokenActive(t: Theme) {
    return css`
      color: ${t.tokenColorActive};
      background: ${t.tokenBgActive};
      border: solid ${t.tokenBorderWidth} ${t.tokenBorderColorActive};
    `;
  },

  tokenError(t: Theme) {
    return css`
      border: solid ${t.tokenBorderWidth} ${t.tokenBorderColorError};
      box-shadow: 0 0 0 ${t.tokenOutlineWidth} ${t.tokenBorderColorError};
    `;
  },

  tokenWarning(t: Theme) {
    return css`
      border: solid ${t.tokenBorderWidth} ${t.tokenBorderColorWarning};
      box-shadow: 0 0 0 ${t.tokenOutlineWidth} ${t.tokenBorderColorWarning};
    `;
  },

  tokenDisabled(t: Theme) {
    return css`
      user-select: text;
      cursor: text;
      color: ${t.tokenTextColorDisabled};
      pointer-events: none;
      border: solid 1px ${t.tokenBorderColorDisabled};

      .${globalClasses.removeIcon} {
        visibility: hidden;
      }
    `;
  },

  text() {
    return css`
      display: inline-block;
    `;
  },

  removeIcon(t: Theme) {
    return css`
      height: ${t.tokenRemoveIconSize};
      width: ${t.tokenRemoveIconSize};
      flex-shrink: 0;
      padding: ${t.tokenRemoveIconPaddingY} ${t.tokenRemoveIconPaddingX};
      box-sizing: ${t.tokenRemoveIconBoxSizing};
      margin-left: ${t.tokenRemoveIconGap};
      transition: none;
      fill: currentColor;
      opacity: 0.5;
      ${isThemeGTE(t, '6.7')
        ? css`
            display: inline-flex;
            align-items: center;
            line-height: inherit;

            // An invisible character gives the icon container the same baseline as the token text.
            &::before {
              content: '\\200b';
            }

            & > span {
              line-height: 0;
            }
          `
        : css`
            display: inline-block;
            line-height: 0;
          `};

      &:hover {
        opacity: 1;
      }
    `;
  },

  helperText() {
    return css`
      max-width: 100%;
      word-break: break-all;

      // don't collapse spaces
      // so they get counted in width
      white-space: pre-wrap;
    `;
  },
  helperContainer() {
    return css`
      display: flex;
      position: absolute;
      visibility: hidden;
    `;
  },
  helperContainerSmall(t: Theme) {
    return css`
      left: ${t.tokenInputPaddingXSmall};
      right: ${t.tokenInputPaddingXSmall};
    `;
  },
  helperContainerMedium(t: Theme) {
    return css`
      left: ${t.tokenInputPaddingXMedium};
      right: ${t.tokenInputPaddingXMedium};
    `;
  },
  helperContainerLarge(t: Theme) {
    return css`
      left: ${t.tokenInputPaddingXLarge};
      right: ${t.tokenInputPaddingXLarge};
    `;
  },
}));
