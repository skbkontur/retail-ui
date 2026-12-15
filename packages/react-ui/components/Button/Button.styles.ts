import type { Emotion } from '@emotion/css/create-instance';

import { resetButton, resetText } from '../../lib/styles/Mixins.js';
import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { globalClasses } from './Button.classes.js';
import { buttonActiveMixin, buttonHoverMixin, buttonSizeMixin, buttonUseMixin } from './Button.mixins.js';

export { globalClasses };

const getTextSpacing = (leftGap: string, rightGap: string) => `
  padding-left: ${leftGap};
  padding-right: ${rightGap};
`;

export const getStyles = memoizeGetStyles((emotion: Emotion) => {
  const activeStyles = getActiveStyles(emotion);
  return {
    root(t: Theme) {
      return emotion.css`
        ${resetButton()};
        ${resetText()};
        font-weight: ${t.btnFontWeight};

        transition: background-color ${t.transitionDuration} ${t.transitionTimingFunction}
          ${t.btnBorderColorTransition ? `, ${t.btnBorderColorTransition}` : ''};

      background-clip: ${t.btnBackgroundClip};
      background-position: center;
      background-repeat: no-repeat;
      background-size: contain;
      cursor: pointer;
      display: inline-block;
      position: relative;
      text-align: center;
      width: 100%;
      height: 100%;

        .${globalClasses.innerShadow} {
          content: '';
          border-radius: inherit;
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          right: 0;
        }

        &::-moz-focus-inner {
          border: 0;
          padding: 0;
        }
        &::after {
          content: '';
          display: inline-block;
          vertical-align: baseline;
          width: 0;
        }

        &:hover svg {
          color: ${t.btnIconHoverColor};
        }
        &.${globalClasses.disabled} svg {
          color: ${t.btnIconDisabledColor};
        }
        & svg {
          color: ${t.btnIconColor};
        }
      `;
    },

    withArrowIconRightSmall(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnIconSizeSmall} + ${t.btnWithIconPaddingSmall} + ${t.btnWithIconPaddingSmall});
      `;
    },

    withArrowIconRightSmall6_6(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnIconSizeSmall} + ${t.btnWithIconPaddingSmall} + ${t.btnWithIconPaddingSmall} - ${t.btnIconGapSmallRight} - ${t.btnBorderWidth});
      `;
    },

    withArrowIconRightMedium(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnIconSizeMedium} + ${t.btnWithIconPaddingMedium} + ${t.btnWithIconPaddingMedium});
      `;
    },

    withArrowIconRightMedium6_6(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnIconSizeMedium} + ${t.btnWithIconPaddingMedium} + ${t.btnWithIconPaddingMedium} - ${t.btnIconGapMediumRight} - ${t.btnBorderWidth});
      `;
    },

    withArrowIconRightLarge(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnIconSizeLarge} + ${t.btnWithIconPaddingLarge} + ${t.btnWithIconPaddingLarge});
      `;
    },

    withArrowIconRightLarge6_6(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnIconSizeLarge} + ${t.btnWithIconPaddingLarge} + ${t.btnWithIconPaddingLarge} - ${t.btnIconGapLargeRight} - ${t.btnBorderWidth});
      `;
    },

    withArrowIconLeftSmall(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnIconSizeSmall} + ${t.btnWithIconPaddingSmall} + ${t.btnWithIconPaddingSmall});
      `;
    },

    withArrowIconLeftSmall6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnIconSizeSmall} + ${t.btnWithIconPaddingSmall} + ${t.btnWithIconPaddingSmall} - ${t.btnIconGapSmallLeft} - ${t.btnBorderWidth});
      `;
    },

    withArrowIconLeftMedium(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnIconSizeMedium} + ${t.btnWithIconPaddingMedium} + ${t.btnWithIconPaddingMedium});
      `;
    },

    withArrowIconLeftMedium6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnIconSizeMedium} + ${t.btnWithIconPaddingMedium} + ${t.btnWithIconPaddingMedium} - ${t.btnIconGapMediumLeft} - ${t.btnBorderWidth});
      `;
    },

    withArrowIconLeftLarge(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnIconSizeLarge} + ${t.btnWithIconPaddingLarge} + ${t.btnWithIconPaddingLarge});
      `;
    },

    withArrowIconLeftLarge6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnIconSizeLarge} + ${t.btnWithIconPaddingLarge} + ${t.btnWithIconPaddingLarge} - ${t.btnIconGapLargeLeft} - ${t.btnBorderWidth});
      `;
    },

    simulatedPress() {
      return emotion.css`
        &:active .${globalClasses.caption} {
          transform: translateY(1px);
        }
      `;
    },

    /** @deprecated */
    outlineDefault() {
      return emotion.css`
        border-radius: inherit;
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        right: 0;
      `;
    },

    /** @deprecated */
    outlineWarning(t: Theme) {
      return emotion.css`
        box-shadow:
          0 0 0 ${t.btnOutlineWidth} ${t.btnBorderColorWarning},
          inset 0 0 0 ${t.btnInsetWidth} ${t.btnInsetColor};
      `;
    },

    /** @deprecated */
    outlineError(t: Theme) {
      return emotion.css`
        box-shadow:
          0 0 0 ${t.btnOutlineWidth} ${t.btnBorderColorError},
          inset 0 0 0 ${t.btnInsetWidth} ${t.btnInsetColor};
      `;
    },

    /** @deprecated */
    outlineLink() {
      return emotion.css`
        cursor: default;
        box-shadow: none;
        left: -2px;
        right: -2px;
        bottom: -2px;
        top: -2px;
      `;
    },

    /** @deprecated */
    outlineLinkWarning(t: Theme) {
      return emotion.css`
        background-color: ${t.btnWarningSecondary};
      `;
    },

    /** @deprecated */
    outlineLinkError(t: Theme) {
      return emotion.css`
        background-color: ${t.btnErrorSecondary};
      `;
    },

    sizeSmall(t: Theme) {
      return emotion.css`
        border-radius: ${t.btnBorderRadiusSmall};

      ${buttonSizeMixin(t.btnFontSizeSmall, t.btnLineHeightSmall, t.btnPaddingXSmall, t.btnPaddingYSmall)};
    `;
    },

    sizeMedium(t: Theme) {
      return emotion.css`
        border-radius: ${t.btnBorderRadiusMedium};

      ${buttonSizeMixin(t.btnFontSizeMedium, t.btnLineHeightMedium, t.btnPaddingXMedium, t.btnPaddingYMedium)};
    `;
    },

    sizeLarge(t: Theme) {
      return emotion.css`
        border-radius: ${t.btnBorderRadiusLarge};

      ${buttonSizeMixin(t.btnFontSizeLarge, t.btnLineHeightLarge, t.btnPaddingXLarge, t.btnPaddingYLarge)};
    `;
    },

    sizeSmallWithText6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnPaddingXSmall} - ${t.btnIconGapSmallLeft} - ${t.btnBorderWidth});
        padding-right: calc(${t.btnPaddingXSmall} - ${t.btnIconGapSmallRight} - ${t.btnBorderWidth});
      `;
    },

    sizeMediumWithText6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnPaddingXMedium} - ${t.btnIconGapMediumLeft} - ${t.btnBorderWidth});
        padding-right: calc(${t.btnPaddingXMedium} - ${t.btnIconGapMediumRight} - ${t.btnBorderWidth});
      `;
    },

    sizeLargeWithText6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnPaddingXLarge} - ${t.btnIconGapLargeLeft} - ${t.btnBorderWidth});
        padding-right: calc(${t.btnPaddingXLarge} - ${t.btnIconGapLargeRight} - ${t.btnBorderWidth});
      `;
    },

    sizeSmallWithIcon(t: Theme) {
      return emotion.css`
        padding-left: ${t.btnWithIconPaddingSmall};
      `;
    },

    sizeSmallWithIcon6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnWithIconPaddingSmall} - ${t.btnBorderWidth});
      `;
    },

    sizeMediumWithIcon(t: Theme) {
      return emotion.css`
        padding-left: ${t.btnWithIconPaddingMedium};
      `;
    },

    sizeMediumWithIcon6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnWithIconPaddingMedium} - ${t.btnBorderWidth});
      `;
    },

    sizeLargeWithIcon(t: Theme) {
      return emotion.css`
        padding-left: ${t.btnWithIconPaddingLarge};
      `;
    },

    sizeLargeWithIcon6_6(t: Theme) {
      return emotion.css`
        padding-left: calc(${t.btnWithIconPaddingLarge} - ${t.btnBorderWidth});
      `;
    },

    sizeSmallWithRightIcon(t: Theme) {
      return emotion.css`
        padding-right: ${t.btnWithIconPaddingSmall};
      `;
    },

    sizeSmallWithRightIcon6_6(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnWithIconPaddingSmall} - ${t.btnBorderWidth});
      `;
    },

    sizeMediumWithRightIcon(t: Theme) {
      return emotion.css`
        padding-right: ${t.btnWithIconPaddingMedium};
      `;
    },

    sizeMediumWithRightIcon6_6(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnWithIconPaddingMedium} - ${t.btnBorderWidth});
      `;
    },

    sizeLargeWithRightIcon(t: Theme) {
      return emotion.css`
        padding-right: ${t.btnWithIconPaddingLarge};
      `;
    },

    sizeLargeWithRightIcon6_6(t: Theme) {
      return emotion.css`
        padding-right: calc(${t.btnWithIconPaddingLarge} - ${t.btnBorderWidth});
      `;
    },

    sizeSmallWithIconWithoutText(t: Theme) {
      return emotion.css`
        padding-left: ${t.btnWithIconPaddingSmall};
        padding-right: ${t.btnWithIconPaddingSmall};
      `;
    },

    sizeMediumWithIconWithoutText(t: Theme) {
      return emotion.css`
        padding-left: ${t.btnWithIconPaddingMedium};
        padding-right: ${t.btnWithIconPaddingMedium};
      `;
    },

    sizeLargeWithIconWithoutText(t: Theme) {
      return emotion.css`
        padding-left: ${t.btnWithIconPaddingLarge};
        padding-right: ${t.btnWithIconPaddingLarge};
      `;
    },

    sizeSmallWithIconOnly6_6(t: Theme) {
      const padding = `calc((${t.btnHeightSmall} - ${t.btnIconSizeSmall}) / 2 - ${t.btnBorderWidth})`;
      return emotion.css`
        padding-left: ${padding};
        padding-right: ${padding};
      `;
    },

    sizeMediumWithIconOnly6_6(t: Theme) {
      const padding = `calc((${t.btnHeightMedium} - ${t.btnIconSizeMedium}) / 2 - ${t.btnBorderWidth})`;
      return emotion.css`
        padding-left: ${padding};
        padding-right: ${padding};
      `;
    },

    sizeLargeWithIconOnly6_6(t: Theme) {
      const padding = `calc((${t.btnHeightLarge} - ${t.btnIconSizeLarge}) / 2 - ${t.btnBorderWidth})`;
      return emotion.css`
        padding-left: ${padding};
        padding-right: ${padding};
      `;
    },

    /** @deprecated */
    link(t: Theme) {
      return emotion.css`
        font-weight: normal;
        background: none;
        border-radius: ${t.btnLinkBorderRadius};
        border: none;
        box-shadow: none;
        white-space: nowrap;
        color: ${t.btnLinkColor};
        display: inline;
        margin: 0;
        padding: 0 !important; // override size mixin
        height: auto !important; // override size mixin

        &:hover:enabled,
        &:active:enabled {
          color: ${t.btnLinkHoverColor};
          text-decoration: ${t.btnLinkHoverTextDecoration};
        }

        &:active:enabled {
          ${activeStyles.link(t)}
        }
      `;
    },

    /** @deprecated */
    linkLineHeight() {
      return emotion.css`
        line-height: inherit !important; // override size mixin
      `;
    },

    /** @deprecated */
    linkLineHeightSafariFallback() {
      return emotion.css`
        /* Safari overrides 'underline' and 'border' if 'line-height' is used */
        margin: -1px 0 -2px;
      `;
    },

    /** @deprecated */
    linkFocus(t: Theme) {
      return emotion.css`
        & {
          color: ${t.btnLinkColor};
          text-decoration: ${t.btnLinkHoverTextDecoration};
        }
      `;
    },

    /** @deprecated */
    linkDisabled(t: Theme) {
      return emotion.css`
        cursor: default;

        &,
        &:hover:enabled,
        &:active:enabled {
          color: ${t.btnLinkDisabledColor};
        }
      `;
    },

    focus(t: Theme) {
      return emotion.css`
        position: relative;
        z-index: 2;

        &,
        &:hover:enabled,
        &:active:enabled,
        &:active:hover:enabled {
          box-shadow:
            inset 0 0 0 ${t.btnInsetWidth} ${t.btnOutlineColorFocus},
            0 0 0 ${t.btnFocusShadowWidth} ${t.btnBorderColorFocus} !important; // override root:hover style
        }
      `;
    },

    disabled(t: Theme) {
      return emotion.css`
        cursor: default;
        pointer-events: none;
        box-shadow: 0 0 0 ${t.btnBorderWidth} ${t.btnDisabledBorderColor};

        background-image: none;
        background-color: ${t.btnDisabledBg};
        color: ${t.btnDisabledTextColor};
      `;
    },

    disabledWithoutOutline(t: Theme) {
      return emotion.css`
        box-shadow: 0 0 0 ${t.btnBorderWidth} ${t.btnDisabledBg};
      `;
    },

    arrowIconRoot() {
      return emotion.css`
        position: absolute;
        height: 100%;
        top: 0;
        right: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: content-box;
      `;
    },

    arrowIconRootSmall(t: Theme) {
      return emotion.css`
        padding: 0 ${t.btnWithIconPaddingSmall} 0 ${t.btnWithIconPaddingSmall};
        width: ${t.btnIconSizeSmall};
      `;
    },

    arrowIconRootSmall6_6(t: Theme) {
      return emotion.css`
        padding: 0 calc(${t.btnWithIconPaddingSmall} - ${t.btnBorderWidth});
      `;
    },

    arrowIconRootMedium(t: Theme) {
      return emotion.css`
        padding: 0 ${t.btnWithIconPaddingMedium} 0 ${t.btnWithIconPaddingMedium};
        width: ${t.btnIconSizeMedium};
      `;
    },

    arrowIconRootMedium6_6(t: Theme) {
      return emotion.css`
        padding: 0 calc(${t.btnWithIconPaddingMedium} - ${t.btnBorderWidth});
      `;
    },

    arrowIconRootLarge(t: Theme) {
      return emotion.css`
        padding: 0 ${t.btnWithIconPaddingLarge} 0 ${t.btnWithIconPaddingLarge};
        width: ${t.btnIconSizeLarge};
      `;
    },

    arrowIconRootLarge6_6(t: Theme) {
      return emotion.css`
        padding: 0 calc(${t.btnWithIconPaddingLarge} - ${t.btnBorderWidth});
      `;
    },

    arrowIconLeft() {
      return emotion.css`
        left: 0;
      `;
    },

    default(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(
          t.btnDefaultBg,
          t.btnDefaultBgStart,
          t.btnDefaultBgEnd,
          t.btnDefaultTextColor,
          t.btnDefaultBorderColor,
          t.btnBorderWidth,
        )};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnDefaultHoverBg,
            t.btnDefaultHoverBgStart,
            t.btnDefaultHoverBgEnd,
            t.btnDefaultHoverTextColor,
            t.btnDefaultHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.default(t)};
        }
      `;
    },

    accent(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(
          t.btnPrimaryBg,
          t.btnPrimaryBgStart,
          t.btnPrimaryBgEnd,
          t.btnPrimaryTextColor,
          t.btnPrimaryBorderColor,
          t.btnBorderWidth,
        )};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnPrimaryHoverBg,
            t.btnPrimaryHoverBgStart,
            t.btnPrimaryHoverBgEnd,
            t.btnPrimaryHoverTextColor,
            t.btnPrimaryHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.accent(t)}
        }
      `;
    },

    success(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(
          t.btnSuccessBg,
          t.btnSuccessBgStart,
          t.btnSuccessBgEnd,
          t.btnSuccessTextColor,
          t.btnSuccessBorderColor,
          t.btnBorderWidth,
        )};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnSuccessHoverBg,
            t.btnSuccessHoverBgStart,
            t.btnSuccessHoverBgEnd,
            t.btnSuccessHoverTextColor,
            t.btnSuccessHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.success(t)}
        }
      `;
    },

    danger(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(
          t.btnDangerBg,
          t.btnDangerBgStart,
          t.btnDangerBgEnd,
          t.btnDangerTextColor,
          t.btnDangerBorderColor,
          t.btnBorderWidth,
        )};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnDangerHoverBg,
            t.btnDangerHoverBgStart,
            t.btnDangerHoverBgEnd,
            t.btnDangerHoverTextColor,
            t.btnDangerHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.danger(t)}
        }
      `;
    },

    pay(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(
          t.btnPayBg,
          t.btnPayBgStart,
          t.btnPayBgEnd,
          t.btnPayTextColor,
          t.btnPayBorderColor,
          t.btnBorderWidth,
        )};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnPayHoverBg,
            t.btnPayHoverBgStart,
            t.btnPayHoverBgEnd,
            t.btnPayHoverTextColor,
            t.btnPayHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.pay(t)}
        }
      `;
    },

    text(t: Theme) {
      return emotion.css`
        &,
        &:enabled,
        &:hover {
          box-shadow: none;
        }

        ${buttonUseMixin(t.btnTextBg, '', '', t.btnTextTextColor, t.btnTextBorderColor, t.btnBorderWidth)};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnTextHoverBg,
            '',
            '',
            t.btnTextHoverTextColor,
            t.btnTextHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.text(t)}
        }
      `;
    },

    outline(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(t.btnBacklessBg, '', '', t.btnBacklessTextColor, t.btnBacklessBorderColor, t.btnBorderWidth)};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(
            t.btnBacklessHoverBg,
            '',
            '',
            t.btnBacklessHoverTextColor,
            t.btnBacklessHoverBorderColor,
            t.btnBorderWidth,
          )};
        }

        &:active {
          ${activeStyles.outline(t)}
        }
      `;
    },

    fill(t: Theme) {
      return emotion.css`
        ${buttonUseMixin(t.btnFillBg, '', '', t.btnDefaultTextColor, '', '')};

        &:hover:not(.${globalClasses.disabled}) {
          ${buttonHoverMixin(t.btnFillHoverBg, '', '', t.btnDefaultHoverTextColor, '', '')};
        }

        &:active {
          ${activeStyles.fill(t)};
        }
      `;
    },

    /** @deprecated Состояние выбранного пункта Switcher. В темах 6.8+ не используется. Будет удалено в 7.0. */
    checked(t: Theme) {
      const checkedStyles = `
      background-image: none;
      box-shadow: 0 0 0 ${t.btnBorderWidth} ${t.btnDefaultCheckedBorderColor} !important;
      background-color: ${t.btnCheckedBg} !important;
      color: ${t.btnCheckedTextColor} !important;

      .${globalClasses.innerShadow} {
        box-shadow: ${t.btnCheckedShadow};
      }

      :enabled svg {
        color: ${t.btnCheckedTextColor} !important;
      }
      :hover:enabled svg {
        color: ${t.btnCheckedTextColor} !important;
      }
    `;

      return emotion.css`
        ${checkedStyles}

        &:hover:enabled,
      &:active:enabled,
      &:hover:active:enabled {
          ${checkedStyles}
        }
      `;
    },

    /** @deprecated Состояние выбранного пункта Switcher. В темах 6.8+ не используется. Будет удалено в 7.0. */
    checkedFocused(t: Theme) {
      return emotion.css`
        &:hover:enabled,
        &:hover:active:enabled {
          box-shadow:
            inset 0 0 0 ${t.btnInsetWidth} ${t.btnOutlineColorFocus},
            0 0 0 ${t.btnFocusShadowWidth} ${t.btnBorderColorFocus} !important;
          border-color: ${t.btnBorderColorFocus} !important;
        }
      `;
    },

    /** @deprecated Состояние выбранного пункта Switcher. В темах 6.8+ не используется. Будет удалено в 7.0. */
    checkedDisabled(t: Theme) {
      return emotion.css`
        box-shadow: 0 0 0 ${t.btnBorderWidth} ${t.btnCheckedDisabledBorderColor};
        background-color: ${t.btnCheckedDisabledBg};
        color: ${t.btnCheckedDisabledColor};

        .${globalClasses.innerShadow} {
          box-shadow: ${t.btnCheckedDisabledShadow};
        }

        svg {
          color: ${t.btnCheckedDisabledColor} !important;
        }
      `;
    },

    textSpacingSmall6_6(t: Theme) {
      return emotion.css`
        ${getTextSpacing(t.btnIconGapSmallLeft, t.btnIconGapSmallRight)};
      `;
    },

    textSpacingMedium6_6(t: Theme) {
      return emotion.css`
        ${getTextSpacing(t.btnIconGapMediumLeft, t.btnIconGapMediumRight)};
      `;
    },

    textSpacingLarge6_6(t: Theme) {
      return emotion.css`
        ${getTextSpacing(t.btnIconGapLargeLeft, t.btnIconGapLargeRight)};
      `;
    },

    textNoLeftPadding6_6() {
      return emotion.css`
        padding-left: 0;
      `;
    },

    textNoRightPadding6_6() {
      return emotion.css`
        padding-right: 0;
      `;
    },

    caption() {
      return emotion.css`
        position: relative;
        white-space: nowrap;
        display: inline-block;
        width: 100%;
        vertical-align: top;
      `;
    },

    captionLink() {
      return emotion.css`
        display: inline;
        transform: none !important; // override root:active style
      `;
    },

    captionDisabled() {
      return emotion.css`
        transform: none !important; // override root:active style
      `;
    },

    wrap(t: Theme) {
      return emotion.css`
        box-sizing: border-box;
        display: inline-flex;
        line-height: normal;
        padding: ${t.btnBorderWidth};
      `;
    },

    wrapSmall(t: Theme) {
      return emotion.css`
        height: ${t.btnHeightSmall};
      `;
    },

    wrapMedium(t: Theme) {
      return emotion.css`
        height: ${t.btnHeightMedium};
      `;
    },

    wrapLarge(t: Theme) {
      return emotion.css`
        height: ${t.btnHeightLarge};
      `;
    },

    /** @deprecated */
    narrow() {
      return emotion.css`
        padding-left: 5px;
        padding-right: 5px;
      `;
    },

    noPadding() {
      return emotion.css`
        padding-left: 0;
        padding-right: 0;
      `;
    },

    noRightPadding() {
      return emotion.css`
        padding-right: 0;
      `;
    },

    wrapLink() {
      return emotion.css`
        /* Keep inline-block so link text doesn't shift toward the center when width is set. */
        display: inline-block;
        padding: 0;
      `;
    },

    /** @deprecated */
    borderless() {
      return emotion.css`
        &,
        &:active:hover,
        &:hover {
          box-shadow: none !important; // override root:hover style
        }
      `;
    },

    backlessDisabled(t: Theme) {
      return emotion.css`
        box-shadow: 0 0 0 1px ${t.btnBacklessDisabledBorderColor};
        background-color: transparent;
      `;
    },

    textDisabled() {
      return emotion.css`
        background-color: transparent;
      `;
    },

    loading() {
      return emotion.css`
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        right: 0;
        border-radius: inherit;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
      `;
    },

    visibilityHidden() {
      return emotion.css`
        visibility: hidden;
      `;
    },
  };
});

export const getActiveStyles = memoizeGetStyles(({ css }: Emotion) => ({
  default(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(
          t.btnDefaultActiveBg,
          t.btnDefaultActiveShadow,
          t.btnDefaultActiveBorderColor,
          t.btnBorderWidth,
        )};
      }
    `;
  },

  accent(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(
          t.btnPrimaryActiveBg,
          t.btnPrimaryActiveShadow,
          t.btnPrimaryActiveBorderColor,
          t.btnBorderWidth,
        )};
      }
    `;
  },

  success(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(
          t.btnSuccessActiveBg,
          t.btnSuccessActiveShadow,
          t.btnSuccessActiveBorderColor,
          t.btnBorderWidth,
        )};
      }
    `;
  },

  danger(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(
          t.btnDangerActiveBg,
          t.btnDangerActiveShadow,
          t.btnDangerActiveBorderColor,
          t.btnBorderWidth,
        )};
      }
    `;
  },

  pay(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(t.btnPayActiveBg, t.btnPayActiveShadow, t.btnPayActiveBorderColor, t.btnBorderWidth)};
      }
    `;
  },

  link(t: Theme) {
    return css`
      & {
        color: ${t.btnLinkActiveColor};
      }
    `;
  },

  text(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(t.btnTextActiveBg, '', t.btnTextActiveBg, t.btnBorderWidth)};
      }
    `;
  },

  outline(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(t.btnBacklessActiveBg, '', t.btnBacklessActiveBorderColor, t.btnBorderWidth)};
      }
    `;
  },

  fill(t: Theme) {
    return css`
      & {
        ${buttonActiveMixin(t.btnFillActiveBg, '', '', '')};
      }
    `;
  },
}));
