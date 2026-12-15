import React from 'react';

import { ArrowCDownIcon24Regular } from '../../internal/icons2022/ArrowCDownIcon/ArrowCDownIcon24Regular.js';
import { BaseIcon } from '../../internal/icons2022/BaseIcon.js';
import { iconSizer } from '../../internal/icons2022/iconSizer.js';

export const DropdownChevron = iconSizer(
  {
    small: () => (
      <BaseIcon>
        <path d="M3.146 5.647a.5.5 0 0 1 .708 0l3.792 3.792a.5.5 0 0 0 .708 0l3.792-3.792a.5.5 0 0 1 .708.707L9.06 10.147a1.5 1.5 0 0 1-2.122 0L3.146 6.354a.5.5 0 0 1 0-.707z" />
      </BaseIcon>
    ),
    medium: () => (
      <BaseIcon viewBoxSize={20}>
        <path d="M16.603 7.021a.5.5 0 0 1 0 .708l-4.836 4.836a2.5 2.5 0 0 1-3.535 0L3.396 7.729a.5.5 0 0 1 .707-.708l4.836 4.836a1.5 1.5 0 0 0 2.121 0l4.836-4.836a.5.5 0 0 1 .707 0z" />
      </BaseIcon>
    ),
    large: () => <ArrowCDownIcon24Regular />,
  },
  'DropdownChevron',
);
