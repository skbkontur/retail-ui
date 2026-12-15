import * as colors from '@skbkontur/colors/tokens-default/dark';

import { createTheme, markAsDarkTheme, markThemeVersion } from '../../lib/theming/ThemeHelpers.js';
import { BasicThemeClassForExtension } from './BasicTheme.js';
import { DarkTheme6_7 } from './DarkTheme6_7.js';

export const DarkTheme6_8 = createTheme({
  themeClass: class DarkTheme6_8 extends BasicThemeClassForExtension {
    public static btnFontWeight = '500';
    public static toastFontWeight = '500';
    public static toastActionFontWeight = '400';
    public static tabFontWeight = '700';
    public static get tabTextColorDefault(): string {
      return colors.textNeutralPale;
    }
    public static get tabTextColorActive(): string {
      return this.textColorDefault;
    }
    public static get tabTextColorDisabled(): string {
      return this.textColorDisabled;
    }
    public static tabDisabledOpacity = '0.64';
    public static tabDividerColor = colors.lineNeutralFaint;

    public static btnBorderRadiusMedium = '10px';
    public static btnBorderRadiusLarge = '12px';
    public static inputBorderRadiusMedium = '3px';
    public static inputBorderRadiusLarge = '4px';
    public static menuBorderRadiusMedium = '10px';
    public static menuBorderRadiusLarge = '12px';
    public static popupBorderRadiusMedium = '10px';
    public static popupBorderRadiusLarge = '12px';
    public static menuItemBorderRadiusSmall = '4px';
    public static menuItemBorderRadiusMedium = '6px';
    public static menuItemBorderRadiusLarge = '8px';
    public static checkboxBorderRadiusMedium = '5px';
    public static checkboxBorderRadiusLarge = '6px';
    public static fileUploaderBorderRadiusMedium = '10px';
    public static fileUploaderBorderRadiusLarge = '12px';
    public static fileUploaderFileBorderRadiusMedium = '10px';
    public static fileUploaderFileBorderRadiusLarge = '12px';
    public static textareaBorderRadiusMedium = '3px';
    public static textareaBorderRadiusLarge = '4px';
    public static tokenInputBorderRadiusMedium = '3px';
    public static tokenInputBorderRadiusLarge = '4px';
    public static tokenInputPaddingXSmall = '1px';
    public static tokenInputPaddingYSmall = '1px';
    public static tokenInputPaddingXMedium = '3px';
    public static tokenInputPaddingYMedium = '3px';
    public static tokenInputPaddingXLarge = '5px';
    public static tokenInputPaddingYLarge = '5px';
    public static tokenBorderRadiusSmall = '4px';
    public static tokenBorderRadiusMedium = '5px';
    public static tokenBorderRadiusLarge = '6px';
    public static tokenBorderWidth = '0px';
    public static tokenValidationOutlineWidth = '2px';
    public static tokenPaddingXSmall = '4px';
    public static tokenPaddingXMedium = '6px';
    public static tokenPaddingXLarge = '8px';
    public static tokenPaddingYSmall = '2px';
    public static tokenPaddingYMedium = '3px';
    public static tokenPaddingYLarge = '4px';
    public static tokenPaddingLeftSmall = '6px';
    public static tokenPaddingLeftMedium = '8px';
    public static tokenPaddingLeftLarge = '10px';
    public static tokenMarginYSmall = '2px';
    public static tokenMarginXSmall = '2px';
    public static tokenMarginYMedium = '2px';
    public static tokenMarginXMedium = '2px';
    public static tokenMarginYLarge = '2px';
    public static tokenMarginXLarge = '2px';
    public static tokenRemoveIconGapSmall = '4px';
    public static tokenRemoveIconGapMedium = '6px';
    public static tokenRemoveIconGapLarge = '8px';
    public static toastBg = colors.shapeHeavyNeutralAlpha;
    public static toastLinkPadding = '8px';
    public static toastFontSize = '16px';
    public static toastLineHeight = '22px';
    public static toastBorderRadius = '12px';
    public static toastPaddingY = '11px';
    public static toastContentPaddingX = '14px';
    public static toastTextPaddingX = '8px';
    public static toastGapToControl = '14px';
    public static toastLinkColor = colors.textInvertedNeutralSoft;
    public static toastLinkColorHover = colors.textInvertedNeutralHeavy;
    public static toastLinkColorActive = colors.textInvertedNeutralPale;
    public static toastLinkBgHover = 'transparent';
    public static toastLinkBgActive = 'transparent';
    public static toastCloseColor = colors.textInvertedNeutralPale;
    public static toastCloseHoverColor = colors.textInvertedNeutralHeavy;
    public static toastCloseActiveColor = colors.textInvertedNeutralFaint;
    public static toastFocusColor = colors.lineInvertedAccentBold;
    public static toastCloseBtnSide = '42px';
    public static toastCloseIconSize = '20px';
    public static selectPaddingXSmall = '8px';
    public static selectPaddingXMedium = '12px';
    public static selectPaddingXLarge = '16px';
    public static selectButtonTextPaddingSmallLeft = '0px';
    public static selectButtonTextPaddingSmallRight = '0px';
    public static selectButtonTextPaddingMediumLeft = '0px';
    public static selectButtonTextPaddingMediumRight = '0px';
    public static selectButtonTextPaddingLargeLeft = '0px';
    public static selectButtonTextPaddingLargeRight = '0px';

    // Button reserves dropdownBorderWidth outside its padding for the outline.
    public static get dropdownPaddingXSmall(): string {
      return `calc(${this.btnWithIconPaddingSmall} - ${this.dropdownBorderWidth})`;
    }
    public static get dropdownPaddingXMedium(): string {
      return `calc(${this.btnWithIconPaddingMedium} - ${this.dropdownBorderWidth})`;
    }
    public static get dropdownPaddingXLarge(): string {
      return `calc(${this.btnWithIconPaddingLarge} - ${this.dropdownBorderWidth})`;
    }
    public static dropdownButtonBorderRadiusMedium = '10px';
    public static dropdownButtonBorderRadiusLarge = '12px';
  },
  prototypeTheme: DarkTheme6_7,
  themeMarkers: [markAsDarkTheme, markThemeVersion('6.8')],
});
