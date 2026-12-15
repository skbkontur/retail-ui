import type { Emotion } from '@emotion/css/create-instance';

import { resetButton, resetText } from '../../lib/styles/Mixins.js';
import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  item(t: Theme) {
    // Negative insets expand the hit area into half of the gap on each side.
    const halfGapOffset = `calc(-1 * ${t.switcherItemGap} / 2)`;

    return css`
      ${resetButton()};
      ${resetText()};
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin: 0;
      border: 0;
      background: ${t.switcherItemBg};
      color: ${t.switcherItemTextColor};
      white-space: nowrap;
      cursor: pointer;
      transition:
        background-color ${t.transitionDuration} ${t.transitionTimingFunction},
        color ${t.transitionDuration} ${t.transitionTimingFunction};

      &::before {
        content: '';
        position: absolute;
        /* Negative offsets extend the hit area into the switcher's positive top/bottom padding. */
        top: calc(-1 * ${t.switcherPadding});
        bottom: calc(-1 * ${t.switcherPadding});
        /* Fall back to half the gap; first/last item wrappers override this with the full outer padding. */
        left: var(--switcher-item-hit-area-left, ${halfGapOffset});
        right: var(--switcher-item-hit-area-right, ${halfGapOffset});
      }

      &:focus,
      &:focus-visible {
        outline: none;
      }

      svg {
        color: currentColor;
      }
    `;
  },

  itemChecked(t: Theme) {
    return css`
      color: ${t.switcherItemSelectedTextColor};
    `;
  },

  itemPressed(t: Theme) {
    return css`
      &:active {
        color: ${t.switcherItemPressedTextColor};
      }
    `;
  },

  itemDisabled(t: Theme) {
    return css`
      background: ${t.switcherItemDisabledBg};
      color: ${t.switcherItemDisabledTextColor};
      cursor: default;
      pointer-events: none;
    `;
  },

  itemSmall(t: Theme) {
    return css`
      height: ${t.switcherItemHeightSmall};
      padding: ${t.switcherItemPaddingYSmall} ${t.switcherItemPaddingXSmall};
      border-radius: ${t.switcherItemBorderRadiusSmall};
      font-size: ${t.switcherButtonFontSizeSmall};
      line-height: ${t.switcherButtonLineHeightSmall};
    `;
  },

  itemMedium(t: Theme) {
    return css`
      height: ${t.switcherItemHeightMedium};
      padding: ${t.switcherItemPaddingYMedium} ${t.switcherItemPaddingXMedium};
      border-radius: ${t.switcherItemBorderRadiusMedium};
      font-size: ${t.switcherButtonFontSizeMedium};
      line-height: ${t.switcherButtonLineHeightMedium};
    `;
  },

  itemLarge(t: Theme) {
    return css`
      height: ${t.switcherItemHeightLarge};
      padding: ${t.switcherItemPaddingYLarge} ${t.switcherItemPaddingXLarge};
      border-radius: ${t.switcherItemBorderRadiusLarge};
      font-size: ${t.switcherButtonFontSizeLarge};
      line-height: ${t.switcherButtonLineHeightLarge};
    `;
  },

  itemTextSmall(t: Theme) {
    return css`
      padding-right: ${t.switcherItemTextPaddingXSmall};
      padding-left: ${t.switcherItemTextPaddingXSmall};
    `;
  },

  itemTextMedium(t: Theme) {
    return css`
      padding-right: ${t.switcherItemTextPaddingXMedium};
      padding-left: ${t.switcherItemTextPaddingXMedium};
    `;
  },

  itemTextLarge(t: Theme) {
    return css`
      padding-right: ${t.switcherItemTextPaddingXLarge};
      padding-left: ${t.switcherItemTextPaddingXLarge};
    `;
  },

  itemFocused(t: Theme) {
    return css`
      position: relative;
      z-index: 2;
      box-shadow:
        inset 0 0 0 ${t.switcherItemFocusInsetWidth} ${t.switcherItemFocusInsetColor},
        0 0 0 ${t.switcherItemFocusOutlineWidth} ${t.switcherItemFocusOutlineColor};

      &:hover:not(:disabled) {
        box-shadow:
          inset 0 0 0 ${t.switcherItemFocusInsetWidth} ${t.switcherItemFocusHoverOutlineColor},
          0 0 0 ${t.switcherItemFocusOutlineWidth} ${t.switcherItemFocusHoverOutlineColor};
      }

      &:active:not(:disabled) {
        box-shadow:
          inset 0 0 0 ${t.switcherItemFocusInsetWidth} ${t.switcherItemFocusPressedOutlineColor},
          0 0 0 ${t.switcherItemFocusOutlineWidth} ${t.switcherItemFocusPressedOutlineColor};
      }
    `;
  },
}));
