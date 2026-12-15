import React from 'react';

import { forwardRefAndName } from '../../../lib/forwardRefAndName.js';
import { BaseIcon } from '../BaseIcon.js';
import type { IconProps } from '../BaseIcon.js';

export const ArrowALeftIcon16Regular = forwardRefAndName<SVGSVGElement, IconProps>(
  'ArrowALeftIcon16Regular',
  (props, ref) => {
    return (
      <BaseIcon ref={ref} {...props}>
        <path d="M7.574 12.392a.75.75 0 1 1-1.06 1.06L2.585 9.525a2.156 2.156 0 0 1 0-3.05l3.927-3.927a.75.75 0 1 1 1.06 1.06L3.934 7.25h9.352a.75.75 0 0 1 0 1.5H3.932l3.642 3.642z" />
      </BaseIcon>
    );
  },
);
