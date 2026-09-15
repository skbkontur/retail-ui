import React from 'react';

import { Autocomplete } from '../../../components/Autocomplete/Autocomplete.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { LIGHT_THEME_6_4 } from '../../../lib/theming/themes/LightTheme.js';
import type { Story, Meta } from '../../../typings/stories.js';

const meta: Meta = {
  title: 'ThemeVersions/6_4',
  decorators: [
    (Story) => (
      <ThemeContext.Provider value={LIGHT_THEME_6_4}>
        <Story />
      </ThemeContext.Provider>
    ),
  ],
};

export default meta;

export const AutocompleteMenuWidth6_4: Story = () => {
  const [value, setValue] = React.useState('');

  return (
    <Autocomplete
      width={250}
      menuWidth="80%"
      source={['Абакан', 'Алексин', 'Алматы', 'Альметьевск']}
      value={value}
      onValueChange={setValue}
    />
  );
};
AutocompleteMenuWidth6_4.storyName = 'Autocomplete menuWidth 6.4';
