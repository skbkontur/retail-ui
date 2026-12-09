import React from 'react';

import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { useTheme } from '../../lib/theming/useTheme.js';
import { ArrowCDownIcon16Light } from '../icons2022/ArrowCDownIcon/ArrowCDownIcon16Light.js';
import { ArrowCDownIcon16Regular } from '../icons2022/ArrowCDownIcon/ArrowCDownIcon16Regular.js';
import { ArrowCDownIcon20Light } from '../icons2022/ArrowCDownIcon/ArrowCDownIcon20Light.js';
import { ArrowCDownIcon20Regular } from '../icons2022/ArrowCDownIcon/ArrowCDownIcon20Regular.js';
import { ArrowCDownIcon24Regular } from '../icons2022/ArrowCDownIcon/ArrowCDownIcon24Regular.js';
import { iconSizer } from '../icons2022/iconSizer.js';

export const ArrowDownIcon = iconSizer(function useArrowIcons() {
  const theme = useTheme();
  const useNewVisuals = isThemeGTE(theme, '6.5');

  return {
    small: () => (useNewVisuals ? <ArrowCDownIcon16Light /> : <ArrowCDownIcon16Regular />),
    medium: () => (useNewVisuals ? <ArrowCDownIcon20Light /> : <ArrowCDownIcon20Regular />),
    large: () => <ArrowCDownIcon24Regular />,
  };
}, 'ArrowDownIcon');
