import type { Emotion } from '@emotion/css/create-instance';
import type { HTMLAttributes, JSX } from 'react';
import React from 'react';
import warning from 'warning';

import type { CommonProps, CommonWrapperRestProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { isSafari } from '../../lib/client.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { KeyListener } from '../../lib/events/keyListener.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme, ThemeIn } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../lib/theming/ThemeFactory.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { ButtonLinkAllowedValues } from '../../lib/types/button-link.js';
import type { PolymorphicPropsWithoutRef } from '../../lib/types/polymorphic-component.js';
import type { SizeProp } from '../../lib/types/props.js';
import { Link } from '../Link/index.js';
import { getActiveStyles, getStyles, globalClasses } from './Button.styles.js';
import { useButtonArrow as getButtonArrow } from './ButtonArrow.js';
import { ButtonIcon } from './ButtonIcon.js';
import type { ButtonIconProps } from './ButtonIcon.js';
import { getInnerLinkTheme } from './getInnerLinkTheme.js';
import { getSizedButtonIcon } from './helpers/getSizedButtonIcon.js';
import { LoadingButtonIcon } from './LoadingButtonIcon.js';

export type ButtonType = 'button' | 'submit' | 'reset';
export type ButtonUse =
  | 'default'
  | 'outline'
  | 'fill'
  | 'text'
  | 'accent'
  | 'danger'
  | 'success'
  | 'pay'
  /** @deprecated Используйте компонент <Link component="button" /> */
  | 'link'
  /** @deprecated Используйте use="outline" */
  | 'backless'
  /** @deprecated Используйте use="accent" */
  | 'primary';

export interface ButtonInnerProps extends CommonProps {
  /** @ignore */
  _noPadding?: boolean;

  /** @ignore */
  _noRightPadding?: boolean;

  /**
   * @ignore
   * @deprecated Проп будет удален вместе с use="default" в 7.0
   */
  _noWarningForUseDefault?: boolean;

  /** @ignore */
  _noWarningForDeprecatedUse?: boolean;

  /** Применяет к кнопке стили псевдокласса `:active`. */
  active?: boolean;

  /** Выравнивание текста в кнопке. */
  align?: React.CSSProperties['textAlign'];

  /** Преобразует обычную кнопку в кнопку со стрелкой. */
  arrow?: boolean | 'left';

  /** Устанавливает фокус на кнопке после окончания загрузки страницы.*/
  autoFocus?: boolean;

  /** Убирает обводку у кнопки.
   *
   * **Не рекомендуем использовать, противоречит дизайн-требованиям.
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0.
   *
   * Альтернативный вариант использования — use="fill" или переменную темы `btnBorderWidth` */
  borderless?: boolean;

  /**
   * @ignore
   * @deprecated Состояние выбранного пункта Switcher. В темах 6.8+ Switcher не использует Button. Проп будет удален в 7.0.
   */
  checked?: boolean;

  /** @ignore */
  children?: React.ReactNode;

  /** @ignore */
  corners?: React.CSSProperties;

  /** Блокирует кнопку и перекрашивает в серый. */
  disabled?: boolean;

  /**
   * @ignore
   * @deprecated Нужен Switcher, чтобы фокус оставался на скрытом поле. В темах 6.8+ не используется. Проп будет удален в 7.0.
   */
  disableFocus?: boolean;

  /** Переводит кнопку в состояние валидации "Ошибка".
   *
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0. */
  error?: boolean;

  /** Добавляет иконку слева от текста кнопки. */
  icon?: React.ReactElement;

  /** Добавляет иконку справа от текста кнопки. */
  rightIcon?: React.ReactElement;

  /** Переводит кнопку в состояние загрузки. */
  loading?: boolean;

  /** Сужает кнопку.
   *
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0.
   *
   * Альтернативный вариант использования — через переменные темы `btnPaddingXSmall`, `btnPaddingXMedium`, `btnPaddingXLarge` */
  narrow?: boolean;

  /** Размер кнопки. */
  size?: SizeProp;

  /** HTML-атрибут `type`. */
  type?: ButtonType;

  /** HTML-атрибут `title`. */
  title?: string;

  /** Стиль кнопки.
   * - accent — кнопка основного действия
   * - outline — кнопка второстепенного действия с границами без фона
   * - fill — кнопка второстепенного действия с фоном без границ
   * - text — кнопка второстепенного действия без фона и обводки
   * - danger — кнопка деструктивного действия
   * - success — кнопка позитивного действия
   * - pay — кнопка, связанная с оплатой
   *
   * ⚠️ Deprecated-стили, будут удалены в 7.0:
   * - use="primary" → use="accent"
   * - use="backless" → use="outline"
   * - use="link" → `<Link component="button">`
   * - use="default" → use="outline" или use="fill"
   */
  use?: ButtonUse;

  /** @ignore */
  visuallyFocused?: boolean;

  /** Переводит кнопку в состояние валидации "Предупреждение".
   * @deprecated Состояние не соответствует Контур.Гайдам, проп будет удален в 7.0. */
  warning?: boolean;

  /** Ширина кнопки. */
  width?: number | string;

  /** Объект с переменными темы. */
  theme?: ThemeIn;
}

export const BUTTON_DEFAULT_COMPONENT = 'button';

export type ButtonProps<C extends ButtonLinkAllowedValues = typeof BUTTON_DEFAULT_COMPONENT> =
  PolymorphicPropsWithoutRef<ButtonInnerProps, C>;

export interface ButtonState {
  focusedByTab: boolean;
}

export const ButtonDataTids = {
  rootElement: 'Button__rootElement',
  root: 'Button__root',
  spinner: 'Button__spinner',
} as const;

type DefaultProps = Required<Pick<ButtonProps<ButtonLinkAllowedValues>, 'type' | 'component'>>;

const SpanComponent: React.FunctionComponent<HTMLAttributes<HTMLSpanElement>> = ({ children, ...rest }) => {
  return <span {...rest}>{children}</span>;
};

/** Кнопка запускает действие, сценарий или позволяет перейти на другую страницу. */
@withRenderEnvironment
@withSize
@rootNode
export class Button<C extends ButtonLinkAllowedValues = typeof BUTTON_DEFAULT_COMPONENT> extends React.Component<
  ButtonProps<C>,
  ButtonState
> {
  public static __KONTUR_REACT_UI__ = 'Button';
  public static displayName = 'Button';
  public static __BUTTON__ = true;

  public static defaultProps: DefaultProps = {
    // By default, the type attribute is 'submit'. IE8 will fire a click event
    // on this button if somewhere on the page user presses Enter while some
    // input is focused. So we set type to 'button' by default.
    type: 'button',
    component: BUTTON_DEFAULT_COMPONENT,
  };

  private getProps = createPropsGetter(Button.defaultProps);

  public state = {
    focusedByTab: false,
  };

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private activeStyles!: ReturnType<typeof getActiveStyles>;
  private theme!: Theme;
  private node: HTMLElement | null = null;
  private size!: SizeProp;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private keyListener!: KeyListener;

  public componentDidMount() {
    this.keyListener = new KeyListener(this.globalObject);
    if (this.props.autoFocus) {
      this.keyListener.isTabPressed = true;
      this.focus();
    }
    warning(
      this.props._noWarningForDeprecatedUse || this.props.use !== 'link',
      '[Button]: `use="link"` has been deprecated. Please, use `<Link component="button" />` instead.',
    );
    warning(
      this.props._noWarningForDeprecatedUse || this.props.use !== 'primary',
      '[Button]: `use="primary"` has been deprecated. Please, use `use="accent"` instead.',
    );
    warning(
      this.props._noWarningForDeprecatedUse || this.props.use !== 'backless',
      '[Button]: `use="backless"` has been deprecated. Please, use `use="outline"` instead.',
    );
    if (!this.props._noWarningForUseDefault) {
      warning(
        this.props.use !== 'default',
        '[Button]: `use="default"` has been deprecated. Please, use `use="outline"` or `use="fill"` instead.',
      );
    }
  }

  public static getDerivedStateFromProps(props: ButtonProps) {
    if (props.loading || props.disabled) {
      return { focusedByTab: false };
    }
    return null;
  }

  /** Программно устанавливает фокус на кнопке. Появляется фокусная рамка, элемент получает клавиатурные события и воспринимается как текущий элемент для чтения скринридерами.
   * @public
   */
  public focus(): void {
    this.node?.focus();
  }

  /** Программно снимает фокус с кнопки.
   * @public
   */
  public blur(): void {
    this.node?.blur();
  }

  public render(): JSX.Element {
    this.styles = getStyles(this.emotion);
    this.activeStyles = getActiveStyles(this.emotion);

    return (
      <ThemeContext.Consumer>
        {(theme) => {
          this.theme = this.props.theme ? ThemeFactory.create(this.props.theme as Theme, theme) : theme;
          return (
            <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
              {this.renderMain}
            </CommonWrapper>
          );
        }}
      </ThemeContext.Consumer>
    );
  }

  private getTabIndex({
    disableFocus,
    disabled,
    tabIndex = 0,
  }: Pick<ButtonProps, 'disableFocus' | 'disabled' | 'tabIndex'>) {
    if (disableFocus || disabled) {
      return -1;
    }

    return tabIndex;
  }

  private renderMain = (props: CommonWrapperRestProps<ButtonProps>) => {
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
      _noWarningForDeprecatedUse,
      visuallyFocused,
      align,
      disableFocus,
      width,
      tabIndex,
      component: _component,
      use: useProp,
      theme,
      ...rest
    } = props;
    const {
      use = isThemeGTE(this.theme, '6.1') ? 'outline' : 'default',
      component,
      children,
      'aria-disabled': ariaDisabled,
    } = this.getProps();

    const hasChildren = typeof children === 'number' || Boolean(children);
    const sizeClass = this.getSizeClassName(hasChildren);

    const isFocused = this.state.focusedByTab || visuallyFocused;
    const isLink = use === 'link';

    const [rootClassNameWithArrow, arrowNode] = getButtonArrow(
      { ...this.props, isFocused: Boolean(isFocused), size: this.size },
      this.theme,
      this.styles,
      this.cx,
    );
    const isUseStateWithoutOutlineInDisabledState = !['default', 'backless', 'outline'].includes(use);

    const isAriaDisabled = ariaDisabled === true || ariaDisabled === 'true';
    const nonInteractive = disabled || loading;
    const { style, styleActive } = this.getUseStyle(use);

    const rootClassName = this.cx(
      this.styles.root(this.theme),
      style,
      sizeClass,
      narrow && this.styles.narrow(),
      _noPadding && this.styles.noPadding(),
      _noRightPadding && this.styles.noRightPadding(),
      rootClassNameWithArrow,
      ...(nonInteractive || isAriaDisabled
        ? [
            this.styles.disabled(this.theme),
            isUseStateWithoutOutlineInDisabledState && this.styles.disabledWithoutOutline(this.theme),
            checked && this.styles.checkedDisabled(this.theme),
            borderless && this.styles.borderless(),
            (use === 'backless' || use === 'outline') && this.styles.backlessDisabled(this.theme),
            use === 'text' && this.styles.textDisabled(),
            globalClasses.disabled,
          ]
        : [
            active && !checked && styleActive,
            isFocused && this.styles.focus(this.theme),
            checked && this.styles.checked(this.theme),
            checked && isFocused && this.styles.checkedFocused(this.theme),
            borderless && !checked && !isFocused && this.styles.borderless(),
          ]),
    );

    const rootProps = {
      ...rest,
      className: rootClassName,
      style: {
        textAlign: align,
        ...corners,
      },
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      tabIndex: this.getTabIndex({ disableFocus, disabled: nonInteractive, tabIndex }),
    };

    const wrapProps = {
      className: this.cx(globalClasses.root, {
        [this.styles.wrap(this.theme)]: true,
        [this.getSizeWrapClassName()]: true,
      }),
      style: {
        width,
      },
    };

    const buttonOnlyProps = component === 'button' ? { disabled: nonInteractive } : {};

    const innerShadowNode = null;

    let outlineNode = null;
    if ((!isFocused || isLink) && !nonInteractive) {
      outlineNode = (
        <div
          className={this.cx(this.styles.outlineDefault(), {
            [this.styles.outlineWarning(this.theme)]: warning,
            [this.styles.outlineError(this.theme)]: error,
            [this.styles.outlineLink()]: isLink,
            [this.styles.outlineLinkWarning(this.theme)]: isLink && warning,
            [this.styles.outlineLinkError(this.theme)]: isLink && error,
          })}
        />
      );
    }

    const iconProps: Omit<ButtonIconProps, 'position'> = {
      theme: this.theme,
      use,
      size: this.size,
      hasChildren,
      hasBothIcons: !!icon && !!rightIcon,
      loading: loading || false,
    };
    const leftIconNode = icon && <ButtonIcon {...iconProps} position="left" icon={icon} />;
    const rightIconNode = rightIcon && <ButtonIcon {...iconProps} position="right" icon={rightIcon} />;

    // Force disable all props and features, that cannot be use with Link
    if (isLink) {
      rootProps.className = this.cx({
        [this.styles.root(this.theme)]: true,
        [sizeClass]: true,
        [this.styles.link(this.theme)]: true,
        [this.styles.linkLineHeight()]: !isSafari,
        [this.styles.linkLineHeightSafariFallback()]: isSafari,
        [this.styles.linkFocus(this.theme)]: isFocused,
        [this.styles.linkDisabled(this.theme)]: nonInteractive,
      });
      Object.assign(wrapProps, {
        className: this.cx(this.styles.wrap(this.theme), this.styles.wrapLink()),
        style: { width: wrapProps.style.width },
      });

      rootProps.style.textAlign = undefined;
    }

    const hasLoadingNode = loading && !icon && !rightIcon;
    const loadingNode = hasLoadingNode && <LoadingButtonIcon size={this.size} />;
    const hasTextPadding = hasChildren && !isLink && isThemeGTE(this.theme, '6.8');

    let captionNode = (
      <div
        className={this.cx(this.styles.caption(), globalClasses.caption, {
          [this.styles.captionLink()]: isLink,
          [this.styles.captionDisabled()]: !checked && disabled,
        })}
      >
        {loadingNode}
        {leftIconNode}
        <span
          className={this.cx(globalClasses.text, {
            [this.styles.textSpacingSmall6_6(this.theme)]: hasTextPadding && this.size === 'small',
            [this.styles.textSpacingMedium6_6(this.theme)]: hasTextPadding && this.size === 'medium',
            [this.styles.textSpacingLarge6_6(this.theme)]: hasTextPadding && this.size === 'large',
            [this.styles.textNoLeftPadding6_6()]: hasTextPadding && !leftIconNode && (narrow || _noPadding),
            [this.styles.textNoRightPadding6_6()]:
              hasTextPadding && !rightIconNode && (narrow || _noPadding || _noRightPadding),
            [this.styles.visibilityHidden()]: hasLoadingNode,
          })}
        >
          {children}
        </span>
        {rightIconNode}
      </div>
    );
    if (isLink && !loading) {
      captionNode = (
        <ThemeContext.Provider value={getInnerLinkTheme(this.theme)}>
          {
            <Link<typeof SpanComponent>
              focused={isFocused}
              disabled={disabled}
              icon={this.renderIcon2022(icon)}
              rightIcon={this.renderIcon2022(rightIcon)}
              tabIndex={-1}
              component={SpanComponent}
            >
              {children}
            </Link>
          }
        </ThemeContext.Provider>
      );
    }

    const Root: React.ElementType = component;

    return (
      <span {...wrapProps} data-tid={ButtonDataTids.root}>
        <Root data-tid={ButtonDataTids.rootElement} ref={this._ref} {...rootProps} {...buttonOnlyProps}>
          {innerShadowNode}
          {outlineNode}
          {arrowNode}
          {captionNode}
        </Root>
      </span>
    );
  };

  private renderIcon2022(icon: React.ReactElement | undefined) {
    return getSizedButtonIcon(icon, this.size, this.theme);
  }

  private getUseStyle(use: ButtonUse) {
    let style;
    let styleActive;
    const { styles, activeStyles } = this;

    switch (use) {
      case 'primary':
      case 'accent':
        style = styles.accent(this.theme);
        styleActive = activeStyles.accent(this.theme);
        break;
      case 'backless':
      case 'outline':
        style = styles.outline(this.theme);
        styleActive = activeStyles.outline(this.theme);
        break;
      case 'fill':
        style = styles.fill(this.theme);
        styleActive = activeStyles.fill(this.theme);
        break;
      case 'success':
        style = styles.success(this.theme);
        styleActive = activeStyles.success(this.theme);
        break;
      case 'danger':
        style = styles.danger(this.theme);
        styleActive = activeStyles.danger(this.theme);
        break;
      case 'pay':
        style = styles.pay(this.theme);
        styleActive = activeStyles.pay(this.theme);
        break;
      case 'text':
        style = styles.text(this.theme);
        styleActive = activeStyles.text(this.theme);
        break;
      default:
        style = styles.default(this.theme);
        styleActive = activeStyles.default(this.theme);
    }

    return { style, styleActive };
  }

  private getSizeClassName(hasChildren: boolean) {
    const { icon, rightIcon, use } = this.getProps();
    const isIconOnlyWithoutText = (!!icon || !!rightIcon) && !hasChildren;
    const themeGTE6_6 = isThemeGTE(this.theme, '6.8');
    const hasTextPadding = hasChildren && use !== 'link' && themeGTE6_6;

    switch (this.size) {
      case 'large': {
        const commonClasses = {
          [this.styles.sizeLargeWithIcon(this.theme)]: !!icon,
          [this.styles.sizeLargeWithIcon6_6(this.theme)]: !!icon && themeGTE6_6,
          [this.styles.sizeLargeWithRightIcon(this.theme)]: !!rightIcon,
          [this.styles.sizeLargeWithRightIcon6_6(this.theme)]: !!rightIcon && themeGTE6_6,
          [this.styles.sizeLargeWithIconOnly6_6(this.theme)]: isIconOnlyWithoutText && themeGTE6_6,
          [this.styles.sizeLargeWithIconWithoutText(this.theme)]: isIconOnlyWithoutText && !themeGTE6_6,
        };

        return this.cx(
          this.styles.sizeLarge(this.theme),
          hasTextPadding && this.styles.sizeLargeWithText6_6(this.theme),
          commonClasses,
        );
      }
      case 'medium': {
        const commonClasses = {
          [this.styles.sizeMediumWithIcon(this.theme)]: !!icon,
          [this.styles.sizeMediumWithIcon6_6(this.theme)]: !!icon && themeGTE6_6,
          [this.styles.sizeMediumWithRightIcon(this.theme)]: !!rightIcon,
          [this.styles.sizeMediumWithRightIcon6_6(this.theme)]: !!rightIcon && themeGTE6_6,
          [this.styles.sizeMediumWithIconOnly6_6(this.theme)]: isIconOnlyWithoutText && themeGTE6_6,
          [this.styles.sizeMediumWithIconWithoutText(this.theme)]: isIconOnlyWithoutText && !themeGTE6_6,
        };

        return this.cx(
          this.styles.sizeMedium(this.theme),
          hasTextPadding && this.styles.sizeMediumWithText6_6(this.theme),
          commonClasses,
        );
      }
      case 'small':
      default: {
        const commonClasses = {
          [this.styles.sizeSmallWithIcon(this.theme)]: !!icon,
          [this.styles.sizeSmallWithIcon6_6(this.theme)]: !!icon && themeGTE6_6,
          [this.styles.sizeSmallWithRightIcon(this.theme)]: !!rightIcon,
          [this.styles.sizeSmallWithRightIcon6_6(this.theme)]: !!rightIcon && themeGTE6_6,
          [this.styles.sizeSmallWithIconOnly6_6(this.theme)]: isIconOnlyWithoutText && themeGTE6_6,
          [this.styles.sizeSmallWithIconWithoutText(this.theme)]: isIconOnlyWithoutText && !themeGTE6_6,
        };

        return this.cx(
          this.styles.sizeSmall(this.theme),
          hasTextPadding && this.styles.sizeSmallWithText6_6(this.theme),
          commonClasses,
        );
      }
    }
  }

  private getSizeWrapClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.wrapLarge(this.theme);
      case 'medium':
        return this.styles.wrapMedium(this.theme);
      case 'small':
      default:
        return this.styles.wrapSmall(this.theme);
    }
  }

  private handleFocus = (e: React.FocusEvent) => {
    if (!this.props.disabled && !this.props.disableFocus) {
      // focus event fires before keyDown eventlistener
      // so we should check tabPressed in async way
      this.globalObject.requestAnimationFrame?.(() => {
        if (this.keyListener.isTabPressed) {
          this.setState({ focusedByTab: true });
        }
      });
      this.props.onFocus?.(e);
    }
  };

  private handleBlur = (e: React.FocusEvent) => {
    this.setState({ focusedByTab: false });
    if (!this.props.disabled && !this.props.disableFocus) {
      this.props.onBlur?.(e);
    }
  };

  private _ref = (node: HTMLElement | null) => {
    this.node = node;
  };
}
