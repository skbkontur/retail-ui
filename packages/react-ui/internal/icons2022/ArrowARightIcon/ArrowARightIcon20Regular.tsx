import React from 'react';

import { forwardRefAndName } from '../../../lib/forwardRefAndName.js';
import { BaseIcon } from '../BaseIcon.js';
import type { IconProps } from '../BaseIcon.js';

export const ArrowARightIcon20Regular = forwardRefAndName<SVGSVGElement, IconProps>(
  'ArrowARightIcon20Regular',
  (props, ref) => {
    return (
      <BaseIcon ref={ref} viewBoxSize={20} {...props}>
        <path d="M11.188 3.968a.75.75 0 1 1 1.061-1.06l5.237 5.236a2.625 2.625 0 0 1 0 3.712l-5.237 5.237a.75.75 0 0 1-1.06-1.06l5.236-5.238c.015-.014.03-.03.043-.045H2.5a.75.75 0 0 1 0-1.5h13.968a1.15 1.15 0 0 0-.043-.045l-5.237-5.237z" />
      </BaseIcon>
    );
  },
);
