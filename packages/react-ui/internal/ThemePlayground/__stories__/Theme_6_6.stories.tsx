import React from 'react';

import { Button } from '../../../components/Button/Button.js';
import { SidePage } from '../../../components/SidePage/SidePage.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { LIGHT_THEME_6_6 } from '../../../lib/theming/themes/LightTheme.js';
import type { Meta, Story } from '../../../typings/stories.js';

const meta: Meta = {
  title: 'ThemeVersions/6_6',
  decorators: [
    (Story) => (
      <ThemeContext.Provider value={LIGHT_THEME_6_6}>
        <Story />
      </ThemeContext.Provider>
    ),
  ],
};

export default meta;

export const SidePageCloseButton6_6: Story = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <Button data-tid="open-side-page" onClick={() => setIsOpen(true)}>
        Open Side Page
      </Button>
      {isOpen && (
        <SidePage blockBackground onClose={() => setIsOpen(false)}>
          <SidePage.Header>Title</SidePage.Header>
        </SidePage>
      )}
    </>
  );
};
SidePageCloseButton6_6.storyName = 'SidePage close button 6.6';
