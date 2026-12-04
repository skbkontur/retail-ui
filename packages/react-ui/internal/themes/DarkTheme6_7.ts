import { createTheme, markAsDarkTheme, markThemeVersion } from '../../lib/theming/ThemeHelpers.js';
import { BasicThemeClassForExtension } from './BasicTheme.js';
import { DarkTheme6_6 } from './DarkTheme6_6.js';

export const DarkTheme6_7 = createTheme({
  themeClass: class DarkTheme6_7 extends BasicThemeClassForExtension {},
  prototypeTheme: DarkTheme6_6,
  themeMarkers: [markAsDarkTheme, markThemeVersion('6.7')],
});
