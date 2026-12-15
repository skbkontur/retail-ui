import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes } from 'react';
import React from 'react';

import type { CommonProps, CommonWrapperRestProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { FocusControlWrapper } from '../../internal/FocusControlWrapper/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import { fixFirefoxModifiedClickOnLabel } from '../../lib/events/fixFirefoxModifiedClickOnLabel.js';
import { KeyListener } from '../../lib/events/keyListener.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { SizeProp } from '../../lib/types/props.js';
import { VALIDATION_TOOLTIP_ANCHOR_ATTRIBUTE } from '../../lib/validationAnchor.js';
import type { Override } from '../../typings/utility-types.js';
import { getStyles, globalClasses } from './Checkbox.styles.js';
import { CheckedIcon } from './CheckedIcon.js';
import { IndeterminateIcon } from './IndeterminateIcon.js';

export interface CheckboxProps
  extends
    CommonProps,
    Pick<AriaAttributes, 'aria-describedby' | 'aria-label' | 'aria-labelledby'>,
    Override<
      React.InputHTMLAttributes<HTMLInputElement>,
      {
        /** @ignore */
        children?: React.ReactNode;

        /** Переводит контрол в состояние ошибки. */
        error?: boolean;

        /** Переводит контрол в состояние предупреждения. */
        warning?: boolean;

        /** Размер чекбокса. */
        size?: SizeProp;

        /** HTML-событие `onmouseenter`.
         * @ignore */
        onMouseEnter?: React.MouseEventHandler<HTMLLabelElement>;

        /** HTML-событие `onmouseleave`.
         * @ignore */
        onMouseLeave?: React.MouseEventHandler<HTMLLabelElement>;

        /** HTML-событие `onmouseover`.
         * @ignore */
        onMouseOver?: React.MouseEventHandler<HTMLLabelElement>;

        /** Событие изменения value. */
        onValueChange?: (value: boolean) => void;

        /** HTML-событие `onblur`.
         * @ignore */
        onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;

        /** Устанавливает начальное [неопределенное состояние чекбокса](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox#attr-indeterminate). */
        initialIndeterminate?: boolean;

        /** Задаёт второстепенный пояснительный текст под основным текстом чекбокса. */
        comment?: React.ReactNode;
      }
    > {}

export interface CheckboxState {
  focusedByTab: boolean;
  indeterminate: boolean;
  isShiftPressed: boolean;
}

export const CheckboxDataTids = {
  root: 'Checkbox__root',
} as const;

/**
 * Чекбокс используется для управления параметром с двумя состояниями.
 */
@withRenderEnvironment
@rootNode
@withSize
export class Checkbox extends React.PureComponent<CheckboxProps, CheckboxState> {
  public static __KONTUR_REACT_UI__ = 'Checkbox';
  public static displayName = 'Checkbox';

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

  private getBoxWrapperSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.boxWrapperLarge(this.theme);
      case 'medium':
        return this.styles.boxWrapperMedium(this.theme);
      case 'small':
      default:
        return this.styles.boxWrapperSmall(this.theme);
    }
  }

  private getBoxSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.boxLarge(this.theme);
      case 'medium':
        return this.styles.boxMedium(this.theme);
      case 'small':
      default:
        return this.styles.boxSmall(this.theme);
    }
  }

  private getCheckboxBoxSize() {
    switch (this.size) {
      case 'large':
        return this.theme.checkboxBoxSizeLarge;
      case 'medium':
        return this.theme.checkboxBoxSizeMedium;
      case 'small':
      default:
        return this.theme.checkboxBoxSizeSmall;
    }
  }

  public state = {
    focusedByTab: false,
    indeterminate: this.props.initialIndeterminate || false,
    isShiftPressed: false,
  };
  private size!: SizeProp;

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private input = React.createRef<HTMLInputElement>();
  private getProps = createPropsGetter({});
  private keyListener!: KeyListener;

  private handleShiftPress = (e: KeyboardEvent) => {
    if (e.key === 'Shift') {
      this.setState(() => ({
        isShiftPressed: true,
      }));
    }
  };

  private handleShiftRelease = (e: KeyboardEvent) => {
    if (e.key === 'Shift') {
      this.setState({
        isShiftPressed: false,
      });
    }
  };

  public componentDidMount = () => {
    this.keyListener = new KeyListener(this.globalObject);
    if (this.state.indeterminate && this.input.current) {
      this.input.current.indeterminate = true;
    }

    this.globalObject.document?.addEventListener('keydown', this.handleShiftPress);
    this.globalObject.document?.addEventListener('keyup', this.handleShiftRelease);
  };

  public componentWillUnmount = () => {
    this.globalObject.document?.removeEventListener('keydown', this.handleShiftPress);
    this.globalObject.document?.removeEventListener('keyup', this.handleShiftRelease);
  };

  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  public componentDidUpdate(prevProps: CheckboxProps) {
    if (prevProps.checked !== this.props.checked) {
      this.resetIndeterminate();
    }
  }

  public render(): React.JSX.Element {
    this.styles = getStyles(this.emotion);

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
  }

  /**
   * Программно устанавливает фокус на чекбокс.
   * @public
   */
  public focus(): void {
    this.keyListener.isTabPressed = true;
    this.input.current?.focus();
  }

  /**
   * Программно снимает фокус с чекбокса.
   * @public
   */
  public blur(): void {
    this.input.current?.blur();
  }

  /**
   * Устанавливает чекбокс в HTML-состояние `indeterminate`.
   * @public
   */
  public setIndeterminate = (): void => {
    this.setState({
      indeterminate: true,
    });
    if (this.input.current) {
      this.input.current.indeterminate = true;
    }
  };

  /**
   * Снимает с чекбокса HTML-состояние `indeterminate`.
   * @public
   */
  public resetIndeterminate = (): void => {
    this.setState({
      indeterminate: false,
    });
    if (this.input.current) {
      this.input.current.indeterminate = false;
    }
  };

  private renderMain = (props: CommonWrapperRestProps<CheckboxProps>) => {
    const {
      error,
      warning,
      size,
      onMouseEnter,
      onMouseLeave,
      onMouseOver,
      onValueChange,
      onClick,
      type,
      initialIndeterminate,
      comment,
      'aria-describedby': ariaDescribedby,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      ...rest
    } = props;
    const isIndeterminate = this.state.indeterminate;

    const iconClass = this.cx(
      this.styles.icon(),
      !this.props.checked && !isIndeterminate && this.styles.iconUnchecked(),
    );

    const iconSize = parseInt(this.getCheckboxBoxSize());
    const IconCheck = (
      <span className={iconClass}>
        <CheckedIcon size={iconSize} />
      </span>
    );
    const IconSquare = (
      <span className={iconClass}>
        <IndeterminateIcon size={iconSize} />
      </span>
    );

    const rootClass = this.cx(this.getRootSizeClassName(), {
      [this.styles.root(this.theme)]: true,
      [this.styles.rootChecked(this.theme)]: props.checked || isIndeterminate,
      [this.styles.rootDisableTextSelect()]: this.state.isShiftPressed,
      [this.styles.disabled(this.theme)]: Boolean(this.props.disabled),
    });

    const inputProps = {
      ...rest,
      type: 'checkbox',
      className: this.styles.input(),
      onChange: this.handleChange,
      onFocus: this.handleFocus,
      onBlur: this.handleBlur,
      onClick: this.handleInputClick,
      ref: this.input,
    };

    const box = (
      <div
        {...{ [VALIDATION_TOOLTIP_ANCHOR_ATTRIBUTE]: 'checkbox' }}
        className={this.cx(this.getBoxWrapperSizeClassName(), {
          [this.styles.boxWrapper(this.theme)]: true,
        })}
      >
        <div
          className={this.cx(this.styles.box(this.theme), this.getBoxSizeClassName(), globalClasses.box, {
            [this.styles.boxChecked(this.theme)]: this.props.checked || isIndeterminate,
            [this.styles.boxFocus(this.theme)]: this.state.focusedByTab,
            [this.styles.boxError(this.theme)]: this.props.error,
            [this.styles.boxWarning(this.theme)]: this.props.warning,
            [this.styles.boxDisabled(this.theme)]: this.props.disabled,
          })}
        >
          {(isIndeterminate && IconSquare) || IconCheck}
        </div>
      </div>
    );

    return (
      <label
        data-tid={CheckboxDataTids.root}
        className={rootClass}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onMouseOver={onMouseOver}
        onClick={this.handleLabelClick}
      >
        <FocusControlWrapper onBlurWhenDisabled={this.resetFocus}>
          <input
            {...inputProps}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedby}
            aria-labelledby={ariaLabelledby}
          />
        </FocusControlWrapper>
        {box}
        {this.props.children &&
          (comment ? (
            <div className={this.styles.captionWrapper(this.theme)}>
              {this.renderCaption(Boolean(props.disabled), true)}
              {this.renderComment(Boolean(props.disabled))}
            </div>
          ) : (
            this.renderCaption(Boolean(props.disabled), false)
          ))}
      </label>
    );
  };

  private getSubcaptionSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.subcaptionLarge(this.theme);
      case 'medium':
        return this.styles.subcaptionMedium(this.theme);
      case 'small':
      default:
        return this.styles.subcaptionSmall(this.theme);
    }
  }

  private renderCaption(disabled: boolean, noGap: boolean) {
    const captionClass = this.cx({
      [this.styles.caption(this.theme)]: true,
      [this.styles.disabled(this.theme)]: disabled,
      [this.styles.captionNoGap()]: noGap,
    });

    return <div className={captionClass}>{this.props.children}</div>;
  }

  private renderComment(disabled: boolean) {
    return (
      <div
        className={this.cx(this.styles.subcaption(this.theme), this.getSubcaptionSizeClassName(), {
          [this.styles.subcaptionDisabled(this.theme)]: disabled,
        })}
      >
        {this.props.comment}
      </div>
    );
  }

  private handleFocus = (e: React.FocusEvent<any>) => {
    if (!this.props.disabled) {
      // focus event fires before keyDown eventlistener
      // so we should check tabPressed in async way
      this.globalObject.requestAnimationFrame?.(() => {
        if (this.keyListener.isTabPressed) {
          this.setState({ focusedByTab: true });
        }
      });

      if (this.props.onFocus) {
        this.props.onFocus(e);
      }
    }
  };

  private resetFocus = () => this.setState({ focusedByTab: false });

  private handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    this.resetFocus();
    this.props.onBlur?.(e);
  };

  private handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const checked = event.currentTarget.checked;
    this.props.onValueChange?.(checked);

    this.resetIndeterminate();

    this.props.onChange?.(event);
  };

  private handleLabelClick = (e: React.MouseEvent<HTMLLabelElement>) => {
    const handleModifierClickInFirefox = fixFirefoxModifiedClickOnLabel(this.input);
    handleModifierClickInFirefox(e);
    if (this.props.onClick && e.target !== this.input.current) {
      e.stopPropagation();
    }
  };

  private handleInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    this.props.onClick?.(e);
  };
}
