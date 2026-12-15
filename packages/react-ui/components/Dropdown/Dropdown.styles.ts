import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import { globalClasses } from '../Button/Button.classes.js';

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  button() {
    return css`
      .${globalClasses.caption} {
        /* Keep the caption and Button's trailing pseudo-element on the same line. */
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
      }

      .${globalClasses.caption} > span {
        flex-shrink: 0;
      }

      .${globalClasses.caption} > span:last-child {
        width: auto;
      }

      .${globalClasses.caption} > .${globalClasses.text} {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .${globalClasses.text}:empty {
        display: none;
      }
    `;
  },
}));
