import type { Emotion } from '@emotion/css/create-instance';

import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';
import type { SizeProp } from '../../lib/types/props.js';
import { paddingX } from './helpers.js';

export const getStyles = memoizeGetStyles((emotion: Emotion) => ({
  rootSmall(t: Theme) {
    return emotion.css`
        ${tabsRoot(t, 'small', emotion)}
      `;
  },

  rootMedium(t: Theme) {
    return emotion.css`
        ${tabsRoot(t, 'medium', emotion)}
      `;
  },

  rootLarge(t: Theme) {
    return emotion.css`
        ${tabsRoot(t, 'large', emotion)}
      `;
  },

  vertical() {
    return emotion.css`
        margin: 0;
      `;
  },

  dividerHorizontal(t: Theme) {
    return emotion.css`
        background-color: ${t.tabDividerColor};
        border-radius: ${t.tabIndicatorBorderRadius};
        bottom: 0;
        height: ${t.tabBorderWidth};
        left: var(--tabs-padding-x);
        position: absolute;
        right: var(--tabs-padding-x);
      `;
  },

  dividerVertical(t: Theme) {
    return emotion.css`
        background-color: ${t.tabDividerColor};
        border-radius: ${t.tabIndicatorBorderRadius};
        bottom: 0;
        left: 0;
        position: absolute;
        top: 0;
        width: ${t.tabBorderWidth};
      `;
  },
}));

function tabsRoot(t: Theme, size: SizeProp, { css }: Emotion) {
  return css`
    --tabs-padding-x: ${paddingX(t, size)};
    display: inline-block;
    margin: 0 -${paddingX(t, size)};
    padding: 0;
    position: relative;
  `;
}
