import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles, prefix } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { boxWrapperSizeMixin, checkboxSizeMixin, disabledTextColorMixin, subcaptionMixin } from './Checkbox.mixins.js';

export const globalClasses = prefix('checkbox')({
  box: 'box',
});

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  root(t: Theme) {
    return css`
      display: inline-flex;
      align-items: baseline;
      cursor: pointer;
      position: relative;

      &::before {
        // non-breaking space.
        // makes a correct space for absolutely positioned box,
        // and also height and baseline for checkbox without caption.
        content: '\\00A0';
        display: inline-block;
        flex: 0 0 auto;
      }

      .${globalClasses.box} {
        transition:
          background ${t.transitionDuration} ${t.transitionTimingFunction},
          box-shadow ${t.transitionDuration} ${t.transitionTimingFunction};
      }

      &:hover .${globalClasses.box} {
        background: ${t.checkboxHoverBg};
        box-shadow: ${t.checkboxShadowHover};
      }

      &:active .${globalClasses.box} {
        box-shadow: ${t.checkboxShadowActive};
        background: ${t.checkboxActiveBg};
      }
    `;
  },

  rootSmall(t: Theme) {
    return css`
      ${checkboxSizeMixin(
        t.checkboxFontSizeSmall,
        t.checkboxLineHeightSmall,
        t.checkboxPaddingYSmall,
        t.checkboxBoxSizeSmall,
        t.checkboxPaddingXSmall,
      )};
    `;
  },

  rootMedium(t: Theme) {
    return css`
      ${checkboxSizeMixin(
        t.checkboxFontSizeMedium,
        t.checkboxLineHeightMedium,
        t.checkboxPaddingYMedium,
        t.checkboxBoxSizeMedium,
        t.checkboxPaddingXMedium,
      )};
    `;
  },

  rootLarge(t: Theme) {
    return css`
      ${checkboxSizeMixin(
        t.checkboxFontSizeLarge,
        t.checkboxLineHeightLarge,
        t.checkboxPaddingYLarge,
        t.checkboxBoxSizeLarge,
        t.checkboxPaddingXLarge,
      )};
    `;
  },

  rootDisableTextSelect() {
    return css`
      user-select: none;
    `;
  },

  rootChecked(t: Theme) {
    return css`
      &:hover .${globalClasses.box} {
        box-shadow: ${t.checkboxCheckedHoverShadow};
        background: ${t.checkboxCheckedHoverBg};
      }

      &:active .${globalClasses.box} {
        background: ${t.checkboxCheckedActiveBg};
        box-shadow: ${t.checkboxCheckedActiveShadow};
      }
    `;
  },

  boxWrapper(t: Theme) {
    return css`
      position: absolute;
      box-sizing: border-box;
      padding: ${t.checkboxBorderWidth};

      display: inline-block;        
    )};
    `;
  },

  boxWrapperSmall(t: Theme) {
    return css`
      ${boxWrapperSizeMixin(
        t.labGrotesqueBaselineCompensation,
        t.checkboxFontSizeSmall,
        t.checkboxBoxSizeSmall,
        t.checkboxBoxOffsetY,
        t.checkboxPaddingXSmall,
      )};
    `;
  },

  boxWrapperMedium(t: Theme) {
    return css`
      ${boxWrapperSizeMixin(
        t.labGrotesqueBaselineCompensation,
        t.checkboxFontSizeMedium,
        t.checkboxBoxSizeMedium,
        t.checkboxBoxOffsetY,
        t.checkboxPaddingXMedium,
      )};
    `;
  },

  boxWrapperLarge(t: Theme) {
    return css`
      ${boxWrapperSizeMixin(
        t.labGrotesqueBaselineCompensation,
        t.checkboxFontSizeLarge,
        t.checkboxBoxSizeLarge,
        t.checkboxBoxOffsetY,
        t.checkboxPaddingXLarge,
      )};
    `;
  },

  box(t: Theme) {
    return css`
      color: ${t.checkboxTextColorDefault};
      box-shadow: ${t.checkboxShadow};
      background: ${t.checkboxBg};
      border-radius: ${t.checkboxBorderRadius};
      height: 100%;
    `;
  },

  boxSmall(t: Theme) {
    return css`
      border-radius: ${t.checkboxBorderRadiusSmall};
    `;
  },

  boxMedium(t: Theme) {
    return css`
      border-radius: ${t.checkboxBorderRadiusMedium};
    `;
  },

  boxLarge(t: Theme) {
    return css`
      border-radius: ${t.checkboxBorderRadiusLarge};
    `;
  },

  input() {
    return css`
      display: inline-block;
      height: 0;
      opacity: 0;
      position: absolute;
      width: 0;
      z-index: -1;
    `;
  },

  boxWarning(t: Theme) {
    return css`
      box-shadow:
        inset 0 0 0 1px ${t.checkboxOutlineColorFocus},
        0 0 0 ${t.checkboxOutlineWidth} ${t.checkboxBorderColorWarning} !important; // override hover and active
    `;
  },

  boxError(t: Theme) {
    return css`
      box-shadow:
        inset 0 0 0 1px ${t.checkboxOutlineColorFocus},
        0 0 0 ${t.checkboxOutlineWidth} ${t.checkboxBorderColorError} !important; // override hover and active
    `;
  },

  boxChecked(t: Theme) {
    return css`
      background: ${t.checkboxCheckedBg};
      color: ${t.checkboxCheckedColor};
      box-shadow: ${t.checkboxCheckedShadow};
    `;
  },

  boxFocus(t: Theme) {
    return css`
      box-shadow:
        inset 0 0 0 1px ${t.checkboxOutlineColorFocus},
        0 0 0 ${t.checkboxOutlineWidth} ${t.checkboxBorderColorFocus} !important; // override hover and active
    `;
  },

  boxDisabled(t: Theme) {
    return css`
      box-shadow: ${t.checkboxShadowDisabled} !important; // override hover and active
      background: ${t.checkboxBgDisabled} !important; // override hover and active
      color: ${t.checkboxTextColorDisabled};
    `;
  },

  disabled(t: Theme) {
    return css`
      color: ${t.checkboxTextColorDisabled};
      cursor: default;
    `;
  },

  icon() {
    return css`
      position: absolute;
      top: 0;
      bottom: 0;
      right: 0;
      left: 0;
      display: flex;
      justify-content: center;
      align-items: center;
    `;
  },

  iconUnchecked() {
    return css`
      color: transparent;
    `;
  },

  caption(t: Theme) {
    return css`
      color: ${t.checkboxTextColorDefault};
      padding-left: ${t.checkboxCaptionGap};
    `;
  },

  captionWrapper(t: Theme) {
    return css`
      display: inline-block;
      padding-left: ${t.checkboxCaptionGap};
    `;
  },

  captionNoGap() {
    return css`
      padding-left: 0;
    `;
  },

  subcaption(t: Theme) {
    return css`
      margin-top: 2px;
      color: ${t.checkboxCommentTextColor};
    `;
  },

  subcaptionDisabled(t: Theme) {
    return css`
      ${disabledTextColorMixin(t.checkboxTextColorDisabled)};
    `;
  },

  subcaptionSmall(t: Theme) {
    return css`
      ${subcaptionMixin(t.checkboxCommentFontSizeSmall, t.checkboxCommentLineHeightSmall)};
    `;
  },
  subcaptionMedium(t: Theme) {
    return css`
      ${subcaptionMixin(t.checkboxCommentFontSizeMedium, t.checkboxCommentLineHeightMedium)};
    `;
  },
  subcaptionLarge(t: Theme) {
    return css`
      ${subcaptionMixin(t.checkboxCommentFontSizeLarge, t.checkboxCommentLineHeightLarge)};
    `;
  },
}));
