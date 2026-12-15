import { getMenuProgressiveRadius } from '../getMenuProgressiveRadius.js';
import type { Theme } from '../Theme.js';

const theme = {
  menuBorderRadiusSmall: '8px',
  menuBorderRadiusMedium: '10px',
  menuBorderRadiusLarge: '12px',
  popupBorderRadiusSmall: '8px',
  popupBorderRadiusMedium: '10px',
  popupBorderRadiusLarge: '12px',
  menuItemBorderRadiusSmall: '4px',
  menuItemBorderRadiusMedium: '6px',
  menuItemBorderRadiusLarge: '8px',
} as unknown as Theme;

describe('getMenuProgressiveRadius', () => {
  test('small size uses small radius tokens', () => {
    expect(getMenuProgressiveRadius(theme, 'small')).toEqual({
      menuBorderRadius: '8px',
      popupBorderRadius: '8px',
      menuItemBorderRadius: '4px',
    });
  });

  test('medium size uses medium radius tokens', () => {
    expect(getMenuProgressiveRadius(theme, 'medium')).toEqual({
      menuBorderRadius: '10px',
      popupBorderRadius: '10px',
      menuItemBorderRadius: '6px',
    });
  });

  test('large size uses large radius tokens', () => {
    expect(getMenuProgressiveRadius(theme, 'large')).toEqual({
      menuBorderRadius: '12px',
      popupBorderRadius: '12px',
      menuItemBorderRadius: '8px',
    });
  });
});
