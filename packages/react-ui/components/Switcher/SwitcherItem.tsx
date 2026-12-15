import React, { useContext } from 'react';

import { forwardRefAndName } from '../../lib/forwardRefAndName.js';
import { useEmotion, useStyles } from '../../lib/renderEnvironment/index.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { ButtonIcon } from '../Button/ButtonIcon.js';
import type { ButtonProps } from '../Button/index.js';
import { SwitcherDataTids } from './Switcher.js';
import { getStyles } from './SwitcherItem.styles.js';

export interface SwitcherItemProps {
  label: string;
  buttonProps: ButtonProps;
  visuallyFocused: boolean;
  ariaLabel?: string;
}

export const SwitcherItem = forwardRefAndName<HTMLButtonElement, SwitcherItemProps>(
  'SwitcherItem',
  ({ label, buttonProps, visuallyFocused, ariaLabel }: SwitcherItemProps, ref: React.Ref<HTMLButtonElement>) => {
    const { cx } = useEmotion();
    const styles = useStyles(getStyles);
    const theme = useContext(ThemeContext);

    const {
      corners,
      active,
      disabled,
      borderless,
      checked,
      error,
      warning,
      loading,
      narrow,
      arrow,
      icon,
      rightIcon,
      _noPadding,
      _noRightPadding,
      _noWarningForUseDefault,
      visuallyFocused: _visuallyFocused,
      align,
      disableFocus,
      width,
      tabIndex,
      component: _component,
      use: _use,
      theme: _theme,
      size = 'small',
      children: _children,
      type = 'button',
      onMouseDown,
      className,
      style,
      'aria-label': buttonAriaLabel,
      'data-tid': dataTid,
      ...rest
    } = buttonProps;

    const getItemSizeClassName = () => {
      switch (size) {
        case 'large':
          return styles.itemLarge(theme);
        case 'medium':
          return styles.itemMedium(theme);
        case 'small':
        default:
          return styles.itemSmall(theme);
      }
    };

    const getItemTextSizeClassName = () => {
      switch (size) {
        case 'large':
          return styles.itemTextLarge(theme);
        case 'medium':
          return styles.itemTextMedium(theme);
        case 'small':
        default:
          return styles.itemTextSmall(theme);
      }
    };

    return (
      <button
        {...rest}
        type={type}
        aria-label={buttonAriaLabel ?? ariaLabel}
        disabled={disabled}
        tabIndex={disableFocus || disabled ? -1 : (tabIndex ?? -1)}
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
        }}
        data-tid={dataTid ?? SwitcherDataTids.item}
        className={cx(
          styles.item(theme),
          getItemSizeClassName(),
          checked && styles.itemChecked(theme),
          !checked && !disabled && styles.itemPressed(theme),
          disabled && styles.itemDisabled(theme),
          visuallyFocused && styles.itemFocused(theme),
          className,
        )}
        style={{ ...style, width }}
        ref={ref}
      >
        {icon ? <ButtonIcon theme={theme} icon={icon} position="left" hasChildren={false} size={size} /> : null}
        {label ? <span className={getItemTextSizeClassName()}>{label}</span> : null}
      </button>
    );
  },
);
