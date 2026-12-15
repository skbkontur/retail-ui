import React from 'react';

import { ArrowALeftIcon16Light } from '../../internal/icons2022/ArrowALeftIcon/ArrowALeftIcon16Light.js';
import { ArrowALeftIcon16Regular } from '../../internal/icons2022/ArrowALeftIcon/ArrowALeftIcon16Regular.js';
import { ArrowALeftIcon20Light } from '../../internal/icons2022/ArrowALeftIcon/ArrowALeftIcon20Light.js';
import { ArrowALeftIcon20Regular } from '../../internal/icons2022/ArrowALeftIcon/ArrowALeftIcon20Regular.js';
import { ArrowALeftIcon24Regular } from '../../internal/icons2022/ArrowALeftIcon/ArrowALeftIcon24Regular.js';
import { iconSizer } from '../../internal/icons2022/iconSizer.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { useTheme } from '../../lib/theming/useTheme.js';

export const ArrowLeftIcon = iconSizer(function useArrowIcons() {
  const regular = isThemeGTE(useTheme(), '6.8');
  return {
    small: () => (regular ? <ArrowALeftIcon16Regular /> : <ArrowALeftIcon16Light />),
    medium: () => (regular ? <ArrowALeftIcon20Regular /> : <ArrowALeftIcon20Light />),
    large: () => <ArrowALeftIcon24Regular />,
  };
}, 'ArrowLeftIcon');
