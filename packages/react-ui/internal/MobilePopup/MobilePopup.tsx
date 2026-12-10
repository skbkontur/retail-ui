import type { Emotion } from '@emotion/css/create-instance';
import type { HTMLAttributes } from 'react';
import React from 'react';
import { Transition } from 'react-transition-group';

import { isKeyEscape } from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { SizeProp } from '../../lib/types/props.js';
import { getRandomID } from '../../lib/utils.js';
import { HideBodyVerticalScroll } from '../HideBodyVerticalScroll/index.js';
import { FocusLock } from '../react-focus-lock/index.js';
import { RenderContainer } from '../RenderContainer/index.js';
import { RenderLayer } from '../RenderLayer/index.js';
import { ZIndex } from '../ZIndex/index.js';
import { getJsStyles } from './MobilePopup.styles.js';
import { MobilePopupFooter } from './MobilePopupFooter/index.js';
import { MobilePopupHeader } from './MobilePopupHeader/index.js';

interface MobilePopupProps
  extends Pick<HTMLAttributes<HTMLDivElement>, 'id'>, Pick<React.AriaAttributes, 'aria-label' | 'aria-labelledby'> {
  /**
   * Функция, вызываемая при закрытии всплывающего окна
   */
  onClose?: () => void;
  /**
   * Заголовок всплывающего окна, располагается в шапке
   */
  caption?: string;
  /**
   * Шапка всплывающего окна
   */
  headerChildComponent?: React.ReactNode;
  /**
   * Подвал всплывающего окна
   */
  footerChildComponent?: React.ReactNode;
  /**
   * Позволяет получить контент всплывающего окна без обёртки в виде `RenderContainer`
   */
  withoutRenderContainer?: boolean;
  /**
   * Функция, вызываемая при клике по вуали
   */
  onCloseRequest?: () => void;
  /**
   * Позволяет контролировать текущее состояние всплывающего окна
   */
  opened: boolean;
  /**
   * Позволяет отрисовать попап по центру экрана
   */
  verticalAlign?: 'center' | 'bottom';
  size?: SizeProp;
  children?: React.ReactNode;
}

export const MobilePopupDataTids = {
  root: 'MobilePopup__root',
  container: 'MobilePopup__container',
  backdrop: 'MobilePopup__backdrop',
} as const;

@withRenderEnvironment
@rootNode
export class MobilePopup extends React.Component<MobilePopupProps> {
  public static __KONTUR_REACT_UI__ = 'MobileMenuHeader';
  public static displayName = 'MobileMenuHeader';
  private refForTransition = React.createRef<HTMLDivElement>();

  // see #2873 and #2895
  public static readonly defaultRootNode = null;

  private captionId = 'MobilePopupCaption-' + getRandomID();

  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private jsStyles!: ReturnType<typeof getJsStyles>;
  private theme!: Theme;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private featureFlags!: ReactUIFeatureFlags;

  public render() {
    this.jsStyles = getJsStyles(this.emotion);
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

  private handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (this.featureFlags.enableDropdownsA11y && isKeyEscape(e)) {
      e.stopPropagation();
      this.close();
    }
  };

  public renderMain() {
    const themeGTE6_1 = isThemeGTE(this.theme, '6.1');
    const align = this.props.verticalAlign ?? 'bottom';

    const ariaLabelledby = this.props['aria-labelledby'] || (this.props.caption ? this.captionId : undefined);

    const content = (
      <ZIndex id={this.props.id} className={this.jsStyles.zIndex()} priority={'MobilePopup'}>
        <Transition
          in={this.props.opened}
          onExited={this.props.onClose}
          mountOnEnter
          unmountOnExit
          timeout={0}
          nodeRef={this.refForTransition}
        >
          {themeGTE6_1 ? (
            <div className={this.jsStyles.wrapper6_1(this.theme)} ref={this.refForTransition}>
              <RenderLayer onClickOutside={this.close}>
                <div
                  ref={this.setRootNode}
                  onKeyDown={this.handleKeyDown}
                  tabIndex={this.featureFlags.enableDropdownsA11y ? -1 : undefined}
                  data-tid={MobilePopupDataTids.container}
                  {...(this.featureFlags.enableDropdownsA11y
                    ? {
                        role: 'dialog',
                        'aria-modal': 'true',
                        'aria-label': !this.props.caption ? this.props['aria-label'] : undefined,
                        'aria-labelledby': ariaLabelledby,
                      }
                    : {})}
                  className={this.cx(
                    this.jsStyles.containerBase6_1(this.theme),
                    align === 'bottom' && this.jsStyles.containerBottom6_1(this.theme),
                  )}
                >
                  {this.featureFlags.enableDropdownsA11y ? (
                    <FocusLock>
                      <div data-tid={MobilePopupDataTids.root} className={this.jsStyles.root6_1(this.theme)}>
                        <MobilePopupHeader
                          size={this.props.size}
                          caption={this.props.caption}
                          captionId={this.featureFlags.enableDropdownsA11y ? this.captionId : undefined}
                        >
                          {this.props.headerChildComponent}
                        </MobilePopupHeader>
                        <div className={this.getContentClassName6_1()}>{this.props.children}</div>
                        <MobilePopupFooter size={this.props.size}>{this.props.footerChildComponent}</MobilePopupFooter>
                      </div>
                    </FocusLock>
                  ) : (
                    <div data-tid={MobilePopupDataTids.root} className={this.jsStyles.root6_1(this.theme)}>
                      <MobilePopupHeader
                        size={this.props.size}
                        caption={this.props.caption}
                        captionId={this.featureFlags.enableDropdownsA11y ? this.captionId : undefined}
                      >
                        {this.props.headerChildComponent}
                      </MobilePopupHeader>
                      <div className={this.getContentClassName6_1()}>{this.props.children}</div>
                      <MobilePopupFooter size={this.props.size}>{this.props.footerChildComponent}</MobilePopupFooter>
                    </div>
                  )}
                </div>
              </RenderLayer>
              <div
                data-tid={MobilePopupDataTids.backdrop}
                className={this.jsStyles.bg()}
                onClick={this.backdropClick}
                onMouseDown={this.backdropStopPropagation}
                onPointerDownCapture={this.backdropStopPropagation}
                onPointerUpCapture={this.backdropStopPropagation}
              />
              <HideBodyVerticalScroll />
            </div>
          ) : (
            <div className={this.jsStyles.wrapper()} ref={this.refForTransition}>
              <RenderLayer onClickOutside={this.close}>
                <div
                  ref={this.setRootNode}
                  onKeyDown={this.handleKeyDown}
                  tabIndex={this.featureFlags.enableDropdownsA11y ? -1 : undefined}
                  data-tid={MobilePopupDataTids.container}
                  {...(this.featureFlags.enableDropdownsA11y
                    ? {
                        role: 'dialog',
                        'aria-modal': 'true',
                        'aria-label': !this.props.caption ? this.props['aria-label'] : undefined,
                        'aria-labelledby': ariaLabelledby,
                      }
                    : {})}
                  className={this.jsStyles.container(this.theme)}
                >
                  {this.featureFlags.enableDropdownsA11y ? (
                    <FocusLock>
                      <div data-tid={MobilePopupDataTids.root} className={this.jsStyles.root(this.theme)}>
                        <MobilePopupHeader
                          caption={this.props.caption}
                          captionId={this.featureFlags.enableDropdownsA11y ? this.captionId : undefined}
                        >
                          {this.props.headerChildComponent}
                        </MobilePopupHeader>
                        <div className={this.jsStyles.content(this.theme)}>{this.props.children}</div>
                        <MobilePopupFooter>{this.props.footerChildComponent}</MobilePopupFooter>
                      </div>
                      <div onClick={this.close} className={this.jsStyles.bottomIndent()} />
                    </FocusLock>
                  ) : (
                    <>
                      <div data-tid={MobilePopupDataTids.root} className={this.jsStyles.root(this.theme)}>
                        <MobilePopupHeader
                          caption={this.props.caption}
                          captionId={this.featureFlags.enableDropdownsA11y ? this.captionId : undefined}
                        >
                          {this.props.headerChildComponent}
                        </MobilePopupHeader>
                        <div className={this.jsStyles.content(this.theme)}>{this.props.children}</div>
                        <MobilePopupFooter>{this.props.footerChildComponent}</MobilePopupFooter>
                      </div>
                      <div onClick={this.close} className={this.jsStyles.bottomIndent()} />
                    </>
                  )}
                </div>
              </RenderLayer>
              <div
                data-tid={MobilePopupDataTids.backdrop}
                className={this.jsStyles.bg()}
                onClick={this.backdropClick}
                onMouseDown={this.backdropStopPropagation}
                onPointerDownCapture={this.backdropStopPropagation}
                onPointerUpCapture={this.backdropStopPropagation}
              />
              <HideBodyVerticalScroll />
            </div>
          )}
        </Transition>
      </ZIndex>
    );

    if (this.props.withoutRenderContainer) {
      return content;
    }

    return <RenderContainer>{content}</RenderContainer>;
  }

  public close = (): void => {
    if (this.props.onCloseRequest) {
      this.props.onCloseRequest();
    }
  };

  /** Не даём событию дойти до document (`RenderLayer` / «клик сквозь» вуаль).
   *  В мобильных браузерах pointerup может породить click по нижележащему элементу.
   *  Гасим его на вуали, а закрытие остаётся на обычном click по backdrop.
   */
  private backdropStopPropagation = (event: React.SyntheticEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  private backdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    this.backdropStopPropagation(event);
    this.close();
  };

  private getContentClassName6_1 = (): string => {
    switch (this.props.size) {
      case 'small':
        return this.jsStyles.contentSmall6_1(this.theme);
      case 'medium':
        return this.jsStyles.contentMedium6_1(this.theme);
      case 'large':
        return this.jsStyles.contentLarge6_1(this.theme);
      default:
        return this.jsStyles.contentSmall6_1(this.theme);
    }
  };
}
