import React from 'react';

import type { MenuItem } from '../../components/MenuItem/index.js';
import type { MenuNavigation } from './MenuNavigation.js';

export interface MenuContextType {
  navigation: MenuNavigation<MenuItem> | null;
  enableIconPadding: boolean;
  setEnableIconPadding?: (isIconPaddingEnabled: boolean) => void;
  onItemClick?: (event: React.SyntheticEvent<HTMLElement>) => void;
  isMenuRole?: boolean;
}

export const MenuContext = React.createContext<MenuContextType>({
  navigation: null,
  enableIconPadding: false,
});
