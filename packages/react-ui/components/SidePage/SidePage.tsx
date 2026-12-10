import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, HTMLAttributes, JSX } from 'react';
import React from 'react';
import { CSSTransition } from 'react-transition-group';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { HideBodyVerticalScroll } from '../../internal/HideBodyVerticalScroll/index.js';
import { FocusLock } from '../../internal/react-focus-lock/index.js';
import { RenderContainer } from '../../internal/RenderContainer/index.js';
import { RenderLayer } from '../../internal/RenderLayer/index.js';
import { ZIndex } from '../../internal/ZIndex/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { isTestEnv } from '../../lib/currentEnvironment.js';
import { isKeyEscape } from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import * as LayoutEvents from '../../lib/LayoutEvents.js';
import { ModalStack } from '../../lib/ModalStack.js';
import type { ModalStackSubscription } from '../../lib/ModalStack.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { isNonNullable, isReactUIInstance } from '../../lib/utils.js';
import { ResponsiveLayout } from '../ResponsiveLayout/index.js';
import { getStyles } from './SidePage.styles.js';
import { SidePageBody } from './SidePageBody.js';
import { SidePageContainer } from './SidePageContainer.js';
import { SidePageContext } from './SidePageContext.js';
import type { SidePageContextType } from './SidePageContext.js';
import { SidePageFooter } from './SidePageFooter.js';
import { SidePageHeader } from './SidePageHeader.js';
export interface SidePageProps
  extends CommonProps, Pick<HTMLAttributes<unknown>, 'role'>, Pick<AriaAttributes, 'aria-label' | 'aria-labelledby'> {
  /** Блокирует фон, когда сайдпейдж открыт: основная страница затемняется, действия на ней становятся недоступны. */
  blockBackground?: boolean;

  /** Отключает событие `onClose` и блокирует кнопку закрытия сайдпейджа. */
  disableClose?: boolean;

  /**
   * Оставляет сайдпейдж открытым, когда пользователь нажал на фон.
   * @deprecated Используйте `ignoreOutsideClick` вместо `ignoreBackgroundClick`
   **/
  ignoreBackgroundClick?: boolean;
  /**
   * Оставляет сайдпейдж открытым, когда пользователь нажал на фон.
   **/
  ignoreOutsideClick?: boolean;

  /** Ширина сайдпейджа. */
  width?: number | string;

  /** Ширина сайдпейджа в мобильном режиме. По умолчанию ширина во весь экран. */
  mobileWidth?: number | string;

  /** Событие закрытия сайдпейджа пользователем: нажатие на фон, Escape или крестик. */
  onClose?: () => void;

  /** Событие завершения анимации открытия сайдпейджа. */
  onOpened?: () => void;

  /** Отображает сайдпейдж слева. */
  fromLeft?: boolean;

  /** Отключает анимацию открытия сайдпейджа. */
  disableAnimations?: boolean;

  /** Выключает ограничение на фокус вне сайдпейджа.
   * Работает только при заблокированном фоне `blockBackground = true`.*/
  disableFocusLock?: boolean;

  /** Отступ от края экрана до сайдпейджа. */
  offset?: number | string;
  /**
   * Событие нажатия на фон.
   */
  onOutsideClick?: (e: Event) => void;
}

export interface SidePageState {
  stackPosition?: number;
  hasMargin?: boolean;
  hasShadow?: boolean;
  hasBackground?: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
  hasPanel: boolean;
  stickyHeaderHeight: number;
  stickyFooterHeight: number;
}

export const SidePageDataTids = {
  root: 'SidePage__root',
  container: 'SidePage__container',
} as const;

type DefaultProps = Required<Pick<SidePageProps, 'disableAnimations' | 'offset' | 'role'>>;

const TRANSITION_TIMEOUT = 200;

/**
 * Сайдпейдж — это модальное окно, которое открывается поверх основной страницы и занимает всю высоту окна браузера.
 *
 * Составной компонент, включает в себя:
 * - «шапку» [SidePage.Header](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_overlay-sidepage-sidepageheader--docs), состоящую из заголовка и крестика закрытия окна;
 * - контент-зону [SidePage.Body](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_overlay-sidepage-sidepagebody--docs) и контейнер с отступами [SidePage.Container](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_overlay-sidepage-sidepagecontainer--docs);
 * - футер [SidePage.Footer](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_overlay-sidepage-sidepagefooter--docs).
 */
@withRenderEnvironment
@rootNode
export class SidePage extends React.Component<SidePageProps, SidePageState> {
  public static __KONTUR_REACT_UI__ = 'SidePage';
  public static displayName = 'SidePage';

  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private featureFlags!: ReactUIFeatureFlags;

  public static Header = SidePageHeader;
  public static Body = SidePageBody;
  public static Footer = SidePageFooter;
  public static Container = SidePageContainer;
  public state: SidePageState = {
    hasHeader: false,
    hasFooter: false,
    hasPanel: false,
    stickyHeaderHeight: 0,
    stickyFooterHeight: 0,
  };

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private stackSubscription: ModalStackSubscription | null = null;
  private layout: HTMLElement | null = null;
  private header: SidePageHeader | null = null;
  private footer: SidePageFooter | null = null;
  public rootRef = React.createRef<HTMLDivElement>();

  public componentDidMount() {
    this.globalObject.addEventListener?.('keydown', this.handleKeyDown);
    this.stackSubscription = ModalStack.add(this, this.handleStackChange, this.globalObject);
  }

  public componentDidUpdate(prevProps: SidePageProps) {
    if (prevProps.blockBackground !== this.props.blockBackground) {
      ModalStack.rerender(this.globalObject);
      this.setState({
        hasBackground: ModalStack.isBlocking(this, this.globalObject),
      });
    }
  }

  public componentWillUnmount() {
    this.globalObject.removeEventListener?.('keydown', this.handleKeyDown);
    if (isNonNullable(this.stackSubscription)) {
      this.stackSubscription.remove();
    }
    ModalStack.remove(this, this.globalObject);
  }

  /**
   * Обновляет разметку компонента.
   * @public
   */
  public updateLayout = (): void => {
    this.header?.update();
    this.footer?.update();
  };

  public static defaultProps: DefaultProps = {
    disableAnimations: isTestEnv,
    offset: 0,
    role: 'dialog',
  };

  private getProps = createPropsGetter(SidePage.defaultProps);

  public render(): JSX.Element {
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

  private renderMain() {
    const { blockBackground, onOpened } = this.props;
    const disableAnimations = this.getProps().disableAnimations;
    return (
      <ResponsiveLayout>
        {({ isMobile }) => (
          <RenderContainer>
            <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
              <ZIndex
                priority={'Sidepage'}
                onScroll={LayoutEvents.emit}
                createStackingContext
                style={{ position: 'absolute' }}
              >
                {!isMobile && blockBackground && this.renderShadow()}
                <CSSTransition
                  in
                  classNames={this.getTransitionNames()}
                  appear={!disableAnimations}
                  enter={!disableAnimations}
                  exit={false}
                  timeout={{
                    enter: TRANSITION_TIMEOUT,
                    exit: TRANSITION_TIMEOUT,
                  }}
                  nodeRef={this.rootRef}
                  onEntered={onOpened}
                >
                  {this.renderContainer(isMobile)}
                </CSSTransition>
                {isMobile && <HideBodyVerticalScroll />}
              </ZIndex>
            </CommonWrapper>
          </RenderContainer>
        )}
      </ResponsiveLayout>
    );
  }

  private get isFocusLockDisabled() {
    const { disableFocusLock } = this.getProps();
    const { blockBackground } = this.props;
    if (!blockBackground) {
      return true;
    }
    if (disableFocusLock !== undefined) {
      return disableFocusLock;
    }
    return false;
  }

  private renderContainer(isMobile: boolean): JSX.Element {
    const {
      mobileWidth,
      blockBackground,
      fromLeft,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
    } = this.props;
    const { offset, role } = this.getProps();

    const widthDesktop = this.props.width || (blockBackground ? 800 : 500);
    const widthMobile = mobileWidth || '100%';
    const width = isMobile ? widthMobile : widthDesktop;

    return (
      <div
        aria-modal
        role={role}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        data-tid={SidePageDataTids.root}
        className={this.cx({
          [this.styles.root()]: true,
        })}
        ref={this.rootRef}
        onScroll={LayoutEvents.emit}
        style={{
          width,
          right: fromLeft ? 'auto' : offset,
          left: fromLeft ? offset : 'auto',
        }}
      >
        <FocusLock
          disabled={this.isFocusLockDisabled}
          autoFocus={false}
          className={this.styles.focusLock()}
          returnFocus={this.featureFlags.modalAndSidePageReturnFocusOnClose}
        >
          <RenderLayer onClickOutside={this.handleClickOutside} active>
            <div
              data-tid={SidePageDataTids.container}
              className={this.cx(this.styles.wrapper(this.theme), {
                [this.styles.wrapperLeft()]: fromLeft,
                [this.styles.wrapperMarginLeft()]: this.state.hasMargin && fromLeft,
                [this.styles.wrapperMarginRight()]: this.state.hasMargin && !fromLeft,
                [this.styles.shadow(this.theme)]: this.state.hasShadow,
              })}
              data-scroll-inset-top={this.state.stickyHeaderHeight || undefined}
              data-scroll-inset-bottom={this.state.stickyFooterHeight || undefined}
              ref={this.layoutRef}
            >
              <SidePageContext.Provider value={this.getSidePageContextProps()}>
                {this.props.children}
              </SidePageContext.Provider>
            </div>
          </RenderLayer>
        </FocusLock>
      </div>
    );
  }

  private getSidePageContextProps = (): SidePageContextType => {
    return {
      hasHeader: this.state.hasHeader,
      hasFooter: this.state.hasFooter,
      hasPanel: this.state.hasPanel,
      requestClose: this.requestClose,
      getWidth: this.getWidth,
      updateLayout: this.updateLayout,
      headerRef: this.headerRef,
      footerRef: this.footerRef,
      setHasHeader: this.setHasHeader,
      setHasFooter: this.setHasFooter,
      setHasPanel: this.setHasPanel,
      setStickyHeaderHeight: this.setStickyHeaderHeight,
      setStickyFooterHeight: this.setStickyFooterHeight,
    };
  };

  private getWidth = () => {
    if (!this.layout) {
      return 'auto';
    }
    return this.layout.clientWidth;
  };

  private renderShadow(): JSX.Element {
    return (
      <div className={this.styles.overlay()} onScroll={LayoutEvents.emit}>
        <HideBodyVerticalScroll key="hbvs" />
        <div
          key="overlay"
          className={this.cx({
            [this.styles.background()]: true,
            [this.styles.backgroundGray(this.theme)]: this.state.hasBackground,
          })}
        />
      </div>
    );
  }

  private getTransitionNames(): Record<string, string> {
    const transition = this.props.fromLeft ? this.styles.transitionRight : this.styles.transitionLeft;

    return {
      enter: transition(),
      enterActive: this.styles.transitionActive(),
      exit: this.styles.transitionLeave(),
      exitActive: this.styles.transitionLeaveActive(),
      appear: transition(),
      appearActive: this.styles.transitionActive(),
    };
  }

  private handleStackChange = (stack: readonly React.Component[]) => {
    const sidePages = stack.filter(
      (x) => isReactUIInstance<SidePage>(x, 'SidePage') && x.props.fromLeft === this.props.fromLeft,
    );
    const currentSidePagePosition = sidePages.indexOf(this);

    const hasMargin = sidePages.length > 1 && currentSidePagePosition === sidePages.length - 1;
    const hasShadow = sidePages.length < 3 || currentSidePagePosition > sidePages.length - 3;
    const hasBackground = ModalStack.isBlocking(this, this.globalObject);

    this.setState({
      stackPosition: stack.indexOf(this),
      hasMargin,
      hasShadow,
      hasBackground,
    });
  };

  private handleClickOutside = (e: Event) => {
    if (this.state.stackPosition === 0 && !(this.props.ignoreBackgroundClick || this.props.ignoreOutsideClick)) {
      // ignore mousedown on window scrollbar
      if (
        isInstanceOf(e, this.globalObject.MouseEvent) &&
        this.globalObject.document &&
        e.clientX > this.globalObject.document.documentElement.clientWidth
      ) {
        return;
      }
      if (this.props.onOutsideClick) {
        this.props.onOutsideClick(e);
        if (e.defaultPrevented) {
          return;
        }
      }
      this.requestClose();
    }
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (this.state.stackPosition !== 0) {
      return;
    }
    if (isKeyEscape(e)) {
      e.stopPropagation();
      this.requestClose();
    }
  };

  private requestClose = () => {
    if (this.props.disableClose) {
      return;
    }
    if (this.props.onClose) {
      this.props.onClose();
    }
  };

  private headerRef = (ref: SidePageHeader | null) => {
    this.header = ref;
  };

  private footerRef = (ref: SidePageFooter | null) => {
    this.footer = ref;
  };

  private layoutRef = (ref: HTMLDivElement | null) => {
    this.layout = ref;
  };

  private setHasHeader = (hasHeader = true) => {
    this.state.hasHeader !== hasHeader && this.setState({ hasHeader });
  };

  private setHasFooter = (hasFooter = true) => {
    this.state.hasFooter !== hasFooter && this.setState({ hasFooter });
  };

  private setHasPanel = (hasPanel = false) => {
    this.state.hasPanel !== hasPanel && this.setState({ hasPanel });
  };

  private setStickyHeaderHeight = (stickyHeaderHeight = 0) => {
    if (this.state.stickyHeaderHeight !== stickyHeaderHeight) {
      this.setState({ stickyHeaderHeight });
    }
  };

  private setStickyFooterHeight = (stickyFooterHeight = 0) => {
    if (this.state.stickyFooterHeight !== stickyFooterHeight) {
      this.setState({ stickyFooterHeight });
    }
  };
}
