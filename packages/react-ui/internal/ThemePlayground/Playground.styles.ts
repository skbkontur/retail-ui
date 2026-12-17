import type { Emotion } from '@emotion/css/create-instance';
import * as colors from '@skbkontur/colors';

import { memoizeGetStyles } from '../../lib/theming/Emotion.js';
import type { Theme } from '../../lib/theming/Theme.js';

export const getStyles = memoizeGetStyles(({ css }: Emotion) => ({
  playground(t: Theme) {
    return css`
      isolation: isolate;
      margin: 0 -24px;
      padding: 12px 24px 24px;
      background-color: ${t.bgDefault};
      border-radius: 8px;
    `;
  },

  title(t: Theme) {
    return css`
      width: 140px;
      flex-shrink: 0;
      color: ${t.textColorDefault};
    `;
  },

  componentsGroup(t: Theme) {
    return css`
      max-width: 700px;
      color: ${t.textColorDefault};
    `;
  },

  stack() {
    return css`
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding-top: 20px;
    `;
  },

  hintGroup() {
    return css`
      padding-top: 28px;
    `;
  },

  tooltipGroup() {
    return css`
      padding-top: 64px;
      padding-bottom: 64px;
    `;
  },

  sidePageBody() {
    return css`
      padding: 0 30px 30px;
      overflow-x: hidden;
    `;
  },

  variable(t: Theme) {
    return css`
      display: flex;
      align-items: center;
      margin-bottom: 16px;

      &:focus {
        outline: 1px solid ${t.borderColorFocus};
        outline-offset: 8px;
      }
    `;
  },

  variableName(t: Theme) {
    return css`
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      width: 250px;
      position: relative;
      z-index: 1;
      line-height: 34px;
      color: ${t.textColorDefault};
      flex: 1 1 auto;
    `;
  },

  deprecated() {
    return css`
      text-decoration: line-through;
    `;
  },

  colorIcon() {
    return css`
      height: 16px;
      width: 16px;
    `;
  },

  baseLinkWrapper() {
    return css`
      margin-left: auto;
    `;
  },

  linkRoot() {
    return css`
      position: relative;
      z-index: 1;
    `;
  },

  baseVariableRoot() {
    return css`
      position: relative;
      z-index: 1;
      width: 240px;
      display: flex;
    `;
  },

  loaderWrapper() {
    return css`
      width: 500px;
    `;
  },

  loader() {
    return css`
      height: 300px;
      margin: auto;
    `;
  },

  tabsWrapper(t: Theme) {
    return css`
      position: sticky;
      top: var(--docs-toolbar-height, 0px);
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      column-gap: 24px;
      background-color: ${t.bgDefault};
      border-bottom: 1px solid ${colors.lineNeutralFaint};
    `;
  },

  tooltipContent() {
    return css`
      width: 210px;
    `;
  },

  editorGroupHeader(t: Theme) {
    return css`
      color: ${t.textColorDefault};
    `;
  },
}));
