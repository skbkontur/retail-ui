import type { SizeProp } from '../types/props.js';
import type { Theme } from './Theme.js';

export interface MenuProgressiveRadius {
  menuBorderRadius: string;
  popupBorderRadius: string;
  menuItemBorderRadius: string;
}

export function getMenuProgressiveRadius(theme: Theme, size: SizeProp): MenuProgressiveRadius {
  switch (size) {
    case 'medium':
      return {
        menuBorderRadius: theme.menuBorderRadiusMedium,
        popupBorderRadius: theme.popupBorderRadiusMedium,
        menuItemBorderRadius: theme.menuItemBorderRadiusMedium,
      };
    case 'large':
      return {
        menuBorderRadius: theme.menuBorderRadiusLarge,
        popupBorderRadius: theme.popupBorderRadiusLarge,
        menuItemBorderRadius: theme.menuItemBorderRadiusLarge,
      };
    default:
      return {
        menuBorderRadius: theme.menuBorderRadiusSmall,
        popupBorderRadius: theme.popupBorderRadiusSmall,
        menuItemBorderRadius: theme.menuItemBorderRadiusSmall,
      };
  }
}
