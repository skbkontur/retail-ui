import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeFactory } from '../../lib/theming/ThemeFactory.js';

export const getDropdownButtonTheme = (theme: Theme): Theme => {
  return ThemeFactory.create(
    {
      btnDefaultBg: theme.dropdownDefaultBg,
      btnDefaultHoverBg: theme.selectHoverBg,
      btnDefaultActiveBg: theme.selectActiveBg,
      btnBorderWidth: theme.dropdownBorderWidth,
      btnOutlineWidth: theme.dropdownOutlineWidth,
      btnDefaultHoverBorderColor: theme.dropdownMenuHoverBorderColor,
      btnBorderColorTransition: theme.dropdownMenuBorderColorTransition,
      btnDisabledBg: theme.dropdownBgDisabled,
      btnDisabledBorderColor: theme.dropdownBorderColorDisabled,
      btnDisabledTextColor: theme.dropdownTextColorDisabled,
      selectMenuArrowColor: theme.btnMenuArrowColor,
      selectMenuArrowColorDisabled: theme.dropdownTextColorDisabled,

      // Dropdown padding is inside the outline; Button subtracts the outline itself.
      btnWithIconPaddingSmall: `calc(${theme.dropdownPaddingXSmall} + ${theme.dropdownBorderWidth})`,
      btnWithIconPaddingMedium: `calc(${theme.dropdownPaddingXMedium} + ${theme.dropdownBorderWidth})`,
      btnWithIconPaddingLarge: `calc(${theme.dropdownPaddingXLarge} + ${theme.dropdownBorderWidth})`,
      btnPaddingXSmall: `calc(${theme.dropdownPaddingXSmall} + ${theme.btnIconGapSmallLeft} + ${theme.dropdownBorderWidth})`,
      btnPaddingXMedium: `calc(${theme.dropdownPaddingXMedium} + ${theme.btnIconGapMediumLeft} + ${theme.dropdownBorderWidth})`,
      btnPaddingXLarge: `calc(${theme.dropdownPaddingXLarge} + ${theme.btnIconGapLargeLeft} + ${theme.dropdownBorderWidth})`,

      btnLineHeightSmall: theme.dropdownLineHeightSmall,
      btnFontSizeSmall: theme.dropdownFontSizeSmall,
      btnPaddingYSmall: theme.dropdownPaddingYSmall,
      btnIconSizeSmall: theme.dropdownIconSizeSmall,
      btnBorderRadiusSmall: theme.dropdownButtonBorderRadiusSmall,
      btnLineHeightMedium: theme.dropdownLineHeightMedium,
      btnFontSizeMedium: theme.dropdownFontSizeMedium,
      btnPaddingYMedium: theme.dropdownPaddingYMedium,
      btnIconSizeMedium: theme.dropdownIconSizeMedium,
      btnBorderRadiusMedium: theme.dropdownButtonBorderRadiusMedium,
      btnLineHeightLarge: theme.dropdownLineHeightLarge,
      btnFontSizeLarge: theme.dropdownFontSizeLarge,
      btnPaddingYLarge: theme.dropdownPaddingYLarge,
      btnIconSizeLarge: theme.dropdownIconSizeLarge,
      btnBorderRadiusLarge: theme.dropdownButtonBorderRadiusLarge,
      btnIconGapSmallLeft: theme.btnIconGapSmallLeft,
      btnIconGapSmallRight: theme.btnIconGapSmallRight,
      btnIconGapMediumLeft: theme.btnIconGapMediumLeft,
      btnIconGapMediumRight: theme.btnIconGapMediumRight,
      btnIconGapLargeLeft: theme.btnIconGapLargeLeft,
      btnIconGapLargeRight: theme.btnIconGapLargeRight,
      btnLinkHoverTextDecoration: 'none',
    },
    theme,
  );
};
