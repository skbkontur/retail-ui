import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, HTMLAttributes, JSX } from 'react';
import React from 'react';
import warning from 'warning';

import { CloseButtonIcon } from '../../internal/CloseButtonIcon/CloseButtonIcon.js';
import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import type { PopupPositionsType, PopupProps, ShortPopupPositionsType } from '../../internal/Popup/index.js';
import { Popup } from '../../internal/Popup/index.js';
import { RenderLayer } from '../../internal/RenderLayer/index.js';
import type { RenderLayerProps } from '../../internal/RenderLayer/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { isTestEnv } from '../../lib/currentEnvironment.js';
import { getTabbableElements } from '../../lib/dom/tabbableHelpers.js';
import { isKeyEscape, isKeyTab } from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject, SafeTimer } from '../../lib/globalObject.js';
import type { InstanceWithAnchorElement } from '../../lib/InstanceWithAnchorElement.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import { containsTargetOrRenderContainer } from '../../lib/listenFocusOutside.js';
import { locale } from '../../lib/locale/decorators.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../lib/theming/ThemeFactory.js';
import type { SizeProp } from '../../lib/types/props.js';
import { getRandomID, isNullable } from '../../lib/utils.js';
import type { MouseEventType } from '../../typings/event-types.js';
import type { Nullable } from '../../typings/utility-types.js';
import { ResponsiveLayout } from '../ResponsiveLayout/ResponsiveLayout.js';
import type { TooltipLocale } from './locale/index.js';
import { TooltipLocaleHelper } from './locale/index.js';
import { getStyles } from './Tooltip.styles.js';

export type TooltipTrigger =
  /** Наведение на children и на тултип */
  | 'hover'
  /** Клик на children */
  | 'click'
  /** Фокус на children */
  | 'focus'
  /** Наведение на children и на тултип и фокус на children */
  | 'hover&focus'
  /** Просто открыт */
  | 'opened'
  /** Просто закрыт */
  | 'closed'
  /** Наведение ТОЛЬКО на children, а не на тултип */
  | 'hoverAnchor'
  /** Управление через публичные функции show и hide */
  | 'manual';

export interface TooltipProps
  extends
    CommonProps,
    Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'>,
    Pick<HTMLAttributes<HTMLElement>, 'id' | 'role'> {
  /** @ignore */
  children?: React.ReactNode;

  /** Функция, возвращающая содержимое тултипа. При возврате `null` тултип не показывается. */
  render?: Nullable<() => React.ReactNode>;

  /** Размер тултипа.
   * @default small */
  size?: SizeProp;

  /** Приоритетное расположение тултипа относительно элемента. */
  pos?: ShortPopupPositionsType | PopupPositionsType;

  /** Список позиций, которые может занимать тултип. В списке обязательно должна быть позиция из пропа `pos`.
   * На мобильной раскладке доступны только позиции `top` и `bottom`. Если в списке их нет, используются стандартные. */
  allowedPositions?: PopupPositionsType[];

  /** Триггер открытия тултипа. */
  trigger?: TooltipTrigger;

  /** Показывает крестик для закрытия тултипа.
   * По умолчанию крестик показывается, если проп `trigger` не равен `hover` или `focus`. */
  closeButton?: boolean;

  /** Элемент, относительно которого позиционируется тултип. */
  anchorElement?: HTMLElement;

  /**
   * Возвращает элемент для расчёта положения тултипа.
   * Для RadioGroup и Checkbox привязывает клювик к первому видимому
   * контролу в top left и последнему в bottom left.
   * Наведение и фокус отслеживаются на исходном элементе.
   * @ignore
   */
  getPositionAnchor?: PopupProps['getPositionAnchor'];

  /**
   * Возвращает вертикальное смещение тултипа относительно исходного элемента.
   * Для RadioGroup и Checkbox совмещает базовые линии первых строк
   * сообщения и подписи: в right top / left top — первого измеряемого
   * пункта, в right bottom / left bottom — последнего.
   * @ignore
   */
  getAnchorOffsetY?: PopupProps['getAnchorOffsetY'];

  /** Отключает анимацию.
   * @default false */
  disableAnimations?: boolean;

  /** Оборачивает вложенные элементы в `<span />`.
   *
   * _Примечание_: при двух и более вложенных элементах обёртка будет добавлена автоматически. */
  useWrapper?: boolean;

  /** Задержка в миллисекундах до появления тултипа. */
  delayBeforeShow?: number;

  /** Событие нажатия на крестик. */
  onCloseClick?: React.MouseEventHandler<HTMLElement>;

  /** Событие нажатия на крестик или снаружи тултипа. */
  onCloseRequest?: (event?: Event | React.MouseEvent) => void;

  /** Событие закрытия тултипа. */
  onClose?: () => void;

  /** Событие открытия тултипа. */
  onOpen?: () => void;
}

const DEFAULT_DELAY = 100;

export interface TooltipState {
  opened: boolean;
  focused: boolean;
}

export const TooltipDataTids = {
  root: 'Tooltip__root',
  content: 'Tooltip__content',
  crossIcon: 'Tooltip__crossIcon',
} as const;

const DefaultPositions: PopupPositionsType[] = [
  'right bottom',
  'right middle',
  'right top',
  'top right',
  'top center',
  'top left',
  'left top',
  'left middle',
  'left bottom',
  'bottom left',
  'bottom center',
  'bottom right',
];

const MobilePositions: PopupPositionsType[] = [
  'top right',
  'top center',
  'top left',
  'bottom left',
  'bottom center',
  'bottom right',
];

interface TooltipSizeVariables {
  closeButtonStyle: string;
  contentStyle: string;
  borderRadius: string;
  pinSize: string;
  pinOffsetX: string;
  pinOffsetY: string;
  margin: string;
}

type DefaultProps = Required<Pick<TooltipProps, 'trigger' | 'disableAnimations' | 'useWrapper' | 'delayBeforeShow'>>;

/**
 * Подсказка, которая объясняет состояние контрола или даёт контекстную справку.
 *
 * Открывается по клику, фокусу на элемент или наведению.
 * Может содержать изображения, кнопки, ссылки и прочие интерактивные элементы.
 */
@withRenderEnvironment
@rootNode
@withSize
@locale('Tooltip', TooltipLocaleHelper)
export class Tooltip extends React.PureComponent<TooltipProps, TooltipState> implements InstanceWithAnchorElement {
  public static __KONTUR_REACT_UI__ = 'Tooltip';
  public static displayName = 'Tooltip';

  public static defaultProps: DefaultProps = {
    trigger: 'hover',
    disableAnimations: isTestEnv,
    useWrapper: false,
    delayBeforeShow: DEFAULT_DELAY,
  };

  private getProps = createPropsGetter(Tooltip.defaultProps);
  private validateProps(props: TooltipProps): void {
    warning(
      props.children || props.anchorElement,
      `[Tooltip]: you must provide either 'children' or 'anchorElement' prop for Tooltip to work properly`,
    );
  }

  public static delay = DEFAULT_DELAY;
  private static triggersWithoutCloseButton: TooltipTrigger[] = ['hover', 'hoverAnchor', 'focus', 'hover&focus'];
  private static triggersToOverrideOnMobile: TooltipTrigger[] = ['hover', 'hoverAnchor', 'focus', 'hover&focus'];

  public state: TooltipState = { opened: false, focused: false };
  private isMobileLayout = false;
  private isMobileInteraction = false;
  private globalObject!: GlobalObject;
  private featureFlags!: ReactUIFeatureFlags;
  private readonly locale!: TooltipLocale;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private size!: SizeProp;
  private sizeVariables!: TooltipSizeVariables;
  private hoverTimeout: SafeTimer;
  private clickTimeout: Nullable<number>;
  private contentElement: Nullable<HTMLElement> = null;
  private clickedOutside = true;
  private hasWarnedAboutFocusableContent = false;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  private popupRef = React.createRef<Popup>();
  private tooltipId = this.props.id || `Tooltip-${getRandomID()}`;

  public getAllowedPositions(): string[] {
    return this.props.allowedPositions ? this.props.allowedPositions : DefaultPositions;
  }

  public componentDidMount(): void {
    this.validateProps(this.getProps());
  }

  public componentDidUpdate(_prevProps: TooltipProps, prevState: TooltipState) {
    const { trigger } = this.getProps();

    this.validateProps(this.getProps());
    if (trigger === 'closed' && this.state.opened) {
      this.close();
    }

    if (!prevState.opened && this.state.opened) {
      this.globalObject.document?.addEventListener('keydown', this.handleKeyDown);
    } else if (prevState.opened && !this.state.opened) {
      this.globalObject.document?.removeEventListener('keydown', this.handleKeyDown);
    }
  }

  public componentWillUnmount() {
    this.clearHoverTimeout();
    this.clearClickTimeout();
    this.globalObject.document?.removeEventListener('keydown', this.handleKeyDown);
  }

  private handleKeyDown = (event: KeyboardEvent) => {
    if (!this.state.opened) {
      return;
    }

    if (isKeyEscape(event) && this.featureFlags?.enableDropdownsA11y) {
      event.stopPropagation();
      if (this.props.onCloseRequest) {
        this.props.onCloseRequest(event);
      }
      this.close();
      const anchor = this.getAnchorElement();
      if (isInstanceOf(anchor, this.globalObject.HTMLElement)) {
        anchor.focus();
      }
    }

    this.handleDialogTab(event);
  };

  private handleDialogTab = (event: KeyboardEvent) => {
    if (!isKeyTab(event) || this.props.role !== 'dialog' || !this.contentElement) {
      return;
    }

    const tabbables = getTabbableElements(this.contentElement);
    const activeElement = this.globalObject.document?.activeElement;
    const isOnFirst = activeElement === tabbables[0];
    const isOnLast = activeElement === tabbables[tabbables.length - 1];
    const shouldReturnFocusToAnchor = tabbables.length === 0 || (event.shiftKey ? isOnFirst : isOnLast);

    if (shouldReturnFocusToAnchor) {
      event.preventDefault();
      const anchor = this.getAnchorElement();
      if (isInstanceOf(anchor, this.globalObject.HTMLElement)) {
        const firstTabbableInAnchor = getTabbableElements(anchor)[0];
        (firstTabbableInAnchor ?? anchor).focus();
      }
    }
  };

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
                this.sizeVariables = this.getSizeVariables();
                return (
                  <ThemeContext.Provider
                    value={ThemeFactory.create(
                      {
                        popupBackground: theme.tooltipBg,
                        popupBorder: theme.tooltipBorder,
                        popupBorderRadius: this.sizeVariables.borderRadius,
                        popupPinSize: this.sizeVariables.pinSize,
                        popupPinOffsetX: this.sizeVariables.pinOffsetX,
                        popupPinOffsetY: this.sizeVariables.pinOffsetY,
                        popupMargin: this.sizeVariables.margin,
                      },
                      theme,
                    )}
                  >
                    <ResponsiveLayout customMediaQueries={{ canHover: '(hover: hover)' }}>
                      {(layout) => {
                        this.isMobileLayout = layout.isMobile;
                        this.isMobileInteraction = layout.isMobile && !layout.canHover;
                        return this.renderMain();
                      }}
                    </ResponsiveLayout>
                  </ThemeContext.Provider>
                );
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  public renderContent = (): React.JSX.Element | null => {
    const content = this.props.render ? this.props.render() : null;
    if (isNullable(content)) {
      return null;
    }

    return (
      <div
        ref={this.refContent}
        className={this.cx(this.styles.tooltipContent(this.theme), this.sizeVariables.contentStyle)}
        data-tid={TooltipDataTids.content}
      >
        {content}
        {this.renderCloseButton()}
      </div>
    );
  };

  public renderCloseButton(): React.JSX.Element | null {
    const hasCross =
      this.props.closeButton === undefined
        ? this.isMobileLayout || !Tooltip.triggersWithoutCloseButton.includes(this.getTrigger())
        : this.props.closeButton;

    if (!hasCross) {
      return null;
    }

    const isDialog = (this.props.role || 'tooltip') === 'dialog';
    const icon = (
      <CloseButtonIcon
        aria-label={this.locale.closeButtonAriaLabel}
        tabbable={this.featureFlags.enableDropdownsA11y && isDialog}
        side={parseInt(this.theme.tooltipCloseBtnSide)}
        color={this.theme.tooltipCloseBtnColor}
        colorHover={this.theme.tooltipCloseBtnHoverColor}
      />
    );

    return (
      <div
        className={this.cx(this.styles.closeButton(this.theme), this.sizeVariables.closeButtonStyle)}
        onClick={this.handleCloseButtonClick}
        data-tid={TooltipDataTids.crossIcon}
      >
        {icon}
      </div>
    );
  }

  public getAnchorElement = (): Nullable<Element> => {
    return this.popupRef.current?.anchorElement;
  };

  /**
   * Открывает тултип.
   * <p>Не работает при `trigger` = "opened" | "closed"`.</p>
   * @public
   */
  public show(): void {
    if (this.state.opened) {
      return;
    }
    const trigger = this.getTrigger();
    if (trigger === 'opened' || trigger === 'closed') {
      warning(false, `Function 'show' is not supported with trigger specified '${trigger}'`);
      return;
    }
    this.open();
  }

  /**
   * Закрывает тултип.
   * <p>Не работает при `trigger` = "opened" | "closed"`.</p>
   * @public
   */
  public hide(): void {
    const trigger = this.getTrigger();
    if (trigger === 'opened' || trigger === 'closed') {
      warning(false, `Function 'hide' is not supported with trigger specified '${trigger}'`);
      return;
    }
    this.close();
  }

  private renderMain() {
    const props = this.props;
    const content = this.renderContent();
    const { popupProps, layerProps = { active: false } } = this.getPopupAndLayerProps();
    const anchorElement = props.children || props.anchorElement;
    const popup = this.renderPopup(anchorElement, popupProps, content);

    return (
      <RenderLayer {...layerProps} getAnchorElement={this.getAnchorElement}>
        {popup}
      </RenderLayer>
    );
  }

  private renderPopup(
    anchorElement: React.ReactNode | HTMLElement,
    popupProps: Partial<PopupProps>,
    content: JSX.Element | null,
  ) {
    const { disableAnimations } = this.getProps();
    const trigger = this.getTrigger();
    const role = this.props.role || 'tooltip';
    const isDialog = role === 'dialog';
    const isOpened = popupProps.opened ?? this.state.opened;

    const anchorAttributes: React.HTMLAttributes<HTMLElement> = isDialog
      ? {
          'aria-haspopup': 'dialog',
          'aria-expanded': isOpened,
          'aria-controls': this.tooltipId,
        }
      : {
          'aria-describedby': isOpened ? this.tooltipId : undefined,
        };
    const gatedAnchorAttributes = this.featureFlags.enableDropdownsA11y ? anchorAttributes : {};
    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
        <Popup
          id={this.featureFlags.enableDropdownsA11y || this.props.id ? this.tooltipId : undefined}
          role={this.props.role || (this.featureFlags.enableDropdownsA11y ? role : undefined)}
          aria-label={this.props['aria-label']}
          aria-labelledby={this.props['aria-labelledby']}
          anchorAttributes={gatedAnchorAttributes}
          data-tid={TooltipDataTids.root}
          anchorElement={anchorElement}
          getAnchorOffsetY={this.props.getAnchorOffsetY}
          getPositionAnchor={this.props.getPositionAnchor}
          hasPin
          hasShadow
          {...(this.isMobileLayout ? {} : { maxWidth: 'none' })}
          opened={this.state.opened}
          disableAnimations={disableAnimations}
          positions={this.getPositions()}
          pos={this.getPos()}
          ignoreHover={trigger === 'hoverAnchor'}
          onOpen={this.handleOpen}
          onClose={this.props.onClose}
          tryPreserveFirstRenderedPosition
          ref={this.popupRef}
          withoutMobile
          {...popupProps}
        >
          {content}
        </Popup>
      </CommonWrapper>
    );
  }

  private getTrigger = (): TooltipTrigger => {
    const trigger = this.getProps().trigger;
    return this.isMobileInteraction && Tooltip.triggersToOverrideOnMobile.includes(trigger) ? 'click' : trigger;
  };

  private getPos = (): TooltipProps['pos'] => {
    const positions = this.getPositions();
    const pos = this.props.pos;

    if (pos && positions.some((item) => item.startsWith(pos))) {
      return pos;
    }

    return positions[0];
  };

  private getPositions = (): PopupPositionsType[] => {
    const validPositions = this.isMobileLayout ? MobilePositions : DefaultPositions;
    const allowedPositions = this.props.allowedPositions?.filter((item) => validPositions.includes(item));

    return allowedPositions?.length ? allowedPositions : validPositions;
  };

  private refContent = (node: HTMLElement | null) => {
    this.contentElement = node;
    if (node) {
      this.validateContentFocusability(node);
    }
  };

  private validateContentFocusability(node: HTMLElement): void {
    const role = this.props.role || 'tooltip';
    if (!this.featureFlags.enableDropdownsA11y || role === 'dialog' || this.hasWarnedAboutFocusableContent) {
      return;
    }

    if (getTabbableElements(node).length > 0) {
      this.hasWarnedAboutFocusableContent = true;
      warning(
        false,
        `[Tooltip]: tooltip content contains focusable elements. If the content should be focusable, ` +
          `pass the 'role="dialog"' prop to the Tooltip, e.g. <Tooltip role="dialog">.`,
      );
    }
  }

  private getPopupAndLayerProps(): {
    layerProps?: Partial<RenderLayerProps>;
    popupProps: Partial<PopupProps>;
  } {
    const props = this.props;
    const isDialog = this.props.role === 'dialog';
    const useWrapper = !!props.children && this.getProps().useWrapper;
    const trigger = this.getTrigger();

    const defaultPopupAndLayerProps: ReturnType<typeof this.getPopupAndLayerProps> = {
      popupProps: {
        onMouseEnter: this.handleMouseEnter,
        onMouseLeave: this.handleMouseLeave,
        useWrapper,
      },
    };

    switch (trigger) {
      case 'opened':
        return {
          layerProps: {
            active: true,
            onClickOutside: this.handleClickOutsideAnchor,
            onFocusOutside: isDialog ? this.handleFocusOutside : undefined,
          },
          popupProps: {
            opened: true,
            useWrapper,
          },
        };

      case 'closed':
        return {
          popupProps: {
            opened: false,
            useWrapper,
          },
        };

      case 'manual':
        return {
          popupProps: {
            useWrapper,
          },
          layerProps: isDialog
            ? {
                active: this.state.opened,
                onFocusOutside: this.handleFocusOutside,
              }
            : undefined,
        };
      case 'click':
        return {
          layerProps: {
            active: this.state.opened,
            onClickOutside: this.handleClickOutsideAnchor,
            onFocusOutside: isDialog ? this.handleFocusOutside : undefined,
          },
          popupProps: {
            onClick: this.handleClick,
            useWrapper,
          },
        };

      case 'focus':
        return {
          popupProps: {
            onFocus: this.handleFocus,
            onBlur: this.handleBlur,
            useWrapper,
          },
        };

      case 'hover&focus':
        return {
          layerProps: {
            active: this.state.opened,
            onClickOutside: this.handleClickOutsideAnchor,
            onFocusOutside: isDialog ? this.handleFocusOutside : undefined,
          },
          popupProps: {
            onFocus: this.handleFocus,
            onBlur: this.handleBlur,
            onMouseEnter: this.handleMouseEnter,
            onMouseLeave: this.handleMouseLeave,
            useWrapper,
          },
        };

      case 'hoverAnchor':
      case 'hover':
        return defaultPopupAndLayerProps;
      default:
        warning(false, `Unknown trigger specified: ${trigger}. Returning default value.`);
        return defaultPopupAndLayerProps;
    }
  }

  private open = () => this.setState({ opened: true });

  private close = () => this.setState({ opened: false });

  private handleOpen = () => {
    const trigger = this.getTrigger();

    if (this.props.role === 'dialog' && this.contentElement && (trigger === 'click' || trigger === 'manual')) {
      const [firstTabbable] = getTabbableElements(this.contentElement);
      if (firstTabbable) {
        firstTabbable.focus();
      } else {
        this.contentElement.setAttribute('tabindex', '-1');
        this.contentElement.focus();
      }
    }

    this.props.onOpen?.();
  };

  private clearHoverTimeout() {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = null;
    }
  }

  private clearClickTimeout() {
    if (this.clickTimeout) {
      this.globalObject.cancelAnimationFrame?.(this.clickTimeout);
      this.clickTimeout = null;
    }
  }

  private handleMouseEnter = (event: MouseEventType) => {
    if (this.isMobileInteraction) {
      return;
    }

    const isHoverAnchor = this.getProps().trigger === 'hoverAnchor';
    if (isHoverAnchor && event.target === this.contentElement) {
      return;
    }

    this.clearHoverTimeout();
    this.hoverTimeout = setTimeout(this.open, this.getProps().delayBeforeShow);
  };

  private handleMouseLeave = (event: MouseEventType) => {
    if (this.isMobileInteraction) {
      return;
    }

    const trigger = this.getTrigger();
    if (trigger === 'hover&focus' && this.state.focused) {
      return;
    }

    // Transitioning between the anchor and the popup, including the hover-bridge and pin, must not trigger the close timeout.
    if (
      (trigger === 'hover' || trigger === 'hover&focus') &&
      this.isRelatedTargetInsideHoverArea(event.relatedTarget)
    ) {
      return;
    }

    this.clearHoverTimeout();

    if (trigger === 'hoverAnchor') {
      this.close();
    } else {
      this.hoverTimeout = setTimeout(this.close, Tooltip.delay);
    }
  };

  private isRelatedTargetInsideHoverArea = (relatedTarget: EventTarget | null): boolean => {
    if (!relatedTarget || !isInstanceOf(relatedTarget, this.globalObject.Element)) {
      return false;
    }

    const popupNode = this.popupRef.current?.getRootNode?.() ?? null;
    if (popupNode && containsTargetOrRenderContainer(relatedTarget)(popupNode)) {
      return true;
    }

    const anchorNode = this.getAnchorElement();
    if (anchorNode && isInstanceOf(anchorNode, this.globalObject.Element)) {
      return containsTargetOrRenderContainer(relatedTarget)(anchorNode);
    }

    return relatedTarget === this.contentElement;
  };

  private handleClick = () => {
    const toggleOpenState = () => {
      if (this.isMobileInteraction && this.state.opened) {
        this.close();
        return;
      }
      this.open();
    };

    if (this.isMobileInteraction) {
      // Don't lose change event of Checkbox/RadioGroup/Toggle on mobile tap
      this.clickTimeout = this.globalObject.requestAnimationFrame?.(() => {
        this.clickTimeout = null;
        toggleOpenState();
      });
    } else {
      toggleOpenState();
    }
  };

  private handleClickOutsideAnchor = (event: Event) => {
    this.clickedOutside = this.isClickOutsideContent(event);
    if (this.clickedOutside) {
      if (this.props.onCloseRequest) {
        this.props.onCloseRequest(event);
      }
      this.close();
    }
  };

  private handleFocusOutside = (event: Event) => {
    if (this.isClickOutsideContent(event)) {
      this.props.onCloseRequest?.(event);
      this.close();
    }
  };

  private isClickOutsideContent(event: Event) {
    if (this.contentElement && isInstanceOf(event.target, this.globalObject.Element)) {
      return !containsTargetOrRenderContainer(event.target)(this.contentElement);
    }

    return true;
  }

  private handleFocus = () => {
    this.setState({ focused: true });
    this.open();
  };

  private handleBlur = () => {
    const trigger = this.getTrigger();
    if (trigger === 'hover&focus' && this.clickedOutside) {
      this.close();
    }

    if (trigger === 'focus') {
      this.close();
    }

    this.clickedOutside = true;
    this.setState({ focused: false });
  };

  private handleCloseButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();

    if (this.props.onCloseClick) {
      this.props.onCloseClick(event);
    }

    if (event.defaultPrevented) {
      return;
    }

    if (this.props.onCloseRequest) {
      this.props.onCloseRequest(event);
    }

    this.close();
  };

  private getSizeVariables = (): TooltipSizeVariables => {
    switch (this.size) {
      case 'small':
        return {
          closeButtonStyle: this.styles.closeButtonSmall(this.theme),
          contentStyle: this.styles.tooltipContentSmall(this.theme),
          borderRadius: this.theme.tooltipBorderRadiusSmall,
          pinSize: this.theme.tooltipPinSizeSmall,
          pinOffsetX: this.theme.tooltipPinOffsetXSmall,
          pinOffsetY: this.theme.tooltipPinOffsetYSmall,
          margin: this.theme.tooltipMarginSmall,
        };
      case 'medium':
        return {
          closeButtonStyle: this.styles.closeButtonMedium(this.theme),
          contentStyle: this.styles.tooltipContentMedium(this.theme),
          borderRadius: this.theme.tooltipBorderRadiusMedium,
          pinSize: this.theme.tooltipPinSizeMedium,
          pinOffsetX: this.theme.tooltipPinOffsetXMedium,
          pinOffsetY: this.theme.tooltipPinOffsetYMedium,
          margin: this.theme.tooltipMarginMedium,
        };
      case 'large':
        return {
          closeButtonStyle: this.styles.closeButtonLarge(this.theme),
          contentStyle: this.styles.tooltipContentLarge(this.theme),
          borderRadius: this.theme.tooltipBorderRadiusLarge,
          pinSize: this.theme.tooltipPinSizeLarge,
          pinOffsetX: this.theme.tooltipPinOffsetXLarge,
          pinOffsetY: this.theme.tooltipPinOffsetYLarge,
          margin: this.theme.tooltipMarginLarge,
        };
      default:
        warning(false, `Can't get size variables: invalid value in size prop '${this.props.size}'. Returning default`);
        return {
          closeButtonStyle: this.styles.closeButtonSmall(this.theme),
          contentStyle: this.styles.tooltipContentSmall(this.theme),
          borderRadius: this.theme.tooltipBorderRadiusSmall,
          pinSize: this.theme.tooltipPinSizeSmall,
          pinOffsetX: this.theme.tooltipPinOffsetXSmall,
          pinOffsetY: this.theme.tooltipPinOffsetYSmall,
          margin: this.theme.tooltipMarginSmall,
        };
    }
  };
}
