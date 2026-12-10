import React, { useContext, useState } from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { XIcon20Regular } from '../../internal/icons2022/XIcon/XIcon20Regular.js';
import { useKeyListener } from '../../lib/events/keyListener.js';
import { useLocaleForControl } from '../../lib/locale/useLocaleForControl.js';
import { useEmotion, useGlobal, useStyles } from '../../lib/renderEnvironment/index.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import { SidePageLocaleHelper } from './locale/index.js';
import { getStyles } from './SidePage.styles.js';
import { SidePageContext } from './SidePageContext.js';
import { SidePageHeaderDataTids } from './SidePageHeader.js';

export interface SidePageCloseButtonProps extends CommonProps {
  isHeaderFixed: boolean;
  isMobile?: boolean;
}

export const SidePageCloseButton = ({ isHeaderFixed, isMobile }: SidePageCloseButtonProps): React.JSX.Element => {
  const [isFocusedByTab, setIsFocusedByTab] = useState(false);

  const locale = useLocaleForControl('SidePage', SidePageLocaleHelper);
  const globalObject = useGlobal();
  const theme = useContext(ThemeContext);
  const themeGTE6_7 = isThemeGTE(theme, '6.7');
  const { cx } = useEmotion();
  const styles = useStyles(getStyles);
  const keyListener = useKeyListener();
  const sidePageContext = useContext(SidePageContext);

  const handleFocus = () => {
    globalObject.requestAnimationFrame?.(() => {
      if (keyListener.isTabPressed) {
        setIsFocusedByTab(true);
      }
    });
  };

  const handleBlur = () => {
    setIsFocusedByTab(false);
  };

  const icon = <XIcon20Regular align="none" />;
  return (
    <button
      aria-label={locale?.closeButtonAriaLabel}
      className={cx(styles.close(theme), {
        [styles.close6_7()]: themeGTE6_7,
        [styles.closeFocus(theme)]: isFocusedByTab,
        [styles.closeFocus6_7(theme)]: isFocusedByTab && themeGTE6_7,
        [styles.closeSticky(theme)]: isHeaderFixed,
        [styles.closeMobile(theme)]: isMobile,
      })}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={sidePageContext.requestClose}
      data-tid={SidePageHeaderDataTids.close}
    >
      {icon}
    </button>
  );
};

SidePageCloseButton.__KONTUR_REACT_UI__ = 'SidePageCloseButton';
SidePageCloseButton.displayName = 'SidePageCloseButton';
