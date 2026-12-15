import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';

export const getJsStyles = memoizeGetStyles(({ css }: Emotion) => ({
  root() {
    return css`
      width: 100%;
      height: inherit;
    `;
  },

  content() {
    return css`
      display: flex;
      width: 100%;
      align-items: baseline;
    `;
  },

  validationTextError(t: Theme) {
    return css`
      color: ${t.fileUploaderErrorTextColor};
    `;
  },

  validationTextWarning(t: Theme) {
    return css`
      color: ${t.fileUploaderWarningTextColor};
    `;
  },

  nameBlock() {
    return css`
      display: flex;
      flex-wrap: wrap;
      flex: 1 1 100%;
      width: 100%;
    `;
  },

  size(t: Theme) {
    return css`
      margin-left: ${t.fileUploaderFileSizeMarginLeft};
      flex: 1 0 auto;
    `;
  },

  sizeSmall(t: Theme) {
    return css`
      width: ${t.fileUploaderFileSizeWidthSmall};
      margin-right: ${t.fileUploaderFileSizeMarginSmall};
      font-size: ${t.fileUploaderFontSizeSmall};
      line-height: ${t.fileUploaderLineHeightSmall};
    `;
  },

  sizeMedium(t: Theme) {
    return css`
      width: ${t.fileUploaderFileSizeWidthMedium};
      margin-right: ${t.fileUploaderFileSizeMarginMedium};
      font-size: ${t.fileUploaderFontSizeMedium};
      line-height: ${t.fileUploaderLineHeightMedium};
    `;
  },

  sizeLarge(t: Theme) {
    return css`
      width: ${t.fileUploaderFileSizeWidthLarge};
      margin-right: ${t.fileUploaderFileSizeMarginLarge};
      font-size: ${t.fileUploaderFontSizeLarge};
      line-height: ${t.fileUploaderLineHeightLarge};
    `;
  },

  icon(t: Theme) {
    return css`
      position: absolute;
      top: ${t.fileUploaderIconGapSmall};
      right: ${t.fileUploaderIconGapSmall};
      display: flex;
      flex: 1 0 auto;
      align-items: center;
      justify-content: center;
      width: ${t.fileUploaderTileIconSizeSmall};
      border-radius: ${t.fileUploaderFileBorderRadiusSmall};
      cursor: pointer;
      text-align: center;
      outline: none;
      transition: background-color ${t.transitionDuration} ${t.transitionTimingFunction};
      &:hover {
        background: ${t.fileUploaderHoveredBg};
      }
      &:active {
        background: ${t.fileUploaderActiveBg};
      }
    `;
  },

  disabledFileTypeIconSvg(t: Theme) {
    return css`
      svg {
        fill: ${t.fileUploaderDisabledFileTypeIcon} !important;
      }
    `;
  },

  fileTypeIconMultiple() {
    return css`
      margin-left: 0;
    `;
  },

  contentSmall(t: Theme) {
    return css`
      font-size: ${t.fileUploaderFontSizeSmall};
      line-height: ${t.fileUploaderLineHeightSmall};
    `;
  },

  contentMedium(t: Theme) {
    return css`
      font-size: ${t.fileUploaderFontSizeMedium};
      line-height: ${t.fileUploaderLineHeightMedium};
    `;
  },

  contentLarge(t: Theme) {
    return css`
      font-size: ${t.fileUploaderFontSizeLarge};
      line-height: ${t.fileUploaderLineHeightLarge};
    `;
  },
}));

export const getJsRowStyles = memoizeGetStyles(({ css }: Emotion) => {
  return {
    content() {
      return css`
        flex-direction: row;
      `;
    },

    contentSmall(t: Theme) {
      return css`
        margin-right: ${t.fileUploaderFileIconSizeSmall};
      `;
    },

    contentMedium(t: Theme) {
      return css`
        margin-right: ${t.fileUploaderFileIconSizeMedium};
      `;
    },

    contentLarge(t: Theme) {
      return css`
        margin-right: ${t.fileUploaderFileIconSizeMedium};
      `;
    },

    iconSmall(t: Theme) {
      return css`
        height: ${t.fileUploaderFileIconSizeSmall};
        width: ${t.fileUploaderFileIconSizeSmall};
        border-radius: ${t.fileUploaderFileBorderRadiusSmall};
      `;
    },

    iconMedium(t: Theme) {
      return css`
        height: ${t.fileUploaderFileIconSizeMedium};
        width: ${t.fileUploaderFileIconSizeMedium};
        border-radius: ${t.fileUploaderFileBorderRadiusMedium};
      `;
    },

    iconLarge(t: Theme) {
      return css`
        height: ${t.fileUploaderFileIconSizeLarge};
        width: ${t.fileUploaderFileIconSizeLarge};
        border-radius: ${t.fileUploaderFileBorderRadiusLarge};
      `;
    },

    fileTypeIconSmall(t: Theme) {
      return css`
        margin-right: ${t.fileUploaderIconGapSmall};
      `;
    },

    fileTypeIconMedium(t: Theme) {
      return css`
        margin-right: ${t.fileUploaderIconGapMedium};
      `;
    },

    fileTypeIconLarge(t: Theme) {
      return css`
        margin-right: ${t.fileUploaderIconGapLarge};
      `;
    },

    iconColor(t: Theme) {
      return css`
        color: ${t.fileUploaderIconColor};
        &:hover {
          color: ${t.fileUploaderIconHoverColor};
        }
      `;
    },

    size(t: Theme) {
      return css`
        margin-left: ${t.fileUploaderIconGapSmall};
        color: ${t.fileUploaderDisabledColor};
      `;
    },

    name() {
      return css`
        flex: 1 1 100%;
        overflow: hidden;
      `;
    },

    nameBlock() {
      return css`
        flex: 1 1 100%;
      `;
    },

    disabled(t: Theme) {
      return css`
        cursor: default;
        color: ${t.fileUploaderDisabledTextColor};
      `;
    },
  };
});

export const getJsTileStyles = memoizeGetStyles(({ css }: Emotion) => {
  return {
    content() {
      return css`
        flex-direction: column;
        align-items: center;
        height: inherit;
      `;
    },

    iconAction(t: Theme) {
      return css`
        opacity: 0;
        background: ${t.fileUploaderTileIconColorBg};
        transition: background-color ${t.transitionDuration} ${t.transitionTimingFunction};

        &:hover {
          background: ${t.fileUploaderTileIconHoverColorBg};
        }

        &:active {
          background: ${t.fileUploaderTileIconActiveColorBg};
        }
      `;
    },

    iconActionShow() {
      return css`
        opacity: 1;
      `;
    },

    iconSmall(t: Theme) {
      return css`
        width: ${t.fileUploaderTileIconSizeSmall};
        height: ${t.fileUploaderTileIconSizeSmall};
        padding: ${t.fileUploaderTileIconActionPaddingSmall};
        top: ${t.fileUploaderTileIconActionPositionSmall};
        right: ${t.fileUploaderTileIconActionPositionSmall};
        border-radius: ${t.fileUploaderFileBorderRadiusSmall};
      `;
    },

    iconMedium(t: Theme) {
      return css`
        width: ${t.fileUploaderTileIconSizeMedium};
        height: ${t.fileUploaderTileIconSizeMedium};
        padding: ${t.fileUploaderTileIconActionPaddingMedium};
        top: ${t.fileUploaderTileIconActionPositionMedium};
        right: ${t.fileUploaderTileIconActionPositionMedium};
        border-radius: ${t.fileUploaderFileBorderRadiusMedium};
      `;
    },

    iconLarge(t: Theme) {
      return css`
        width: ${t.fileUploaderTileIconSizeLarge};
        height: ${t.fileUploaderTileIconSizeLarge};
        padding: ${t.fileUploaderTileIconActionPaddingLarge};
        top: ${t.fileUploaderTileIconActionPositionLarge};
        right: ${t.fileUploaderTileIconActionPositionLarge};
        border-radius: ${t.fileUploaderFileBorderRadiusLarge};
      `;
    },

    fileTypeIcon(t: Theme) {
      return css`
        width: 100%;
        border: 1px solid ${t.fileUploaderDisabledBorderColor};
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
      `;
    },

    fileTypeIconPreview() {
      return css`
        background-position: top;
        background-size: cover;
        background-repeat: no-repeat;
      `;
    },

    fileTypeIconSmall(t: Theme) {
      return css`
        margin-bottom: ${t.fileUploaderIconGapSmall};
        height: ${t.fileUploaderTileTypeIconHeightSmall};
        border-radius: ${t.fileUploaderFileBorderRadiusSmall};
      `;
    },

    fileTypeIconMedium(t: Theme) {
      return css`
        margin-bottom: ${t.fileUploaderIconGapMedium};
        height: ${t.fileUploaderTileTypeIconHeightMedium};
        border-radius: ${t.fileUploaderFileBorderRadiusMedium};
      `;
    },

    fileTypeIconLarge(t: Theme) {
      return css`
        margin-bottom: ${t.fileUploaderIconGapLarge};
        height: ${t.fileUploaderTileTypeIconHeightLarge};
        border-radius: ${t.fileUploaderFileBorderRadiusLarge};
      `;
    },

    disabledFileTypeIcon(t: Theme) {
      return css`
        box-shadow: none;
        background: ${t.fileUploaderDisabledBg};
      `;
    },

    sizeDisabled(t: Theme) {
      return css`
        color: ${t.fileUploaderDisabledIconColor};
      `;
    },

    errorFileTypeIcon(t: Theme) {
      return css`
        background: ${t.fileUploaderErrorBgColor};
        border: 1px solid ${t.fileUploaderErrorBgColor};
      `;
    },

    warningFileTypeIcon(t: Theme) {
      return css`
        background: ${t.fileUploaderWarningBgColor};
        border: 1px solid ${t.fileUploaderWarningBgColor};
      `;
    },

    iconColor(t: Theme) {
      return css`
        color: ${t.fileUploaderTileIconColor};
        &:hover {
          color: ${t.fileUploaderTileIconHoverColor};
        }
      `;
    },

    size(t: Theme) {
      return css`
        width: 100%;
        margin: ${t.fileUploaderIconGapSmall} 0 0;
        overflow: hidden;
        text-align: center;
        color: ${t.clearCrossIconColor};
      `;
    },

    name() {
      return css`
        flex: 1 1 100%;
        word-break: break-all;
        height: 100%;

        span {
          word-break: break-word;
        }
      `;
    },

    nameBlock() {
      return css`
        flex: 0;
        text-align: center;
      `;
    },

    contentSmall(t: Theme) {
      const maxHeight = parseInt(t.fileUploaderLineHeightSmall) * 2;
      return css`
        max-height: ${maxHeight}px;
      `;
    },

    contentMedium(t: Theme) {
      const maxHeight = parseInt(t.fileUploaderLineHeightMedium) * 2;
      return css`
        max-height: ${maxHeight}px;
      `;
    },

    contentLarge(t: Theme) {
      const maxHeight = parseInt(t.fileUploaderLineHeightLarge) * 2;
      return css`
        max-height: ${maxHeight}px;
      `;
    },

    disabled(t: Theme) {
      return css`
        cursor: default;
        color: ${t.fileUploaderDisabledIconColor};
      `;
    },
  };
});
