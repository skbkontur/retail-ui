import type { Theme } from '../../lib/theming/Theme.js';
import type { SizeProp } from '../../lib/types/props.js';

export function fontSize(t: Theme, size: SizeProp): string {
  return mapSize(size, t.tabFontSizeSmall, t.tabFontSizeMedium, t.tabFontSizeLarge);
}

export function lineHeight(t: Theme, size: SizeProp): string {
  return mapSize(size, t.tabLineHeightSmall, t.tabLineHeightMedium, t.tabLineHeightLarge);
}

export function paddingX(t: Theme, size: SizeProp): string {
  return mapSize(size, t.tabPaddingXSmall, t.tabPaddingXMedium, t.tabPaddingXLarge);
}

export function paddingY(t: Theme, size: SizeProp): string {
  return mapSize(size, t.tabPaddingYSmall, t.tabPaddingYMedium, t.tabPaddingYLarge);
}

export function iconSize(t: Theme, size: SizeProp): string {
  return mapSize(size, t.tabIconSizeSmall, t.tabIconSizeMedium, t.tabIconSizeLarge);
}

export function iconGap(t: Theme, size: SizeProp): string {
  return mapSize(size, t.tabIconGapSmall, t.tabIconGapMedium, t.tabIconGapLarge);
}

function mapSize<T>(size: SizeProp, small: T, medium: T, large: T) {
  switch (size) {
    case 'small':
      return small;
    case 'medium':
      return medium;
    case 'large':
      return large;
    default:
      return small;
  }
}
