import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, HTMLAttributes } from 'react';
import React from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { getVisualStateDataAttributes } from '../../internal/CommonWrapper/utils/getVisualStateDataAttributes.js';
import { MenuContext } from '../../internal/Menu/MenuContext.js';
import type { MenuContextType } from '../../internal/Menu/MenuContext.js';
import { scrollYCenterIntoNearestScrollable } from '../../lib/dom/scrollYCenterIntoNearestScrollable.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { isBrowser } from '../../lib/globalObject.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { SizeProp } from '../../lib/types/props.js';
import { getRandomID, isExternalLink, isFunction, isNonNullable, isReactUIComponent } from '../../lib/utils.js';
import type { Nullable } from '../../typings/utility-types.js';
import { getStyles } from './MenuItem.styles.js';

export type MenuItemState = null | 'hover' | 'selected' | void;

export interface MenuItemProps
  extends
    Pick<AriaAttributes, 'aria-describedby' | 'aria-label' | 'aria-selected' | 'aria-disabled'>,
    Pick<HTMLAttributes<HTMLElement>, 'id' | 'role'>,
    Omit<CommonProps, 'children'> {
  /** Добавляет отступ иконке.
   * @ignore */
  _enableIconPadding?: boolean;

  /** Описание пункта меню. */
  comment?: React.ReactNode;

  /** Блокирует пункт и перекрашивает в серый. */
  disabled?: boolean;

  /** Добавляет иконку слева от текста. */
  icon?: React.ReactElement;

  /** Размер кнопки. */
  size?: SizeProp;

  /** @ignore */
  loose?: boolean;

  /** @ignore */
  state?: MenuItemState;

  /** @ignore */
  children?: React.ReactNode | ((state: MenuItemState) => React.ReactNode);

  /** Задает HTML-атрибут `target`. */
  target?: React.AnchorHTMLAttributes<HTMLAnchorElement>['target'];

  /** Задает HTML-атрибут `title`. */
  title?: React.AnchorHTMLAttributes<HTMLAnchorElement>['title'];

  /** Задает HTML-атрибут `href` - адрес, на который следует перейти. */
  href?: React.AnchorHTMLAttributes<HTMLAnchorElement>['href'];

  /** Задает HTML-атрибут `rel`. Для внешних ссылок аттрибут rel по умолчанию равен "noopener noreferrer". */
  rel?: React.AnchorHTMLAttributes<HTMLAnchorElement>['rel'];

  /** Заменяет корневой элемент, на компонент переданный в проп.
   * По умолчанию корневой элемент рендерится как `button`. <br />Если передан `href`, то вместо `button` рендерится `a`. */
  component?: React.ComponentType<any>;

  /** Запрещает выделение и выбор данного пункта меню. */
  isNotSelectable?: boolean;

  /** Устанавливает стиль для отображения в мобильной версии. */
  isMobile?: boolean;
  /** @ignore */
  scrollIntoView?: boolean;

  /**`HTML`-событие `onclick`. */
  onClick?: (event: React.SyntheticEvent<HTMLElement>) => void;

  /**`HTML`-событие `onmouseenter`. */
  onMouseEnter?: React.MouseEventHandler;

  /**`HTML`-событие `onmouseleave`. */
  onMouseLeave?: React.MouseEventHandler;
}

export const MenuItemDataTids = {
  root: 'MenuItem__root',
  content: 'MenuItem__content',
  comment: 'MenuItem__comment',
} as const;

/**
 * Пункт меню `MenuItem` — интерактивный элемент выполнения действий или навигации.
 */
@withRenderEnvironment
@withSize
@rootNode
export class MenuItem extends React.Component<MenuItemProps> {
  public static __KONTUR_REACT_UI__ = 'MenuItem';
  public static displayName = 'MenuItem';
  public static __MENU_ITEM__ = true;

  public state = {
    iconOffsetTop: 0,
    highlighted: false,
  };

  private uniqueId = MenuItemDataTids.root + '__' + getRandomID();

  public getId = (): string => {
    return this.props.id || this.uniqueId;
  };

  private size!: SizeProp;
  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private featureFlags!: ReactUIFeatureFlags;
  private mouseEntered = false;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private rootRef: Nullable<HTMLElement> = null;
  private contentRef = React.createRef<HTMLElement>();
  static contextType = MenuContext;

  public context!: MenuContextType;

  public render(): React.JSX.Element {
    this.styles = getStyles(this.emotion);

    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => {
          this.featureFlags = getFullReactUIFlagsContext(flags);
          return (
            <ThemeContext.Consumer>
              {(theme) => {
                this.theme = theme;
                return this.renderMain();
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  public componentDidMount() {
    if (this.props.scrollIntoView && this.isHtmlElement(this.rootRef)) {
      scrollYCenterIntoNearestScrollable(this.rootRef);
    }
    if (this.isHtmlElement(this.rootRef)) {
      const computedStyle = this.rootRef.ownerDocument?.defaultView?.getComputedStyle(this.rootRef);
      this.setState({
        iconOffsetTop: computedStyle?.getPropertyValue('padding-top') ?? '',
      });
    }
    if (this.contentRef.current && !this.props.isNotSelectable) {
      this.context.navigation?.add(this.contentRef.current, this);
    }
    if (this.props.icon) {
      this.context.setEnableIconPadding?.(true);
    }
  }

  public componentWillUnmount() {
    if (this.contentRef.current) {
      !this.props.isNotSelectable && this.context.navigation?.remove(this.contentRef.current);
      this.context.setEnableIconPadding?.(this.hasIconAmongItems());
    }
  }

  public componentDidUpdate(prevProps: Readonly<MenuItemProps>) {
    if (prevProps.icon !== this.props.icon) {
      this.context.setEnableIconPadding?.(!!this.props.icon || this.hasIconAmongItems());
    }
    if (this.contentRef.current && prevProps.isNotSelectable !== this.props.isNotSelectable) {
      if (this.props.isNotSelectable) {
        this.unhighlight();
        this.context.navigation?.remove(this.contentRef.current);
      } else {
        this.context.navigation?.add(this.contentRef.current, this);
      }
    }
  }

  public highlight = (): void => {
    this.setState({ highlighted: true });
  };

  public unhighlight = (): void => {
    this.setState({ highlighted: false });
  };

  public select = (event: React.SyntheticEvent<HTMLElement>): void => {
    this.handleClick(event as React.MouseEvent<HTMLElement>);
  };

  public isEnabled = (): boolean => {
    return !this.props.disabled;
  };

  public navigate = (): void => {
    if (!this.props.href) {
      return;
    }
    if (this.props.target) {
      this.globalObject.open?.(this.props.href, this.props.target);
    } else if (this.globalObject.location) {
      this.globalObject.location.href = this.props.href;
    }
  };

  private getRootMobileSizeClassName(): string {
    const themeGTE6_1 = isThemeGTE(this.theme, '6.1');
    if (!themeGTE6_1) {
      return this.styles.rootMobile(this.theme);
    }
    switch (this.props.size) {
      case 'large':
        return this.styles.rootMobileLarge(this.theme);
      case 'medium':
        return this.styles.rootMobileMedium(this.theme);
      case 'small':
      default:
        return this.styles.rootMobileSmall(this.theme);
    }
  }

  private getRootSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.rootLarge(this.theme);
      case 'medium':
        return this.styles.rootMedium(this.theme);
      case 'small':
      default:
        return this.styles.rootSmall(this.theme);
    }
  }

  private getIconSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.iconLarge(this.theme);
      case 'medium':
        return this.styles.iconMedium(this.theme);
      case 'small':
      default:
        return this.styles.iconSmall(this.theme);
    }
  }

  private getWithIconSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.withIconLarge(this.theme);
      case 'medium':
        return this.styles.withIconMedium(this.theme);
      case 'small':
      default:
        return this.styles.withIconSmall(this.theme);
    }
  }

  private renderMain = () => {
    const {
      comment,
      icon,
      loose,
      state,
      size: sizeProp,
      _enableIconPadding,
      component,
      onMouseEnter,
      onMouseLeave,
      isMobile,
      href,
      disabled,
      scrollIntoView,
      rel = href && isExternalLink(href, this.globalObject) ? 'noopener noreferrer' : this.props.rel,
      isNotSelectable,
      children,
      className: unusedClasses,
      style,
      'data-tid': dataTid,
      role,
      id,
      'aria-selected': ariaSelectedProp,
      'aria-disabled': ariaDisabledProp,
      ...rest
    } = this.props;

    let iconElement = null;
    if (icon) {
      iconElement = (
        <div
          style={{ top: this.state.iconOffsetTop }}
          className={this.cx({
            [this.styles.icon()]: true,
            [this.getIconSizeClassName()]: true,
          })}
        >
          {icon}
        </div>
      );
    }

    const className = this.cx({
      [this.styles.root(this.theme)]: true,
      [this.getRootSizeClassName()]: true,
      [this.getRootMobileSizeClassName()]: isMobile,
      [this.styles.loose()]: !!loose,
      [this.styles.hover(this.theme)]: this.isHover,
      [this.styles.selected(this.theme)]: this.isSelected,
      [this.getWithIconSizeClassName()]: Boolean(iconElement) || !!_enableIconPadding || this.context.enableIconPadding,
      [this.styles.nonSelectable()]: !!isNotSelectable,
      [this.styles.disabled(this.theme)]: !!disabled,
    });

    let content = children;
    if (isFunction(children)) {
      content = children(this.activeState);
    }

    const Component = this.getComponent();
    const a11yEnabled = this.featureFlags?.enableDropdownsA11y;
    let resolvedRole = role;
    if (!resolvedRole && a11yEnabled) {
      resolvedRole = this.context.isMenuRole ? 'menuitem' : 'option';
    }

    let ariaSelected = ariaSelectedProp;
    let ariaDisabled = ariaDisabledProp;
    if (a11yEnabled) {
      ariaSelected = resolvedRole === 'option' ? (ariaSelectedProp ?? state === 'selected') : undefined;
      ariaDisabled = ariaDisabledProp ?? (disabled || undefined);
    }

    return (
      <CommonWrapper
        rootNodeRef={this.setRootNode}
        {...getVisualStateDataAttributes({
          hover: this.isHover,
          selected: this.isSelected,
        })}
        {...this.props}
      >
        <Component
          ref={this.setRootRef}
          data-tid={MenuItemDataTids.root}
          {...rest}
          id={a11yEnabled ? this.getId() : id}
          role={resolvedRole}
          aria-selected={ariaSelected}
          disabled={disabled}
          aria-disabled={ariaDisabled}
          state={this.activeState}
          onMouseOver={this.handleMouseEnterFix}
          onMouseLeave={this.handleMouseLeave}
          onClick={this.handleClick}
          className={className}
          href={href}
          rel={href ? rel : undefined}
          tabIndex={-1}
        >
          {iconElement}
          <span
            className={this.cx({
              [this.styles.mobileContentWithIcon()]: isMobile && isNonNullable(icon),
            })}
            ref={this.contentRef}
            data-tid={MenuItemDataTids.content}
          >
            {typeof content === 'function' ? content() : content}
          </span>
          {comment && (
            <div
              data-tid={MenuItemDataTids.comment}
              className={this.cx({
                [this.styles.comment(this.theme)]: true,
                [this.styles.commentHover(this.theme)]: this.isHover,
                [this.styles.commentDisabled(this.theme)]: !!disabled,
              })}
            >
              {comment}
            </div>
          )}
        </Component>
      </CommonWrapper>
    );
  };

  private get activeState() {
    if (this.isSelected) {
      return 'selected';
    }
    if (this.state.highlighted) {
      return 'hover';
    }
    return this.props.state;
  }

  private get isHover(): boolean {
    return !this.isSelected && (this.state.highlighted || this.props.state === 'hover') && !this.props.disabled;
  }

  private get isSelected(): boolean {
    return this.props.state === 'selected' && !this.props.disabled;
  }

  // https://github.com/facebook/react/issues/10109
  // Mouseenter event not triggered when cursor moves from disabled button
  private handleMouseEnterFix = (e: React.MouseEvent<HTMLElement>) => {
    if (!this.mouseEntered) {
      this.mouseEntered = true;
      this.props.onMouseEnter?.(e);
      !this.props.isNotSelectable && this.context.navigation?.highlight(this);
    }
  };

  private handleMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    this.mouseEntered = false;
    this.props.onMouseLeave?.(e);
    !this.props.isNotSelectable && this.context.navigation?.unhighlight();
  };

  private handleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (this.props.disabled || this.props.isNotSelectable) {
      e.preventDefault();
      return;
    }
    this.props.onClick?.(e);
    this.context.onItemClick?.(e);
  };

  private setRootRef = (element: HTMLElement | null) => {
    this.rootRef = this.isHtmlElement(element) ? element : null;
  };

  private getComponent = () => {
    const { disabled, component, href } = this.props;

    if (component) {
      return component;
    }

    if (disabled) {
      return 'button';
    }

    if (href) {
      return 'a';
    }

    return 'button';
  };

  private hasIconAmongItems = () => {
    return Boolean(this.context.navigation?.items.some((item) => item.props.icon));
  };

  private isHtmlElement = (element: Nullable<unknown>): element is HTMLElement => {
    if (!element || !isBrowser(this.globalObject)) {
      return false;
    }

    const HTMLElementCtor = this.globalObject.HTMLElement;
    return Boolean(HTMLElementCtor && element instanceof HTMLElementCtor);
  };
}

export const isMenuItem = isReactUIComponent('MenuItem');
