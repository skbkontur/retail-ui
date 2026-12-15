import type { Emotion } from '@emotion/css/create-instance';

import { shift } from '../../lib/styles/DimensionFunctions.js';
import { memoizeGetStyles, prefix } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { SizeProp } from '../../lib/types/props.js';
import { fontSize, iconGap, iconSize, lineHeight, paddingX, paddingY } from './helpers.js';

export const globalClasses = prefix('tab')({
  focus: 'focus',
});

export const getStyles = memoizeGetStyles((emotion: Emotion) => ({
  rootSmall(t: Theme) {
    return emotion.css`
        ${tabRoot(t, 'small', emotion)}
      `;
  },

  rootMedium(t: Theme) {
    return emotion.css`
        ${tabRoot(t, 'medium', emotion)}
      `;
  },

  rootLarge(t: Theme) {
    return emotion.css`
        ${tabRoot(t, 'large', emotion)}
      `;
  },

  verticalSmall(t: Theme) {
    return emotion.css`
        ${tabVertical(t, 'small', emotion)}
      `;
  },

  verticalMedium(t: Theme) {
    return emotion.css`
        ${tabVertical(t, 'medium', emotion)}
      `;
  },

  verticalLarge(t: Theme) {
    return emotion.css`
        ${tabVertical(t, 'large', emotion)}
      `;
  },

  focusSmall(t: Theme) {
    return emotion.css`
        ${tabFocus(t, 'small', emotion)}
      `;
  },

  focusMedium(t: Theme) {
    return emotion.css`
        ${tabFocus(t, 'medium', emotion)}
      `;
  },

  focusLarge(t: Theme) {
    return emotion.css`
        ${tabFocus(t, 'large', emotion)}
      `;
  },

  iconSmall(t: Theme) {
    return emotion.css`
        ${tabIcon(t, 'small', emotion)}
      `;
  },

  iconMedium(t: Theme) {
    return emotion.css`
        ${tabIcon(t, 'medium', emotion)}
      `;
  },

  iconLarge(t: Theme) {
    return emotion.css`
        ${tabIcon(t, 'large', emotion)}
      `;
  },

  disabled(t: Theme) {
    return emotion.css`
      color: ${t.tabTextColorDisabled};
      opacity: ${t.tabDisabledOpacity};
      cursor: default;
    `;
  },

  active(t: Theme) {
    return emotion.css`
        color: ${t.tabTextColorActive};
        cursor: default;
      `;
  },
}));

export const getHorizontalStyles = memoizeGetStyles(({ css }: Emotion) => ({
  active(t: Theme) {
    return css`
      &:hover,
      &:active {
        border-bottom: ${t.tabBorderWidth} solid transparent;
      }
    `;
  },

  disabled() {
    return css`
      &:hover {
        border-bottom-color: transparent;
      }
    `;
  },

  primary(t: Theme) {
    return css`
      &:hover {
        border-bottom-color: ${t.tabColorHoverPrimary};
      }
    `;
  },

  success(t: Theme) {
    return css`
      &:hover {
        border-bottom-color: ${t.tabColorHoverSuccess};
      }
    `;
  },

  warning(t: Theme) {
    return css`
      &:hover {
        border-bottom-color: ${t.tabColorHoverWarning};
      }
    `;
  },

  error(t: Theme) {
    return css`
      &:hover {
        border-bottom-color: ${t.tabColorHoverError};
      }
    `;
  },
}));

export const getVerticalStyles = memoizeGetStyles(({ css }: Emotion) => ({
  active(t: Theme) {
    return css`
      &:hover,
      &:active {
        border-left: ${t.tabBorderWidth} solid transparent;
      }
    `;
  },

  disabled() {
    return css`
      &:hover {
        border-left-color: transparent;
      }
    `;
  },

  primary(t: Theme) {
    return css`
      &:hover {
        border-left-color: ${t.tabColorHoverPrimary};
      }
    `;
  },

  success(t: Theme) {
    return css`
      &:hover {
        border-left-color: ${t.tabColorHoverSuccess};
      }
    `;
  },

  warning(t: Theme) {
    return css`
      &:hover {
        border-left-color: ${t.tabColorHoverWarning};
      }
    `;
  },

  error(t: Theme) {
    return css`
      &:hover {
        border-left-color: ${t.tabColorHoverError};
      }
    `;
  },
}));

function tabRoot(t: Theme, size: SizeProp, { css }: Emotion) {
  return css`
    border-bottom: ${t.tabBorderWidth} solid transparent;
    box-sizing: border-box;
    align-items: center;
    color: ${t.tabTextColorDefault};
    cursor: pointer;
    display: inline-flex;
    vertical-align: top;
    font-size: ${fontSize(t, size)};
    font-weight: ${t.tabFontWeight};
    gap: ${iconGap(t, size)};
    line-height: ${lineHeight(t, size)};
    margin-left: ${paddingX(t, size)};
    margin-right: ${paddingX(t, size)};
    padding-bottom: calc(${paddingY(t, size)} - ${t.tabBorderWidth});
    padding-top: ${paddingY(t, size)};
    position: relative;
    text-decoration: inherit;
    transition: border-bottom ${t.transitionDuration} ${t.transitionTimingFunction};

    &:hover {
      outline: inherit;
      border-bottom: ${t.tabBorderWidth} solid ${t.tabColorHover};
    }

    &:active {
      border-bottom-color: ${t.tabColorPressed};
    }

    &:focus {
      outline: inherit;
    }
  `;
}

function tabVertical(t: Theme, size: SizeProp, { css }: Emotion) {
  return css`
    border-bottom: none;
    border-left: ${t.tabBorderWidth} solid transparent;
    display: flex;
    margin-left: 0;
    margin-right: 0;
    padding-left: ${shift(paddingX(t, size), `-${t.tabBorderWidth}`)};
    padding-right: ${paddingX(t, size)};
    ${isThemeGTE(t, '6.8') &&
    css`
      padding-bottom: ${paddingY(t, size)};
    `}

    &:hover {
      border-bottom: none;
      border-left: ${t.tabBorderWidth} solid ${t.tabColorHover};
    }

    &:active {
      border-left-color: ${t.tabColorPressed};
    }

    .${globalClasses.focus} {
      bottom: 0;
      left: -${t.tabBorderWidth};
      right: 0;
    }
  `;
}

function tabIcon(t: Theme, size: SizeProp, { css }: Emotion) {
  return css`
    display: inline-flex;
    flex-shrink: 0;
    height: ${iconSize(t, size)};
    width: ${iconSize(t, size)};

    & > svg {
      height: 100%;
      width: 100%;
    }
  `;
}

function tabFocus(t: Theme, size: SizeProp, { css }: Emotion) {
  return css`
    border-radius: ${isThemeGTE(t, '6.8') ? paddingX(t, size) : '0'};
    border: ${t.tabOutlineWidth} solid ${t.tabColorFocus};
    bottom: -${t.tabBorderWidth};
    left: -${paddingX(t, size)};
    position: absolute;
    right: -${paddingX(t, size)};
    top: 0;
  `;
}
