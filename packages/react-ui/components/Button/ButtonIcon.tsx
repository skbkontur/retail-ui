import React from 'react';

import { useEmotion, useStyles } from '../../lib/renderEnvironment/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import type { SizeProp } from '../../lib/types/props.js';
import { isKonturIcon } from '../../lib/utils.js';
import type { ButtonInnerProps } from './Button.js';
import { getStyles } from './ButtonIcon.styles.js';
import { LoadingButtonIcon } from './LoadingButtonIcon.js';

export interface ButtonIconProps extends Pick<ButtonInnerProps, 'size' | 'icon' | 'loading' | 'use'> {
  theme: Theme;
  position: 'right' | 'left';
  hasChildren: boolean;
  hasBothIcons?: boolean;
}

export const getButtonIconSizes = (theme: Theme): Record<SizeProp, number> => {
  return {
    small: parseInt(theme.btnIconSizeSmall),
    medium: parseInt(theme.btnIconSizeMedium),
    large: parseInt(theme.btnIconSizeLarge),
  };
};

const getIcon = (icon: any, size: SizeProp, theme: Theme) => {
  if (icon && isKonturIcon(icon)) {
    const sizes = getButtonIconSizes(theme);
    return React.cloneElement(icon, { size: icon.props.size ?? sizes[size] });
  }

  return icon;
};

export const ButtonIcon: React.FunctionComponent<ButtonIconProps> = ({
  theme,
  icon,
  use,
  position,
  hasChildren,
  loading = false,
  hasBothIcons = false,
  size = 'small',
}) => {
  const { cx } = useEmotion();
  const styles = useStyles(getStyles);
  const isLink = use === 'link';

  const getSizeIconClassName = () => {
    switch (size) {
      case 'large':
        return [
          styles.iconLarge(theme),
          position === 'left' ? styles.iconLargeLeft(theme) : styles.iconLargeRight(theme),
        ];
      case 'medium':
        return [
          styles.iconMedium(theme),
          position === 'left' ? styles.iconMediumLeft(theme) : styles.iconMediumRight(theme),
        ];
      case 'small':
      default:
        return [
          styles.iconSmall(theme),
          position === 'left' ? styles.iconSmallLeft(theme) : styles.iconSmallRight(theme),
        ];
    }
  };

  const style: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
  };

  const _icon = getIcon(icon, size, theme);

  return (
    <span
      style={style}
      className={cx(styles.icon(), getSizeIconClassName(), {
        [styles.iconNoMargin()]: !hasChildren,
        [styles.iconLeftLink(theme)]: isLink && position === 'left',
        [styles.iconRightLink(theme)]: isLink && position === 'right',
      })}
    >
      {loading && !hasBothIcons ? <LoadingButtonIcon isCentered={false} size={size} /> : _icon}
    </span>
  );
};
