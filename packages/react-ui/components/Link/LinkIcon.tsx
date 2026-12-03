import React from 'react';

import { useEmotion, useStyles } from '../../lib/renderEnvironment/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { Spinner } from '../Spinner/index.js';
import type { LinkProps } from './Link.js';
import { getStyles } from './Link.styles.js';

export interface LinkIconProps extends Pick<LinkProps, 'icon' | 'loading'> {
  theme: Theme;
  position?: 'left' | 'right';
  hasBothIcons?: boolean;
}

export const LinkIcon = ({ theme, icon, loading, hasBothIcons, position }: LinkIconProps): React.JSX.Element => {
  const { cx } = useEmotion();
  const styles = useStyles(getStyles);

  return (
    <span
      className={cx(
        styles.icon(),
        position === 'left' && styles.iconLeft(theme),
        position === 'right' && styles.iconRight(theme),
      )}
    >
      {loading && !hasBothIcons ? <Spinner caption={null} dimmed inline /> : icon}
    </span>
  );
};
