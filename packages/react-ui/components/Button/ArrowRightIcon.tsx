import React from 'react';

import { ArrowARightIcon16Light } from '../../internal/icons2022/ArrowARightIcon/ArrowARightIcon16Light.js';
import { ArrowARightIcon16Regular } from '../../internal/icons2022/ArrowARightIcon/ArrowARightIcon16Regular.js';
import { ArrowARightIcon20Light } from '../../internal/icons2022/ArrowARightIcon/ArrowARightIcon20Light.js';
import { ArrowARightIcon20Regular } from '../../internal/icons2022/ArrowARightIcon/ArrowARightIcon20Regular.js';
import { ArrowARightIcon24Regular } from '../../internal/icons2022/ArrowARightIcon/ArrowARightIcon24Regular.js';
import { iconSizer } from '../../internal/icons2022/iconSizer.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { useTheme } from '../../lib/theming/useTheme.js';

export const ArrowRightIcon = iconSizer(function useArrowIcons() {
  const regular = isThemeGTE(useTheme(), '6.8');
  return {
    small: () => (regular ? <ArrowARightIcon16Regular /> : <ArrowARightIcon16Light />),
    medium: () => (regular ? <ArrowARightIcon20Regular /> : <ArrowARightIcon20Light />),
    large: () => <ArrowARightIcon24Regular />,
  };
}, 'ArrowRightIcon');
