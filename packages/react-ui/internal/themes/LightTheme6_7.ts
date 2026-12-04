import { createTheme, markThemeVersion } from '../../lib/theming/ThemeHelpers.js';
import { BasicThemeClassForExtension } from './BasicTheme.js';
import { LightTheme6_6 } from './LightTheme6_6.js';

export const LightTheme6_7 = createTheme({
  themeClass: class LightTheme6_7 extends BasicThemeClassForExtension {},
  prototypeTheme: LightTheme6_6,
  themeMarkers: [markThemeVersion('6.7')],
});
