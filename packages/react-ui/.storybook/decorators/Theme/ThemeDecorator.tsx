import type { Decorator } from '@storybook/react';
import React from 'react';

import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import { isDarkTheme } from '../../../lib/theming/ThemeHelpers.js';
import {
  DARK_THEME,
  DARK_THEME_6_0,
  DARK_THEME_6_1,
  DARK_THEME_6_2,
  DARK_THEME_6_3,
  DARK_THEME_6_4,
  DARK_THEME_6_6,
} from '../../../lib/theming/themes/DarkTheme.js';
import {
  LIGHT_THEME,
  LIGHT_THEME_6_0,
  LIGHT_THEME_6_1,
  LIGHT_THEME_6_2,
  LIGHT_THEME_6_3,
  LIGHT_THEME_6_4,
  LIGHT_THEME_6_6,
} from '../../../lib/theming/themes/LightTheme.js';

export const themes = {
  LIGHT_THEME,
  DARK_THEME,
  LIGHT_THEME_6_0,
  DARK_THEME_6_0,
  LIGHT_THEME_6_1,
  DARK_THEME_6_1,
  LIGHT_THEME_6_2,
  DARK_THEME_6_2,
  LIGHT_THEME_6_3,
  DARK_THEME_6_3,
  LIGHT_THEME_6_4,
  DARK_THEME_6_4,
  LIGHT_THEME_6_6,
  DARK_THEME_6_6,
};

export const ThemeDecorator: Decorator = (Story, context) => {
  const storybookTheme = themes[context.userGlobals.theme] || LIGHT_THEME;

  if (isDarkTheme(storybookTheme)) {
    document.body.classList.add('dark');
  } else {
    document.body.classList.remove('dark');
  }
  if (storybookTheme !== LIGHT_THEME) {
    return (
      <ThemeContext.Consumer>
        {(theme) => {
          return (
            <ThemeContext.Provider value={ThemeFactory.create(theme, storybookTheme)}>
              <Story />
            </ThemeContext.Provider>
          );
        }}
      </ThemeContext.Consumer>
    );
  }
  return <Story />;
};
