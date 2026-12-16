import type { Emotion } from '@emotion/css/create-instance';
import invariant from 'invariant';
import type { AriaAttributes, ClassAttributes, HTMLAttributes, JSX, ReactElement, ReactNode } from 'react';
import React, { createRef } from 'react';
import warning from 'warning';

import { ClearCrossIcon } from '../../internal/ClearCrossIcon/ClearCrossIcon.js';
import type { CommonProps, CommonWrapperRestProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { FocusControlWrapper } from '../../internal/FocusControlWrapper/index.js';
import { RenderLayer } from '../../internal/RenderLayer/index.js';
import { blink } from '../../lib/blink.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { isKeyBackspace, isKeyDelete, someKeys } from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { getRootNode, rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { catchUnreachableWarning } from '../../lib/typeGuards.js';
import type { SizeProp } from '../../lib/types/props.js';
import type { Override } from '../../typings/utility-types.js';
import { getStyles } from './Input.styles.js';
import type { InputElement, InputElementProps } from './Input.typings.js';
import { InputLayout } from './InputLayout/InputLayout.js';

export const inputTypes = ['password', 'text', 'number', 'tel', 'search', 'time', 'date', 'url', 'email'] as const;

export type InputAlign = 'left' | 'center' | 'right';
export type ShowClearIcon = 'auto' | 'always' | 'never';
export type InputType = (typeof inputTypes)[number];
export type InputIconType = React.ReactNode | (() => React.ReactNode);

export const selectionAllowedTypes: InputType[] = ['text', 'password', 'tel', 'search', 'url'];
export const selectionErrorMessage = (type: InputType, allowedTypes: InputType[] = selectionAllowedTypes): string => {
  return `<Input />. Selection is not supported by the type "${type}". Types that support selection: ${allowedTypes
    .map((i) => `"${i}"`)
    .join(', ')}. Reason: https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange.`;
};

export const calculateClearCrossShowedState = ({
  showClearIcon,
  notEmptyValue,
  focused,
  hovered,
}: {
  showClearIcon: ShowClearIcon;
  notEmptyValue: boolean;
  focused?: boolean;
  hovered?: boolean;
}): boolean => {
  switch (showClearIcon) {
    case 'always':
      return notEmptyValue;
    case 'auto':
      return Boolean((focused || hovered) && notEmptyValue);
    case 'never':
      return false;
    default:
      return catchUnreachableWarning(showClearIcon, false);
  }
};

export interface InputProps
  extends
    CommonProps,
    Pick<HTMLAttributes<unknown>, 'role'>,
    Pick<
      AriaAttributes,
      | 'aria-describedby'
      | 'aria-controls'
      | 'aria-label'
      | 'aria-labelledby'
      | 'aria-haspopup'
      | 'aria-expanded'
      | 'aria-activedescendant'
      | 'aria-placeholder'
    >,
    Override<
      React.InputHTMLAttributes<HTMLInputElement>,
      {
        /** Показывает иконку очистки значения в заполненном поле.
         * @default never */
        showClearIcon?: ShowClearIcon;

        /** Добавляет иконку слева.
         * При использовании `ReactNode` применяются дефолтные стили для иконки.
         * При использовании `() => ReactNode` применяются только стили для позиционирования. */
        leftIcon?: InputIconType;

        /** Добавляет иконку справа.
         * При использовании `ReactNode` применяются дефолтные стили для иконки.
         * При использовании `() => ReactNode` применяются только стили для позиционирования. */
        rightIcon?: InputIconType;

        /** Переводит поле в состояние ошибки. */
        error?: boolean;

        /** Переводит поле в состояние предупреждения. */
        warning?: boolean;

        /** Убирает обводку поля. */
        borderless?: boolean;

        /** Выравнивает контент внутри поля. */
        align?: InputAlign;

        /** Размер поля.
         * @default small
         */
        size?: SizeProp;

        /** Событие изменения значения `value` в поле. */
        onValueChange?: (value: string) => void;

        /** @ignore */
        onMouseEnter?: React.MouseEventHandler<HTMLLabelElement>;

        /** @ignore */
        onMouseLeave?: React.MouseEventHandler<HTMLLabelElement>;

        /** @ignore */
        onMouseOver?: React.MouseEventHandler<HTMLLabelElement>;

        /** Тип поля ввода. */
        type?: InputType;

        /** Значение внутри поля. */
        value?: string;

        /** Устанавливает префикс `ReactNode` перед значением, но после иконки. */
        prefix?: React.ReactNode;

        /** Устанавливает суффикс `ReactNode` после значения, но перед правой иконкой. */
        suffix?: React.ReactNode;

        /** Выделяет введённое значение при фокусе в поле. Работает с типами `text`, `password`, `tel`, `search`, `url`. */
        selectAllOnFocus?: boolean;

        /** Отображает счётчик введённых символов. */
        showLengthCounter?: boolean;

        /** Допустимое количество символов в поле. Отображается в счётчике символов.
         * @default maxLength */
        lengthCounter?: number;

        /** Подсказка для счётчика символов.
         *
         * Если передать `ReactNode`, рисует тултип со встроенной иконкой.
         * Если передать функцию, рисует произвольный элемент.
         * @example
         * ```
         * counterHelp={() => <Hint text="..."><Icon /></Hint>}
         * ``` */
        counterHelp?: ReactNode | (() => ReactNode);

        /** Устанавливает обработчик на случай некорректного ввода.
         * Если передан onUnexpectedInput, он будет вызван при ошибке, а эффект мигания можно запустить вручную через публичный метод blink.
         * @param {string} value - значение поля. */
        onUnexpectedInput?: (value: string) => void;

        /** Устанавливает радиус скруглений углов.
         * @ignore */
        corners?: Partial<
          Pick<
            React.CSSProperties,
            'borderTopRightRadius' | 'borderBottomRightRadius' | 'borderBottomLeftRadius' | 'borderTopLeftRadius'
          >
        >;

        /** Устанавливает элемент, заменяющий нативный input. Должен иметь пропсы `InputElementProps` и тип `InputElement`. */
        element?: ReactElement<InputElementProps>;
      }
    > {}

export interface InputState {
  focused: boolean;
  hovered: boolean;
  clearCrossShowed: boolean;
  isCounterVisible: boolean;
}

export const InputDataTids = {
  root: 'Input__root',
  clearCross: 'Input__clearCross',
  counter: 'Input__counter',
  counterHelpIcon: 'Input__counterHelpIcon',
} as const;

type DefaultProps = Required<Pick<InputProps, 'type' | 'showClearIcon'>>;

/**
 * Поле ввода позволяет ввести или отредактировать значение.
 */
@withRenderEnvironment
@rootNode
@withSize
export class Input extends React.Component<InputProps, InputState> {
  public static __KONTUR_REACT_UI__ = 'Input';
  public static displayName = 'Input';

  public static defaultProps: DefaultProps = {
    type: 'text',
    showClearIcon: 'never',
  };
  private size!: SizeProp;

  private getProps = createPropsGetter(Input.defaultProps);

  private selectAllId: number | null = null;
  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private featureFlags!: ReactUIFeatureFlags;
  public input: HTMLInputElement | null = null;
  public labelRef = createRef<HTMLLabelElement>();
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  private getClearCrossShowed = ({
    focused,
    hovered,
    hasInitialValue,
  }: {
    focused?: boolean;
    hovered?: boolean;
    hasInitialValue?: boolean;
  }): boolean => {
    if (this.props.disabled || this.props.readOnly) {
      return false;
    }
    return calculateClearCrossShowedState({
      showClearIcon: this.getProps().showClearIcon,
      notEmptyValue: Boolean(this.input?.value || hasInitialValue),
      focused,
      hovered,
    });
  };

  public state: InputState = {
    focused: false,
    hovered: false,
    isCounterVisible: false,
    clearCrossShowed: this.getClearCrossShowed({
      focused: false,
      hasInitialValue: Boolean(this.props.value || this.props.defaultValue),
    }),
  };

  public componentDidUpdate(prevProps: InputProps) {
    if (prevProps.readOnly !== this.props.readOnly || prevProps.disabled !== this.props.disabled) {
      this.setState({ clearCrossShowed: this.getClearCrossShowed(this.state) });
    }
  }

  public componentWillUnmount() {
    this.cancelDelayedSelectAll();
  }

  /** Программно устанавливает фокус на поле.
   * Появляется фокусная рамка, элемент получает клавиатурные события и воспринимается как текущий элемент для чтения скринридерами.
   * @public
   */
  public focus(): void {
    invariant(this.input, 'Cannot call "focus" because Input is not mounted');
    this.input.focus();
  }

  /** Программно снимает фокус с поля.
   * @public
   */
  public blur(): void {
    invariant(this.input, 'Cannot call "blur" because Input is not mounted');
    this.input.blur();
  }

  /** Возвращает DOM-узел поля ввода.
   * @public
   */
  public getNode(): HTMLInputElement | null {
    return this.input;
  }

  /** Кратковременно визуально подсвечивает поле ввода, чтобы привлечь внимание пользователя.
   * @public
   */
  public blink(): void {
    blink({ el: this.labelRef.current, blinkColor: this.theme.inputBlinkColor });
  }

  /** start - инициирует последовательное изменение числового значения: начинает повторяющееся увеличение/уменьшение, обычно используется при удерживании кнопки «+» или «−» для числового Input. end - останавливает ранее запущенное числоизменение, инициируемое numberStart.
   * [Документация](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange)
   * @public
   * @param {number} start
   * @param {number} end
   */
  public setSelectionRange(start: number, end: number): void {
    this.setSelectionRangeOn(this.input, start, end);
  }

  private setSelectionRangeOn = (input: HTMLInputElement | null, start: number, end: number): void => {
    // https://github.com/facebook/react/issues/7769
    // https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange
    if (!selectionAllowedTypes.includes(this.getProps().type)) {
      warning(false, selectionErrorMessage(this.getProps().type));

      return;
    }

    if (!input) {
      warning(false, 'Cannot call "setSelectionRange" on unmounted Input');
      return;
    }

    if (this.globalObject.document?.activeElement !== input) {
      input.focus();
    }

    input.setSelectionRange(start, end);
  };

  public render(): JSX.Element {
    this.styles = getStyles(this.emotion);

    return (
      <ThemeContext.Consumer>
        {(theme) => {
          this.theme = theme;
          return (
            <ReactUIFeatureFlagsContext.Consumer>
              {(flags) => {
                this.featureFlags = getFullReactUIFlagsContext(flags);
                return (
                  <CommonWrapper rootNodeRef={this.setRootNode} {...this.getProps()}>
                    {this.renderMain}
                  </CommonWrapper>
                );
              }}
            </ReactUIFeatureFlagsContext.Consumer>
          );
        }}
      </ThemeContext.Consumer>
    );
  }

  /**
   * Переводит фокус в поле (если ещё не в фокусе) и выделяет весь текст в нём.
   * Работает с типами `text`, `password`, `tel`, `search`, `url`.
   * @public
   */
  public selectAll = (): void => this._selectAll();

  public delaySelectAll = (): number | null => {
    return (this.selectAllId = this.globalObject.requestAnimationFrame?.(this._selectAll) ?? null);
  };

  private selectAllOn = (input: HTMLInputElement | null): void => {
    if (input) {
      this.setSelectionRangeOn(input, 0, input.value.length);
    }
  };

  private _selectAll = (): void => {
    this.selectAllOn(this.input);
  };

  private cancelDelayedSelectAll = (): void => {
    if (this.selectAllId) {
      this.globalObject.cancelAnimationFrame?.(this.selectAllId);
      this.selectAllId = null;
    }
  };

  private getInput = (inputProps: InputElementProps & ClassAttributes<HTMLInputElement>) => {
    if (this.props.element) {
      return React.cloneElement(this.props.element, inputProps);
    }

    return React.createElement('input', inputProps);
  };

  private renderMain = (props: CommonWrapperRestProps<InputProps>) => {
    const {
      onMouseEnter,
      onMouseLeave,
      onMouseOver,
      onKeyDown,
      onKeyPress,
      onValueChange,
      width,
      error,
      role,
      warning,
      leftIcon,
      rightIcon,
      borderless,
      value,
      align,
      type,
      size,
      placeholder,
      selectAllOnFocus,
      showLengthCounter,
      lengthCounter,
      counterHelp,
      disabled,
      onUnexpectedInput,
      prefix,
      suffix,
      corners,
      'aria-describedby': ariaDescribedby,
      'aria-controls': ariaControls,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      element,
      showClearIcon,
      ...rest
    } = props;

    const { focused, isCounterVisible } = this.state;

    const labelProps = {
      className: this.cx(this.styles.root(this.theme), this.getSizeClassName(), {
        [this.styles.focus(this.theme)]: focused && !warning && !error,
        [this.styles.hovering(this.theme)]: !focused && !disabled && !warning && !error && !borderless,
        [this.styles.borderless()]: borderless && !focused,
        [this.styles.disabled(this.theme)]: disabled,
        [this.styles.warning(this.theme)]: warning,
        [this.styles.error(this.theme)]: error,
      }),
      style: { width, ...corners },
      onMouseEnter: this.handleMouseEnter,
      onMouseLeave: this.handleMouseLeave,
      onMouseOver,
      ref: this.labelRef,
      ...(this.featureFlags.enableDropdownsA11y ? {} : { 'aria-controls': ariaControls }),
    };

    const inputProps: InputElementProps & ClassAttributes<HTMLInputElement> = {
      ...rest,
      className: this.cx(this.styles.input(this.theme), {
        [this.styles.inputFocus(this.theme)]: focused,
        [this.styles.inputDisabled(this.theme)]: disabled,
      }),
      value,
      role,
      onChange: this.handleChange,
      onFocus: this.handleFocus,
      onKeyDown: this.handleKeyDown,
      onKeyPress: this.handleKeyPress,
      onBlur: this.handleBlur,
      style: { textAlign: align },
      ref: this.refInput,
      type,
      placeholder,
      disabled,
      'aria-describedby': ariaDescribedby,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      ...(this.featureFlags.enableDropdownsA11y ? { 'aria-controls': ariaControls } : {}),
    };

    const input = (
      <FocusControlWrapper onBlurWhenDisabled={this.resetFocus}>{this.getInput(inputProps)}</FocusControlWrapper>
    );

    const getRightIcon = () => {
      return this.state.clearCrossShowed ? (
        <ClearCrossIcon data-tid={InputDataTids.clearCross} size={this.size} onClick={this.handleClearInput} />
      ) : (
        rightIcon
      );
    };
    return (
      <RenderLayer
        onFocusOutside={this.handleCloseCounterHelp}
        onClickOutside={this.handleCloseCounterHelp}
        active={isCounterVisible}
      >
        <InputLayout
          leftIcon={leftIcon}
          rightIcon={getRightIcon()}
          prefix={prefix}
          suffix={suffix}
          value={value}
          showLengthCounter={showLengthCounter}
          isCounterVisible={isCounterVisible}
          lengthCounter={lengthCounter}
          counterHelp={counterHelp}
          onCloseCounterHelp={this.handleCloseCounterHelp}
          maxLength={this.props.maxLength}
          size={this.size}
          labelProps={labelProps}
          context={{ disabled: Boolean(disabled), focused, size: this.size }}
        >
          {input}
        </InputLayout>
      </RenderLayer>
    );
  };

  private handleCloseCounterHelp = () => this.setState({ isCounterVisible: false });

  private getSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.cx({
          [this.styles.sizeLarge(this.theme)]: true,
        });
      case 'medium':
        return this.cx({
          [this.styles.sizeMedium(this.theme)]: true,
        });
      case 'small':
      default:
        return this.cx({
          [this.styles.sizeSmall(this.theme)]: true,
        });
    }
  }

  private refInput = (element: HTMLInputElement | InputElement | null) => {
    if (element && 'input' in element) {
      this.input = element.input;
    } else {
      this.input = element;
    }
  };

  private handleClearInput = () => {
    if (this.props.readOnly || this.props.disabled) {
      return;
    }

    if (this.input) {
      this.input.value = '';
    }

    this.setState({ clearCrossShowed: false });

    if (this.props.onValueChange) {
      this.props.onValueChange('');
    }
  };

  private handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (this.props.onValueChange) {
      this.props.onValueChange(event.target.value);
    }

    if (this.props.onChange) {
      this.props.onChange(event);
    }

    const clearCrossShowed = this.getClearCrossShowed({ focused: this.state.focused, hovered: this.state.hovered });

    if (this.state.clearCrossShowed !== clearCrossShowed) {
      this.setState({
        clearCrossShowed,
      });
    }
  };

  private handleMouseEnter = (e: React.MouseEvent<HTMLLabelElement, MouseEvent>) => {
    this.setState({
      hovered: true,
      clearCrossShowed: this.getClearCrossShowed({ focused: this.state.focused, hovered: true }),
    });
    if (this.props.onMouseEnter) {
      this.props.onMouseEnter(e);
    }
  };
  private handleMouseLeave = (e: React.MouseEvent<HTMLLabelElement, MouseEvent>) => {
    this.setState({
      hovered: false,
      clearCrossShowed: this.getClearCrossShowed({ focused: this.state.focused, hovered: false }),
    });
    if (this.props.onMouseLeave) {
      this.props.onMouseLeave(e);
    }
  };

  private handleFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    this.setState({
      focused: true,
      isCounterVisible: true,
      clearCrossShowed: this.getClearCrossShowed({ focused: true, hovered: this.state.hovered }),
    });

    if (this.props.selectAllOnFocus) {
      // Во время autoFocus событие focus наступает раньше, чем вызывается ref, поэтому берём элемент из события.
      this.selectAllOn(event.currentTarget);
    }

    if (this.props.onFocus) {
      this.props.onFocus(event);
    }
  };

  private handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (this.props.onKeyDown) {
      this.props.onKeyDown(e);
    }

    const isDeleteKey = someKeys(isKeyBackspace, isKeyDelete)(e);

    if (!this.props.readOnly && !e.currentTarget.value && isDeleteKey && !e.repeat) {
      this.blink();
    }
  };

  /**
   * @deprecated Remove in 7.0. Refactor maxLength validation to run in handleKeyDown instead.
   */
  private handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (this.props.onKeyPress) {
      this.props.onKeyPress(event);
    }

    if (this.props.maxLength === event.currentTarget.value.length) {
      this.handleUnexpectedInput(event.currentTarget.value);
    }
  };

  private handleUnexpectedInput = (value: string = this.props.value || '') => {
    if (this.props.onUnexpectedInput) {
      this.props.onUnexpectedInput(value);
    } else {
      this.blink();
    }
  };

  private resetFocus = () => this.setState({ focused: false });

  private handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const showClearIcon = this.props.showClearIcon;
    if (showClearIcon && getRootNode(this)?.contains(event.relatedTarget)) {
      this.setState({ focused: false });
    } else {
      const clearCrossShowed = this.getClearCrossShowed({ focused: false, hovered: this.state.hovered });
      this.setState({
        focused: false,
        clearCrossShowed,
      });
      this.props.onBlur?.(event);
    }
  };
}
