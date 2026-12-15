import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, HTMLAttributes, JSX } from 'react';
import React from 'react';

import { responsiveLayout } from '../../components/ResponsiveLayout/decorator.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import {
  isKeyArrowDown,
  isKeyArrowUp,
  isKeyArrowVertical,
  isKeyEnter,
  isKeyEscape,
  isKeySpace,
  someKeys,
} from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { SizeControlContext } from '../../lib/size/SizeControlContext.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import { getMenuProgressiveRadius } from '../../lib/theming/getMenuProgressiveRadius.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../lib/theming/ThemeFactory.js';
import type { SizeProp } from '../../lib/types/props.js';
import { getRandomID } from '../../lib/utils.js';
import type { HTMLProps } from '../../typings/html.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { CommonProps } from '../CommonWrapper/index.js';
import { CommonWrapper } from '../CommonWrapper/index.js';
import { Menu } from '../Menu/index.js';
import type { MenuProps } from '../Menu/index.js';
import { Popup, PopupIds } from '../Popup/index.js';
import type { PopupPositionsType } from '../Popup/index.js';
import { RenderLayer } from '../RenderLayer/index.js';
import { getStyles } from './PopupMenu.styles.js';
import { PopupMenuDataTids } from './tids.js';
import { isValidPositions } from './validatePositions.js';

export * from './tids.js';

export interface PopupMenuCaptionProps {
  opened: boolean;
  openMenu: (initialSelection?: boolean | 'first' | 'last') => void;
  closeMenu: (restoreFocus?: boolean) => void;
  toggleMenu: () => void;
  /** @ignore */
  corners?: React.CSSProperties;
}

export interface PopupMenuProps
  extends
    CommonProps,
    Pick<MenuProps, 'preventIconsOffset'>,
    Pick<HTMLAttributes<HTMLElement>, 'id'>,
    Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'> {
  children?: React.ReactNode;
  /** Максимальная высота меню */
  menuMaxHeight?: number | string;
  /** Ширина меню */
  menuWidth?: number | string;
  /** Ширина контейнера и caption */
  width?: React.CSSProperties['width'];

  /**
   * Элемент или функция возвращающая элемент,
   * если передана, используется вместо ```caption```,
   * в таком случае управлять открытием и закрытием меню
   * придется в этой функции
   */
  caption: React.ReactNode | ((props: PopupMenuCaptionProps) => React.ReactNode);

  header?: React.ReactNode;
  footer?: React.ReactNode;

  /**  Массив разрешенных положений меню относительно caption'а. */
  positions?: PopupPositionsType[];
  /** Колбэк, вызываемый после открытия/закрытия меню */
  onChangeMenuState?: (isOpened: boolean, restoreFocus: boolean) => void;
  /** Пропсы, передающиеся в Popup */
  popupHasPin?: boolean;
  popupMargin?: number;
  popupPinOffset?: number;
  type?: 'dropdown' | 'tooltip';
  disableAnimations?: boolean;
  /** Действие при открытии меню. */
  onOpen?: () => void;
  /** Действие при закрытии меню. */
  onClose?: () => void;
  /** `id` выпадающего меню. */
  popupMenuId?: HTMLProps['id'];

  /** Размер выпадающего меню. */
  size?: SizeProp;

  /** @ignore */
  corners?: React.CSSProperties;
}

interface PopupMenuState {
  menuVisible: boolean;
  initialSelection?: boolean | 'first' | 'last';
}

export const PopupMenuType = {
  Dropdown: 'dropdown',
  Tooltip: 'tooltip',
} as const;

const Positions: PopupPositionsType[] = [
  'top left',
  'top center',
  'top right',
  'right top',
  'right middle',
  'right bottom',
  'bottom left',
  'bottom center',
  'bottom right',
  'left top',
  'left middle',
  'left bottom',
];

type DefaultProps = Required<Pick<PopupMenuProps, 'positions' | 'type' | 'popupHasPin' | 'disableAnimations'>>;

@withRenderEnvironment
@rootNode
@responsiveLayout
@withSize
export class PopupMenu extends React.Component<PopupMenuProps, PopupMenuState> {
  public static __KONTUR_REACT_UI__ = 'PopupMenu';
  public static displayName = 'PopupMenu';

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private styles!: ReturnType<typeof getStyles>;
  private isMobileLayout!: boolean;
  private size!: SizeProp;
  private rootId = PopupIds.root + getRandomID();
  private fallbackCaptionId = `PopupMenuCaption-${getRandomID()}`;
  private featureFlags!: ReactUIFeatureFlags;

  private get captionId() {
    if (this.props.id) {
      return this.props.id;
    }

    if (React.isValidElement<HTMLProps>(this.props.caption) && this.props.caption.props.id) {
      return this.props.caption.props.id;
    }

    return this.fallbackCaptionId;
  }

  public static defaultProps: DefaultProps = {
    positions: Positions,
    type: PopupMenuType.Tooltip,
    popupHasPin: true,
    disableAnimations: false,
  };

  private getProps = createPropsGetter(PopupMenu.defaultProps);

  public static Type = PopupMenuType;

  public state: PopupMenuState = {
    menuVisible: false,
    initialSelection: false,
  };

  private captionWrapper: HTMLSpanElement | null = null;
  private savedFocusableElement: HTMLElement | null = null;
  private menu: Nullable<Menu> = null;
  private shouldRestoreFocusOnClose = false;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  public render(): JSX.Element {
    this.styles = getStyles(this.emotion);

    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => {
          this.featureFlags = getFullReactUIFlagsContext(flags);
          return (
            <ThemeContext.Consumer>
              {(theme) => {
                return (
                  <ThemeContext.Provider
                    value={ThemeFactory.create(
                      {
                        menuOffsetY: theme.popupMenuMenuOffsetY,
                        ...getMenuProgressiveRadius(theme, this.size),
                      },
                      theme,
                    )}
                  >
                    <SizeControlContext.Provider value={{ size: this.size }}>
                      {this.renderMain()}
                    </SizeControlContext.Provider>
                  </ThemeContext.Provider>
                );
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  private renderMain() {
    const { popupHasPin, disableAnimations } = this.getProps();
    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
        <RenderLayer
          onClickOutside={this.hideMenuWithoutFocusing}
          onFocusOutside={this.hideMenuWithoutFocusing}
          active={this.state.menuVisible}
        >
          <div
            data-tid={PopupMenuDataTids.root}
            className={this.styles.container()}
            style={{ width: this.props.width }}
          >
            {this.renderCaption()}
            {this.captionWrapper && this.props.children && (
              <Popup
                id={!this.featureFlags.enableDropdownsA11y ? (this.props.popupMenuId ?? this.rootId) : undefined}
                anchorElement={this.captionWrapper}
                opened={this.state.menuVisible}
                hasShadow
                margin={this.props.popupMargin}
                hasPin={popupHasPin}
                pinOffset={this.props.popupPinOffset}
                positions={this.getPositions()}
                disableAnimations={disableAnimations}
                onOpen={this.handleOpen}
                mobileOnCloseRequest={this.hideMenu}
                width={this.isMobileLayout ? 'auto' : this.props.menuWidth || 'auto'}
              >
                <Menu
                  id={this.featureFlags.enableDropdownsA11y ? (this.props.popupMenuId ?? this.rootId) : undefined}
                  aria-labelledby={this.featureFlags.enableDropdownsA11y ? this.captionId : undefined}
                  maxHeight={this.isMobileLayout ? 'none' : this.props.menuMaxHeight || 'none'}
                  onKeyDown={this.handleKeyDown}
                  onItemClick={this.handleItemSelection}
                  preventIconsOffset={this.props.preventIconsOffset}
                  cyclicSelection={false}
                  ref={this.menuRef}
                  initialSelectedItemIndex={
                    this.state.initialSelection === true || this.state.initialSelection === 'first' ? 0 : -1
                  }
                  header={this.props.header}
                  footer={this.props.footer}
                  role={this.featureFlags.enableDropdownsA11y ? 'menu' : undefined}
                >
                  {this.props.children}
                </Menu>
              </Popup>
            )}
          </div>
        </RenderLayer>
      </CommonWrapper>
    );
  }

  public open = (): void => this.showMenu();
  public close = (): void => this.hideMenu();

  public componentDidUpdate(_prevProps: PopupMenuProps, prevState: PopupMenuState): void {
    if (prevState.menuVisible === this.state.menuVisible) {
      return;
    }

    const focusShouldBeRestored = !this.state.menuVisible && this.shouldRestoreFocusOnClose;

    if (focusShouldBeRestored) {
      this.restoreFocus();
    }

    if (this.state.menuVisible) {
      this.props.onOpen?.();
    } else {
      this.props.onClose?.();
      this.shouldRestoreFocusOnClose = false;
    }

    this.props.onChangeMenuState?.(this.state.menuVisible, focusShouldBeRestored);
  }

  private menuRef = (element: Nullable<Menu>) => {
    this.menu = element;
  };

  private handleOpen = () => {
    if (this.menu) {
      this.menu.focus();
      if (this.state.initialSelection === 'last') {
        this.menu.highlightLast();
      }
    }
  };

  private getCaptionA11yAttributes = () => {
    return {
      id: this.captionId,
      'aria-controls': this.props.popupMenuId ?? this.rootId,
      'aria-expanded': this.state.menuVisible,
      'aria-label': this.props['aria-label'],
      'aria-labelledby': this.props['aria-labelledby'],
      'aria-haspopup': 'menu' as const,
    };
  };

  private passPropsToCaption = (caption: React.ReactNode) => {
    if (!React.isValidElement<React.HTMLAttributes<HTMLElement>>(caption)) {
      return caption;
    }

    if (this.featureFlags.enableDropdownsA11y) {
      return React.cloneElement(caption, {
        ...this.getCaptionA11yAttributes(),
        'aria-label': caption.props['aria-label'] ?? this.props['aria-label'],
        'aria-labelledby': caption.props['aria-labelledby'] ?? this.props['aria-labelledby'],
      });
    }

    return React.cloneElement(caption, {
      id: this.props.id,
      'aria-controls': this.props.popupMenuId ?? this.rootId,
      'aria-expanded': this.state.menuVisible ? 'true' : 'false',
      'aria-label': caption.props['aria-label'] ?? this.props['aria-label'],
      'aria-labelledby': caption.props['aria-labelledby'] ?? this.props['aria-labelledby'],
    });
  };

  private renderCaption = () => {
    if (typeof this.props.caption === 'function') {
      const caption = this.props.caption({
        opened: this.state.menuVisible,
        openMenu: this.showMenu,
        closeMenu: this.hideMenu,
        toggleMenu: this.toggleMenu,
        corners: this.props.corners,
      });

      const wrapperProps =
        !React.isValidElement(caption) && this.featureFlags.enableDropdownsA11y
          ? {
              role: 'button',
              tabIndex: 0,
              onClick: this.handleCaptionClick,
              onKeyDown: this.handleCaptionKeyDown,
              ...this.getCaptionA11yAttributes(),
            }
          : {};

      return (
        <span
          data-tid={PopupMenuDataTids.caption}
          className={this.styles.caption()}
          ref={(element) => {
            this.captionWrapper = element;
          }}
          {...wrapperProps}
        >
          {this.passPropsToCaption(caption)}
        </span>
      );
    }

    const wrapperProps =
      !React.isValidElement(this.props.caption) && this.featureFlags.enableDropdownsA11y
        ? {
            role: 'button',
            tabIndex: 0,
            ...this.getCaptionA11yAttributes(),
          }
        : {};

    return (
      <span
        data-tid={PopupMenuDataTids.caption}
        onClick={this.handleCaptionClick}
        onKeyDown={this.handleCaptionKeyDown}
        ref={(element) => {
          this.captionWrapper = element;
        }}
        className={this.styles.caption()}
        {...wrapperProps}
      >
        {this.passPropsToCaption(this.props.caption)}
      </span>
    );
  };

  private hideMenuWithoutFocusing = () => this.hideMenu();

  private getPositions(): Readonly<PopupPositionsType[]> {
    const positions = this.getProps().positions;
    if (positions && isValidPositions(positions)) {
      return positions;
    }

    return Positions;
  }

  private showMenu = (initialSelection?: boolean | 'first' | 'last'): void => {
    this.saveFocus();
    this.shouldRestoreFocusOnClose = false;
    this.setState({
      menuVisible: true,
      initialSelection,
    });
  };

  private hideMenu = (restoreFocus?: boolean): void => {
    this.shouldRestoreFocusOnClose = !!restoreFocus;
    this.setState({
      menuVisible: false,
      initialSelection: false,
    });
  };

  private toggleMenu = (): void => {
    this.state.menuVisible ? this.hideMenu() : this.showMenu();
  };

  private handleCaptionClick = (): void => {
    this.toggleMenu();
  };

  private handleCaptionKeyDown = (e: React.KeyboardEvent<HTMLElement>): void => {
    if (!this.featureFlags.enableDropdownsA11y) {
      if (someKeys(isKeyEnter, isKeySpace, isKeyArrowVertical)(e)) {
        e.preventDefault();
        this.showMenu(true);
      }
      return;
    }

    if (someKeys(isKeyEnter, isKeySpace, isKeyArrowDown)(e)) {
      e.preventDefault();
      this.showMenu('first');
    } else if (isKeyArrowUp(e)) {
      e.preventDefault();
      this.showMenu('last');
    }
  };

  private handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (isKeyEscape(e)) {
      const restoreFocus = true;
      this.hideMenu(restoreFocus);
    }
  };

  private saveFocus = (): void => {
    if (this.globalObject.document) {
      this.savedFocusableElement = this.globalObject.document.activeElement as HTMLElement;
    }
  };

  private restoreFocus = (): void => {
    if (this.savedFocusableElement) {
      this.savedFocusableElement.focus();
      this.savedFocusableElement = null;
    }
  };

  private handleItemSelection = (event: React.SyntheticEvent<HTMLElement>): void => {
    if (event.isDefaultPrevented()) {
      return;
    }

    if (event.type === 'keydown') {
      event.preventDefault();
    }

    const restoreFocus = event.type === 'keydown';
    this.hideMenu(restoreFocus);
  };
}
