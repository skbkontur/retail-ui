import React from 'react';

import { forwardRefAndName } from '../../../lib/forwardRefAndName.js';
import { BaseIcon } from '../BaseIcon.js';
import type { IconProps } from '../BaseIcon.js';

export const ArrowCDownIcon20Light = forwardRefAndName<SVGSVGElement, IconProps>(
  'ArrowCDownIcon20Light',
  (props, ref) => {
    return (
      <BaseIcon ref={ref} viewBoxSize={20} {...props}>
        <path d="M16.603 7.021a.5.5 0 0 1 0 .708l-4.836 4.836a2.5 2.5 0 0 1-3.535 0L3.396 7.729a.5.5 0 0 1 .707-.708l4.836 4.836a1.5 1.5 0 0 0 2.121 0l4.836-4.836a.5.5 0 0 1 .707 0z" />
      </BaseIcon>
    );
  },
);
