import type { Emotion } from '@emotion/css/create-instance';
import invariant from 'invariant';
import type { AriaAttributes } from 'react';
import React from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { getVisualStateDataAttributes } from '../../internal/CommonWrapper/utils/getVisualStateDataAttributes.js';
import type { IconProps } from '../../internal/icons2022/BaseIcon.js';
import { ResizeDetector } from '../../internal/ResizeDetector/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import {
  isKeyArrow,
  isKeyArrowLeft,
  isKeyArrowUp,
  isKeyEnter,
  isKeySpace,
} from '../../lib/events/keyboard/identifiers.js';
import { KeyListener } from '../../lib/events/keyListener.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { SizeProp } from '../../lib/types/props.js';
import { isFunctionalComponent, isKonturIcon } from '../../lib/utils.js';
import type { Nullable } from '../../typings/utility-types.js';
import { getHorizontalStyles, getStyles, getVerticalStyles, globalClasses } from './Tab.styles.js';
import { TabsContext, TabsContextDefaultValue } from './TabsContext.js';
import type { TabsContextType } from './TabsContext.js';

export interface TabIndicators {
  error: boolean;
  warning: boolean;
  success: boolean;
  primary: boolean;
  disabled: boolean;
}

export const TabDataTids = {
  root: 'Tab__root',
  icon: 'Tab__icon',
} as const;

export interface TabProps<T extends string = string>
  extends Pick<AriaAttributes, 'aria-label' | 'aria-describedby'>, CommonProps {
  /** Компонент или тег для рендера корневого элемента. */
  component?: React.ComponentType<any> | string;

  /** HTML-атрибут `href`. */
  href?: string;

  /** Иконка слева от текста таба. Цвет совпадает с цветом текста. */
  icon?: React.ReactElement;

  /** Уникальный идентификатор таба. По нему компонент `<Tabs />` определяет выбранный таб. */
  id?: T;

  /**`HTML`-событие `onclick`. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;

  /** `HTML`-событие `onkeydown`. */
  onKeyDown?: (event: React.KeyboardEvent<HTMLElement>) => void;

  /** Делает таб недоступным. */
  disabled?: boolean;

  /**
   * Переводит таб в состояние ошибки.
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0.
   */
  error?: boolean;

  /**
   * Переводит таб в состояние предупреждения.
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0.
   */
  warning?: boolean;

  /**
   * Переводит таб в состояние успеха.
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0.
   */
  success?: boolean;

  /**
   * Визульное состояние главного элемента.
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0.
   */
  primary?: boolean;
}

export interface TabState {
  focusedByKeyboard: boolean;
}

type DefaultProps = Required<Pick<TabProps, 'component' | 'href'>>;

/**
 * Табы группируют контент и помогают в навигации.
 *
 */
@withRenderEnvironment
@rootNode
export class Tab<T extends string = string> extends React.Component<TabProps<T>, TabState> {
  public static __KONTUR_REACT_UI__ = 'Tab';
  public static displayName = 'Tab';

  public static contextType = TabsContext;
  public context: TabsContextType = this.context;

  public static defaultProps: DefaultProps = {
    component: 'a',
    href: '',
  };

  private getProps = createPropsGetter(Tab.defaultProps);

  public state: TabState = {
    focusedByKeyboard: false,
  };

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private horizontalStyles!: ReturnType<typeof getHorizontalStyles>;
  private verticalStyles!: ReturnType<typeof getVerticalStyles>;
  private theme!: Theme;
  private tabComponent: Nullable<React.ReactElement<Tab<T>>> = null;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private keyListener!: KeyListener;
  private featureFlags!: ReactUIFeatureFlags;

  constructor(props: TabProps<T>) {
    super(props);
    invariant(this.context !== TabsContextDefaultValue, 'Tab should be placed inside Tabs component');
  }

  public componentDidMount() {
    this.keyListener = new KeyListener(this.globalObject);
    const id = this.getId();
    if (typeof id === 'string') {
      this.context.addTab(id, this.getTabInstance);
    }
  }

  public componentDidUpdate() {
    if (this.context.activeTab === this.props.id) {
      this.context.notifyUpdate();
    }
  }

  public componentWillUnmount() {
    const id = this.getId();
    if (typeof id === 'string') {
      this.context.removeTab(id);
    }
  }

  public render(): React.JSX.Element {
    this.styles = getStyles(this.emotion);
    this.horizontalStyles = getHorizontalStyles(this.emotion);
    this.verticalStyles = getVerticalStyles(this.emotion);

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

  public getIndicators(): TabIndicators {
    return {
      error: Boolean(this.props.error),
      warning: Boolean(this.props.warning),
      success: Boolean(this.props.success),
      primary: Boolean(this.props.primary),
      disabled: Boolean(this.props.disabled),
    };
  }

  public getUnderlyingNode(): Nullable<React.ReactElement<Tab<T>>> {
    return this.tabComponent;
  }

  private renderMain() {
    const {
      children,
      disabled,
      error,
      warning,
      success,
      primary,
      icon,
      'aria-describedby': ariaDescribedby,
      'aria-label': ariaLabel,
    } = this.props;
    const { component: Component, href } = this.getProps();

    let isActive = false;
    let isVertical = false;

    const id = this.getId();
    if (typeof id === 'string') {
      isActive = this.context.activeTab === this.getId();
      isVertical = this.context.vertical;
    }
    const orientationStyles = isVertical ? this.verticalStyles : this.horizontalStyles;
    const tabIndex =
      disabled || (this.featureFlags.tabsFocusOnlyActiveTab && this.context.activeTab && !isActive) ? -1 : 0;

    return (
      <CommonWrapper
        rootNodeRef={this.setRootNode}
        {...getVisualStateDataAttributes({ active: isActive, disabled })}
        {...this.props}
      >
        <Component
          data-tid={TabDataTids.root}
          className={this.cx({
            [this.styles.rootSmall(this.theme)]: this.context.size === 'small',
            [this.styles.rootMedium(this.theme)]: this.context.size === 'medium',
            [this.styles.rootLarge(this.theme)]: this.context.size === 'large',
            [this.styles.verticalSmall(this.theme)]: !!isVertical && this.context.size === 'small',
            [this.styles.verticalMedium(this.theme)]: !!isVertical && this.context.size === 'medium',
            [this.styles.verticalLarge(this.theme)]: !!isVertical && this.context.size === 'large',
            [orientationStyles.primary(this.theme)]: !!primary,
            [orientationStyles.success(this.theme)]: !!success,
            [orientationStyles.warning(this.theme)]: !!warning,
            [orientationStyles.error(this.theme)]: !!error,
            [this.styles.active(this.theme)]: !!isActive && !disabled,
            [orientationStyles.active(this.theme)]: !!isActive,
            [this.styles.disabled(this.theme)]: !!disabled,
            [orientationStyles.disabled()]: !!disabled,
          })}
          onBlur={this.handleBlur}
          onClick={this.switchTab}
          onFocus={this.handleFocus}
          onKeyDown={this.handleKeyDown}
          aria-disabled={disabled || undefined}
          tabIndex={tabIndex}
          ref={isFunctionalComponent(Component) ? null : this.refTabComponent}
          href={href}
          aria-describedby={ariaDescribedby}
          aria-label={ariaLabel}
        >
          {icon && (
            <span
              data-tid={TabDataTids.icon}
              className={this.cx({
                [this.styles.iconSmall(this.theme)]: this.context.size === 'small',
                [this.styles.iconMedium(this.theme)]: this.context.size === 'medium',
                [this.styles.iconLarge(this.theme)]: this.context.size === 'large',
              })}
            >
              {this.renderIcon(icon)}
            </span>
          )}
          <ResizeDetector onResize={this.context.notifyUpdate} useResizeObserver={false}>
            {children}
          </ResizeDetector>
          {this.state.focusedByKeyboard && (
            <div
              className={this.cx(globalClasses.focus, {
                [this.styles.focusSmall(this.theme)]: this.context.size === 'small',
                [this.styles.focusMedium(this.theme)]: this.context.size === 'medium',
                [this.styles.focusLarge(this.theme)]: this.context.size === 'large',
              })}
            />
          )}
        </Component>
      </CommonWrapper>
    );
  }

  private renderIcon(icon: React.ReactElement) {
    if (isKonturIcon(icon)) {
      const sizes: Record<SizeProp, number> = {
        small: parseInt(this.theme.tabIconSizeSmall, 10),
        medium: parseInt(this.theme.tabIconSizeMedium, 10),
        large: parseInt(this.theme.tabIconSizeLarge, 10),
      };
      const iconProps = icon.props as IconProps;
      return React.cloneElement(icon, { size: iconProps.size ?? sizes[this.context.size] } as IconProps);
    }

    return icon;
  }

  private getId = () => this.props.id || this.getProps().href;

  private refTabComponent = (instance: React.ReactElement<any>) => {
    this.tabComponent = instance;
  };

  private getTabInstance = () => this;

  private switchTab = (event: React.MouseEvent<HTMLElement>) => {
    if (this.props.disabled) {
      event.preventDefault();
      return;
    }
    const { href, component } = this.getProps();

    const id = this.props.id || href;
    if (this.props.onClick) {
      this.props.onClick(event);
      if (event.defaultPrevented) {
        return;
      }
    }
    if (typeof id === 'string') {
      this.context.switchTab(id);
    }
    if (component === 'a' && !href) {
      event.preventDefault();
    }
  };

  private handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (this.props.disabled) {
      return;
    }

    if (this.props.onKeyDown) {
      this.props.onKeyDown(e);
      if (e.defaultPrevented) {
        return;
      }
    }

    if (this.featureFlags.tabsFocusOnlyActiveTab && (isKeySpace(e) || isKeyEnter(e))) {
      e.preventDefault();
      const node = this.getRootNode();
      if (isInstanceOf(node, this.globalObject.HTMLElement)) {
        node.click();
      }
      return;
    }

    const id = this.getId();
    if (typeof id !== 'string') {
      return;
    }
    if (!isKeyArrow(e)) {
      return;
    }
    e.preventDefault();
    const delta = isKeyArrowLeft(e) || isKeyArrowUp(e) ? -1 : 1;
    this.context.shiftFocus(id, delta);
  };

  private handleFocus = () => {
    if (this.props.disabled) {
      return;
    }

    // focus event fires before keyDown eventlistener
    // so we should check focusKeyPressed in async way
    this.globalObject.requestAnimationFrame?.(() => {
      if (this.keyListener.isTabPressed || this.keyListener.isArrowPressed) {
        this.setState({ focusedByKeyboard: true });
      }
    });
  };

  private handleBlur = () => {
    if (this.props.disabled) {
      return;
    }

    this.setState({ focusedByKeyboard: false });
  };
}
