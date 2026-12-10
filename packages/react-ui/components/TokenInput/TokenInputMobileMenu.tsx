import type { ReactElement, ReactNode } from 'react';
import React from 'react';

import { ComboBoxRequestStatus } from '../../internal/CustomComboBox/CustomComboBoxTypes.js';
import type { ComboBoxMenuProps } from '../../internal/CustomComboBox/index.js';
import { ComboBoxMenu } from '../../internal/CustomComboBox/index.js';
import type { Menu } from '../../internal/Menu/index.js';
import { MobilePopup } from '../../internal/MobilePopup/index.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { HTMLProps } from '../../typings/html.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { TokenSize } from '../Token/index.js';
import { TokenInputFailedMenu } from './TokenInputFailedMenu.js';

export interface TokenInputMobileMenuProps<T> extends ComboBoxMenuProps<T> {
  /** Задает id выпадающему меню.
   Полезно при реализации a11y. Например, помогает связать aria-controls с выпадающим меню. */
  popupMenuId?: HTMLProps['id'];
  /** Задает размер контрола. */
  size?: TokenSize;
  /** Компонент для футера в мобильном попапе */
  mobileFooterComponent?: ReactNode;
  /** Функция вызываем при клике по вуали в мобильном модале */
  onCloseRequest?: () => void;
  /** Вызывается при изменении активного пункта меню при виртуальной навигации по списку. */
  onHighlight?: (id?: string) => void;
}

export class TokenInputMobileMenu<T = string> extends React.Component<TokenInputMobileMenuProps<T>> {
  public static __KONTUR_REACT_UI__ = 'TokenInputMobileMenu';
  public static displayName = 'TokenInputMobileMenu';

  private menu: Menu | null = null;

  private featureFlags!: ReactUIFeatureFlags;

  public getMenuRef = (): Menu | null => this.menu;

  public render(): ReactElement {
    const {
      loading,
      maxMenuHeight,
      renderTotalCount,
      totalCount,
      opened,
      items,
      renderNotFound,
      renderItem,
      onValueChange,
      renderAddButton,
      onCloseRequest,
    } = this.props;

    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => {
          this.featureFlags = getFullReactUIFlagsContext(flags);
          return (
            <MobilePopup
              id={!this.featureFlags.enableDropdownsA11y ? this.props.popupMenuId : undefined}
              opened
              aria-label={this.props['aria-label']}
              aria-labelledby={this.props['aria-labelledby']}
              footerChildComponent={this.props.mobileFooterComponent}
              size={this.props.size}
              onCloseRequest={onCloseRequest}
            >
              {opened && items === null && this.props.requestStatus === ComboBoxRequestStatus.Failed && !loading ? (
                <TokenInputFailedMenu
                  refMenu={this.menuRef}
                  aria-label={this.props['aria-label']}
                  aria-labelledby={this.props['aria-labelledby']}
                  maxMenuHeight={maxMenuHeight}
                  size={this.props.size}
                  isMobile
                  hasMargin={false}
                  repeatRequest={this.props.repeatRequest}
                  renderAddButton={renderAddButton}
                  menuId={this.featureFlags.enableDropdownsA11y ? this.props.popupMenuId : undefined}
                />
              ) : (
                <ComboBoxMenu
                  menuId={this.featureFlags.enableDropdownsA11y ? this.props.popupMenuId : undefined}
                  aria-label={this.props['aria-label']}
                  aria-labelledby={this.props['aria-labelledby']}
                  onHighlight={this.props.onHighlight}
                  size={this.props.size}
                  items={items}
                  loading={loading}
                  hasMargin={false}
                  refMenu={this.menuRef}
                  maxMenuHeight={maxMenuHeight}
                  onValueChange={onValueChange}
                  opened={opened}
                  renderTotalCount={renderTotalCount}
                  renderItem={renderItem}
                  renderNotFound={renderNotFound}
                  totalCount={totalCount}
                  renderAddButton={renderAddButton}
                  requestStatus={this.props.requestStatus}
                  repeatRequest={this.props.repeatRequest}
                  getItemAriaLabel={this.props.getItemAriaLabel}
                />
              )}
            </MobilePopup>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  private menuRef = (node: Nullable<Menu>) => {
    this.menu = node ?? null;
  };
}
