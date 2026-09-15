import type { AriaAttributes, HTMLAttributes } from 'react';
import React from 'react';
import ReactDOM from 'react-dom';

import type { ComboBoxExtendedItem, ComboBoxViewMode } from '../../components/ComboBox/index.js';
import type { Input, InputIconType, ShowClearIcon } from '../../components/Input/index.js';
import type { MaskedInputOnBeforePasteValue, MaskedInputProps } from '../../components/MaskedInput/index.js';
import type { MenuItemState } from '../../components/MenuItem/index.js';
import { responsiveLayout } from '../../components/ResponsiveLayout/decorator.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { REACT_MAJOR_VERSION } from '../../lib/react-is.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { SizeProp } from '../../lib/types/props.js';
import { CancelationError, taskWithDelay } from '../../lib/utils.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { CommonProps } from '../CommonWrapper/index.js';
import { CommonWrapper } from '../CommonWrapper/index.js';
import type { InputLikeText } from '../InputLikeText/index.js';
import type { InternalTextareaWithLayout } from '../InternalTextareaWithLayout/InternalTextareaWithLayout.js';
import type { Menu } from '../Menu/index.js';
import { ComboBoxView } from './ComboBoxView.js';
import type { CustomComboBoxAction, CustomComboBoxEffect } from './CustomComboBoxReducer.js';
import { reducer } from './CustomComboBoxReducer.js';
import { ComboBoxRequestStatus } from './CustomComboBoxTypes.js';

export * from './tids.js';

export interface CustomComboBoxProps<T>
  extends
    Pick<AriaAttributes, 'aria-labelledby' | 'aria-describedby' | 'aria-label'>,
    Pick<HTMLAttributes<HTMLElement>, 'id'>,
    CommonProps,
    Partial<Pick<MaskedInputProps, 'mask' | 'maskChar' | 'formatChars'>> {
  align?: 'left' | 'center' | 'right';
  autoFocus?: boolean;
  borderless?: boolean;
  disablePortal?: boolean;
  disabled?: boolean;
  /**
   * Cостояние валидации при ошибке.
   */
  error?: boolean;
  maxLength?: number;
  /**
   * Позволяет вручную задать текущую позицию выпадающего окна
   */
  menuPos?: 'top' | 'bottom';
  menuAlign?: 'left' | 'right';
  menuWidth?: string | number;
  drawArrow?: boolean;
  leftIcon?: InputIconType;
  rightIcon?: InputIconType;
  searchOnFocus?: boolean;
  onValueChange?: (value: T) => void;
  onInputValueChange?: (value: string) => Nullable<string> | void;
  onUnexpectedInput?: (value: string) => void | null | T;
  onFocus?: () => void;
  onBlur?: () => void;
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseOver?: (e: React.MouseEvent) => void;
  onMouseLeave?: (e: React.MouseEvent) => void;
  onInputKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
  placeholder?: string;
  size?: SizeProp;
  totalCount?: number;
  value?: Nullable<T>;
  showClearIcon?: ShowClearIcon;
  /**
   * Cостояние валидации при предупреждении.
   */
  warning?: boolean;
  width?: string | number;
  maxMenuHeight?: number | string;
  renderNotFound?: () => React.ReactNode;
  renderTotalCount?: (found: number, total: number) => React.ReactNode;
  renderItem: (item: T, state?: MenuItemState) => React.ReactNode;
  itemWrapper?: (item: T) => React.ComponentType;
  renderValue: (value: T) => React.ReactNode;
  renderAddButton?: (query?: string) => React.ReactNode;
  valueToString: (value: T) => string;
  itemToId: (item: T) => string | number;
  getItems: (query: string) => Promise<Array<ComboBoxExtendedItem<T>>>;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  onBeforePasteInMask?: MaskedInputOnBeforePasteValue;
  viewMode?: ComboBoxViewMode;
  maxRows?: number;
  preventIconsOffset?: boolean;
  getItemAriaLabel?: (item: T) => string | undefined;
}

export interface CustomComboBoxState<T> {
  editing: boolean;
  loading: boolean;
  opened: boolean;
  textValue: string;
  items: Nullable<Array<ComboBoxExtendedItem<T>>>;
  inputChanged: boolean;
  focused: boolean;
  repeatRequest: () => void;
  requestStatus: ComboBoxRequestStatus;
  activeItemId?: string;
}

export const DELAY_BEFORE_SHOW_LOADER = 300;
export const LOADER_SHOW_TIME = 1000;

export const DefaultState = {
  inputChanged: false,
  editing: false,
  items: null,
  loading: false,
  opened: false,
  focused: false,
  textValue: '',
  repeatRequest: () => undefined,
  requestStatus: ComboBoxRequestStatus.Unknown,
  activeItemId: undefined,
};

@withRenderEnvironment
@responsiveLayout
@rootNode
@withSize
export class CustomComboBox<T> extends React.PureComponent<CustomComboBoxProps<T>, CustomComboBoxState<T>> {
  public static __KONTUR_REACT_UI__ = 'CustomComboBox';
  public static displayName = 'CustomComboBox';

  public state: CustomComboBoxState<T> = DefaultState;
  public input: Nullable<Input | InternalTextareaWithLayout>;
  public menu: Nullable<Menu>;
  public inputLikeText: Nullable<InputLikeText>;
  public requestId = 0;
  public loaderShowDelay: Nullable<Promise<void>>;
  private globalObject!: GlobalObject;
  private focused = false;
  private cancelationToken: Nullable<(reason?: Error) => void> = null;
  private isMobileLayout!: boolean;
  private canOpenPopup = true;

  private reducer = reducer;
  public cancelLoaderDelay: () => void = () => null;

  /**
   * @public
   */
  public focus = (opts?: { withoutOpenDropdown?: boolean }) => {
    if (this.props.disabled) {
      return;
    }

    if (opts?.withoutOpenDropdown) {
      this.canOpenPopup = false;
    }

    if (this.input) {
      this.input.focus();
    } else if (this.inputLikeText) {
      this.inputLikeText.focus();
    }
  };

  /**
   * @public
   */
  public selectInputText = () => {
    if (this.props.disabled) {
      return;
    }
    if (this.input) {
      this.input.selectAll();
    }
  };

  /**
   * @public
   */
  public blur = (): void => {
    if (this.props.disabled) {
      return;
    }

    this.handleBlur();
  };
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private size!: SizeProp;
  private featureFlags!: ReactUIFeatureFlags;

  /**
   * @public
   */
  public async search(query: string = this.state.textValue) {
    const { getItems } = this.props;

    const cancelPromise: Promise<never> = new Promise((_, reject) => (this.cancelationToken = reject));
    this.requestId += 1;
    const expectingId = this.requestId;

    if (!this.loaderShowDelay) {
      this.loaderShowDelay = new Promise<void>((resolve) => {
        const cancelLoader = taskWithDelay(() => {
          this.dispatch({ type: 'RequestItems' });
          setTimeout(resolve, LOADER_SHOW_TIME);
        }, DELAY_BEFORE_SHOW_LOADER);

        cancelPromise.catch(() => cancelLoader());

        this.cancelLoaderDelay = () => {
          cancelLoader();
          resolve();
        };
      });
    }

    try {
      const items = await Promise.race([getItems(query), cancelPromise]);
      if (this.state.loading) {
        await Promise.race([this.loaderShowDelay, cancelPromise]);
      }
      if (expectingId === this.requestId) {
        this.dispatch({
          type: 'ReceiveItems',
          items,
        });
      }
    } catch (error) {
      if (error && error.code === 'CancelationError') {
        this.dispatch({ type: 'CancelRequest' });
      } else if (expectingId === this.requestId) {
        this.dispatch({
          type: 'RequestFailure',
          repeatRequest: () => {
            this.search(query);
            if (this.input) {
              this.input.focus();
            }
          },
        });
      }
    } finally {
      if (expectingId === this.requestId) {
        if (!this.state.loading) {
          this.cancelLoaderDelay();
        }
        this.cancelationToken = null;
        this.loaderShowDelay = null;
      }
    }
  }

  /**
   * @public
   */
  public cancelSearch() {
    if (this.cancelationToken) {
      this.cancelationToken(new CancelationError());
    }
  }

  /**
   * @public
   */
  public open(): void {
    this.dispatch({ type: 'Open' });
  }

  /**
   * @public
   */
  public close(): void {
    this.dispatch({ type: 'Close' });
  }

  public render() {
    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => {
          this.featureFlags = getFullReactUIFlagsContext(flags);
          return this.renderContent();
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  private renderContent() {
    const viewProps = {
      align: this.props.align,
      borderless: this.props.borderless,
      disabled: this.props.disabled,
      disablePortal: this.props.disablePortal,
      editing: this.state.editing,
      error: this.props.error,
      items: this.state.items,
      loading: this.state.loading,
      opened: this.state.opened,
      drawArrow: this.props.drawArrow,
      menuPos: this.props.menuPos,
      menuAlign: this.props.menuAlign,
      menuWidth: this.props.menuWidth,
      placeholder: this.props.placeholder,
      size: this.size,
      textValue: this.state.textValue,
      totalCount: this.props.totalCount,
      value: this.props.value,
      showClearIcon: this.props.showClearIcon,
      warning: this.props.warning,
      'aria-describedby': this.props['aria-describedby'],
      'aria-label': this.props['aria-label'],
      'aria-labelledby': this.props['aria-labelledby'],
      id: this.props.id,
      width: this.props.width,
      maxLength: this.props.maxLength,
      maxMenuHeight: this.props.maxMenuHeight,
      leftIcon: this.props.leftIcon,
      rightIcon: this.props.rightIcon,
      inputMode: this.props.inputMode,
      mask: this.props.mask,
      maskChar: this.props.maskChar,
      formatChars: this.props.formatChars,
      onBeforePasteInMask: this.props.onBeforePasteInMask,

      onValueChange: this.handleValueChange,
      onClickOutside: this.handleClickOutside,
      onFocus: this.handleFocus,
      onMobileClose: this.handleMobileClose,
      onFocusOutside: this.handleBlur,
      onInputBlur: this.handleInputBlur,
      onInputValueChange: (value: string) => this.dispatch({ type: 'TextChange', value }),
      onInputFocus: this.handleFocus,
      onInputClick: this.handleInputClick,
      onArrowClick: this.handleArrowClick,
      onClearCrossClick: () => this.dispatch({ type: 'ClearCrossClick' }),
      onInputKeyDown: (event: React.KeyboardEvent) => {
        event.persist();
        this.dispatch({
          type: 'KeyPress',
          event,
          enableDropdownsA11y: this.featureFlags?.enableDropdownsA11y,
        });
      },
      onMouseEnter: this.props.onMouseEnter,
      onMouseOver: this.props.onMouseOver,
      onMouseLeave: this.props.onMouseLeave,
      renderItem: this.props.renderItem,
      renderNotFound: this.props.renderNotFound,
      itemWrapper: this.props.itemWrapper,
      renderValue: this.props.renderValue,
      renderTotalCount: this.props.renderTotalCount,
      renderAddButton: this.props.renderAddButton,
      repeatRequest: this.state.repeatRequest,
      requestStatus: this.state.requestStatus,

      refInput: (input: Nullable<Input | InternalTextareaWithLayout>) => {
        this.input = input;
      },
      refMenu: (menu: Nullable<Menu>) => {
        this.menu = menu;
      },
      refInputLikeText: (inputLikeText: Nullable<InputLikeText>) => {
        this.inputLikeText = inputLikeText;
      },
      viewMode: this.props.viewMode,
      maxRows: this.props.maxRows,
      preventIconsOffset: this.props.preventIconsOffset,
      getItemAriaLabel: this.props.getItemAriaLabel,
      activeItemId: this.state.activeItemId,
      onHighlight: this.handleHighlight,
      isItemSelected: this.isItemSelected,
    };

    return (
      <CommonWrapper {...this.props}>
        <ComboBoxView {...viewProps} size={this.props.size} ref={this.setRootNode} />
      </CommonWrapper>
    );
  }

  public componentDidMount() {
    this.dispatch({ type: 'Mount' }, false);
    if (this.props.autoFocus) {
      this.focus();
    }
  }

  public componentDidUpdate(prevProps: CustomComboBoxProps<T>, prevState: CustomComboBoxState<T>) {
    if (prevState.editing && !this.state.editing) {
      this.handleBlur();
    }
    this.dispatch(
      {
        type: 'DidUpdate',
        prevProps,
        prevState,
      },
      false,
    );
  }

  /**
   * @public
   */
  public reset(): void {
    this.dispatch({ type: 'Reset' });
  }

  private dispatch = (action: CustomComboBoxAction<T>, sync = true) => {
    const updateState = (action: CustomComboBoxAction<T>) => {
      let effects: Array<CustomComboBoxEffect<T>>;
      let nextState: Pick<CustomComboBoxState<T>, never>;

      this.setState(
        (state) => {
          const stateAndEffect = this.reducer(state, this.props, action);
          [nextState, effects] = stateAndEffect instanceof Array ? stateAndEffect : [stateAndEffect, []];
          return nextState;
        },
        () => {
          effects.forEach(this.handleEffect);
        },
      );
    };

    // Auto-batching React@18 creates problems that are fixed with flushSync
    // https://github.com/skbkontur/retail-ui/pull/3144#issuecomment-1535235366
    if (sync && REACT_MAJOR_VERSION >= 18) {
      ReactDOM.flushSync(() => updateState(action));
    } else {
      updateState(action);
    }
  };

  private handleEffect = (effect: CustomComboBoxEffect<T>) => {
    effect(this.dispatch, this.getState, this.getProps, () => this, this.globalObject);
  };

  private getProps = () => this.props;

  private getState = () => this.state;

  private handleValueChange = (value: T) => {
    this.dispatch({
      type: 'ValueChange',
      value,
      keepFocus: !this.isMobileLayout,
    });
  };

  private handleHighlight = (id?: string) => {
    this.dispatch({ type: 'HighlightItem', id });
  };

  private handleFocus = () => {
    if (this.focused) {
      return;
    }

    this.focused = true;
    this.dispatch({ type: 'Focus', searchOnFocus: this.canOpenPopup && this.props.searchOnFocus });

    if (!this.canOpenPopup) {
      this.canOpenPopup = true;
    }
  };

  private handleMobileClose = () => {
    this.handleInputBlur();
  };

  private handleClickOutside = () => {
    this.handleBlur();
  };

  private handleBlur = () => {
    if (!this.focused) {
      if (this.state.opened) {
        this.close();
      }
      return;
    }

    this.focused = false;
    // workaround for the similar bug with focusout
    // in Firefox, Chrome and IE
    // https://bugzilla.mozilla.org/show_bug.cgi?id=1363964
    setTimeout(() => {
      this.dispatch({ type: 'Blur' });
    }, 0);
  };

  private handleInputBlur = () => {
    // If menu opened, RenderLayer is active and
    // it would call handleFocusOutside
    // In that way handleBlur would be called

    if (this.state.opened && !this.isMobileLayout) {
      return;
    }
    this.handleBlur();
  };

  private handleInputClick = () => {
    if (!this.cancelationToken) {
      this.dispatch({ type: 'InputClick' });
    }
  };

  private handleArrowClick = () => {
    if (this.props.disabled) {
      return;
    }

    if (!this.focused) {
      this.focus({ withoutOpenDropdown: true });
    }

    this.dispatch({ type: 'ArrowClick', isRequestActive: Boolean(this.cancelationToken) });
  };

  private isItemSelected = (item: T): boolean => {
    const { value, itemToId } = this.props;
    return value !== null && value !== undefined && itemToId(value) === itemToId(item);
  };
}
