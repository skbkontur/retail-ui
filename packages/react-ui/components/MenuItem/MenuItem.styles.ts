import type { Emotion } from '@emotion/css/create-instance';

import { resetButton } from '../../lib/styles/Mixins.js';
import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { getMenuItemPaddings, iconSizeMixin, menuItemSizeMixin, withIconSizeMixin } from './MenuItem.mixins.js';

export { getMenuItemPaddings };

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  root(t: Theme) {
    return css`
      ${resetButton()};

      cursor: pointer;
      display: ${t.menuItemDisplay};
      position: relative;
      text-decoration: none;
      color: ${t.menuItemTextColor};
      border-radius: ${t.menuItemBorderRadius};
      transition:
        background-color ${t.transitionDuration} ${t.transitionTimingFunction},
        color ${t.transitionDuration} ${t.transitionTimingFunction};

      button& {
        min-width: 100%;
      }

      &:nth-last-of-type(n + 2) {
        margin-bottom: ${t.menuItemGap};
      }
    `;
  },

  rootSmall(t: Theme) {
    return css`
      border-radius: ${t.menuItemBorderRadiusSmall};
      ${menuItemSizeMixin(
        t.menuItemPaddingXSmall,
        t.menuItemPaddingYSmall,
        t.menuItemLineHeightSmall,
        t.menuItemFontSizeSmall,
      )};
    `;
  },
  rootMedium(t: Theme) {
    return css`
      border-radius: ${t.menuItemBorderRadiusMedium};
      ${menuItemSizeMixin(
        t.menuItemPaddingXMedium,
        t.menuItemPaddingYMedium,
        t.menuItemLineHeightMedium,
        t.menuItemFontSizeMedium,
      )};
    `;
  },
  rootLarge(t: Theme) {
    return css`
      border-radius: ${t.menuItemBorderRadiusLarge};
      ${menuItemSizeMixin(
        t.menuItemPaddingXLarge,
        t.menuItemPaddingYLarge,
        t.menuItemLineHeightLarge,
        t.menuItemFontSizeLarge,
      )};
    `;
  },

  rootMobile(t: Theme) {
    return css`
      font-size: ${t.menuItemFontSizeMobile};
      line-height: ${t.menuItemLineHeightMobile};
      padding: ${t.menuItemPaddingMobile};
    `;
  },

  rootMobileLarge(t: Theme) {
    return css`
      font-size: ${t.mobileMenuItemFontSizeLarge};
      line-height: ${t.mobileMenuItemLineHeightLarge};
      padding: ${t.mobileMenuItemPaddingLarge};
    `;
  },
  rootMobileMedium(t: Theme) {
    return css`
      font-size: ${t.mobileMenuItemFontSizeMedium};
      line-height: ${t.mobileMenuItemLineHeightMedium};
      padding: ${t.mobileMenuItemPaddingMedium};
    `;
  },
  rootMobileSmall(t: Theme) {
    return css`
      font-size: ${t.mobileMenuItemFontSizeSmall};
      line-height: ${t.mobileMenuItemLineHeightSmall};
      padding: ${t.mobileMenuItemPaddingSmall};
    `;
  },

  hover(t: Theme) {
    // Color with !important in purpose to override `a:hover`
    return css`
      background: ${t.menuItemHoverBg} !important;
      color: ${t.menuItemHoverColor} !important;

      &:active {
        background: ${t.menuItemPressedBg} !important;
      }
    `;
  },
  selected(t: Theme) {
    return css`
      background: ${t.menuItemSelectedBg} !important;

      &:hover {
        background: ${t.menuItemSelectedHoverBg} !important;
        color: ${t.menuItemHoverColor} !important;
      }

      &:active {
        background: ${t.menuItemSelectedPressedBg} !important;
      }
    `;
  },
  disabled(t: Theme) {
    return css`
      background: ${t.menuItemDisabledBg};
      color: ${t.menuItemDisabledColor};
      cursor: default;
    `;
  },
  nonSelectable() {
    return css`
      cursor: default;
    `;
  },
  loose() {
    return css`
      padding-left: 15px;
    `;
  },
  withIconSmall(t: Theme) {
    return css`
      ${withIconSizeMixin(t.menuItemPaddingForIconSmall)}
    `;
  },
  withIconMedium(t: Theme) {
    return css`
      ${withIconSizeMixin(t.menuItemPaddingForIconMedium)}
    `;
  },
  withIconLarge(t: Theme) {
    return css`
      ${withIconSizeMixin(t.menuItemPaddingForIconLarge)}
    `;
  },
  comment(t: Theme) {
    return css`
      color: ${t.menuItemCommentColor};
      opacity: ${t.menuItemCommentOpacity};
      white-space: normal;
      padding-top: 4px;
    `;
  },
  commentHover(t: Theme) {
    return css`
      color: ${t.menuItemCommentColorHover};
      opacity: ${t.menuItemCommentOpacityHover};
    `;
  },
  commentDisabled(t: Theme) {
    return css`
      color: ${t.menuItemDisabledColor};
    `;
  },
  icon() {
    return css`
      display: inline-block;
      position: absolute;
      transform: translateY(0px); // icon shifts one pixel up in firefox on medium size without this property
    `;
  },
  iconSmall(t: Theme) {
    return css`
      ${iconSizeMixin(t.menuItemIconWidthSmall, t.menuItemPaddingXSmall)};
    `;
  },
  iconMedium(t: Theme) {
    return css`
      ${iconSizeMixin(t.menuItemIconWidthMedium, t.menuItemPaddingXMedium)};
    `;
  },
  iconLarge(t: Theme) {
    return css`
      ${iconSizeMixin(t.menuItemIconWidthLarge, t.menuItemPaddingXLarge)};
    `;
  },
  mobileContentWithIcon() {
    return css`
      margin-left: 8px;
    `;
  },
}));
