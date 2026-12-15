import React from 'react';

import { forwardRefAndName } from '../../../lib/forwardRefAndName.js';
import { BaseIcon } from '../BaseIcon.js';
import type { IconProps } from '../BaseIcon.js';

export const ArrowARightIcon16Regular = forwardRefAndName<SVGSVGElement, IconProps>(
  'ArrowARightIcon16Regular',
  (props, ref) => {
    return (
      <BaseIcon ref={ref} {...props}>
        <path d="M8.426 3.608a.75.75 0 1 1 1.061-1.06l3.928 3.927a2.156 2.156 0 0 1 0 3.05l-3.928 3.927a.75.75 0 1 1-1.06-1.06l3.64-3.642H2.716a.75.75 0 0 1 0-1.5h9.353L8.426 3.608z" />
      </BaseIcon>
    );
  },
);
