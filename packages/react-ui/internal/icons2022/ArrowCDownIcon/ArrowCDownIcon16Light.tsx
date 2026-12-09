import React from 'react';

import { forwardRefAndName } from '../../../lib/forwardRefAndName.js';
import { BaseIcon } from '../BaseIcon.js';
import type { IconProps } from '../BaseIcon.js';

export const ArrowCDownIcon16Light = forwardRefAndName<SVGSVGElement, IconProps>(
  'ArrowCDownIcon16Light',
  (props, ref) => {
    return (
      <BaseIcon ref={ref} {...props}>
        <path d="M3.146 5.647a.5.5 0 0 1 .708 0l3.792 3.792a.5.5 0 0 0 .708 0l3.792-3.792a.5.5 0 0 1 .708.707L9.06 10.147a1.5 1.5 0 0 1-2.122 0L3.146 6.354a.5.5 0 0 1 0-.707z" />
      </BaseIcon>
    );
  },
);
