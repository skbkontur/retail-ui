import type { Emotion } from '@emotion/css/create-instance';
import lodashIsEqual from 'lodash.isequal';
import type {
  AriaAttributes,
  ChangeEvent,
  FocusEvent,
  FocusEventHandler,
  HTMLAttributes,
  KeyboardEvent,
  KeyboardEventHandler,
  MouseEventHandler,
  ReactElement,
  ReactNode,
} from 'react';
import React from 'react';
import warning from 'warning';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { ComboBoxRequestStatus } from '../../internal/CustomComboBox/CustomComboBoxTypes.js';
import type { Menu } from '../../internal/Menu/index.js';
import { PopupIds } from '../../internal/Popup/index.js';
import { blink } from '../../lib/blink.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import {
  isKeyArrowHorizontal,
  isKeyArrowLeft,
  isKeyArrowRight,
  isKeyArrowUp,
  isKeyArrowVertical,
  isKeyBackspace,
  isKeyDelete,
  isKeyEnter,
  isKeyEscape,
  isShortcutSelectAll,
} from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import * as LayoutEvents from '../../lib/LayoutEvents.js';
import { locale } from '../../lib/locale/decorators.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { getRootNode, rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { SizeProp } from '../../lib/types/props.js';
import { getUid } from '../../lib/uidUtils.js';
import { emptyHandler, getRandomID, isFunction } from '../../lib/utils.js';
import type { AnyObject } from '../../lib/utils.js';
import { MenuItem } from '../MenuItem/index.js';
import type { MenuItemState } from '../MenuItem/index.js';
import { responsiveLayout } from '../ResponsiveLayout/decorator.js';
import { ScrollContainer } from '../ScrollContainer/index.js';
import type { TokenProps, TokenSize } from '../Token/index.js';
import { Token } from '../Token/index.js';
import { TokenView } from '../Token/TokenView.js';
import type { TokenInputLocale } from './locale/index.js';
import { TokenInputLocaleHelper } from './locale/index.js';
import { TextWidthHelper } from './TextWidthHelper.js';
import { getStyles } from './TokenInput.styles.js';
import { TokenInputMenu } from './TokenInputMenu.js';
import { TokenInputMobileMenu } from './TokenInputMobileMenu.js';
import type { TokenInputAction, TokenInputInternalState } from './TokenInputReducer.js';
import { tokenInputReducer } from './TokenInputReducer.js';

const TEMP_FAKE_FLAG = 'TEMP_FAKE_FLAG';

export enum TokenInputType {
  WithReference,
  WithoutReference,
  Combined,
}

export type TokenInputMenuAlign = 'left' | 'cursor';

export interface TokenInputProps<T>
  extends
    CommonProps,
    Pick<AriaAttributes, 'aria-labelledby' | 'aria-describedby' | 'aria-label'>,
    Pick<HTMLAttributes<HTMLElement>, 'id'> {
  /** Токены, которые будут отображаться в поле ввода. */
  selectedItems?: T[];

  /** Событие добавления нового токена. */
  onValueChange?: (items: T[]) => void;

  /** HTML-событие `onmouseenter`.
   * @ignore */
  onMouseEnter?: MouseEventHandler<HTMLDivElement>;

  /** HTML-событие `onmouseleave`.
   * @ignore */
  onMouseLeave?: MouseEventHandler<HTMLDivElement>;

  /** HTML-событие `onfocus`.
   * @ignore */
  onFocus?: FocusEventHandler<HTMLTextAreaElement>;

  /** HTML-событие `onblur`.
   * @ignore */
  onBlur?: FocusEventHandler<HTMLTextAreaElement>;

  /** HTML-событие `onkeydown`. */
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>;

  /** Устанавливает фокус на поле с токенами после окончания загрузки страницы. */
  autoFocus?: boolean;

  /** Размер поля с токенами. */
  size?: TokenSize;

  /** Тип инпута.
   * Возможные значения:
   * - `TokenInputType.Combined` — в поле можно выбирать значения из справочника и добавлять свои значения.
   * - `TokenInputType.WithReference` — можно только выбрать значения из справочника, но нельзя добавлять свои.
   * - `TokenInputType.WithoutReference` — можно добавлять любые значения, но подсказок из справочника нет. */
  type?: TokenInputType;

  /** Ширина выпадающего списка. */
  menuWidth?: React.CSSProperties['width'];

  /** Выравнивание выпадающего списка. */
  menuAlign?: TokenInputMenuAlign;

  /** Задаёт функцию поиска значений, которая должна возвращать Promise с массивом значений. По умолчанию ожидаются строки.
   * Элементы могут быть любого типа. В этом случае необходимо определить свойства `renderItem`, `renderToken`, `valueToString` и `valueToItem`. */
  getItems?: (query: string) => Promise<Array<TokenInputExtendedItem<T>>>;

  /** Ограничивает отображение выпадающего списка при фокусе на пустом поле: выпадающий список появится, только когда будет введён хотя бы один символ токена. */
  hideMenuIfEmptyInputValue?: boolean;

  /** Отрисовывает элемент списка. */
  renderItem?: (item: T, state: MenuItemState) => React.ReactNode | null;

  /** Отрисовывает выбранное значение.
   * @deprecated Используйте `renderToken` для отрисовки выбранного значения и `valueToString` для преобразования значения в строку.
   */
  renderValue?: (item: T) => React.ReactNode;

  /** Возвращает строковое представление `value`. Необходимо при фокусировке.
   * @default item => item */
  valueToString?: (item: T) => string;

  /** Отрисовывает сообщение об общем количестве элементов.
   * @param {number} found - количество элементов по результатам поиска. Учитывает только компонент MenuItem. Им оборачиваются элементы, возвращаемые `getItems()`.
   * @param {number} total - количество всех элементов. */
  renderTotalCount?: (found: number, total: number) => React.ReactNode;

  /** Определяет общее количество элементов. Необходим для работы `renderTotalCount`. */
  totalCount?: number;

  /** Отрисовывает сообщение о пустом результате поиска. При `renderAddButton` не работает. */
  renderNotFound?: () => React.ReactNode;

  /** Преобразовывает значение в элемент списка.
   * @default value => value
   */
  valueToItem?: (value: string) => T;

  /** Сравнивает полученные результаты с `value`. */
  itemToId?: (item: T) => string | number | undefined;

  /** Текст, который отображается если не введено никакое значение. */
  placeholder?: string;

  /** Символы, которые разделяют введённый текст на токены. По умолчанию — запятая. */
  delimiters?: string[];

  /** Меняет визуальное отображение токена на состояние «ошибка». Может быть полезен при разработке собственной валидации, если вы не используете пакет [React UI Validations](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui-validations_displaying-getting-started--docs). */
  error?: boolean;

  /** Меняет визуальное отображение токена на состояние «предупреждение». Может быть полезен при разработке собственной валидации, если вы не используете пакет [React UI Validations](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui-validations_displaying-getting-started--docs). */
  warning?: boolean;

  /** Блокирует поле с токенами. */
  disabled?: boolean;

  /** Ширина поля с токенами. */
  width?: string | number;

  /** Максимальная высота выпадающего списка. */
  maxMenuHeight?: number | string;

  /** Отрисовывает токен и даёт возможность кастомизировать внешний вид и поведение токена. */
  renderToken?: (item: T, props: Partial<TokenProps>, index: number) => ReactNode;

  /** Событие изменения текста в поле ввода, если результатом функции будет строка, то она станет следующим состоянием полем ввода. */
  onInputValueChange?: (value: string) => void;

  /** Отрисовывает кнопку добавления нового токена в выпадающем списке. */
  renderAddButton?: (query?: string, onAddItem?: () => void) => ReactNode;

  /** Событие обработки ввода строки в поле ввода и последующая потеря фокуса компонентом.
   * Функция срабатывает с аргументом поля строки.
   * Если при потере фокуса в выпадающем списке будет только один элемент и результат `valueToString` с этим элементом будет совпадать со значением в текстовом поле, то сработает `onValueChange` со значением данного элемента.
   * Сама функция также может вернуть значение, не равное undefined, с которым будет вызван `onValueChange`. Если возвращаемое значение будет равно null, то сработает очистка текущего значения поля, а в режиме редактирования токен будет удален. */
  onUnexpectedInput?: (value: string) => void | null | undefined | T;

  /** Задаёт функцию, которая проверяет, можно ли создать токен из свободного ввода.
   * Если вернуть `false`, токен не создаётся и поле мигает. Не применяется при выборе из справочника. */
  isTokenValid?: (value: string) => boolean;

  /** Задаёт типы вводимых данных. Передаёт браузеру информацию о том, какой набор символов показать при вводе данных в конкретное поле на устройствах с экранной клавиатурой. */
  inputMode?: React.HTMLAttributes<HTMLTextAreaElement>['inputMode'];

  /**
   * Максимальная высота компонента. При её достижении появится скроллбар
   */
  maxHeight?: number;

  /** Задает функцию, которая должна возвращать aria-label для пункта меню. */
  getItemAriaLabel?: (item: T) => string | undefined;
}

export interface TokenInputState<T> {
  autocompleteItems?: Array<TokenInputExtendedItem<T>>;
  activeTokens: T[];
  editingTokenIndex: number;
  clickedToken?: T;
  clickedTokenTimeout?: number;
  inFocus?: boolean;
  inputValue: string;
  reservedInputValue: string | undefined;
  inputValueWidth: number;
  inputValueHeight: number;
  preventBlur?: boolean;
  loading?: boolean;
  showMobilePopup?: boolean;
  activeItemId?: string;
}

export type TokenInputExtendedItem<T> = T | (() => React.ReactElement<T>) | React.ReactElement<T>;

export const DefaultState: TokenInputInternalState<any> = {
  inputValue: '',
  reservedInputValue: undefined,
  autocompleteItems: undefined,
  activeTokens: [],
  editingTokenIndex: -1,
  inFocus: false,
  loading: false,
  preventBlur: false,
  inputValueWidth: 2,
  inputValueHeight: 22,
  showMobilePopup: false,
  requestStatus: ComboBoxRequestStatus.Unknown,
  activeItemId: undefined,
};

export const TokenInputDataTids = {
  root: 'TokenInput__root',
  tokenInputMenu: 'TokenInputMenu__root',
  label: 'TokenInput__label',
} as const;

type DefaultProps<T> = Required<
  Pick<
    TokenInputProps<T>,
    | 'selectedItems'
    | 'delimiters'
    | 'renderItem'
    | 'renderValue'
    | 'valueToString'
    | 'valueToItem'
    | 'itemToId'
    | 'onValueChange'
    | 'width'
    | 'onBlur'
    | 'onFocus'
    | 'onMouseEnter'
    | 'onMouseLeave'
    | 'menuWidth'
    | 'menuAlign'
  >
>;

const identity = <T extends unknown>(item: T): T => item;
const defaultRenderToken = <T extends AnyObject>(
  item: T,
  { isActive, onClick, onDoubleClick, onRemove, disabled, size }: Partial<TokenProps>,
) => (
  <Token
    key={item.toString()}
    isActive={isActive}
    onClick={onClick}
    onDoubleClick={onDoubleClick}
    onRemove={onRemove}
    disabled={disabled}
    size={size}
  >
    {item.toString()}
  </Token>
);

/** Поле с токенами — это поле ввода со списком подсказок. Значения в поле отображаются в виде отдельных токенов.
 */
@responsiveLayout
@withRenderEnvironment
@rootNode
@locale('TokenInput', TokenInputLocaleHelper)
@withSize
export class TokenInput<T = string> extends React.PureComponent<TokenInputProps<T>, TokenInputInternalState<T>> {
  public static __KONTUR_REACT_UI__ = 'TokenInput';
  public static displayName = 'TokenInput';

  public static defaultProps: DefaultProps<any> = {
    selectedItems: [],
    // TEMP_FAKE_FLAG помогает узнать, остались ли разделители дефолтными или пользователь передал их равными дефолтным.
    delimiters: [',', TEMP_FAKE_FLAG],
    renderItem: identity,
    renderValue: identity,
    valueToString: identity,
    valueToItem: (item: string) => item,
    itemToId: identity,
    onValueChange: () => void 0,
    width: 250 as string | number,
    onBlur: emptyHandler,
    onFocus: emptyHandler,
    onMouseEnter: emptyHandler,
    onMouseLeave: emptyHandler,
    menuWidth: 'auto',
    menuAlign: 'cursor',
  };

  private getDelimiters(): string[] {
    const delimiters = this.props.delimiters ?? [];
    if (delimiters.every((delimiter) => delimiter !== TEMP_FAKE_FLAG)) {
      return delimiters;
    }
    return delimiters.filter((delimiter) => delimiter !== TEMP_FAKE_FLAG);
  }

  private getProps() {
    const propsGetter = createPropsGetter(TokenInput.defaultProps);
    const propsWithOldDelimiters = propsGetter.apply(this);
    return { ...propsWithOldDelimiters, delimiters: this.getDelimiters() };
  }

  private get textareaId() {
    return this.props.id ?? this._textareaId;
  }

  public state: TokenInputInternalState<T> = DefaultState;

  private readonly _textareaId: string = getUid();
  private rootId = PopupIds.root + getRandomID();
  private readonly locale!: TokenInputLocale;
  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private size!: SizeProp;
  private featureFlags!: ReactUIFeatureFlags;
  private isMobileLayout!: boolean;
  private input: HTMLTextAreaElement | null = null;
  private tokensInputMenu: TokenInputMenu<T> | TokenInputMobileMenu<T> | null = null;
  private textHelper: TextWidthHelper | null = null;
  private wrapper: HTMLLabelElement | null = null;
  private scrollContainerRef = React.createRef<ScrollContainer>();
  private scrollContainerInnerRef = React.createRef<HTMLDivElement>();
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private memoizedTokens = new Map();
  private menuNavigatedByUser = false;
  private requestId = 0;

  public componentDidMount() {
    this.updateInputTextWidth();
    this.globalObject.document?.addEventListener('copy', this.handleCopy);
    if (this.props.autoFocus) {
      this.focusInput();
    }
  }

  public componentDidUpdate(prevProps: TokenInputProps<T> & DefaultProps<T>, prevState: TokenInputInternalState<T>) {
    if (
      prevState.inputValue !== this.state.inputValue ||
      prevState.editingTokenIndex !== this.state.editingTokenIndex
    ) {
      this.updateInputTextWidth();
    }
    if (prevState.activeTokens.length === 0 && this.state.activeTokens.length > 0) {
      this.dispatch({
        type: 'SET_AUTOCOMPLETE_ITEMS',
        payload: undefined,
      });
    }
    if (prevProps.selectedItems.length !== this.getProps().selectedItems.length) {
      LayoutEvents.emit();
      this.memoizedTokens.clear();
    }
    if (!this.isCursorVisibleForState(prevState) && this.isCursorVisible) {
      this.tryGetItems(this.isEditingMode ? '' : this.state.inputValue);
    }
    if (!prevState.showMobilePopup && this.state.showMobilePopup && this.usesMobilePopup) {
      this.globalObject.requestAnimationFrame?.(() => {
        this.input?.focus({ preventScroll: true });
        this.tryGetItems(this.state.inputValue);
      });
    }
  }

  private get usesMobilePopup(): boolean {
    return this.isMobileLayout && this.type !== TokenInputType.WithoutReference;
  }

  private isInlineInteractive(): boolean {
    return !(this.usesMobilePopup && !!this.state.showMobilePopup);
  }

  public componentWillUnmount() {
    this.cancelRequest();
    this.globalObject.document?.removeEventListener('copy', this.handleCopy);
  }

  /** Программно устанавливает фокус на поле.
   * Появляется фокусная рамка, элемент получает клавиатурные события и воспринимается как текущий элемент для чтения скринридерами.
   * @public
   */
  public focus(): void {
    this.input?.focus();
  }

  /** Программно снимает фокус с поля.
   * @public
   */
  public blur(): void {
    this.input?.blur();
  }

  /** Кратковременно визуально подсвечивает поле ввода, чтобы привлечь внимание пользователя.
   * @public
   */
  public blink(): void {
    blink({ el: this.wrapper, blinkColor: this.theme.inputBlinkColor });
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
                return this.renderMain();
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  private getLabelSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.labelLarge(this.theme);
      case 'medium':
        return this.styles.labelMedium(this.theme);
      case 'small':
      default:
        return this.styles.labelSmall(this.theme);
    }
  }

  private getInputSizeClassName() {
    switch (this.size) {
      case 'large':
        return this.styles.inputLarge(this.theme);
      case 'medium':
        return this.styles.inputMedium(this.theme);
      case 'small':
      default:
        return this.styles.inputSmall(this.theme);
    }
  }

  private renderMain() {
    if (this.type !== TokenInputType.WithoutReference && !this.props.getItems) {
      warning(false, `getItems is required for "Combined" and "WithReference" modes.`);
    }
    const { onMouseEnter, onMouseLeave } = this.getProps();
    const { showMobilePopup } = this.state;

    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
        <div data-tid={TokenInputDataTids.root} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
          {this.renderInlineField()}
          {this.usesMobilePopup && showMobilePopup && this.renderMobileMenu()}
        </div>
      </CommonWrapper>
    );
  }

  private renderInlineField = (): ReactElement => {
    return this.renderTokenInputField({
      variant: 'inline',
      interactive: this.isInlineInteractive(),
      fieldWidth: this.getProps().width,
      showMenu: Boolean(
        !this.isMobileLayout &&
        this.type !== TokenInputType.WithoutReference &&
        this.isCursorVisible &&
        this.state.activeTokens.length === 0 &&
        (this.isInputValueChanged || !this.props.hideMenuIfEmptyInputValue),
      ),
    });
  };

  private renderMobilePopupFooter = (): ReactElement => {
    return this.renderTokenInputField({
      variant: 'mobileFooter',
      interactive: true,
      fieldWidth: '100%',
      showMenu: false,
    });
  };

  private renderTokenInputField = ({
    variant,
    interactive,
    fieldWidth,
    showMenu,
  }: {
    variant: 'inline' | 'mobileFooter';
    interactive: boolean;
    fieldWidth: React.CSSProperties['width'];
    showMenu: boolean;
  }): ReactElement => {
    const {
      maxMenuHeight,
      error,
      warning,
      disabled,
      renderNotFound,
      inputMode,
      renderTotalCount,
      totalCount,
      'aria-describedby': ariaDescribedby,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      maxHeight,
    } = this.props;

    const { selectedItems, menuWidth, menuAlign, renderItem } = this.getProps();
    const isMobileFooter = variant === 'mobileFooter';
    const { inFocus, inputValueWidth, inputValueHeight, inputValue, reservedInputValue, loading } = this.state;

    const theme = this.theme;

    const inputInlineStyles: React.CSSProperties = {
      // вычисляем ширину чтобы input автоматически перенёсся на следующую строку при необходимости
      width: inputValueWidth,
      height: inputValueHeight,
      // в ie не работает, но альтернативный способ --- дать tabindex для label --- предположительно ещё сложнее
      caretColor: this.isCursorVisible && interactive ? undefined : 'transparent',
      minWidth: this.isEditingMode ? 'auto' : '24px',
    };

    const labelClassName = this.cx(this.styles.label(theme), this.getLabelSizeClassName(), {
      [this.styles.labelNonInteractive()]: !interactive,
      [this.styles.hovering(this.theme)]: interactive && !inFocus && !disabled && !warning && !error,
      [this.styles.labelDisabled(theme)]: !!disabled,
      [this.styles.labelFocused(theme)]: interactive && !!inFocus,
      [this.styles.error(theme)]: !!error,
      [this.styles.warning(theme)]: !!warning,
    });
    const inputClassName = this.cx(this.styles.input(theme), this.getInputSizeClassName(), {
      [this.styles.inputDisabled(theme)]: !!disabled,
    });

    const placeholder = selectedItems.length === 0 && !inputValue ? this.props.placeholder : '';
    const hideCloseButton = Boolean(placeholder) || !this.isEditingMode;
    const isTabDisabled = this.featureFlags?.enableDropdownsA11y ? !interactive || disabled : !interactive;
    const hasDropdown = this.type !== TokenInputType.WithoutReference;
    const isCombobox = this.featureFlags?.enableDropdownsA11y && hasDropdown;
    const isMenuOpen = interactive && (showMenu || isMobileFooter);
    const labelAriaControls =
      !this.featureFlags?.enableDropdownsA11y && hasDropdown && interactive ? this.rootId : undefined;

    const inputNode = (
      <TokenView
        size={this.size}
        className={this.cx({
          [this.styles.inputWrapper()]: !this.isEditingMode,
          [this.styles.inputWrapperDisabled()]: !!disabled,
          // input растягивается на всю ширину чтобы placeholder не обрезался
          [this.styles.inputPlaceholderWrapper()]: Boolean(placeholder),
        })}
        hideCloseButton={hideCloseButton}
      >
        <textarea
          id={isMobileFooter || interactive ? this.textareaId : undefined}
          ref={isMobileFooter ? this.mobileInputRef : this.inlineInputRef}
          value={inputValue}
          style={inputInlineStyles}
          spellCheck={false}
          disabled={disabled}
          readOnly={!interactive}
          tabIndex={isTabDisabled ? -1 : undefined}
          className={inputClassName}
          placeholder={placeholder}
          onFocus={interactive ? this.handleInputFocus : undefined}
          onBlur={interactive ? this.handleInputBlur : undefined}
          onChange={interactive ? this.handleChangeInputValue : undefined}
          onKeyDown={interactive ? this.handleKeyDown : undefined}
          onPaste={interactive ? this.handleInputPaste : undefined}
          inputMode={inputMode}
          aria-label={isMobileFooter || interactive ? ariaLabel : undefined}
          aria-labelledby={isMobileFooter || interactive ? ariaLabelledby : undefined}
          aria-describedby={isMobileFooter || interactive ? ariaDescribedby : undefined}
          aria-hidden={!interactive ? true : undefined}
          aria-busy={interactive && loading ? true : undefined}
          autoFocus={isMobileFooter}
          role={isCombobox ? 'combobox' : undefined}
          aria-autocomplete={isCombobox ? 'list' : undefined}
          aria-controls={isCombobox && isMenuOpen ? this.rootId : undefined}
          aria-expanded={isCombobox ? isMenuOpen : undefined}
          aria-activedescendant={isCombobox ? this.state.activeItemId : undefined}
        />
      </TokenView>
    );

    const inner = (
      <>
        {isMobileFooter ? null : (
          <TextWidthHelper
            ref={this.textHelperRef}
            text={inputValue}
            theme={this.theme}
            size={this.size}
            hideCloseButton={hideCloseButton}
          />
        )}
        {this.renderTokensStart(interactive)}
        {inputNode}
        {showMenu && (
          <TokenInputMenu
            popupMenuId={this.rootId}
            aria-label={this.props['aria-label']}
            aria-labelledby={this.props['aria-labelledby'] ?? this.textareaId}
            ref={this.tokensInputMenuRef}
            items={this.getMenuItems()}
            loading={loading}
            opened={showMenu}
            maxMenuHeight={maxMenuHeight}
            anchorElementForCursor={this.input}
            anchorElementRoot={this.wrapper}
            renderNotFound={renderNotFound}
            renderItem={renderItem}
            onValueChange={this.selectItem}
            renderAddButton={this.renderAddButton}
            menuWidth={menuWidth}
            menuAlign={menuAlign}
            renderTotalCount={renderTotalCount}
            totalCount={totalCount}
            size={this.size}
            requestStatus={this.state.requestStatus}
            repeatRequest={this.repeatRequest}
            getItemAriaLabel={this.props.getItemAriaLabel}
            onHighlight={this.handleMenuHighlight}
          />
        )}
        {this.renderTokensEnd(interactive)}
        {this.isEditingMode ? (
          <TokenView size={this.size}>
            <span className={this.styles.reservedInput(theme)}>{reservedInputValue}</span>
          </TokenView>
        ) : null}
      </>
    );

    const container =
      maxHeight && !isMobileFooter ? (
        <ScrollContainer
          ref={this.scrollContainerRef}
          className={this.styles.inputPlaceholderScrollWrapper()}
          scrollRef={this.scrollContainerInnerRef}
          maxHeight={maxHeight}
          showScrollBar="always"
          style={{ width: '100%' }}
        >
          {inner}
        </ScrollContainer>
      ) : (
        inner
      );

    const labelStyle: React.CSSProperties = {
      width: fieldWidth,
    };

    return (
      <label
        ref={isMobileFooter ? this.mobileWrapperRef : this.inlineWrapperRef}
        style={labelStyle}
        className={labelClassName}
        onMouseDown={interactive ? this.handleWrapperMouseDown : undefined}
        onMouseUp={interactive ? this.handleWrapperMouseUp : undefined}
        // Для корректной работы скролла приходится ломать связь label с полем ввода
        // Иначе любой клик внутри label вызывает фокус и автоскроллинг к полю ввода
        htmlFor={!interactive || maxHeight ? 'fake-id' : this.textareaId}
        aria-hidden={!interactive ? true : undefined}
        aria-controls={labelAriaControls}
        data-tid={isMobileFooter || interactive ? TokenInputDataTids.label : undefined}
      >
        {container}
      </label>
    );
  };

  private renderMobileMenu = (): ReactElement => {
    const { maxMenuHeight, renderNotFound, renderTotalCount, totalCount } = this.props;

    const { renderItem } = this.getProps();
    const { loading } = this.state;

    return (
      <TokenInputMobileMenu
        popupMenuId={this.rootId}
        aria-label={this.props['aria-label']}
        aria-labelledby={this.props['aria-labelledby'] ?? this.textareaId}
        ref={(node) => {
          this.tokensInputMenuRef(node);
        }}
        items={this.getMenuItems()}
        loading={loading}
        opened
        maxMenuHeight={maxMenuHeight}
        renderNotFound={renderNotFound}
        renderItem={renderItem}
        onValueChange={this.selectItem}
        renderAddButton={this.renderAddButton}
        renderTotalCount={renderTotalCount}
        totalCount={totalCount}
        size={this.size}
        requestStatus={this.state.requestStatus}
        repeatRequest={this.repeatRequest}
        getItemAriaLabel={this.props.getItemAriaLabel}
        onHighlight={this.handleMenuHighlight}
        mobileFooterComponent={this.renderMobilePopupFooter()}
        onCloseRequest={() => {
          this.cancelRequest();
          this.dispatch({
            type: 'SET_CLOSE_MOBILE_POPUP',
          });
        }}
      />
    );
  };

  /**
   * Сбрасывает введённое пользователем значение.
   * @public
   */
  public reset(): void {
    this.dispatch({ type: 'RESET' });
  }

  private isEqual = (itemA: T, itemB: T) => {
    const { itemToId } = this.getProps();
    return lodashIsEqual(itemToId(itemA), itemToId(itemB));
  };

  private hasValueInItems = (items: T[], value: string | T) => {
    const { valueToString } = this.getProps();
    if (typeof value === 'string') {
      return items.map((item) => valueToString(item)).includes(value);
    }

    return items.some((item) => this.isEqual(item, value));
  };

  private get showAddItemHint() {
    const items = this.state.autocompleteItems?.filter(isSimpleItem);
    const value = this.getProps().valueToItem(this.state.inputValue);
    if (items && this.hasValueInItems(items, value)) {
      return false;
    }

    const selectedItems = this.getProps().selectedItems;
    if (selectedItems && this.hasValueInItems(selectedItems, value)) {
      return false;
    }

    if (this.type === TokenInputType.Combined && this.isInputValueChanged) {
      return true;
    }
  }

  private get type() {
    return this.props.type ? this.props.type : TokenInputType.WithReference;
  }

  private get menuRef(): Menu | null {
    return this.tokensInputMenu && this.tokensInputMenu.getMenuRef();
  }

  private get isCursorVisible() {
    return this.isCursorVisibleForState(this.state);
  }

  private get isEditingMode() {
    return this.state.editingTokenIndex > -1;
  }

  private isCursorVisibleForState(state: TokenInputState<T>) {
    return state.inFocus && (state.editingTokenIndex > -1 || state.activeTokens.length === 0);
  }

  private inlineInputRef = (node: HTMLTextAreaElement | null) => {
    if (!this.usesMobilePopup || !this.state.showMobilePopup) {
      this.input = node;
    }
  };

  private mobileInputRef = (node: HTMLTextAreaElement | null) => {
    if (this.usesMobilePopup && !!this.state.showMobilePopup) {
      this.input = node;
    }
  };

  private tokensInputMenuRef = (node: TokenInputMenu<T> | TokenInputMobileMenu<T> | null) => {
    this.tokensInputMenu = node;
  };

  private textHelperRef = (node: TextWidthHelper) => {
    this.textHelper = node;
  };

  private inlineWrapperRef = (node: HTMLLabelElement | null) => {
    if (!this.usesMobilePopup || !this.state.showMobilePopup) {
      this.wrapper = node;
    }
  };

  private mobileWrapperRef = (node: HTMLLabelElement | null) => {
    if (this.usesMobilePopup && !!this.state.showMobilePopup) {
      this.wrapper = node;
    }
  };

  private getMenuItems() {
    if (this.state.requestStatus === ComboBoxRequestStatus.Failed) {
      return null;
    }
    return this.state.autocompleteItems;
  }

  private dispatch = (action: TokenInputAction, cb?: () => void) => {
    this.setState((prevState) => tokenInputReducer(prevState, action), cb);
  };

  private updateInputTextWidth() {
    if (this.textHelper) {
      // в IE текст иногда не помещается в input
      // из-за округления, поэтому округляем явно
      const inputValueWidth = parseFloat(this.textHelper.getTextWidth().toFixed(2));
      const inputValueHeight = parseFloat(this.textHelper.getTextHeight().toFixed(2));

      this.dispatch({ type: 'SET_INPUT_VALUE_WIDTH', payload: inputValueWidth }, LayoutEvents.emit);
      this.dispatch({ type: 'SET_INPUT_VALUE_HEIGHT', payload: inputValueHeight }, LayoutEvents.emit);
    }
  }

  private handleMenuHighlight = (id?: string) => {
    this.dispatch({ type: 'SET_ACTIVE_DESCENDANT', payload: id });
  };

  private handleInputFocus = (event: FocusEvent<HTMLTextAreaElement>) => {
    if (this.usesMobilePopup) {
      if (!this.state.showMobilePopup) {
        this.dispatch({ type: 'SET_SHOW_MOBILE_POPUP' });
        return;
      }
    }

    if (!this.state.inFocus) {
      this.dispatch({ type: 'SET_FOCUS_IN' });
      this.getProps().onFocus(event);
    }
  };

  private handleInputBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
    const isBlurToMenu = this.isBlurToMenu(event);

    if (this.usesMobilePopup) {
      return;
    }

    if (!isBlurToMenu) {
      this.handleOutsideBlur();
    }

    if (isBlurToMenu || this.state.preventBlur) {
      event.preventDefault();
      // первый focus нужен для предотвращения/уменьшения моргания в других браузерах
      this.input?.focus({ preventScroll: true });
      // в firefox не работает без второго focus
      this.globalObject.requestAnimationFrame?.(() => this.input?.focus({ preventScroll: true }));

      this.dispatch({ type: 'SET_PREVENT_BLUR', payload: false });
    } else {
      this.cancelRequest();
      this.dispatch({ type: 'BLUR' });
      this.getProps().onBlur(event);
    }
  };

  private handleOutsideBlur = () => {
    const { inputValue, autocompleteItems: allItems } = this.state;
    const autocompleteItems = allItems?.filter(isSimpleItem);

    if (inputValue === '') {
      // если стерли содержимое токена в режиме редактирования, то удаляем токен
      if (this.isEditingMode) {
        this.finishTokenEdit();
      }
      return;
    }

    // если не изменилось значение токена при редактировании
    if (this.isEditingMode && !this.isTokenValueChanged) {
      this.finishTokenEdit();
      return;
    }

    if (this.state.loading || this.state.requestStatus === ComboBoxRequestStatus.Failed) {
      return;
    }

    // чекаем автокомплит на совпадение с введенным значением в инпут
    if (autocompleteItems && autocompleteItems.length === 1) {
      const item = autocompleteItems[0];

      if (this.getProps().valueToString(item) === inputValue) {
        this.isEditingMode ? this.finishTokenEdit() : this.selectItem(item);

        return;
      }
    }

    if (this.isInputChanged) {
      this.checkForUnexpectedInput();
    }
  };

  private get isInputChanged() {
    if (this.isEditingMode) {
      return this.isTokenValueChanged;
    }

    return this.isInputValueChanged;
  }

  private get isInputValueChanged() {
    const { inputValue } = this.state;

    return inputValue !== '';
  }

  private get isTokenValueChanged() {
    const { inputValue, editingTokenIndex } = this.state;
    const { valueToString, selectedItems } = this.getProps();

    if (this.isEditingMode) {
      return valueToString(selectedItems[editingTokenIndex]) !== inputValue;
    }

    return false;
  }

  private isBlurToMenu = (event: FocusEvent<HTMLElement>) => {
    if (this.menuRef && this.globalObject.document) {
      const menu = getRootNode(this.tokensInputMenu?.getMenuRef());
      const relatedTarget = event.relatedTarget || this.globalObject.document.activeElement;

      if (menu && menu.contains(relatedTarget)) {
        return true;
      }
    }
    return false;
  };

  private handleWrapperMouseDown = (event: React.MouseEvent<HTMLElement>) => {
    this.dispatch({ type: 'SET_PREVENT_BLUR', payload: true });
    const target = event.target as HTMLElement;
    const isClickOnToken = target && this.wrapper?.contains(target) && target !== this.wrapper && target !== this.input;
    if (!isClickOnToken) {
      this.dispatch({ type: 'REMOVE_ALL_ACTIVE_TOKENS' });
    }
  };

  private handleWrapperMouseUp = (e: React.MouseEvent<HTMLElement>) => {
    // Имитируем поведение label, когда задан maxHeight.
    if (
      this.props.maxHeight &&
      e.target === this.scrollContainerInnerRef.current &&
      (this.state.activeTokens.length !== 0 || !this.state.inFocus)
    ) {
      this.dispatch({ type: 'BLUR' });
      this.dispatch({ type: 'SET_FOCUS_IN' });
      this.focusInput();
      this.input?.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
    this.dispatch({ type: 'SET_PREVENT_BLUR', payload: false });
  };

  private handleCopy = (event: any) => {
    if (!this.state.inFocus || this.state.activeTokens.length === 0 || this.isCursorVisible) {
      return;
    }
    event.preventDefault();
    const { selectedItems, valueToString, delimiters } = this.getProps();
    // упорядочивание токенов по индексу
    const tokens = this.state.activeTokens
      .map((token) => selectedItems.indexOf(token))
      .sort()
      .map((index) => selectedItems[index])
      .map((item) => valueToString(item));
    event.clipboardData.setData('text/plain', tokens.join(delimiters[0]));
  };

  private get isDelimiterInputEnabled(): boolean {
    return this.type !== TokenInputType.WithReference;
  }

  private inputValueEndsWithDelimiter(value: string): boolean {
    return this.getProps().delimiters.some((delimiter) => value.endsWith(delimiter));
  }

  private splitValueByDelimiters(value: string): string[] {
    const pattern = this.getProps()
      .delimiters.map((delimiter) => delimiter.replace(/[\\^\-[\]]/g, '\\$&'))
      .join('');
    return value.split(new RegExp(`[${pattern}]+`));
  }

  private canAcceptInputAsToken(value: string): boolean {
    if (!value) {
      return false;
    }

    const { isTokenValid } = this.props;
    if (!isTokenValid) {
      return true;
    }

    return isTokenValid(value);
  }

  private rejectIfInvalidToken(value: string): boolean {
    if (!value || !this.props.isTokenValid) {
      return false;
    }
    if (this.props.isTokenValid(value)) {
      return false;
    }
    this.blink();
    return true;
  }

  private hasExactAutocompleteMatch(value: string): boolean {
    const { valueToString } = this.getProps();
    return this.state.autocompleteItems?.filter(isSimpleItem).some((item) => valueToString(item) === value) ?? false;
  }

  private createItemsFromTokens(tokens: string[], selectedItems: T[]): { items: T[]; remainder: string } {
    const { valueToItem, delimiters } = this.getProps();
    const items: T[] = [];
    let remainder = '';
    const joinDelimiter = delimiters[0] ?? ',';

    for (let index = 0; index < tokens.length; index++) {
      const token = tokens[index];
      if (!token) {
        continue;
      }

      if (!this.canAcceptInputAsToken(token)) {
        remainder = tokens.slice(index).filter(Boolean).join(joinDelimiter);
        break;
      }

      const item = valueToItem(token);
      if (item && !this.hasValueInItems(selectedItems.concat(items), item)) {
        items.push(item);
      }
    }

    return { items, remainder };
  }

  private tryApplyDelimiterFromInputValue(rawValue: string): false | { nextInputValue: string } {
    const { delimiters, selectedItems, onValueChange } = this.getProps();
    const trailingDelimiter = delimiters.find((delimiter) => rawValue.endsWith(delimiter));
    if (!trailingDelimiter) {
      return false;
    }

    const valueWithoutTrailingDelimiter = rawValue.slice(0, rawValue.length - trailingDelimiter.length);

    if (this.isEditingMode) {
      if (valueWithoutTrailingDelimiter !== '') {
        if (this.rejectIfInvalidToken(valueWithoutTrailingDelimiter)) {
          this.dispatch({ type: 'UPDATE_QUERY', payload: valueWithoutTrailingDelimiter });
          return { nextInputValue: valueWithoutTrailingDelimiter };
        }

        this.dispatch({ type: 'UPDATE_QUERY', payload: valueWithoutTrailingDelimiter }, () => {
          this.finishTokenEdit();
        });
        return { nextInputValue: valueWithoutTrailingDelimiter };
      }
      return { nextInputValue: this.state.inputValue };
    }

    if (valueWithoutTrailingDelimiter === '') {
      this.dispatch({ type: 'CLEAR_INPUT' });
      this.tryGetItems();
      return { nextInputValue: '' };
    }

    const tokens = this.splitValueByDelimiters(valueWithoutTrailingDelimiter);
    const { items, remainder } = this.createItemsFromTokens(tokens, selectedItems);

    if (items.length > 0) {
      onValueChange(selectedItems.concat(items));
    }

    if (remainder) {
      this.blink();
      this.dispatch({ type: 'SET_AUTOCOMPLETE_ITEMS', payload: undefined });
      this.dispatch({ type: 'UPDATE_QUERY', payload: remainder }, () => this.tryGetItems(remainder));
      return { nextInputValue: remainder };
    }

    this.dispatch({ type: 'CLEAR_INPUT' });
    this.tryGetItems();
    return { nextInputValue: '' };
  }

  private handleInputPaste = (event: React.ClipboardEvent<HTMLElement>) => {
    if (this.type === TokenInputType.WithReference || !event.clipboardData) {
      return;
    }
    const paste = event.clipboardData.getData('text');
    const { delimiters, selectedItems, onValueChange } = this.getProps();
    if (delimiters.some((delimiter) => paste.includes(delimiter))) {
      event.preventDefault();
      event.stopPropagation();
      const tokens = this.splitValueByDelimiters(paste.trim());
      const { items, remainder } = this.createItemsFromTokens(tokens, selectedItems);

      if (items.length > 0) {
        onValueChange(selectedItems.concat(items));
      }

      this.menuNavigatedByUser = false;
      this.dispatch({ type: 'SET_AUTOCOMPLETE_ITEMS', payload: undefined });
      if (remainder) {
        this.blink();
        this.dispatch({ type: 'UPDATE_QUERY', payload: remainder }, () => this.tryGetItems(remainder));
        this.props.onInputValueChange?.(remainder);
      } else {
        this.tryGetItems();
      }
    }
  };

  private repeatRequest = () => {
    this.tryGetItems(this.state.inputValue);
    this.input?.focus();
  };

  private cancelRequest = () => {
    this.requestId += 1;
  };

  private tryGetItems = async (query = '') => {
    if (!this.props.getItems || (!this.isInputValueChanged && this.props.hideMenuIfEmptyInputValue)) {
      this.cancelRequest();
      return;
    }
    this.requestId += 1;
    const expectingId = this.requestId;
    this.dispatch({ type: 'SET_LOADING', payload: true });
    let autocompleteItems: Array<TokenInputExtendedItem<T>>;
    try {
      autocompleteItems = await this.props.getItems(query);
    } catch {
      if (expectingId !== this.requestId) {
        return;
      }
      this.dispatch({ type: 'SET_REQUEST_FAILURE' });
      this.globalObject.requestAnimationFrame?.(() => this.menuRef?.highlightItem(0));
      return;
    }
    if (expectingId !== this.requestId) {
      return;
    }

    const { selectedItems, valueToItem, valueToString } = this.getProps();
    const isSelectedItem = (item: T) => this.hasValueInItems(selectedItems, item);
    const isEditingItem = (item: T) => {
      const editingItem = selectedItems[this.state.editingTokenIndex];
      return !!editingItem && this.isEqual(item, editingItem);
    };

    const autocompleteItemsUnique = autocompleteItems.filter((item) =>
      isSimpleItem(item) ? !isSelectedItem(item) || isEditingItem(item) : true,
    );
    const autocompleteItemsUniqueSimple = autocompleteItemsUnique.filter(isSimpleItem);

    if (this.isEditingMode) {
      const editingItem = selectedItems[this.state.editingTokenIndex];
      if (
        this.isEqual(editingItem, valueToItem(this.state.inputValue)) &&
        !this.hasValueInItems(autocompleteItemsUniqueSimple, editingItem)
      ) {
        autocompleteItemsUnique.unshift(editingItem);
      }
    }

    if (query === '' || this.isInputValueChanged) {
      this.dispatch({ type: 'SET_AUTOCOMPLETE_ITEMS', payload: autocompleteItemsUnique }, () => {
        LayoutEvents.emit();
        this.highlightMenuItem();
      });
    } else {
      this.dispatch({ type: 'SET_LOADING', payload: false });
    }
    const selectItemIndex = autocompleteItemsUniqueSimple.findIndex(
      (item) => valueToString(item).toLowerCase() === this.state.inputValue.toLowerCase(),
    );
    const applyMenuHighlight = () => {
      if (selectItemIndex < 0) {
        this.menuRef?.highlightFirst();
      } else {
        this.menuRef?.highlightItem(selectItemIndex);
      }
    };
    this.globalObject.requestAnimationFrame?.(applyMenuHighlight);
  };

  private handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    this.props.onKeyDown?.(event);

    if (event.defaultPrevented) {
      return;
    }

    if (this.isCursorVisible) {
      this.handleInputKeyDown(event);
    } else {
      this.handleWrapperKeyDown(event);
    }
  };

  private handleInputKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();

    if (
      (this.isDelimiterInputEnabled && this.getProps().delimiters.some((delimiter) => e.key === delimiter)) ||
      (isKeyEnter(e) && this.type === TokenInputType.WithoutReference)
    ) {
      e.preventDefault();
      const newValue = this.state.inputValue;
      if (newValue !== '') {
        if (this.isEditingMode) {
          this.finishTokenEdit();
        } else {
          this.handleAddItem();
        }
      }
    }
    const isRightmostTokenNotDisabled = !this.isTokenDisabled(this.getProps().selectedItems.length - 1);
    const canSetValueToInput =
      this.showAddItemHint ||
      (this.state.autocompleteItems?.length ?? 0) > 0 ||
      this.state.requestStatus === ComboBoxRequestStatus.Failed;

    switch (true) {
      case isKeyEnter(e):
        if (this.type !== TokenInputType.WithoutReference) {
          if (
            !this.menuNavigatedByUser &&
            !this.hasExactAutocompleteMatch(this.state.inputValue) &&
            this.rejectIfInvalidToken(this.state.inputValue)
          ) {
            // free-text rejected: blink already done, do not select menu item
          } else if (canSetValueToInput && this.menuRef) {
            this.menuRef.enter(e);
          }
        }
        // don't allow textarea
        // became multiline
        e.preventDefault();
        break;
      case isKeyArrowVertical(e):
        e.preventDefault();
        if (this.menuRef) {
          this.menuNavigatedByUser = true;
          if (isKeyArrowUp(e)) {
            this.menuRef.up();
          } else {
            this.menuRef.down();
          }
        }
        break;
      case isKeyEscape(e):
        this.input?.blur();
        break;
      case isKeyBackspace(e):
        if (!this.isEditingMode && isRightmostTokenNotDisabled) {
          this.moveFocusToLastToken();
        }
        break;
      case isKeyArrowLeft(e):
        if (this.input?.selectionStart === 0) {
          const index = this.getAvailableTokenIndex(this.getProps().selectedItems.length);
          const itemNew = this.getProps().selectedItems[index];
          if (itemNew) {
            this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: [itemNew] }, this.scrollToSelection);
          }
        }
        break;
    }
  };

  private moveFocusToLastToken() {
    const items = this.getProps().selectedItems;
    if (this.state.inputValue === '' && items && items.length > 0) {
      this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: items.slice(-1) }, this.scrollToSelection);
    }
  }

  private focusInput = (options?: FocusOptions) => {
    this.globalObject.requestAnimationFrame?.(() => this.input?.focus(options));
    if (this.usesMobilePopup && !this.state.showMobilePopup) {
      this.dispatch({ type: 'SET_SHOW_MOBILE_POPUP' });
    }
  };

  private selectInputText = () => {
    if (this.input) {
      this.input.setSelectionRange(0, this.state.inputValue.length);
    }
  };

  private handleWrapperKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const { selectedItems, onValueChange } = this.getProps();
    switch (true) {
      case isKeyBackspace(e):
      case isKeyDelete(e): {
        const indexOfActiveToken = this.getProps().selectedItems.indexOf(
          this.state.activeTokens[this.state.activeTokens.length - 1],
        );
        if (!this.isEditingMode && !this.isTokenDisabled(indexOfActiveToken)) {
          const itemsNew = selectedItems.filter((item) => !this.hasValueInItems(this.state.activeTokens, item));
          onValueChange(itemsNew);
          this.dispatch({ type: 'REMOVE_ALL_ACTIVE_TOKENS' }, () => {
            LayoutEvents.emit();
            this.input?.focus();
          });
        }
        break;
      }
      case isKeyArrowHorizontal(e):
        this.handleWrapperArrows(e);
        break;
      case isKeyEscape(e):
        this.wrapper?.blur();
        break;
      case isKeyEnter(e):
        e.preventDefault();
        if (this.state.activeTokens.length === 1) {
          this.handleTokenEdit(this.state.activeTokens[0]);
        }
        break;
      case isShortcutSelectAll(e):
        e.preventDefault();
        this.dispatch({
          type: 'SET_ACTIVE_TOKENS',
          payload: selectedItems.filter((item) => !this.isTokenDisabled(selectedItems.indexOf(item))),
        });
        break;
    }
  };

  private handleWrapperArrows = (e: KeyboardEvent<HTMLElement>) => {
    e.preventDefault();
    const selectedItems = this.getProps().selectedItems;
    const activeTokens = this.state.activeTokens;
    const activeItemIndex = selectedItems.indexOf(activeTokens[0]);
    const isRightDirection = isKeyArrowRight(e);
    const newItemIndex = this.getAvailableTokenIndex(activeItemIndex, isKeyArrowLeft(e));
    const isLeftEdge = newItemIndex === activeItemIndex && isKeyArrowLeft(e);
    const isRightEdge = newItemIndex === selectedItems.length && isRightDirection;

    if (!e.shiftKey && activeTokens.length > 1) {
      const activeIndices = activeTokens.map((item) => selectedItems.indexOf(item));
      const edgeIndex = isRightDirection ? Math.max(...activeIndices) : Math.min(...activeIndices);
      const isRightEdgeOfSelection =
        isRightDirection && this.getAvailableTokenIndex(edgeIndex, false) === selectedItems.length;
      const nextActiveTokens = isRightEdgeOfSelection ? [] : [selectedItems[edgeIndex]];
      this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: nextActiveTokens }, this.scrollToSelection);
      return;
    }

    if (!e.shiftKey && activeTokens.length === 1) {
      this.handleWrapperArrowsWithoutShift(isLeftEdge, isRightEdge, newItemIndex);
    } else {
      this.handleWrapperArrowsWithShift(isLeftEdge, isRightEdge, isRightDirection, newItemIndex, activeItemIndex);
    }
  };

  private scrollToSelection = () => {
    const activeItemIndex = this.getProps().selectedItems.indexOf(this.state.activeTokens[0]);
    // TextWidthHelper is the first child; each token renders one root element.
    const node =
      activeItemIndex < 0
        ? this.input
        : (this.scrollContainerInnerRef.current?.children.item(activeItemIndex + 1) as HTMLElement | null);

    this.scrollContainerRef.current?.scrollTo(node);
  };

  private handleWrapperArrowsWithoutShift = (isLeftEdge: boolean, isRightEdge: boolean, newItemIndex: number) => {
    if (isRightEdge) {
      this.dispatch({ type: 'REMOVE_ALL_ACTIVE_TOKENS' }, this.scrollToSelection);
    } else if (!isLeftEdge) {
      this.dispatch(
        {
          type: 'SET_ACTIVE_TOKENS',
          payload: [this.getProps().selectedItems[newItemIndex]],
        },
        this.scrollToSelection,
      );
    }
  };

  private handleWrapperArrowsWithShift = (
    isLeftEdge: boolean,
    isRightEdge: boolean,
    isRightDirection: boolean,
    newItemIndex: number,
    activeItemIndex: number,
  ) => {
    const { selectedItems } = this.getProps();
    const { activeTokens } = this.state;
    const isActive = (item: (typeof selectedItems)[number]) =>
      activeTokens.some((activeItem) => this.isEqual(activeItem, item));

    const currentItem = selectedItems[activeItemIndex];
    const selectionWithoutCurrentItem = () => activeTokens.filter((item) => !this.isEqual(item, currentItem));

    if (isLeftEdge || isRightEdge) {
      /** Когда стрелка упирается в край, дальше двигаться нельзя.
       * Проверяем ближайший доступный токен в обратном направлении,
       * пропуская disabled токены.
         Если текущий токен выделен, а сосед не выделен или его нет,
         снимаем выделение с текущего токена.
         Если сосед тоже выделен, сохраняем выделение. */
      const searchNeighborToLeft = isRightDirection;
      const neighborIndex = this.getAvailableTokenIndex(activeItemIndex, searchNeighborToLeft);
      const neighborItem = selectedItems[neighborIndex];
      const hasNoNeighbor = neighborIndex === activeItemIndex;
      const canRemoveCurrentItem = isActive(currentItem) && (hasNoNeighbor || !isActive(neighborItem));

      if (canRemoveCurrentItem) {
        this.dispatch(
          {
            type: 'SET_ACTIVE_TOKENS',
            payload: selectionWithoutCurrentItem(),
          },
          this.scrollToSelection,
        );
      }

      return;
    }

    const targetItem = selectedItems[newItemIndex];
    const isShrinkingSelection = isActive(targetItem);
    const nextActiveTokens = isShrinkingSelection
      ? selectionWithoutCurrentItem()
      : [targetItem, ...activeTokens.filter((item) => !this.isEqual(item, targetItem))];

    this.dispatch(
      {
        type: 'SET_ACTIVE_TOKENS',
        payload: nextActiveTokens,
      },
      this.scrollToSelection,
    );
  };

  private handleValueChange = (items: T[]) => {
    this.getProps().onValueChange(items);
  };

  private handleAddItem = () => {
    const { inputValue } = this.state;
    if (!inputValue) {
      return;
    }
    if (this.rejectIfInvalidToken(inputValue)) {
      return;
    }

    const item = this.getProps().valueToItem(inputValue);
    if (item) {
      this.selectItem(item);
    }
  };

  private selectItem = (item: T) => {
    const { selectedItems: allItems, valueToString } = this.getProps();
    const selectedItems = allItems.filter(isSimpleItem);
    if (this.isEditingMode) {
      this.dispatch({ type: 'UPDATE_QUERY', payload: valueToString(item) }, this.finishTokenEdit);
    } else if (!this.hasValueInItems(selectedItems, item)) {
      this.handleValueChange(selectedItems.concat([item]));
      this.dispatch({ type: 'CLEAR_INPUT' });
      this.tryGetItems();
    }
  };

  private handleRemoveToken = (item: T) => {
    this.props.onValueChange?.(this.getProps().selectedItems.filter((_) => !this.isEqual(_, item)));
    const filteredActiveTokens = this.state.activeTokens.filter((_) => !this.isEqual(_, item));

    this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: filteredActiveTokens });
    if (filteredActiveTokens.length === 0 && !(this.usesMobilePopup && this.state.showMobilePopup)) {
      this.focusInput({ preventScroll: true });
    }

    this.tryGetItems();
  };

  private handleTokenClick = (event: React.MouseEvent<HTMLElement>, itemNew: T) => {
    const items = this.state.activeTokens;
    if (event.ctrlKey) {
      const newItems = this.hasValueInItems(this.state.activeTokens, itemNew)
        ? items.filter((item) => !this.isEqual(item, itemNew))
        : [...items, itemNew];
      this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: newItems });
    } else {
      this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: [itemNew] });
    }
    this.focusInput({ preventScroll: true });
  };

  private handleTokenEdit = (itemNew: T) => {
    const { selectedItems, valueToString } = this.getProps();
    const editingTokenIndex = selectedItems.findIndex((item) => this.isEqual(item, itemNew));
    this.dispatch({ type: 'SET_EDITING_TOKEN_INDEX', payload: editingTokenIndex });

    if (this.isInputValueChanged) {
      if (this.state.reservedInputValue === undefined) {
        this.dispatch({ type: 'SET_TEMPORARY_QUERY', payload: this.state.inputValue });
      }
    }
    this.dispatch({ type: 'UPDATE_QUERY', payload: valueToString(itemNew) }, this.selectInputText);
    this.dispatch({ type: 'REMOVE_ALL_ACTIVE_TOKENS' });

    this.tryGetItems();
  };

  private finishTokenEdit = () => {
    const { selectedItems, valueToString } = this.getProps();
    const { editingTokenIndex, inputValue, reservedInputValue, autocompleteItems } = this.state;

    const autocompleteMatch = autocompleteItems
      ?.filter(isSimpleItem)
      .find((item) => valueToString(item) === inputValue);
    const editedItem = autocompleteMatch ?? this.getProps().valueToItem(inputValue);

    if (this.isInputValueChanged && !autocompleteMatch) {
      if (!inputValue || this.rejectIfInvalidToken(inputValue)) {
        return;
      }
    }

    const newItems = selectedItems.concat([]);

    if (!this.hasValueInItems(selectedItems, editedItem)) {
      newItems.splice(editingTokenIndex, 1, ...(this.isInputValueChanged ? [editedItem] : []));
      this.handleValueChange(newItems);
    }

    this.dispatch({ type: 'REMOVE_EDITING_TOKEN_INDEX' });

    if (reservedInputValue) {
      this.dispatch({ type: 'UPDATE_QUERY', payload: reservedInputValue });
      this.dispatch({ type: 'REMOVE_TEMPORARY_QUERY' });
    } else {
      this.dispatch({ type: 'CLEAR_INPUT' });
    }

    if (newItems.length === selectedItems.length) {
      this.dispatch({ type: 'SET_ACTIVE_TOKENS', payload: [newItems[editingTokenIndex]] });
    }
  };

  private checkForUnexpectedInput = () => {
    const { inputValue } = this.state;
    const { onUnexpectedInput } = this.props;

    // чекаем не возвращает ли что-нибудь обработчик
    const returnedValue = onUnexpectedInput?.(inputValue);

    if (returnedValue === undefined) {
      if (this.type === TokenInputType.WithoutReference) {
        this.handleAddItem();
      }

      return;
    }

    if (returnedValue === null) {
      this.dispatch({ type: 'CLEAR_INPUT' }, () => {
        if (this.isEditingMode) {
          this.finishTokenEdit();
        }
      });

      return;
    }

    if (returnedValue) {
      const returnedInputValue = this.getProps().valueToString(returnedValue);
      if (this.rejectIfInvalidToken(returnedInputValue)) {
        return;
      }
      this.selectItem(returnedValue);
    }
  };

  private handleChangeInputValue = (event: ChangeEvent<HTMLTextAreaElement>) => {
    this.dispatch({ type: 'REMOVE_ALL_ACTIVE_TOKENS' });
    this.menuNavigatedByUser = false;
    let query = event.target.value.trimLeft();

    if (query.endsWith(' ')) {
      query = query.trimRight() + ' ';
    }
    if (this.isInputValueChanged && query === '') {
      this.dispatch({ type: 'SET_AUTOCOMPLETE_ITEMS', payload: undefined });
    }
    if (this.isDelimiterInputEnabled && this.inputValueEndsWithDelimiter(query)) {
      const delimiterResult = this.tryApplyDelimiterFromInputValue(query);
      if (delimiterResult) {
        this.props.onInputValueChange?.(delimiterResult.nextInputValue);
        return;
      }
    }
    this.dispatch({ type: 'UPDATE_QUERY', payload: query }, () => {
      this.tryGetItems(query);
    });
    if (this.props.onInputValueChange) {
      this.props.onInputValueChange(query);
    }
  };

  private highlightMenuItem = () => {
    if (this.menuRef && this.state.autocompleteItems && this.state.autocompleteItems.length > 0) {
      this.menuRef.highlightFirst();
    }
  };

  private renderTokensStart = (interactive = true) => {
    const { editingTokenIndex } = this.state;
    const selectedItems = this.getProps().selectedItems;
    const delimiter = editingTokenIndex >= 0 ? editingTokenIndex : selectedItems.length;
    return selectedItems.slice(0, delimiter).map((x, index) => this.renderToken(x, index, interactive));
  };

  private renderTokensEnd = (interactive = true) => {
    if (this.state.editingTokenIndex >= 0) {
      const startIndex = this.state.editingTokenIndex + 1;
      return this.getProps()
        .selectedItems.slice(startIndex)
        .map((x, index) => this.renderToken(x, startIndex + index, interactive));
    }
  };

  private renderToken = (item: T, index: number, interactive = true) => {
    const { renderToken = defaultRenderToken, disabled } = this.props;

    const isActive = this.state.activeTokens.includes(item);

    // TODO useCallback
    const handleIconClick: React.MouseEventHandler<HTMLElement> = (event) => {
      event.stopPropagation();

      if (!this.isEditingMode) {
        this.handleRemoveToken(item);
      }
    };

    // TODO useCallback
    const handleTokenClick: React.MouseEventHandler<HTMLDivElement> = (event) => {
      event.stopPropagation();

      if (!this.isEditingMode) {
        this.handleTokenClick(event, item);
      }
    };

    const handleTokenDoubleClick: React.MouseEventHandler<HTMLDivElement> = (event) => {
      event.stopPropagation();

      if (!this.isEditingMode && !disabled && interactive) {
        this.handleTokenEdit(item);
      }
    };

    const renderedToken = renderToken(
      item as T & AnyObject,
      {
        size: this.size,
        isActive,
        onClick: interactive ? handleTokenClick : undefined,
        onDoubleClick: interactive ? handleTokenDoubleClick : undefined,
        onRemove: interactive ? handleIconClick : undefined,
        disabled,
      },
      index,
    );

    if (interactive) {
      this.memoizedTokens.set(this.props.selectedItems?.indexOf(item), renderedToken);
    }
    return renderedToken;
  };

  private renderAddButton = (value = this.state.inputValue): React.ReactNode | undefined => {
    if (!this.showAddItemHint) {
      return;
    }

    if (this.props.renderAddButton) {
      return this.props.renderAddButton(value, this.handleAddItem);
    }

    const { addButtonComment, addButtonInvalidComment, addButtonTitle } = this.locale;
    const isInvalid = !this.canAcceptInputAsToken(value);

    return (
      <MenuItem
        onClick={this.handleAddItem}
        comment={isInvalid ? addButtonInvalidComment : addButtonComment}
        disabled={isInvalid}
        key="renderAddButton"
      >
        {`${addButtonTitle} \u00AB${value}\u00BB`}
      </MenuItem>
    );
  };

  private isTokenDisabled = (itemIndex: number) => {
    let renderedToken;
    if (this.memoizedTokens.has(itemIndex)) {
      renderedToken = this.memoizedTokens.get(itemIndex);
    } else if (itemIndex < 0 || itemIndex > this.getProps().selectedItems.length - 1) {
      return false;
    } else {
      renderedToken = this.renderToken(this.getProps().selectedItems[itemIndex], itemIndex) as React.ReactElement<
        TokenInputProps<unknown>
      >;
    }
    return renderedToken.props.disabled;
  };

  private getAvailableTokenIndex = (startIndex: number, isDirectionLeft = true) => {
    const { selectedItems } = this.getProps();
    const step = isDirectionLeft ? -1 : +1;
    let availableIndex = startIndex + step;

    while (availableIndex >= 0 && availableIndex < selectedItems.length && this.isTokenDisabled(availableIndex)) {
      availableIndex += step;
    }

    return availableIndex < 0 ? startIndex : availableIndex;
  };
}

function isSimpleItem<T>(item: TokenInputExtendedItem<T>): item is T {
  return !isFunction(item) && !React.isValidElement(item);
}
