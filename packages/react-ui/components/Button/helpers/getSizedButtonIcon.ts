import React from 'react';

import type { Theme } from '../../../lib/theming/Theme.js';
import type { SizeProp } from '../../../lib/types/props.js';
import { isKonturIcon } from '../../../lib/utils.js';

export const getButtonIconSizes = (theme: Theme): Record<SizeProp, number> => {
  return {
    small: parseInt(theme.btnIconSizeSmall),
    medium: parseInt(theme.btnIconSizeMedium),
    large: parseInt(theme.btnIconSizeLarge),
  };
};

export const getSizedButtonIcon = (icon: any, size: SizeProp, theme: Theme) => {
  if (icon && isKonturIcon(icon)) {
    const sizes = getButtonIconSizes(theme);
    return React.cloneElement(icon, { size: icon.props.size ?? sizes[size] });
  }

  return icon;
};
