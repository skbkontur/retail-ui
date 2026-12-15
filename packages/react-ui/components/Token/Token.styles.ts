import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles, prefix } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { tokenSizeMixin } from './Token.mixins.js';

export const globalClasses = prefix('token')({
  removeIcon: 'remove-icon',
});

const removeIconStyle = (
  css: Emotion['css'],
  t: Theme,
  gap: string,
  paddingX: string,
  paddingY: string,
  lineHeight: string,
) => css`
  height: ${t.tokenRemoveIconSize};
  width: ${t.tokenRemoveIconSize};
  flex-shrink: 0;
  padding: ${t.tokenRemoveIconPaddingY} ${t.tokenRemoveIconPaddingX};
  box-sizing: ${t.tokenRemoveIconBoxSizing};
  margin-left: ${gap};
  transition: none;
  fill: currentColor;
  opacity: 0.5;
  line-height: 0;
  display: inline-block;

  ${isThemeGTE(t, '6.8') &&
  css`
    align-self: flex-start;
    width: calc(${t.tokenRemoveIconSize} + ${gap} + ${paddingX});
    height: calc(${lineHeight} + 2 * ${paddingY});
    margin: calc(-1 * ${paddingY}) calc(-1 * ${paddingX}) calc(-1 * ${paddingY}) 0;
  `}

  &:hover {
    opacity: 1;
  }
`;

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  token(t: Theme) {
    return css`
      display: inline-flex;
      align-items: ${isThemeGTE(t, '6.7') ? 'baseline' : 'center'};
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
      border-radius: ${t.tokenBorderRadiusSmall};
      ${tokenSizeMixin(
        t.tokenPaddingYSmall,
        t.tokenPaddingXSmall,
        t.tokenPaddingLeftSmall,
        t.tokenLineHeightSmall,
        t.tokenFontSizeSmall,
        t.tokenMarginYSmall,
        t.tokenMarginXSmall,
      )};
    `;
  },

  tokenMedium(t: Theme) {
    return css`
      border-radius: ${t.tokenBorderRadiusMedium};
      ${tokenSizeMixin(
        t.tokenPaddingYMedium,
        t.tokenPaddingXMedium,
        t.tokenPaddingLeftMedium,
        t.tokenLineHeightMedium,
        t.tokenFontSizeMedium,
        t.tokenMarginYMedium,
        t.tokenMarginXMedium,
      )};
    `;
  },

  tokenLarge(t: Theme) {
    return css`
      border-radius: ${t.tokenBorderRadiusLarge};
      ${tokenSizeMixin(
        t.tokenPaddingYLarge,
        t.tokenPaddingXLarge,
        t.tokenPaddingLeftLarge,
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
      box-shadow: 0 0 0 ${t.tokenValidationOutlineWidth} ${t.tokenBorderColorError};
    `;
  },

  tokenWarning(t: Theme) {
    return css`
      border: solid ${t.tokenBorderWidth} ${t.tokenBorderColorWarning};
      box-shadow: 0 0 0 ${t.tokenValidationOutlineWidth} ${t.tokenBorderColorWarning};
    `;
  },

  tokenDisabled(t: Theme) {
    return css`
      user-select: text;
      cursor: text;
      color: ${t.tokenTextColorDisabled};
      pointer-events: none;
      border: solid ${t.tokenBorderWidth} ${t.tokenBorderColorDisabled};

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

  removeIconSmall(t: Theme) {
    return removeIconStyle(
      css,
      t,
      t.tokenRemoveIconGapSmall,
      t.tokenPaddingXSmall,
      t.tokenPaddingYSmall,
      t.tokenLineHeightSmall,
    );
  },

  removeIconMedium(t: Theme) {
    return removeIconStyle(
      css,
      t,
      t.tokenRemoveIconGapMedium,
      t.tokenPaddingXMedium,
      t.tokenPaddingYMedium,
      t.tokenLineHeightMedium,
    );
  },

  removeIconLarge(t: Theme) {
    return removeIconStyle(
      css,
      t,
      t.tokenRemoveIconGapLarge,
      t.tokenPaddingXLarge,
      t.tokenPaddingYLarge,
      t.tokenLineHeightLarge,
    );
  },

  removeButton(t: Theme) {
    if (isThemeGTE(t, '6.8')) {
      return css`
        display: block;
        height: 100%;
      `;
    }

    return css`
      display: inline-block;
      position: relative;
      &::before {
        content: '';
        position: absolute;
        inset: -4px;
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
