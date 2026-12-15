import type { Emotion } from '@emotion/css/create-instance';
import React from 'react';

import { useEmotion, useStyles } from '../../lib/renderEnvironment/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { ArrowLeftIcon } from './ArrowLeftIcon.js';
import { ArrowRightIcon } from './ArrowRightIcon.js';
import type { ButtonInnerProps } from './Button.js';
import { getStyles, globalClasses } from './Button.styles.js';

type ButtonArrowProps = Pick<
  ButtonInnerProps,
  'size' | 'arrow' | 'checked' | 'disabled' | 'error' | 'use' | 'warning'
> & {
  isFocused: boolean;
};

const ButtonArrow: React.FunctionComponent<ButtonArrowProps & { theme: Theme }> = ({ arrow, size, theme }) => {
  const { cx } = useEmotion();
  const styles = useStyles(getStyles);
  const themeGTE6_6 = isThemeGTE(theme, '6.8');

  const getArrowIconRootClassName = () => {
    return cx(styles.arrowIconRoot(), globalClasses.arrow, {
      [styles.arrowIconRootSmall(theme)]: size === 'small',
      [styles.arrowIconRootSmall6_6(theme)]: themeGTE6_6 && size === 'small',
      [styles.arrowIconRootMedium(theme)]: size === 'medium',
      [styles.arrowIconRootMedium6_6(theme)]: themeGTE6_6 && size === 'medium',
      [styles.arrowIconRootLarge(theme)]: size === 'large',
      [styles.arrowIconRootLarge6_6(theme)]: themeGTE6_6 && size === 'large',
      [styles.arrowIconLeft()]: arrow === 'left',
    });
  };

  const arrowIcons = {
    right: ArrowRightIcon,
    left: ArrowLeftIcon,
  };
  const side = arrow === 'left' ? 'left' : 'right';
  const ArrowIcon = arrowIcons[side];
  const arrowNode = (
    <div className={getArrowIconRootClassName()}>
      <ArrowIcon size={size} />
    </div>
  );

  return arrowNode;
};

export function useButtonArrow(
  props: ButtonArrowProps,
  theme: Theme,
  styles: ReturnType<typeof getStyles>,
  cx: Emotion['cx'],
): [string, React.ReactNode] {
  const { arrow, size, use } = props;
  const themeGTE6_6 = isThemeGTE(theme, '6.8');

  const canRender = use !== 'link' && (arrow === true || arrow === 'left');

  const rootClassName = canRender
    ? cx(
        arrow === true && size === 'small' && styles.withArrowIconRightSmall(theme),
        themeGTE6_6 && arrow === true && size === 'small' && styles.withArrowIconRightSmall6_6(theme),
        arrow === true && size === 'medium' && styles.withArrowIconRightMedium(theme),
        themeGTE6_6 && arrow === true && size === 'medium' && styles.withArrowIconRightMedium6_6(theme),
        arrow === true && size === 'large' && styles.withArrowIconRightLarge(theme),
        themeGTE6_6 && arrow === true && size === 'large' && styles.withArrowIconRightLarge6_6(theme),
        arrow === 'left' && size === 'small' && styles.withArrowIconLeftSmall(theme),
        themeGTE6_6 && arrow === 'left' && size === 'small' && styles.withArrowIconLeftSmall6_6(theme),
        arrow === 'left' && size === 'medium' && styles.withArrowIconLeftMedium(theme),
        themeGTE6_6 && arrow === 'left' && size === 'medium' && styles.withArrowIconLeftMedium6_6(theme),
        arrow === 'left' && size === 'large' && styles.withArrowIconLeftLarge(theme),
        themeGTE6_6 && arrow === 'left' && size === 'large' && styles.withArrowIconLeftLarge6_6(theme),
      )
    : '';

  const arrowNode = canRender ? <ButtonArrow {...props} theme={theme} /> : null;

  return [rootClassName, arrowNode];
}
