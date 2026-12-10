import type { AriaAttributes } from 'react';
import React from 'react';

import type { ComboBoxExtendedItem } from '../../components/ComboBox/index.js';
import { MenuFooter } from '../../components/MenuFooter/index.js';
import { MenuItem, isMenuItem } from '../../components/MenuItem/index.js';
import type { MenuItemState } from '../../components/MenuItem/index.js';
import { MenuSeparator } from '../../components/MenuSeparator/index.js';
import { Spinner } from '../../components/Spinner/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { locale } from '../../lib/locale/decorators.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { SizeProp } from '../../lib/types/props.js';
import { isFunction, isNullable } from '../../lib/utils.js';
import type { Nullable } from '../../typings/utility-types.js';
import { Menu, MenuDataTids } from '../Menu/index.js';
import { MenuMessage } from '../MenuMessage/index.js';
import { ComboBoxRequestStatus } from './CustomComboBoxTypes.js';
import type { ComboBoxLocale } from './locale/index.js';
import { CustomComboBoxLocaleHelper } from './locale/index.js';

export interface ComboBoxMenuProps<T> extends Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'> {
  opened?: boolean;
  items?: Nullable<Array<ComboBoxExtendedItem<T>>>;
  totalCount?: number;
  loading?: boolean;
  hasMargin?: boolean;
  maxMenuHeight?: number | string;
  refMenu?: (menu: Nullable<Menu>) => void;
  renderNotFound?: () => React.ReactNode;
  renderTotalCount?: (found: number, total: number) => React.ReactNode;
  renderItem: (item: T, state: MenuItemState) => React.ReactNode;
  itemWrapper?: (item: T) => React.ComponentType;
  onValueChange: (value: T) => any;
  renderAddButton?: () => React.ReactNode;
  caption?: React.ReactNode;
  repeatRequest?: () => void;
  requestStatus?: ComboBoxRequestStatus;
  isMobile?: boolean;
  menuId?: string;
  size?: SizeProp;
  preventIconsOffset?: boolean;
  onHighlight?: (id?: string) => void;
  isItemSelected?: (item: T) => boolean;
  getItemAriaLabel?: (item: T) => string | undefined;
}

export const ComboBoxMenuDataTids = {
  loading: 'ComboBoxMenu__loading',
  failed: 'ComboBoxMenu__failed',
  notFound: 'ComboBoxMenu__notFound',
  items: 'ComboBoxMenu__items',
  item: 'ComboBoxMenu__item',
} as const;

type DefaultProps<T> = Required<Pick<ComboBoxMenuProps<T>, 'repeatRequest' | 'requestStatus'>>;

@locale('ComboBox', CustomComboBoxLocaleHelper)
export class ComboBoxMenu<T> extends React.Component<ComboBoxMenuProps<T>> {
  public static __KONTUR_REACT_UI__ = 'ComboBoxMenu';
  public static displayName = 'ComboBoxMenu';

  public static defaultProps: DefaultProps<unknown> = {
    repeatRequest: () => undefined,
    requestStatus: ComboBoxRequestStatus.Unknown,
  };

  private getProps = createPropsGetter(ComboBoxMenu.defaultProps);

  private readonly locale!: ComboBoxLocale;

  private featureFlags!: ReactUIFeatureFlags;

  private theme!: Theme;
  public render() {
    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => {
          this.featureFlags = getFullReactUIFlagsContext(flags);
          return (
            <ThemeContext.Consumer>
              {(theme) => {
                this.theme = theme;
                return <ThemeContext.Provider value={this.theme}>{this.renderMain()}</ThemeContext.Provider>;
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  public renderMain() {
    const {
      opened,
      items,
      totalCount,
      loading,
      refMenu,
      renderNotFound = () => notFound,
      renderTotalCount,
      maxMenuHeight,
      isMobile,
    } = this.props;

    const requestStatus = this.getProps().requestStatus;

    const { notFound, errorNetworkButton, errorNetworkMessage } = this.locale;

    if (!opened) {
      return null;
    }

    let renderAddButton = null;
    if (this.props.renderAddButton) {
      renderAddButton = this.props.renderAddButton();
    }

    const maxHeight = isMobile ? 'auto' : maxMenuHeight;

    if (loading && (!items || !items.length)) {
      return (
        <Menu
          maxHeight={maxHeight}
          ref={refMenu}
          hasMargin={this.props.hasMargin}
          disableScrollContainer={isMobile}
          id={this.props.menuId}
          onHighlight={this.props.onHighlight}
          data-tid={`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`}
        >
          <MenuMessage size={this.props.size} as="div">
            <Spinner size="small" dimmed />
          </MenuMessage>
        </Menu>
      );
    }

    if (items === null && requestStatus === ComboBoxRequestStatus.Failed) {
      return (
        <Menu
          aria-label={this.props['aria-label']}
          aria-labelledby={this.props['aria-labelledby']}
          role={this.featureFlags?.enableDropdownsA11y ? 'listbox' : undefined}
          ref={refMenu}
          maxHeight={maxHeight}
          hasMargin={this.props.hasMargin}
          disableScrollContainer={isMobile}
          id={this.props.menuId}
          onHighlight={this.props.onHighlight}
          data-tid={`${ComboBoxMenuDataTids.failed} ${MenuDataTids.root}`}
        >
          <MenuMessage size={this.props.size} key="message">
            <div style={{ maxWidth: 300, whiteSpace: 'normal' }}>{errorNetworkMessage}</div>
          </MenuMessage>
          <MenuItem
            role={this.featureFlags?.enableDropdownsA11y ? 'option' : undefined}
            onClick={this.getProps().repeatRequest}
            size={this.props.size}
            key="retry"
            isMobile={isMobile}
          >
            {errorNetworkButton}
          </MenuItem>
        </Menu>
      );
    }

    if ((isNullable(items) || items.length === 0) && renderNotFound) {
      const notFoundValue = renderNotFound();
      if (renderAddButton) {
        return (
          <Menu
            aria-label={this.props['aria-label']}
            aria-labelledby={this.props['aria-labelledby']}
            role={this.featureFlags?.enableDropdownsA11y ? 'listbox' : undefined}
            id={this.props.menuId}
            hasMargin={this.props.hasMargin}
            maxHeight={maxHeight}
            ref={refMenu}
            disableScrollContainer={isMobile}
            onHighlight={this.props.onHighlight}
            preventIconsOffset={this.props.preventIconsOffset}
          >
            {renderAddButton}
          </Menu>
        );
      }

      if (notFoundValue) {
        return (
          <Menu
            id={this.props.menuId}
            hasMargin={this.props.hasMargin}
            maxHeight={maxHeight}
            ref={refMenu}
            disableScrollContainer={isMobile}
            onHighlight={this.props.onHighlight}
          >
            <MenuMessage size={this.props.size} data-tid={ComboBoxMenuDataTids.notFound}>
              {notFoundValue}
            </MenuMessage>
          </Menu>
        );
      }

      return null;
    }

    let total = null;
    const renderedItems = items && items.map(this.renderItem);
    const menuItems = renderedItems?.filter((item) => {
      return isMenuItem(item);
    });
    const countItems = menuItems?.length;
    if (countItems && renderTotalCount && totalCount && countItems < totalCount) {
      total = (
        <MenuFooter size={this.props.size} key="total">
          <div>{renderTotalCount(countItems, totalCount)}</div>
        </MenuFooter>
      );
    }

    return (
      <Menu
        aria-label={this.props['aria-label']}
        aria-labelledby={this.props['aria-labelledby']}
        role={this.featureFlags?.enableDropdownsA11y ? 'listbox' : undefined}
        id={this.props.menuId}
        data-tid={`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`}
        ref={refMenu}
        maxHeight={maxHeight}
        hasMargin={this.props.hasMargin}
        disableScrollContainer={isMobile}
        preventIconsOffset={this.props.preventIconsOffset}
        onHighlight={this.props.onHighlight}
      >
        {renderedItems}
        {total}
        {renderAddButton && [<MenuSeparator key="separator" />, renderAddButton]}
      </Menu>
    );
  }

  private renderItem = (item: ComboBoxExtendedItem<T>, index: number): React.ReactNode => {
    // NOTE this is undesireable feature, better
    // to remove it from further versions
    const { renderItem, onValueChange, itemWrapper, isItemSelected } = this.props;

    if (!isSimpleItem<T>(item)) {
      const element = isFunction(item) ? item() : item;
      const props = Object.assign(
        {
          key: index,
          onClick: () => onValueChange(element.props),
        },
        element.props,
      );
      return React.cloneElement(element, props);
    }

    const isSelected = !!isItemSelected?.(item);
    const itemState = this.featureFlags?.enableDropdownsA11y && isSelected ? 'selected' : null;

    return (
      <MenuItem
        role={this.featureFlags?.enableDropdownsA11y ? 'option' : undefined}
        state={itemState}
        component={itemWrapper?.(item)}
        data-tid={ComboBoxMenuDataTids.item}
        onClick={() => onValueChange(item)}
        key={index}
        size={this.props.size}
        isMobile={this.props.isMobile}
        aria-label={this.props.getItemAriaLabel?.(item)}
      >
        {(state) => renderItem(item, state)}
      </MenuItem>
    );
  };
}

function isSimpleItem<T>(item: ComboBoxExtendedItem<T>): item is T {
  return !isFunction(item) && !React.isValidElement(item);
}
