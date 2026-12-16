import type { Emotion } from '@emotion/css/create-instance';
import throttle from 'lodash.throttle';
import type { AriaAttributes, ReactNode } from 'react';
import React from 'react';
import warning from 'warning';

import type { CommonProps, CommonWrapperRestProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { RenderLayer } from '../../internal/RenderLayer/index.js';
import { ResizeDetector } from '../../internal/ResizeDetector/index.js';
import { blink } from '../../lib/blink.js';
import { isSafariWithTextareaBug } from '../../lib/client.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { isTestEnv } from '../../lib/currentEnvironment.js';
import { isKeyEnter } from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import * as LayoutEvents from '../../lib/LayoutEvents.js';
import { needsPolyfillPlaceholder } from '../../lib/needsPolyfillPlaceholder.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { SizeProp } from '../../lib/types/props.js';
import type { Nullable, Override } from '../../typings/utility-types.js';
import type { InputAlign } from '../Input/index.js';
import { getStyles } from './Textarea.styles.js';
import { TextareaCounter } from './TextareaCounter.js';
import type { TextareaCounterRef } from './TextareaCounter.js';
import { getTextAreaHeight } from './TextareaHelpers.js';
import { TextareaWithSafari17Workaround } from './TextareaWithSafari17Workaround.js';

export const DEFAULT_WIDTH = 250;
const AUTORESIZE_THROTTLE_DEFAULT_WAIT = 100;

export interface TextareaProps
  extends
    Pick<AriaAttributes, 'aria-controls' | 'aria-label' | 'aria-labelledby'>,
    CommonProps,
    Override<
      React.TextareaHTMLAttributes<HTMLTextAreaElement>,
      {
        /** Меняет визуальное отображение поля на состояние ошибки. */
        error?: boolean;

        /** Меняет визуальное отображение поля на состояние предупреждения. */
        warning?: boolean;

        /** Блокирует поле. */
        disabled?: boolean;

        /** Размер многострочного поля. */
        size?: SizeProp;

        /** Выполняет автоматический ресайз в зависимости от количества текста в поле. Связан с пропом `extraRow`, который всегда добавляет дополнительную пустую строку. */
        autoResize?: boolean;

        /** Высота поля — число видимых строк. При превышении этой высоты появляется скролл. */
        rows?: number;

        /** Максимальное число видимых строк при автоматическом ресайзе. */
        maxRows?: string | number;

        /** Направление ресайза поля.
         * Попадает в `style`. Описание всех значений смотрите [в документации MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/resize). */
        resize?: React.CSSProperties['resize'];

        /** Ширина многострочного поля. */
        width?: React.CSSProperties['width'];

        /** Событие изменения `value`. */
        onValueChange?: (value: string) => void;

        /** Выделяет введённое значение при фокусе в поле. Работает с типами `text`, `password`, `tel`, `search`, `url`. */
        selectAllOnFocus?: boolean;

        /** Отображает счётчик введённых символов. */
        showLengthCounter?: boolean;

        /** Допустимое количество символов в поле. Отображается в счётчике символов.
         * @default maxLength */
        lengthCounter?: number;

        /** Добавляет подсказку к счётчику символов.
         * По умолчанию - тултип с содержимым из пропа, если передан `ReactNode`.
         * Передав функцию, можно переопределить подсказку целиком, вместе с иконкой.
         * @example
         * ```
         * counterHelp={() => <Tooltip render={...}><HelpIcon /></Tooltip>}
         * ``` */
        counterHelp?: ReactNode | (() => ReactNode);

        /** Добавляет дополнительную свободную строку при автоматическом ресайзе.
         * @see https://guides.kontur.ru/components/textarea/#04 */
        extraRow?: boolean;

        /** Отключает анимацию при автоматическом ресайзе. Автоматически отключается, когда в `extraRow` передан `false`. */
        disableAnimations?: boolean;

        /** Выравнивание текста в поле. */
        align?: InputAlign;
      }
    > {}

export interface TextareaState {
  needsPolyfillPlaceholder: boolean;
  isCounterVisible: boolean;
}

export const TextareaDataTids = {
  root: 'Textarea__root',
  counter: 'TextareaCounter__root',
  helpIcon: 'TextareaCounter__helpIcon',
} as const;

type DefaultProps = Required<Pick<TextareaProps, 'rows' | 'maxRows' | 'extraRow' | 'disableAnimations'>>;

/**
 * Многострочное поле — это поле ввода, в котором текст отображается в несколько строк.
 */
@withRenderEnvironment
@rootNode
@withSize
export class Textarea extends React.Component<TextareaProps, TextareaState> {
  public static __KONTUR_REACT_UI__ = 'Textarea';
  public static displayName = 'Textarea';

  public static defaultProps: DefaultProps = {
    rows: 3,
    maxRows: 15,
    extraRow: true,
    disableAnimations: isTestEnv,
  };

  public clear = (): void => {
    if (this.node) {
      this.node.value = '';
    }
    if (this.fakeNode) {
      this.fakeNode.value = '';
    }
  };

  private getProps = createPropsGetter(Textarea.defaultProps);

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

  private getTextareaSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.textareaLarge(this.theme);
      case 'medium':
        return this.styles.textareaMedium(this.theme);
      case 'small':
      default:
        return this.styles.textareaSmall(this.theme);
    }
  }

  public state = {
    needsPolyfillPlaceholder,
    isCounterVisible: false,
  };
  private size!: SizeProp;

  private reflowCounter = () => {
    if (this.counter) {
      this.counter.reflow();
    }
  };

  private styles!: ReturnType<typeof getStyles>;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private globalObject!: GlobalObject;
  private theme!: Theme;
  private featureFlags!: ReactUIFeatureFlags;
  private selectAllId: number | null = null;
  private node: Nullable<HTMLTextAreaElement>;
  private fakeNode: Nullable<HTMLTextAreaElement>;
  private counter: Nullable<TextareaCounterRef>;
  private layoutEvents: Nullable<{ remove: () => void }>;
  private textareaObserver: Nullable<MutationObserver>;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private getAutoResizeThrottleWait(props: TextareaProps = this.props): number {
    // NOTE: При отключении анимации остается эффект дергания при авто-ресайзе из-за троттлинга расчета высоты
    // Поэтому выставляем таймаут троттла в ноль. Подробности - https://github.com/skbkontur/retail-ui/issues/2120
    return this.isAnimationsDisabled(props) ? 0 : AUTORESIZE_THROTTLE_DEFAULT_WAIT;
  }
  private isAnimationsDisabled({ disableAnimations, extraRow }: TextareaProps = this.props): boolean {
    return disableAnimations || !extraRow;
  }

  public componentDidMount() {
    this.textareaObserver = this.globalObject.MutationObserver
      ? new this.globalObject.MutationObserver(this.reflowCounter)
      : null;
    if (this.props.autoResize) {
      this.autoResize();
      this.layoutEvents = LayoutEvents.addListener(this.autoResize, this.globalObject);
    }

    if (this.node && this.props.showLengthCounter && this.textareaObserver) {
      this.textareaObserver.observe(this.node, { attributes: true });
    }
  }

  public componentWillUnmount() {
    if (this.layoutEvents) {
      this.layoutEvents.remove();
    }
    if (this.props.showLengthCounter && this.textareaObserver) {
      this.textareaObserver.disconnect();
    }
    this.cancelDelayedSelectAll();
  }

  public componentDidUpdate(prevProps: TextareaProps) {
    if (this.getAutoResizeThrottleWait() !== this.getAutoResizeThrottleWait(prevProps)) {
      this.autoResize.cancel();
      this.autoResize = throttle(this.autoResizeHandler, this.getAutoResizeThrottleWait());
    }
    const { rows, maxRows } = this.getProps();
    if (
      this.props.autoResize &&
      (rows !== prevProps.rows ||
        maxRows !== prevProps.maxRows ||
        this.props.value !== prevProps.value ||
        (this.featureFlags.textareaAutoresizePlaceholder && this.props.placeholder !== prevProps.placeholder))
    ) {
      this.autoResize();
    }
  }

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
                return (
                  <CommonWrapper rootNodeRef={this.setRootNode} {...this.getProps()}>
                    {this.renderMain}
                  </CommonWrapper>
                );
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  /** Программно устанавливает фокус на поле.
   * @public
   */
  public focus(): void {
    if (this.node) {
      this.node.focus();
    }
  }

  /** Программно снимает фокус с поля.
   * @public
   */
  public blur(): void {
    if (this.node) {
      this.node.blur();
    }
  }

  public getNode(): Nullable<HTMLTextAreaElement> {
    return this.node;
  }

  /** Кратковременно визуально подсвечивает поле ввода, чтобы привлечь внимание пользователя.
   * @public
   */
  public blink(): void {
    blink({ el: this.node, blinkColor: this.theme.inputBlinkColor });
  }

  /** start - инициирует последовательное изменение числового значения: начинает повторяющееся увеличение/уменьшение, обычно используется при удерживании кнопки «+» или «−» для числового Input. end - останавливает ранее запущенное числоизменение, инициируемое numberStart.
   * [Документация](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange)
   * @public
   */
  public setSelectionRange = (start: number, end: number): void => {
    if (!this.node) {
      warning(false, 'Cannot call "setSelectionRange" on unmounted Input');
      return;
    }

    if (this.globalObject.document?.activeElement !== this.node) {
      this.focus();
    }

    this.node.setSelectionRange(start, end);
  };

  /** Переводит фокус в поле (если ещё не в фокусе) и выделяет весь текст в нём.
   * Работает с типами `text`, `password`, `tel`, `search`, `url`.
   * @public
   */
  public selectAll = (): void => {
    this._selectAll(this.node);
  };

  private _selectAll = (node?: HTMLTextAreaElement | null): void => {
    if (!node) {
      return;
    }

    if (this.globalObject.document?.activeElement !== node) {
      node.focus();
    }

    node.setSelectionRange(0, node.value.length);
  };

  private cancelDelayedSelectAll = (): void => {
    if (this.selectAllId) {
      this.globalObject.cancelAnimationFrame?.(this.selectAllId);
      this.selectAllId = null;
    }
  };

  private renderMain = (props: CommonWrapperRestProps<TextareaProps>) => {
    const {
      width = DEFAULT_WIDTH,
      error,
      warning,
      size,
      autoResize,
      resize,
      onCut,
      onPaste,
      maxRows,
      onFocus,
      selectAllOnFocus,
      placeholder,
      onValueChange,
      showLengthCounter,
      lengthCounter,
      counterHelp,
      extraRow,
      disableAnimations,
      disabled,
      ...textareaProps
    } = props;

    const { isCounterVisible } = this.state;

    const rootProps = {
      style: {
        width,
      },
    };

    const textareaClassNames = this.cx(this.getTextareaSizeClassName(), {
      [this.styles.textarea(this.theme)]: true,
      [this.styles.hovering(this.theme)]: !error && !warning,
      [this.styles.disabled(this.theme)]: disabled,
      [this.styles.error(this.theme)]: !!error,
      [this.styles.warning(this.theme)]: !!warning,
      [this.styles.disableAnimations()]: this.isAnimationsDisabled(),
    });

    const textareaStyle = {
      resize: autoResize ? 'none' : resize,
      textAlign: this.props.align,
    };

    let placeholderPolyfill = null;

    if (this.state.needsPolyfillPlaceholder && !textareaProps.value && !textareaProps.defaultValue) {
      placeholderPolyfill = <span className={this.styles.placeholder()}>{placeholder}</span>;
    }

    let fakeTextarea = null;
    if (autoResize) {
      const fakeProps = {
        value: this.props.value,
        defaultValue: this.props.defaultValue,
        placeholder: this.featureFlags.textareaAutoresizePlaceholder ? placeholder : undefined,
        className: this.cx(textareaClassNames, this.styles.fake()),
        readOnly: true,
      };
      fakeTextarea = <textarea {...fakeProps} ref={this.refFake} />;
    }

    const counter = showLengthCounter && isCounterVisible && this.node && (
      <TextareaCounter
        textarea={this.node}
        size={this.size}
        help={counterHelp}
        value={textareaProps.value}
        length={textareaProps.maxLength ?? lengthCounter ?? 0}
        onCloseHelp={this.handleCloseCounterHelp}
        ref={this.refCounter}
      />
    );

    const Component = isSafariWithTextareaBug ? TextareaWithSafari17Workaround : 'textarea';

    return (
      <RenderLayer
        onFocusOutside={this.handleCloseCounterHelp}
        onClickOutside={this.handleCloseCounterHelp}
        active={this.state.isCounterVisible}
      >
        <label
          data-tid={TextareaDataTids.root}
          {...rootProps}
          className={this.cx(this.getRootSizeClassName(), {
            [this.styles.root()]: true,
          })}
        >
          {placeholderPolyfill}
          <ResizeDetector onResize={this.reflowCounter} useResizeObserver={false} alignBaseline>
            <Component
              {...textareaProps}
              className={textareaClassNames}
              style={textareaStyle}
              placeholder={!placeholderPolyfill ? placeholder : undefined}
              ref={this.ref}
              onChange={this.handleChange}
              onCut={this.handleCut}
              onPaste={this.handlePaste}
              onFocus={this.handleFocus}
              onKeyDown={this.handleKeyDown}
              onBeforeInput={this.handleBeforeInput}
              disabled={disabled}
            >
              {this.props.children}
            </Component>
          </ResizeDetector>
          {fakeTextarea}
          {counter}
        </label>
      </RenderLayer>
    );
  };

  private handleCloseCounterHelp = () => this.setState({ isCounterVisible: false });

  private handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Edge bug: textarea maxlength doesn't work after new line
    // https://developer.microsoft.com/en-us/microsoft-edge/platform/issues/18833616/
    const value = this.props.value !== undefined ? this.props.value.toString() : null;
    const isBlockEnter = isKeyEnter(e) && value !== null && value.length === this.props.maxLength;

    if (isBlockEnter) {
      e.preventDefault();

      const { selectionStart, selectionEnd } = e.currentTarget;

      if (!this.props.readOnly && selectionStart === selectionEnd) {
        this.blink();
      }
    }

    if (this.props.onKeyDown) {
      this.props.onKeyDown(e);
    }
  };

  private handleBeforeInput = (e: React.InputEvent<HTMLTextAreaElement>) => {
    if (this.props.onBeforeInput) {
      this.props.onBeforeInput(e);
    }

    const { value, selectionStart, selectionEnd } = e.currentTarget;
    const isMaxLengthReached = this.props.maxLength === value.length;

    if (isMaxLengthReached && !this.props.readOnly && selectionStart === selectionEnd) {
      this.blink();
    }
  };

  private handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (needsPolyfillPlaceholder) {
      const fieldIsEmpty = e.target.value === '';

      if (this.state.needsPolyfillPlaceholder !== fieldIsEmpty) {
        this.setState({ needsPolyfillPlaceholder: fieldIsEmpty });
      }
    }

    if (this.props.onValueChange) {
      this.props.onValueChange(e.target.value);
    }

    if (this.props.autoResize) {
      this.autoResize();
    }

    if (this.props.onChange) {
      this.props.onChange(e);
    }

    this.reflowCounter();
  };

  private ref = (element: HTMLTextAreaElement) => {
    this.node = element;
  };

  private refFake = (element: HTMLTextAreaElement) => {
    this.fakeNode = element;
  };

  private refCounter = (ref: TextareaCounterRef | null) => {
    this.counter = ref;
  };

  private autoResizeHandler = () => {
    const fakeNode = this.fakeNode;
    if (!fakeNode) {
      return;
    }
    const node = this.node;
    if (!node) {
      return;
    }
    if (this.props.value === undefined) {
      if (this.featureFlags.textareaAutoresizePlaceholder) {
        // Measure the placeholder as text because Firefox < 151 excludes it from scrollHeight.
        // https://bugzilla.mozilla.org/show_bug.cgi?id=1239595
        fakeNode.value = node.value || this.props.placeholder || '';
      } else {
        fakeNode.value = node.value;
      }
    }

    const { rows, maxRows } = this.getProps();
    if (rows === undefined || maxRows === undefined) {
      return;
    }

    const { height, exceededMaxHeight } =
      getTextAreaHeight(this.globalObject, {
        node: fakeNode,
        minRows: typeof rows === 'number' ? rows : parseInt(rows, 10),
        maxRows: typeof maxRows === 'number' ? maxRows : parseInt(maxRows, 10),
        extraRow: this.getProps().extraRow,
      }) || {};

    if (height === undefined || exceededMaxHeight === undefined) {
      return;
    }

    node.style.height = height + 'px';
    node.style.overflowY = exceededMaxHeight ? 'scroll' : 'hidden';
    fakeNode.style.overflowY = exceededMaxHeight ? 'scroll' : 'hidden';
  };

  private autoResize = throttle(this.autoResizeHandler, this.getAutoResizeThrottleWait());

  private handleCut = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (this.props.autoResize) {
      this.autoResize();
    }

    if (this.props.onCut) {
      this.props.onCut(event);
    }

    this.reflowCounter();
  };

  private handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (this.props.autoResize) {
      this.autoResize();
    }

    if (this.props.onPaste) {
      this.props.onPaste(event);
    }

    const { value, selectionStart, selectionEnd } = event.currentTarget;
    const pastedText = event.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n');
    const nextLength = value.length - (selectionEnd - selectionStart) + pastedText.length;

    if (!this.props.readOnly && this.props.maxLength !== undefined && nextLength > this.props.maxLength) {
      this.blink();
    }

    this.reflowCounter();
  };

  private handleFocus = (event: React.FocusEvent<HTMLTextAreaElement>) => {
    this.setState({ isCounterVisible: true });

    if (this.props.selectAllOnFocus) {
      // https://github.com/facebook/react/issues/7769
      // Во время autoFocus событие focus наступает раньше, чем вызывается ref, поэтому берём элемент из события.
      this._selectAll(event.currentTarget);
    }

    if (this.props.onFocus) {
      this.props.onFocus(event);
    }
  };
}
