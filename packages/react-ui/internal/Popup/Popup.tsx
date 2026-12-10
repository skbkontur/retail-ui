import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, HTMLAttributes, Ref } from 'react';
import React from 'react';
import { flushSync } from 'react-dom';
import { Transition } from 'react-transition-group';
import warning from 'warning';

import { responsiveLayout } from '../../components/ResponsiveLayout/decorator.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { isTestEnv } from '../../lib/currentEnvironment.js';
import { getDOMRect } from '../../lib/dom/getDOMRect.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { getElementRef } from '../../lib/getElementRef.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { isInstanceWithAnchorElement } from '../../lib/InstanceWithAnchorElement.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import * as LayoutEvents from '../../lib/LayoutEvents.js';
import { mergeRefs } from '../../lib/mergeRefs.js';
import { REACT_MAJOR_VERSION } from '../../lib/react-is.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { getRootNode, rootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { getRandomID, isFunction, isNonNullable, isNullable, isRefableElement } from '../../lib/utils.js';
import type { FocusEventType, MouseEventType } from '../../typings/event-types.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { CommonProps } from '../CommonWrapper/index.js';
import { CommonWrapper } from '../CommonWrapper/index.js';
import { getVisualStateDataAttributes } from '../CommonWrapper/utils/getVisualStateDataAttributes.js';
import { MobilePopup } from '../MobilePopup/index.js';
import { RenderContainer } from '../RenderContainer/index.js';
import { ResizeDetector } from '../ResizeDetector/index.js';
import type { Priority } from '../ZIndex/index.js';
import { ZIndex } from '../ZIndex/index.js';
import { getStyles } from './Popup.styles.js';
import type { Offset, PositionObject, Rect } from './PopupHelper.js';
import { PopupHelper } from './PopupHelper.js';
import { PopupPin } from './PopupPin.js';

const TRANSITION_TIMEOUT = { enter: 0, exit: 200 };

export const PopupNonPinnablePositions = ['middle center', 'middle left', 'middle right'] as const;

export const PopupPinnablePositions = [
  'top center',
  'top left',
  'top right',
  'bottom center',
  'bottom left',
  'bottom right',
  'left middle',
  'left top',
  'left bottom',
  'right middle',
  'right top',
  'right bottom',
] as const;

export const PopupPositions = [...PopupPinnablePositions, ...PopupNonPinnablePositions] as const;

export const DefaultPosition = PopupPositions[0];

export type PopupPositionsType = (typeof PopupPositions)[number];
export type PopupPinnablePositionsType = (typeof PopupPinnablePositions)[number];
export type ShortPopupPositionsType = 'top' | 'bottom' | 'left' | 'right';

const isPopupNonPinnablePosition = (
  position: PopupPositionsType,
): position is (typeof PopupNonPinnablePositions)[number] => {
  return (PopupNonPinnablePositions as readonly PopupPositionsType[]).includes(position);
};

export const DUMMY_LOCATION: PopupLocation = {
  position: DefaultPosition,
  coordinates: {
    top: -9999,
    left: -9999,
  },
  isFullyVisible: false,
  pinOffset: 0,
};

export interface PopupHandlerProps {
  onMouseEnter?: (event: MouseEventType) => void;
  onMouseLeave?: (event: MouseEventType) => void;
  onClick?: (event: MouseEventType) => void;
  onFocus?: (event: FocusEventType) => void;
  onBlur?: (event: FocusEventType) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface PopupProps
  extends
    Omit<CommonProps, 'children'>,
    PopupHandlerProps,
    Pick<HTMLAttributes<HTMLDivElement>, 'id' | 'role'>,
    Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'> {
  /**
   * Ссылка (ref) на элемент или React компонент, для которого рисуется попап
   */
  anchorElement: React.ReactNode | Element;
  /**
   * Возвращает элемент для расчёта положения попапа.
   * Для RadioGroup и Checkbox привязывает клювик к первому видимому
   * контролу в top left и последнему в bottom left.
   * Наведение и фокус отслеживаются на исходном anchorElement.
   * Отступ до отдельного якоря отсчитывается от кончика клювика.
   * @ignore
   */
  getPositionAnchor?: (position: PopupPositionsType) => Element | undefined;
  /**
   * Возвращает вертикальное смещение попапа относительно исходного элемента.
   * Для RadioGroup и Checkbox совмещает базовые линии первых строк
   * сообщения и подписи: в right top / left top — первого измеряемого
   * пункта, в right bottom / left bottom — последнего.
   * @ignore
   */
  getAnchorOffsetY?: (popupElement: Element, position: PopupPositionsType) => number | undefined;
  /**
   * Фон попапа и пина
   */
  backgroundColor?: React.CSSProperties['backgroundColor'];
  borderColor?: React.CSSProperties['borderColor'];
  children: React.ReactNode | (() => React.ReactNode);
  /**
   * Показывать ли пин
   */
  hasPin?: boolean;
  /**
   * Применять ли box-shadow на попапе. При false отключает границу на пине
   */
  hasShadow?: boolean;
  disableAnimations?: boolean;
  /**
   * Отступ попапа от элемента
   */
  margin?: number;
  maxWidth?: number | string;
  /**
   * Показан или скрыт попап
   */
  opened: boolean;
  /**
   * Смещение пина от края попапа. Край задаётся в пропе position вторым словом
   */
  pinOffset?: number;
  /**
   * Высота пина в px. Ширина основания = 2 × size (для top/bottom).
   * Значения по размерам: small 8, medium 10, large 12.
   */
  pinSize?: number;
  /**
   * смещение попапа относительно родительского элемента
   */
  popupOffset?: number;
  priority?: Priority;
  /**
   * С какой стороны показывать попап и край попапа,
   * на котором будет отображаться пин
   */
  positions?: Readonly<PopupPositionsType[]>;
  /**
   * Приоритетная позиция попапа
   */
  pos?: PopupPositionsType | ShortPopupPositionsType;
  /**
   * Явно указывает, что вложенные элементы должны быть обёрнуты в `<span/>`. <br/> Используется для корректного позиционирования тултипа при двух и более вложенных элементах.
   *
   * _Примечание_: при **двух и более** вложенных элементах обёртка будет добавлена автоматически.
   */
  useWrapper?: boolean;
  /**
   * Игнорировать ли события hover/click
   */
  ignoreHover?: boolean;
  width?: React.CSSProperties['width'];
  minWidth?: React.CSSProperties['minWidth'];
  /**
   * При очередном рендере пытаться сохранить первоначальную позицию попапа
   * (в том числе, когда он выходит за пределы экрана, но может быть проскролен в него).
   *
   * Нужен только для Tooltip. В остальных случаях позиция перестраивается автоматически.
   * @see https://github.com/skbkontur/retail-ui/pull/1195
   */
  tryPreserveFirstRenderedPosition?: boolean;
  /**
   * Включает поиск наиболее подходящей позиции попапа, если ни одна заданная позиция попапа не влезает во вьюпорт.
   * Выбирается позиция с наибольшей видимой площадью.
   */
  tryBestFallbackPosition?: boolean;
  withoutMobile?: boolean;
  /** @ignore */
  disablePortal?: boolean;
  mobileOnCloseRequest?: () => void;
  /**
   * Возвращает текущую позицию попапа
   */
  onPositionChange?: (pos: PopupPositionsType, isFullyVisible: boolean) => void;

  /** HTML-атрибуты, передаваемые элементу-якорю (anchor). */
  anchorAttributes?: React.HTMLAttributes<HTMLElement> | React.AriaAttributes;
}

interface PopupLocation {
  coordinates: {
    left: number;
    top: number;
  };
  position: PopupPositionsType;
  isFullyVisible: boolean;
  pinOffset: number;
  anchorOffsetY?: number;
  anchorMargin?: number;
}

type PopupPositionResult = PopupLocation['coordinates'] & Pick<PopupLocation, 'anchorOffsetY' | 'anchorMargin'>;

export interface PopupState {
  location: Nullable<PopupLocation>;
  positionChanged: boolean;
}

interface FallbackCandidateEvaluation {
  position: PopupPositionsType;
  coordinates: Offset;
  overflowCount: number;
  visibleArea: number;
  isFullyVisible: boolean;
  isAreaEligible: boolean;
}

export const PopupDataTids = {
  root: 'Popup__root',
  content: 'PopupContent',
  contentInner: 'PopupContentInner',
  popupPin: 'PopupPin__root',
  hoverBridge: 'Popup__hoverBridge',
} as const;

export const PopupIds = {
  root: PopupDataTids.root,
};

type DefaultProps = Required<
  Pick<
    PopupProps,
    | 'popupOffset'
    | 'hasPin'
    | 'hasShadow'
    | 'disablePortal'
    | 'disableAnimations'
    | 'useWrapper'
    | 'ignoreHover'
    | 'width'
    | 'priority'
  >
>;

@withRenderEnvironment
@responsiveLayout
@rootNode
export class Popup extends React.Component<PopupProps, PopupState> {
  public static __KONTUR_REACT_UI__ = 'Popup';
  public static displayName = 'Popup';

  public static defaultProps: DefaultProps = {
    popupOffset: 0,
    hasPin: false,
    hasShadow: false,
    disableAnimations: isTestEnv,
    useWrapper: false,
    ignoreHover: false,
    disablePortal: false,
    width: 'auto',
    priority: ZIndex.priorities.Popup,
  };

  private getProps = createPropsGetter(Popup.defaultProps);

  // see #2873 and #2895
  public static readonly defaultRootNode = null;

  public state: PopupState = { location: this.props.opened ? DUMMY_LOCATION : null, positionChanged: false };
  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;

  private theme!: Theme;
  private featureFlags!: ReactUIFeatureFlags;
  private layoutEventsToken: Nullable<ReturnType<typeof LayoutEvents.addListener>>;
  private locationUpdateId: Nullable<number> = null;
  private viewportSize: Nullable<{ width: number; height: number }> = null;
  private lastPopupContentElement: Nullable<Element>;
  private anchorOffsetsY?: Map<PopupPositionsType, number | undefined>;
  private isMobileLayout!: boolean;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private refForTransition = React.createRef<HTMLDivElement>();
  private hasAnchorElementListeners = false;
  private rootId = PopupIds.root + getRandomID();

  public anchorElement: Nullable<Element> = null;
  private absoluteParent: Nullable<HTMLDivElement> = null;

  public componentDidMount() {
    this.updateLocation();
    this.layoutEventsToken = LayoutEvents.addListener(this.handleLayoutEvent, this.globalObject);

    if (!this.hasAnchorElementListeners) {
      this.addEventListeners(this.anchorElement);
    }
  }

  public static getDerivedStateFromProps(props: Readonly<PopupProps>, state: PopupState) {
    /**
     * Delaying updateLocation to ensure it happens after props update
     */
    if (props.opened) {
      if (!state.location) {
        return { location: DUMMY_LOCATION };
      }
    } else if (state.location) {
      return { location: DUMMY_LOCATION, positionChanged: false };
    }
    if (props.disableAnimations && state.positionChanged) {
      return { positionChanged: false };
    }
    return state;
  }

  public componentDidUpdate(prevProps: PopupProps, prevState: PopupState) {
    const hadNoLocation = prevState.location === DUMMY_LOCATION;
    const hasLocation = this.state.location !== DUMMY_LOCATION;
    const wasClosed = prevProps.opened && !this.props.opened;

    if (this.isMobileLayout && prevState.location === null && this.state.location === null) {
      this.setState({ location: DUMMY_LOCATION });
    }

    if (this.props.opened && hadNoLocation && hasLocation && this.props.onOpen) {
      this.props.onOpen();
    }
    if (wasClosed && !hasLocation && this.props.onClose) {
      this.props.onClose();
    }
    if (this.props.opened) {
      this.delayUpdateLocation();
    }
  }

  public componentWillUnmount() {
    this.cancelDelayedUpdateLocation();
    if (this.hasAnchorElementListeners) {
      this.removeEventListeners(this.anchorElement);
    }
    if (this.layoutEventsToken) {
      this.layoutEventsToken.remove();
      this.layoutEventsToken = null;
    }
    if (this.state.location && this.props.onClose) {
      this.props.onClose();
    }
  }

  public render() {
    this.styles = getStyles(this.emotion);

    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => (
          <ThemeContext.Consumer>
            {(theme) => {
              this.theme = theme;
              this.featureFlags = getFullReactUIFlagsContext(flags);
              return this.renderMain();
            }}
          </ThemeContext.Consumer>
        )}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  private renderMobile() {
    const { opened } = this.props;
    const children = this.renderChildren();

    return children ? (
      <CommonWrapper rootNodeRef={this.setRootNode}>
        <MobilePopup opened={opened} withoutRenderContainer onCloseRequest={this.props.mobileOnCloseRequest}>
          {this.content(children)}
        </MobilePopup>
      </CommonWrapper>
    ) : null;
  }

  private renderMain() {
    const { anchorElement, anchorAttributes } = this.props;
    const useWrapper = this.getProps().useWrapper;

    let anchor: Nullable<React.ReactNode> = null;
    if (isInstanceOf(anchorElement, this.globalObject.Element)) {
      this.updateAnchorElement(anchorElement);
    } else if (React.isValidElement<React.HTMLAttributes<HTMLElement>>(anchorElement)) {
      let element = anchorElement;
      if (this.featureFlags?.enableDropdownsA11y) {
        element = React.cloneElement(anchorElement, this.mergeAnchorAttributes(anchorElement));
      }
      anchor = useWrapper ? <span>{element}</span> : element;
    } else {
      const spanAttributes = this.featureFlags?.enableDropdownsA11y ? anchorAttributes : undefined;
      anchor = <span {...spanAttributes}>{anchorElement}</span>;
    }

    const anchorWithRef =
      anchor && React.isValidElement(anchor) && isRefableElement(anchor)
        ? React.cloneElement(anchor, {
            ref: mergeRefs(getElementRef(anchor), this.updateAnchorElement),
          } as { ref: (instance: Nullable<React.ReactInstance>) => void })
        : null;
    // we need to get anchor's DOM node
    // so we either set our own ref on it via cloning
    // or relay on findDOMNode (inside getRootNode)
    // which should be called within updateAnchorElement
    // in the case when the anchor is not refable

    const canGetAnchorNode = !!anchorWithRef || isInstanceOf(anchorElement, this.globalObject.Element);
    const renderRef = canGetAnchorNode ? null : this.updateAnchorElement;
    const renderAnchor = anchorWithRef || anchor;

    return this.props.disablePortal
      ? this.renderWithoutPortal(renderAnchor, renderRef)
      : this.renderInPortal(renderAnchor, renderRef);
  }

  private renderInPortal = (anchor: React.ReactNode, ref: null | Ref<RenderContainer>) => {
    const { location } = this.state;

    return (
      <RenderContainer anchor={anchor} ref={ref}>
        {this.isMobileLayout && !this.props.withoutMobile
          ? this.renderMobile()
          : location && this.renderContent(location)}
      </RenderContainer>
    );
  };

  private renderWithoutPortal = (anchor: React.ReactNode, ref: null | Ref<EmptyWrapper>) => {
    const { location } = this.state;

    return (
      <EmptyWrapper ref={ref}>
        {anchor}
        {location && (
          <div ref={this.updateAbsoluteElement} className={this.styles.absoluteParent()}>
            {this.renderContent(location)}
          </div>
        )}
      </EmptyWrapper>
    );
  };

  private mergeAnchorAttributes(anchor: React.ReactElement<React.HTMLAttributes<HTMLElement>>) {
    const ariaDescribedby = [anchor.props['aria-describedby'], this.props.anchorAttributes?.['aria-describedby']]
      .filter(Boolean)
      .join(' ');

    return {
      ...this.props.anchorAttributes,
      ...anchor.props,
      'aria-describedby': ariaDescribedby || undefined,
    };
  }

  private updateAnchorElement = (instance: Nullable<React.ReactInstance>) => {
    const childDomNode = isInstanceWithAnchorElement(instance) ? instance.getAnchorElement() : getRootNode(instance);
    const anchorElement = this.anchorElement;

    if (childDomNode !== anchorElement) {
      this.removeEventListeners(anchorElement);
      this.anchorElement = childDomNode;
      this.addEventListeners(childDomNode);
    }
  };

  private updateAbsoluteElement = (instance: HTMLDivElement) => {
    this.absoluteParent = instance;
  };

  private addEventListeners(element: Nullable<Element>) {
    if (element && isInstanceOf(element, this.globalObject.Element)) {
      // @ts-expect-error: Type ElementEventMap is missing events: https://github.com/skbkontur/retail-ui/pull/2946#discussion_r931072657
      element.addEventListener('mouseenter', this.handleMouseEnter);
      // @ts-expect-error: See the comment above
      element.addEventListener('mouseleave', this.handleMouseLeave);
      // @ts-expect-error: See the comment above
      element.addEventListener('click', this.handleClick);
      element.addEventListener('focusin', this.handleFocus as EventListener);
      element.addEventListener('focusout', this.handleBlur as EventListener);

      this.hasAnchorElementListeners = true;
    }
  }

  private removeEventListeners(element: Nullable<Element>) {
    if (element && isInstanceOf(element, this.globalObject.Element)) {
      // @ts-expect-error: Type ElementEventMap is missing events: https://github.com/skbkontur/retail-ui/pull/2946#discussion_r931072657
      element.removeEventListener('mouseenter', this.handleMouseEnter);
      // @ts-expect-error: See the comment above
      element.removeEventListener('mouseleave', this.handleMouseLeave);
      // @ts-expect-error: See the comment above
      element.removeEventListener('click', this.handleClick);
      element.removeEventListener('focusin', this.handleFocus as EventListener);
      element.removeEventListener('focusout', this.handleBlur as EventListener);

      this.hasAnchorElementListeners = false;
    }
  }

  private handleMouseEnter = (event: MouseEventType) => {
    if (this.props.onMouseEnter) {
      this.props.onMouseEnter(event);
    }
  };

  private handleMouseLeave = (event: MouseEventType) => {
    if (this.props.onMouseLeave) {
      this.props.onMouseLeave(event);
    }
  };

  private handleClick = (event: MouseEventType) => {
    if (this.props.onClick) {
      this.props.onClick(event);
    }
  };

  private handleFocus = (event: FocusEventType) => {
    if (this.props.onFocus) {
      this.props.onFocus(event);
    }
  };

  private handleBlur = (event: FocusEventType) => {
    if (this.props.onBlur) {
      this.props.onBlur(event);
    }
  };

  private calculateWidth = (width: PopupProps['width']) => {
    if (typeof width === 'string' && width.includes('%')) {
      const anchorWidth = getDOMRect(this.anchorElement).width;

      return width.replace(/(\d)+%/g, (percent: string) => `${(anchorWidth * parseFloat(percent)) / 100}px`);
    }
    return width;
  };

  private content = (children: React.ReactNode) => {
    const { backgroundColor } = this.props;
    const { width, minWidth } = this.getProps();

    return (
      <ResizeDetector onResize={this.handleContentResize}>
        <div
          className={this.styles.content(this.theme)}
          data-tid={PopupDataTids.content}
          ref={mergeRefs(this.refForTransition, this.refPopupContentElement)}
        >
          <div
            className={this.styles.contentInner(this.theme)}
            style={{ backgroundColor, width: this.calculateWidth(width), minWidth: this.calculateWidth(minWidth) }}
            data-tid={PopupDataTids.contentInner}
          >
            {children}
          </div>
        </div>
      </ResizeDetector>
    );
  };

  private renderContent(location: PopupLocation) {
    const { maxWidth, opened } = this.props;
    const { hasShadow, disableAnimations, ignoreHover } = this.getProps();
    const children = this.renderChildren();

    const relativeShift = this.getRelativeShift();
    const { direction } = PopupHelper.getPositionObject(location.position);
    const margin = location.anchorMargin ?? this.getMargin();
    const rootStyle: React.CSSProperties = {
      maxWidth: this.getMobileMaxWidth(maxWidth),
      top: location.coordinates.top + relativeShift.top,
      left: location.coordinates.left + relativeShift.left,
      ...(margin > 0 ? ({ '--popup-hover-bridge-size': `${margin}px` } as React.CSSProperties) : {}),
    };

    return (
      <Transition
        timeout={TRANSITION_TIMEOUT}
        appear={!disableAnimations}
        in={Boolean(opened && children)}
        mountOnEnter
        unmountOnExit
        enter={!disableAnimations}
        exit={!disableAnimations}
        onExited={this.resetLocation}
        nodeRef={this.refForTransition}
      >
        {(state: string) => (
          <CommonWrapper {...this.props} rootNodeRef={this.setRootNode} {...this.prepareDataVisualState()}>
            <ZIndex
              id={this.props.id ?? this.rootId}
              role={this.props.role}
              aria-label={this.props.role === 'dialog' ? this.props['aria-label'] : undefined}
              aria-labelledby={this.props.role === 'dialog' ? this.props['aria-labelledby'] : undefined}
              tabIndex={this.featureFlags?.enableDropdownsA11y && this.props.role === 'tooltip' ? -1 : undefined}
              data-tid={PopupDataTids.root}
              priority={this.props.priority}
              className={this.cx({
                [this.styles.popup(this.theme)]: true,
                [`popup-position-${location.position.replace(' ', '-')}`]: true,
                [this.styles.shadow(this.theme)]: hasShadow,
                [this.styles.popupIgnoreHover()]: ignoreHover,
                ...(disableAnimations
                  ? {}
                  : {
                      [this.styles[`transition-enter-${direction}` as keyof typeof this.styles](this.theme)]: true,
                      [this.styles.transitionEnter()]: state === 'entering',
                      [this.styles.transitionEnterActive()]: state === 'entered',
                      [this.styles.positionChangeAnimation()]:
                        Boolean(opened) && state === 'entered' && this.state.positionChanged,
                      [this.styles.transitionExit()]: state === 'exiting',
                    }),
              })}
              style={rootStyle}
              onMouseEnter={this.handleMouseEnter}
              onMouseLeave={this.handleMouseLeave}
            >
              {this.content(children)}
              {location !== DUMMY_LOCATION && this.renderHoverBridge(direction, margin)}
              {location !== DUMMY_LOCATION &&
                (!this.isMobileLayout || this.props.withoutMobile) &&
                this.renderPin(location)}
            </ZIndex>
          </CommonWrapper>
        )}
      </Transition>
    );
  }

  private prepareDataVisualState = () => {
    const position = this.state.location?.position;
    if (position) {
      const attrName = `position-` + position.replace(' ', '-');
      return getVisualStateDataAttributes({ [attrName]: true });
    }
    return {};
  };

  private resetLocation = () => {
    this.cancelDelayedUpdateLocation();
    this.state.location !== null && this.setState({ location: null });
  };

  private renderChildren() {
    return isFunction(this.props.children) ? this.props.children() : this.props.children;
  }

  private handleContentResize = () => {
    if (!this.props.opened) {
      return;
    }
    this.cancelDelayedUpdateLocation();
    // Apply the new coordinates before the resized popup is painted.
    if (REACT_MAJOR_VERSION >= 18) {
      flushSync(this.updateLocation);
    } else {
      this.updateLocation();
    }
  };

  private refPopupContentElement = (element: Nullable<HTMLDivElement>) => {
    if (element) {
      this.lastPopupContentElement = element;
    }
  };

  private renderPin({ position: positionName, anchorOffsetY }: PopupLocation): React.ReactNode {
    const { pinSize, backgroundColor } = this.props;
    const { hasPin } = this.getProps();
    const position = PopupHelper.getPositionObject(positionName);
    const pinAlign = position.align === 'bottom' && anchorOffsetY !== undefined ? 'top' : position.align;

    return (
      hasPin &&
      !isPopupNonPinnablePosition(positionName) && (
        <PopupPin
          popupElement={this.lastPopupContentElement}
          popupPosition={`${position.direction} ${pinAlign}`}
          size={pinSize || parseInt(this.theme.popupPinSize)}
          offset={this.getPinOffset(pinAlign)}
          backgroundColor={backgroundColor || this.theme.popupBackground}
        />
      )
    );
  }

  private renderHoverBridge(direction: string, margin: number): React.ReactNode {
    if (margin <= 0) {
      return null;
    }

    // Bridge faces the anchor (opposite to popup placement direction).
    const sideByPopupDirection: Record<string, 'top' | 'bottom' | 'left' | 'right'> = {
      bottom: 'top',
      top: 'bottom',
      right: 'left',
      left: 'right',
    };
    const sideTowardAnchor = sideByPopupDirection[direction];

    if (!sideTowardAnchor) {
      return null;
    }

    const directionalStyle = {
      top: this.styles.hoverBridgeTop(),
      bottom: this.styles.hoverBridgeBottom(),
      left: this.styles.hoverBridgeLeft(),
      right: this.styles.hoverBridgeRight(),
    }[sideTowardAnchor];

    return (
      <div
        data-tid={PopupDataTids.hoverBridge}
        data-side={sideTowardAnchor}
        className={this.cx(this.styles.hoverBridge(), directionalStyle)}
      />
    );
  }

  private getMargin(hasPositionAnchor = false): number {
    const { margin: marginFromProps } = this.props;
    const margin =
      isNonNullable(marginFromProps) && !isNaN(marginFromProps)
        ? marginFromProps
        : parseInt(this.theme.popupMargin) || 0;
    const pinSize =
      hasPositionAnchor && this.getProps().hasPin ? this.props.pinSize || parseInt(this.theme.popupPinSize) : 0;
    return margin + pinSize;
  }

  private handleLayoutEvent = () => {
    if (!this.state.location) {
      return;
    }
    this.updateLocation();
  };

  private delayUpdateLocation() {
    this.cancelDelayedUpdateLocation();
    this.locationUpdateId = this.globalObject.requestAnimationFrame?.(this.updateLocation);
  }

  private cancelDelayedUpdateLocation() {
    if (this.locationUpdateId) {
      this.globalObject.cancelAnimationFrame?.(this.locationUpdateId);
      this.locationUpdateId = null;
    }
  }

  private updateLocation = () => {
    const viewport = PopupHelper.getViewportAbsoluteRect(this.globalObject);
    const viewportResized =
      isNonNullable(this.viewportSize) &&
      (this.viewportSize.width !== viewport.width || this.viewportSize.height !== viewport.height);
    this.viewportSize = { width: viewport.width, height: viewport.height };

    const popupContentElement = this.lastPopupContentElement;
    if (!popupContentElement) {
      return;
    }

    let location: Nullable<PopupLocation>;
    this.anchorOffsetsY = this.props.getAnchorOffsetY ? new Map() : undefined;
    try {
      location = this.getLocation(popupContentElement, this.state.location, viewportResized);
    } finally {
      this.anchorOffsetsY = undefined;
    }
    if (location) {
      this.props.onPositionChange?.(location.position, location.isFullyVisible);
    }

    const stateChanged = !this.locationEquals(this.state.location, location);

    if (stateChanged) {
      this.setState((state) => ({
        location,
        positionChanged: state.positionChanged || this.shouldAnimatePositionChange(state.location, location),
      }));
    }
  };

  private shouldAnimatePositionChange(previous: Nullable<PopupLocation>, next: Nullable<PopupLocation>): boolean {
    if (!this.props.opened || this.getProps().disableAnimations) {
      return false;
    }

    // Initial positioning should keep the existing enter transition.
    if (!previous || previous === DUMMY_LOCATION || !next) {
      return false;
    }

    return previous.position !== next.position;
  }

  private locationEquals(x: Nullable<PopupLocation>, y: Nullable<PopupLocation>) {
    if (x === y) {
      return true;
    }

    if (isNullable(x) || isNullable(y)) {
      return false;
    }

    return (
      x.coordinates.left === y.coordinates.left &&
      x.coordinates.top === y.coordinates.top &&
      x.position === y.position &&
      x.pinOffset === y.pinOffset &&
      x.anchorOffsetY === y.anchorOffsetY &&
      x.anchorMargin === y.anchorMargin
    );
  }

  private getOrderedPositions() {
    const positions = this.props.positions ? this.props.positions : PopupPinnablePositions;
    let pos_ = '';
    if (this.props.pos) {
      pos_ = this.props.pos;
    } else {
      pos_ = positions[0];
    }
    const index = positions.findIndex((position) => position.startsWith(pos_));
    if (index === -1) {
      warning(false, 'Unexpected position ' + pos_ + ' passed to Popup. Expected one of: ' + positions.join(', '));
      return positions;
    }
    return [...positions.slice(index), ...positions.slice(0, index)];
  }

  private getLocation(
    popupElement: Element,
    location?: Nullable<PopupLocation>,
    viewportResized = false,
  ): Nullable<PopupLocation> {
    const { tryBestFallbackPosition } = this.getProps();
    const positions = this.getOrderedPositions();

    const anchorElement = this.anchorElement;

    warning(
      anchorElement && isInstanceOf(anchorElement, this.globalObject.Element),
      'Anchor element is not defined or not instance of Element',
    );

    if (!(anchorElement && isInstanceOf(anchorElement, this.globalObject.Element))) {
      return location;
    }

    const anchorRect = PopupHelper.getElementAbsoluteRect(anchorElement);
    const popupRect = PopupHelper.getElementAbsoluteRect(popupElement);

    const reusedLocation = this.tryReuseCurrentLocation(location, positions, anchorRect, popupRect, viewportResized);
    if (reusedLocation) {
      return reusedLocation;
    }

    const fullyVisibleLocation = this.tryGetFirstFullyVisibleLocation(positions, anchorRect, popupRect);
    if (fullyVisibleLocation) {
      return fullyVisibleLocation;
    }

    return this.getFallbackLocation(positions, anchorRect, popupRect, Boolean(tryBestFallbackPosition));
  }

  private tryReuseCurrentLocation(
    location: Nullable<PopupLocation> | undefined,
    positions: Readonly<PopupPositionsType[]>,
    anchorRect: Rect,
    popupRect: Rect,
    viewportResized: boolean,
  ): Nullable<PopupLocation> {
    const { tryPreserveFirstRenderedPosition } = this.getProps();

    if (!(location && location !== DUMMY_LOCATION && location.position)) {
      return null;
    }

    const position = location.position;
    if (
      viewportResized &&
      tryPreserveFirstRenderedPosition &&
      !this.isMobileLayout &&
      positions.length > 0 &&
      position !== positions[0]
    ) {
      const preferredCoordinates = this.getCoordinates(anchorRect, popupRect, positions[0]);
      if (PopupHelper.isFullyVisible(preferredCoordinates, popupRect, this.globalObject)) {
        return null;
      }
    }

    const coordinates = this.getCoordinates(anchorRect, popupRect, position);
    const fitsViewport = PopupHelper.isFullyVisible(coordinates, popupRect, this.globalObject);
    const locationAfterPadding = this.applyMobileViewportPadding(
      this.createLocation(position, coordinates, fitsViewport),
      popupRect,
    );
    const isFullyVisible = locationAfterPadding.isFullyVisible;
    const canBecomeVisible = !this.isMobileLayout && !isFullyVisible && coordinates.top >= 0 && coordinates.left >= 0;

    const shouldReuseCurrentLocation =
      // если нужно сохранить первоначальную позицию и Попап целиком
      // находится в пределах вьюпорта (или может быть проскроллен в него)
      (tryPreserveFirstRenderedPosition && (isFullyVisible || canBecomeVisible)) ||
      // если Попап целиком во вьюпорте и в самой приоритетной позиции
      // (иначе нужно попытаться позицию сменить)
      (isFullyVisible && position === positions[0]);

    if (!shouldReuseCurrentLocation) {
      return null;
    }

    return {
      ...locationAfterPadding,
      isFullyVisible: isFullyVisible || canBecomeVisible,
    };
  }

  private tryGetFirstFullyVisibleLocation(
    positions: Readonly<PopupPositionsType[]>,
    anchorRect: Rect,
    popupRect: Rect,
  ): Nullable<PopupLocation> {
    for (const position of positions) {
      const coordinates = this.getCoordinates(anchorRect, popupRect, position);
      const isFullyVisible = PopupHelper.isFullyVisible(coordinates, popupRect, this.globalObject);

      if (!this.isMobileLayout && isFullyVisible) {
        return this.createLocation(position, coordinates, true);
      }

      if (this.isMobileLayout) {
        const location = this.buildLocationForPosition(position, anchorRect, popupRect);

        if (location.isFullyVisible) {
          return location;
        }
      }
    }

    return null;
  }

  private getFallbackLocation(
    positions: Readonly<PopupPositionsType[]>,
    anchorRect: Rect,
    popupRect: Rect,
    tryBestFallbackPosition: boolean,
  ): PopupLocation {
    if (this.isMobileLayout) {
      const mobileFallback = this.getMobileVerticalFallbackLocation(positions, anchorRect, popupRect);
      if (mobileFallback) {
        return mobileFallback;
      }
    }

    const position = tryBestFallbackPosition
      ? this.pickBestFallbackPosition(positions, anchorRect, popupRect)
      : positions[0];
    const coordinates = this.getCoordinates(anchorRect, popupRect, position);
    const isFullyVisible = PopupHelper.isFullyVisible(coordinates, popupRect, this.globalObject);

    return this.applyMobileViewportPadding(this.createLocation(position, coordinates, isFullyVisible), popupRect);
  }

  private getMobileVerticalFallbackLocation(
    positions: Readonly<PopupPositionsType[]>,
    anchorRect: Rect,
    popupRect: Rect,
  ): Nullable<PopupLocation> {
    const isFullyVisible = (position: PopupPositionsType) =>
      this.buildLocationForPosition(position, anchorRect, popupRect).isFullyVisible;

    const topPosition = positions.find((position) => position.startsWith('top') && isFullyVisible(position));

    if (topPosition) {
      return this.buildLocationForPosition(topPosition, anchorRect, popupRect);
    }

    const bottomPosition = positions.find((position) => position.startsWith('bottom') && isFullyVisible(position));

    if (bottomPosition) {
      return this.buildLocationForPosition(bottomPosition, anchorRect, popupRect);
    }

    const fallbackPosition =
      positions.find((position) => position.startsWith('bottom')) ??
      positions.find((position) => position.startsWith('top'));

    if (!fallbackPosition) {
      return null;
    }

    return this.buildLocationForPosition(fallbackPosition, anchorRect, popupRect);
  }

  private buildLocationForPosition(position: PopupPositionsType, anchorRect: Rect, popupRect: Rect): PopupLocation {
    const coordinates = this.getCoordinates(anchorRect, popupRect, position);

    return this.applyMobileViewportPadding(this.createLocation(position, coordinates, false), popupRect);
  }

  private createLocation(
    position: PopupPositionsType,
    { top, left, anchorOffsetY, anchorMargin }: PopupPositionResult,
    isFullyVisible: boolean,
  ): PopupLocation {
    return {
      coordinates: { top, left },
      position,
      isFullyVisible,
      pinOffset: 0,
      anchorOffsetY,
      anchorMargin,
    };
  }

  private getViewportSidePadding(): number {
    return PopupHelper.getPopupViewportSidePadding(this.theme, this.isMobileLayout);
  }

  private getMobileMaxWidth(maxWidth: PopupProps['maxWidth']) {
    const viewportSidePadding = this.getViewportSidePadding();

    if (this.isMobileLayout && isNullable(maxWidth) && viewportSidePadding > 0) {
      return `calc(100dvw - ${viewportSidePadding * 2}px)`;
    }

    return maxWidth;
  }

  private applyMobileViewportPadding(location: PopupLocation, popupRect: Rect): PopupLocation {
    if (!this.isMobileLayout || this.getViewportSidePadding() === 0) {
      return location;
    }

    const { coordinates, pinOffset } = this.normalizeCoordinates(location.coordinates, popupRect);

    return {
      ...location,
      coordinates,
      pinOffset,
      isFullyVisible: PopupHelper.isFullyVisible(coordinates, popupRect, this.globalObject),
    };
  }

  private normalizeCoordinates(coordinates: Offset, popupRect: Rect) {
    const viewportSidePadding = this.getViewportSidePadding();
    let normalizedLeft = coordinates.left;
    let pinOffset = 0;

    const viewport = PopupHelper.getViewportAbsoluteRect(this.globalObject);
    const popupRight = normalizedLeft + popupRect.width;
    const distanceToLeft = normalizedLeft - viewport.left;
    const distanceToRight = viewport.left + viewport.width - popupRight;

    if (distanceToLeft < viewportSidePadding) {
      normalizedLeft = viewport.left + viewportSidePadding;
      pinOffset = normalizedLeft - coordinates.left;
    } else if (distanceToRight < viewportSidePadding) {
      normalizedLeft = viewport.left + viewport.width - viewportSidePadding - popupRect.width;
      pinOffset = normalizedLeft - coordinates.left;
    }

    return {
      coordinates: {
        ...coordinates,
        left: Math.round(normalizedLeft),
      },
      pinOffset,
    };
  }

  private pickBestFallbackPosition(
    positions: Readonly<PopupPositionsType[]>,
    anchorRect: Rect,
    popupRect: Rect,
  ): PopupPositionsType {
    const defaultPosition = positions[0];
    const coords = this.getCoordinates(anchorRect, popupRect, defaultPosition);
    const overflow = PopupHelper.getOverflowEdges(coords, popupRect, this.globalObject);
    const preferredDirection = PopupHelper.getPreferredDirection(overflow, defaultPosition);
    const preferredAlignOrder =
      overflow.left || overflow.right ? ['right', 'center', 'left'] : ['center', 'left', 'right'];
    const candidates = PopupHelper.getOrderedFallbackCandidates(
      positions,
      overflow,
      preferredDirection,
      preferredAlignOrder,
      PopupPinnablePositions,
    );
    const positionsSet = new Set(positions);
    const viewport = PopupHelper.getViewportAbsoluteRect(this.globalObject);
    const evaluatedCandidates = candidates.map((position) =>
      this.evaluateFallbackCandidate(position, anchorRect, popupRect, viewport),
    );
    const bestAreaCandidate = this.pickBestAreaCandidate(evaluatedCandidates, positionsSet);
    const bestOverflowCandidate = this.pickBestOverflowCandidate(evaluatedCandidates, positionsSet);

    // Если есть хотя бы одна позиция с ненулевой видимой площадью,
    // выбираем её (с приоритетом полностью видимых вариантов).
    // Иначе — используем старую эвристику по количеству переполненных сторон.
    return bestAreaCandidate && bestAreaCandidate.visibleArea > 0
      ? bestAreaCandidate.position
      : bestOverflowCandidate.position;
  }

  private evaluateFallbackCandidate(
    position: PopupPositionsType,
    anchorRect: Rect,
    popupRect: Rect,
    viewport: Rect,
  ): FallbackCandidateEvaluation {
    const coordinates = this.getCoordinates(anchorRect, popupRect, position);
    const popupAbsolute = {
      top: coordinates.top,
      left: coordinates.left,
      width: popupRect.width,
      height: popupRect.height,
    };
    const overlapWidth =
      Math.min(popupAbsolute.left + popupAbsolute.width, viewport.left + viewport.width) -
      Math.max(popupAbsolute.left, viewport.left);
    const overlapHeight =
      Math.min(popupAbsolute.top + popupAbsolute.height, viewport.top + viewport.height) -
      Math.max(popupAbsolute.top, viewport.top);
    const visibleWidth = Math.max(0, overlapWidth);
    const visibleHeight = Math.max(0, overlapHeight);
    const overflow = PopupHelper.getOverflowEdges(coordinates, popupRect, this.globalObject);
    const isFullyVisible = visibleWidth === popupAbsolute.width && visibleHeight === popupAbsolute.height;
    const isAreaEligible = PopupHelper.getPositionObject(position).direction !== 'left' || isFullyVisible;

    return {
      position,
      coordinates,
      overflowCount: PopupHelper.getOverflowCount(overflow),
      visibleArea: visibleWidth * visibleHeight,
      isFullyVisible,
      isAreaEligible,
    };
  }

  private pickBestAreaCandidate(
    candidates: Readonly<FallbackCandidateEvaluation[]>,
    positionsSet: ReadonlySet<PopupPositionsType>,
  ): Nullable<FallbackCandidateEvaluation> {
    let bestCandidate: Nullable<FallbackCandidateEvaluation> = null;

    for (const candidate of candidates) {
      if (!candidate.isAreaEligible || candidate.visibleArea <= 0) {
        continue;
      }

      const isBetterArea =
        !bestCandidate ||
        // предпочитаем любые полностью видимые позиции
        (candidate.isFullyVisible && !bestCandidate.isFullyVisible) ||
        // среди одинаковых по полноте — большую видимую площадь
        (candidate.isFullyVisible === bestCandidate.isFullyVisible &&
          candidate.visibleArea > bestCandidate.visibleArea) ||
        // при равной площади — ту, что указана в props.positions
        (candidate.visibleArea === bestCandidate.visibleArea &&
          positionsSet.has(candidate.position) &&
          !positionsSet.has(bestCandidate.position));

      if (isBetterArea) {
        bestCandidate = candidate;
      }
    }

    return bestCandidate;
  }

  private pickBestOverflowCandidate(
    candidates: Readonly<FallbackCandidateEvaluation[]>,
    positionsSet: ReadonlySet<PopupPositionsType>,
  ): FallbackCandidateEvaluation {
    let bestCandidate = candidates[0];

    for (const candidate of candidates) {
      const isBetterOverflow =
        candidate.overflowCount < bestCandidate.overflowCount ||
        (candidate.overflowCount === bestCandidate.overflowCount &&
          positionsSet.has(candidate.position) &&
          !positionsSet.has(bestCandidate.position));

      if (isBetterOverflow) {
        bestCandidate = candidate;
      }
    }

    return bestCandidate;
  }

  private getPinnedPopupOffset(anchorRect: Rect, position: PositionObject) {
    if (!this.getProps().hasPin || /center|middle/.test(position.align)) {
      return 0;
    }

    const anchorSize = /top|bottom/.test(position.direction) ? anchorRect.width : anchorRect.height;

    const { pinSize } = this.props;

    return Math.max(
      0,
      this.getPinOffset(position.align, false) + (pinSize || parseInt(this.theme.popupPinSize)) - anchorSize / 2,
    );
  }

  private getRelativeShift = () => {
    const { absoluteParent } = this;

    if (!this.props.disablePortal || !absoluteParent) {
      return {
        top: 0,
        left: 0,
      };
    }

    const rect = PopupHelper.getElementAbsoluteRect(absoluteParent);

    return {
      top: -rect.top,
      left: -rect.left,
    };
  };

  /** Reuses measurements when several candidates check the same position in one update. */
  private measureAnchorOffsetY(position: PopupPositionsType) {
    const { getAnchorOffsetY } = this.props;
    const { anchorOffsetsY, lastPopupContentElement } = this;
    if (!getAnchorOffsetY || !lastPopupContentElement) {
      return;
    }
    if (anchorOffsetsY?.has(position)) {
      return anchorOffsetsY.get(position);
    }
    const offset = getAnchorOffsetY(lastPopupContentElement, position);
    anchorOffsetsY?.set(position, offset);
    return offset;
  }

  private getCoordinates(
    defaultAnchorRect: Rect,
    popupRect: Rect,
    positionName: PopupPositionsType,
  ): PopupPositionResult {
    const positionAnchor = this.props.getPositionAnchor?.(positionName);
    const anchorRect = positionAnchor ? PopupHelper.getElementAbsoluteRect(positionAnchor) : defaultAnchorRect;
    const margin = this.getMargin(Boolean(positionAnchor));
    const anchorMargin = positionAnchor ? margin : undefined;
    const position = PopupHelper.getPositionObject(positionName);
    const popupOffset = this.getProps().popupOffset + this.getPinnedPopupOffset(anchorRect, position);
    const getSideCoordinates = (left: number) => {
      const anchorOffsetY = this.measureAnchorOffsetY(positionName);
      return {
        top:
          anchorOffsetY === undefined
            ? PopupHelper.getVerticalPosition(anchorRect, popupRect, position.align, popupOffset)
            : anchorRect.top + anchorOffsetY,
        left,
        anchorOffsetY,
        anchorMargin,
      };
    };

    const getVerticalCoordinates = (top: number) => ({
      top,
      left: PopupHelper.getHorizontalPosition(anchorRect, popupRect, position.align, popupOffset),
      anchorMargin,
    });
    switch (position.direction) {
      case 'top':
        return getVerticalCoordinates(anchorRect.top - popupRect.height - margin);
      case 'middle':
        return getVerticalCoordinates(anchorRect.top + anchorRect.height / 2 - popupRect.height / 2);
      case 'bottom':
        return getVerticalCoordinates(defaultAnchorRect.top + defaultAnchorRect.height + margin);
      case 'left':
        return getSideCoordinates(anchorRect.left - popupRect.width - margin);
      case 'right':
        return getSideCoordinates(anchorRect.left + anchorRect.width + margin);
      default:
        warning(
          false,
          `Unexpected align '${position.direction}'. Must be one of - 'top', 'bottom', 'left', 'right', 'center', 'middle'. Returning default value.`,
        );
        return getVerticalCoordinates(anchorRect.top - popupRect.height - margin);
    }
  }

  private getPinOffset(align: string, useLocationPinOffset = true) {
    const { pinOffset } = this.props;
    const defaultPinOffset = pinOffset || parseInt(this.theme.popupPinOffsetY);
    const pinOffsetFromState = useLocationPinOffset && this.isMobileLayout ? (this.state.location?.pinOffset ?? 0) : 0;

    switch (align) {
      case 'top':
      case 'bottom':
        return defaultPinOffset;
      case 'left':
        return (pinOffset || parseInt(this.theme.popupPinOffsetX)) + pinOffsetFromState;
      case 'right':
        return (pinOffset || parseInt(this.theme.popupPinOffsetX)) + pinOffsetFromState;
      case 'center':
      case 'middle':
        return -pinOffsetFromState;
      default:
        warning(
          false,
          `Unexpected align '${align}'. Must be one of - 'top', 'bottom', 'left', 'right', 'center', 'middle'. Returning default value.`,
        );
        return defaultPinOffset;
    }
  }
}

// Нужно, чтобы получать по рефу dom-элемент, в который зарендерится anchor
type EmptyWrapperProps = Readonly<{
  children: React.ReactNode;
}>;

class EmptyWrapper extends React.Component<EmptyWrapperProps> {
  public render() {
    return this.props.children;
  }
}
