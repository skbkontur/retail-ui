import type { Emotion } from '@emotion/css/create-instance';
import invariant from 'invariant';
import debounce from 'lodash.debounce';
import type { AriaAttributes, HTMLAttributes, ReactNode, ReactPortal } from 'react';
import React from 'react';
import warning from 'warning';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { Menu } from '../../internal/Menu/index.js';
import { MobilePopup } from '../../internal/MobilePopup/index.js';
import { Popup, type PopupPositionsType } from '../../internal/Popup/index.js';
import { RenderLayer } from '../../internal/RenderLayer/index.js';
import { ZIndex } from '../../internal/ZIndex/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import {
  isKeyArrowDown,
  isKeyArrowUp,
  isKeyArrowVertical,
  isKeyEnd,
  isKeyEnter,
  isKeyEscape,
  isKeyHome,
  isKeySpace,
  isKeyTab,
} from '../../lib/events/keyboard/identifiers.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { filterProps } from '../../lib/filterProps.js';
import { getMenuPositions } from '../../lib/getMenuPositions.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { locale } from '../../lib/locale/decorators.js';
import { reactGetTextContent } from '../../lib/reactGetTextContent.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { getRootNode, rootNode } from '../../lib/rootNode/index.js';
import { SizeControlContext } from '../../lib/size/SizeControlContext.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import { getMenuProgressiveRadius } from '../../lib/theming/getMenuProgressiveRadius.js';
import type { Theme, ThemeIn } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../lib/theming/ThemeFactory.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { SizeProp } from '../../lib/types/props.js';
import { getRandomID, isFunction, isNonNullable, isReactUINode } from '../../lib/utils.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { ButtonProps } from '../Button/index.js';
import { Button } from '../Button/index.js';
import { Input } from '../Input/index.js';
import { getStyles as getLinkStyles } from '../Link/Link.styles.js';
import type { MenuHeaderProps } from '../MenuHeader/index.js';
import { MenuItem } from '../MenuItem/index.js';
import type { MenuItemProps } from '../MenuItem/index.js';
import { MenuSeparator } from '../MenuSeparator/index.js';
import { responsiveLayout } from '../ResponsiveLayout/decorator.js';
import { ArrowDownIcon } from './ArrowDownIcon.js';
import { Item } from './Item.js';
import type { SelectLocale } from './locale/index.js';
import { SelectLocaleHelper } from './locale/index.js';
import { getStyles } from './Select.styles.js';
import { getSelectTheme } from './selectTheme.js';
import { SelectDataTids } from './tids.js';

export * from './tids.js';

export interface ButtonParams extends Pick<
  AriaAttributes,
  'aria-describedby' | 'aria-controls' | 'aria-label' | 'aria-expanded' | 'aria-labelledby'
> {
  /** Блокирует компонент. */
  disabled?: boolean;

  /** Задаёт лейбл. */
  label: React.ReactNode;

  /** Событие нажатия на компонент. */
  onClick: () => void;

  /** Событие нажатия кнопки на клавиатуре. */
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;

  /** Определяет, открыто ли выпадающее меню. */
  opened: boolean;

  /** Определяет, есть ли Placeholder. */
  isPlaceholder: boolean;

  /** Задает размер контрола. */
  size: SizeProp;
}

const PASS_BUTTON_PROPS = {
  id: true,
  disabled: true,
  error: true,
  use: true,
  size: true,
  warning: true,
  corners: true,

  onMouseEnter: true,
  onMouseLeave: true,
  onMouseOver: true,
};

export const SelectIds = {
  /** @deprecated ... */
  menu: SelectDataTids.menu,
  menuListbox: SelectDataTids.menuListbox,
} as const;

type SelectItem<TValue, TItem> =
  | [TValue, TItem, React.ReactNode?]
  | TItem
  | TValue
  | React.ReactElement
  | (() => React.ReactElement);

export type SelectUse =
  | 'outline'
  | 'text'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'default'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'fill'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'accent'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'danger'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'success'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'pay'
  /** @deprecated Используйте use="text" или компонент Link */
  | 'link'
  /** @deprecated Используйте use="outline" */
  | 'backless'
  /** @deprecated Используйте use="outline" или use="text" */
  | 'primary';

export interface SelectProps<TValue, TItem>
  extends
    CommonProps,
    Pick<AriaAttributes, 'aria-labelledby' | 'aria-describedby' | 'aria-label'>,
    Pick<HTMLAttributes<HTMLElement>, 'id' | 'role'> {
  /** @ignore */
  _icon?: React.ReactNode;

  /** @ignore */
  _isDropdown?: boolean;

  /** Отрисовывает кнопку. */
  _renderButton?: (params: ButtonParams) => React.ReactNode;

  /** @ignore */
  corners?: React.CSSProperties;

  /** Значение по умолчанию. */
  defaultValue?: TValue;

  /** Смещение списка относительно поля по горизонтали. При нуле смещения нет, при положительном значении — список сдвигается вправо, при отрицательном — влево.
   * @default 0
   */
  menuOffset?: number;

  /** По умолчанию список рендерится через [паттерн Portal](https://react.dev/reference/react-dom/createPortal). Проп отключает использование Portal и список рендерится как обычный блок с абсолютным позиционированием внутри компонента. */
  disablePortal?: boolean;

  /** Блокирует раскрывающийся список. */
  disabled?: boolean;

  /** Переводит компонент в состояние ошибки. */
  error?: boolean;

  /** Отфильтровывает элементы по заданному паттерну. */
  filterItem?: (value: TValue, item: TItem, pattern: string) => boolean;

  /** Набор значений. Поддерживаются любые перечисляемые типы, в том числе `Array`, `Map`, `Immutable.Map`.
   *
   * Элементы воспринимаются следующим образом:
   * - если элемент — это массив, то первый элемент является значением, второй — отображается в списке, а третий – комментарий;
   * - если элемент не является массивом, то он используется и для отображения, и для значения.
   *
   * Для вставки разделителя между значениями можно использовать `Select.SEP`.
   *
   * @example
   * Вставить невыделяемый элемент со своей разметкой можно так:
   * ```
   * <Select ...
   *   items={[Select.staticElement(() => <div>My Element</div>)]}
   * />
   * ```
   * @example
   * Чтобы добавить стандартный отступ для статического элемента:
   * ```
   * <Select.Item>My Element</Select.Item>
   * ``` */
  items?: Array<SelectItem<TValue, TItem>>;

  /** Максимальная высота раскрывающегося списка. */
  maxMenuHeight?: number;

  /** Максимальная ширина кнопки. */
  maxWidth?: React.CSSProperties['maxWidth'];

  /** Список значений, определяющих расположение списка относительно кнопки. Если во всех позициях список выходит за пределы `viewport`, будет использована первая из этого списка.
   *
   * `"top left"`, `"top center"`, `"top right"`, `"right top"`, `"right middle"`, `"right bottom"`, `"bottom left"`, `"bottom center"`, `"bottom right"`, `"left top"`, `"left middle"`, `"left bottom"`.
   * @default ['bottom left', 'bottom right', 'top left', 'top right'] */
  positions?: PopupPositionsType[];

  /** Фиксирует расположение списка относительно кнопки. */
  menuPos?: 'top' | 'bottom' | 'middle';

  /** Выравнивание списка. */
  menuAlign?: 'left' | 'right';

  /** Ширина списка. */
  menuWidth?: React.CSSProperties['width'];

  /** Событие изменения значения (`value`) в поле. */
  onValueChange?: (value: TValue) => void;

  /** Событие закрытия меню. */
  onClose?: () => void;

  /** Событие наведения мышкой (событие `onmouseenter`). Смотрите разницу с `onMouseOver` в [документации](https://learn.javascript.ru/mousemove-mouseover-mouseout-mouseenter-mouseleave). */
  onMouseEnter?: (e: React.MouseEvent<HTMLElement>) => void;

  /** Событие ухода мышки с объекта (событие `onmouseleave`). */
  onMouseLeave?: (e: React.MouseEvent<HTMLElement>) => void;

  /** Событие наведения мышкой (событие `onmouseover`). */
  onMouseOver?: (e: React.MouseEvent<HTMLElement>) => void;

  /** Событие нажатия кнопки на клавиатуре. */
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;

  /** Событие открытия меню. */
  onOpen?: () => void;

  /** Текст, который отображается если не введено никакое значение. */
  placeholder?: React.ReactNode;

  /** Отрисовывает элементы в списке. */
  renderItem?: (value: TValue, item?: TItem) => React.ReactNode;

  /** Отрисовывает выбранный элемент. */
  renderValue?: (value: TValue, item?: TItem) => React.ReactNode;

  /** Сравнивает `value` с элементом из `items`. */
  areValuesEqual?: (value1: TValue, value2: TValue) => boolean;

  /** Отображает строчку поиска в списке значений. */
  search?: boolean;

  /** Задаёт значение. */
  value?: TValue;

  /** Объект с переменными темы. */
  theme?: ThemeIn | Theme;

  /** Ширина раскрывающегося списка. */
  width?: number | string;

  /** Переводит компонент в состояние предупреждения. */
  warning?: boolean;

  /**
   * Внешний вид кнопки, которая открывает список.
   *
   * - `outline` — с обводкой (по умолчанию)
   * - `text` — без фона и обводки
   *
   * ⚠️ Значения `default`, `fill`, `accent`, `danger`, `success`, `pay`, `link`, `backless` и `primary` устарели.
   * @default outline
   */
  use?: SelectUse;

  /** Размер раскрывающегося списка.
   * @default small
   */
  size?: SizeProp;

  /** HTML-событие `onfocus`. */
  onFocus?: React.FocusEventHandler<HTMLElement>;

  /** HTML-событие `onblur`. */
  onBlur?: React.FocusEventHandler<HTMLElement>;

  /** Текст заголовка списка в мобильной версии. */
  mobileMenuHeaderText?: string;

  /** Отключает выравнивание текста элементов в списке относительно иконок в других элементах. */
  preventIconsOffset?: boolean;

  /** Задает функцию, которая должна возвращать aria-label для пункта меню. */
  getItemAriaLabel?: (value: TValue, item?: TItem) => string | undefined;
}

export interface SelectState<TValue> {
  opened: boolean;
  searchPattern: string;
  value: Nullable<TValue>;
  activeItemId?: string;
}

interface FocusableReactElement extends React.ReactElement<unknown> {
  focus: (event?: unknown) => void;
}

type DefaultProps<TValue, TItem> = Required<
  Pick<SelectProps<TValue, TItem>, 'renderValue' | 'renderItem' | 'areValuesEqual' | 'filterItem' | 'use'>
>;

/**
 * Раскрывающийся список позволяет выбрать значение из заранее известного набора вариантов.
 */
@withRenderEnvironment
@responsiveLayout
@rootNode
@locale('Select', SelectLocaleHelper)
@withSize
// Suggested solutions break current behavior
// eslint-disable-next-line @typescript-eslint/ban-types
export class Select<TValue = {}, TItem = {}> extends React.Component<SelectProps<TValue, TItem>, SelectState<TValue>> {
  public static __KONTUR_REACT_UI__ = 'Select';
  public static displayName = 'Select';

  public static defaultProps: DefaultProps<unknown, ReactNode | ReactPortal> = {
    renderValue,
    renderItem,
    areValuesEqual,
    filterItem,
    use: 'outline',
  };

  public static Item = Item;
  public static SEP = (): React.JSX.Element => <MenuSeparator />;

  public static staticElement = (
    element: React.ReactElement | (() => React.ReactElement),
  ): React.ReactElement | (() => React.ReactElement) => {
    invariant(
      React.isValidElement(element) || typeof element === 'function',
      'Select.staticElement(element) expects element to be a valid react element.',
    );
    return element;
  };

  public state: SelectState<TValue> = {
    opened: false,
    value: this.props.defaultValue,
    searchPattern: '',
    activeItemId: undefined,
  };

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private linkStyles!: ReturnType<typeof getLinkStyles>;
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private size!: SizeProp;
  private isMobileLayout!: boolean;
  private readonly locale!: SelectLocale;
  private menu: Nullable<Menu>;
  private menuId = SelectIds.menuListbox + getRandomID();
  private popupId = SelectIds.menu + getRandomID();
  private fallbackButtonId = `SelectButton-${getRandomID()}`;
  private buttonId = this.fallbackButtonId;
  private buttonElement: FocusableReactElement | null = null;
  private getProps = createPropsGetter(Select.defaultProps);
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private featureFlags!: ReactUIFeatureFlags;

  public componentDidMount() {
    this.warnForDeprecatedUse();
  }

  public componentDidUpdate(prevProps: SelectProps<TValue, TItem>, prevState: SelectState<TValue>) {
    if (prevProps.use !== this.props.use) {
      this.warnForDeprecatedUse();
    }
    if (!prevState.opened && this.state.opened) {
      this.globalObject.addEventListener?.('popstate', this.close);
      this.scheduleScrollToSelectedItem();
    }
    if (prevState.opened && !this.state.opened) {
      this.globalObject.removeEventListener?.('popstate', this.close);
    }
  }

  private warnForDeprecatedUse() {
    if (this.props._isDropdown) {
      return;
    }

    const use = this.getProps().use;
    warning(
      use === 'outline' || use === 'text',
      `[Select]: use="${use}" has been deprecated. Please, use use="outline" or use="text" instead.`,
    );
  }

  public render(): React.JSX.Element {
    this.linkStyles = getLinkStyles(this.emotion);
    this.styles = getStyles(this.emotion);

    return (
      <ReactUIFeatureFlagsContext.Consumer>
        {(flags) => {
          this.featureFlags = getFullReactUIFlagsContext(flags);
          return (
            <ThemeContext.Consumer>
              {(theme) => {
                this.theme = ThemeFactory.create(
                  {
                    menuOffsetY: theme.selectMenuOffsetY,
                    ...getMenuProgressiveRadius(theme, this.size),
                  },
                  theme,
                );
                return (
                  <ThemeContext.Provider value={this.theme}>
                    <SizeControlContext.Provider value={{ size: this.size }}>
                      {this.renderMain()}
                    </SizeControlContext.Provider>
                  </ThemeContext.Provider>
                );
              }}
            </ThemeContext.Consumer>
          );
        }}
      </ReactUIFeatureFlagsContext.Consumer>
    );
  }

  /** Открывает раскрывающийся список.
   * @public
   */
  public open = (callback?: () => void): void => {
    if (!this.state.opened) {
      this.setState({ opened: true }, callback);

      if (this.props.onOpen) {
        this.props.onOpen();
      }
    } else if (callback) {
      callback();
    }
  };

  /** Закрывает раскрывающийся список.
   * @public
   */
  public close = (): void => {
    if (this.state.opened) {
      this.setState({ opened: false, searchPattern: '', activeItemId: undefined });

      if (this.props.onClose) {
        this.props.onClose();
      }
    }
  };

  /** Программно устанавливает фокус на кнопку.
   * Появляется фокусная рамка, элемент получает клавиатурные события и воспринимается как текущий элемент для чтения скринридерами.
   * @public
   */
  public focus = (): void => {
    if (this.buttonElement && this.buttonElement.focus) {
      this.buttonElement.focus();
    }
  };

  private getMenuRenderer() {
    if (this.props.disabled) {
      return null;
    }

    if (this.isMobileLayout) {
      return this.renderMobileMenu();
    }

    if (this.state.opened) {
      return this.renderMenu();
    }

    return null;
  }

  private renderMain() {
    const buttonParams = this.getDefaultButtonParams();
    const dataTid = this.getProps()['data-tid'] ?? SelectDataTids.root;
    const use = this.getProps().use;
    const button = this.getButton(buttonParams);
    const themedButton =
      !this.props._renderButton && (use === 'outline' || use === 'text') ? (
        button
      ) : (
        <ThemeContext.Provider value={getSelectTheme(this.theme, this.props)}>{button}</ThemeContext.Provider>
      );

    const isMobile = this.isMobileLayout;

    const style = {
      width: this.props.width,
      maxWidth: this.props.maxWidth || undefined,
    };

    const root = (
      <span
        data-tid={dataTid}
        className={this.cx({ [this.styles.root()]: true, [this.styles.rootMobile(this.theme)]: isMobile })}
        style={style}
      >
        {themedButton}
        {this.getMenuRenderer()}
      </span>
    );

    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
        <RenderLayer
          onClickOutside={this.close}
          onFocusOutside={this.close}
          active={isMobile ? false : this.state.opened}
        >
          {root}
        </RenderLayer>
      </CommonWrapper>
    );
  }

  private getDefaultButtonParams = (): ButtonParams => {
    const { label, isPlaceholder } = this.renderLabel();

    const buttonParams: ButtonParams = {
      opened: this.state.opened,
      label,
      isPlaceholder,
      onClick: this.toggle,
      onKeyDown: this.handleKey,
      size: this.size,
      disabled: this.getProps().disabled,
    };

    return buttonParams;
  };

  private renderLabel() {
    const value = this.getValue();
    const item = this.getItemByValue(value);

    if (isNonNullable(value)) {
      return {
        label: this.getProps().renderValue(value, item),
        isPlaceholder: false,
      };
    }

    return {
      label: <span>{this.props.placeholder ?? this.locale?.placeholder}</span>,
      isPlaceholder: true,
    };
  }

  private getLeftIconClass(size: SizeProp | undefined, theme = this.theme) {
    if (this.getProps().use === 'link') {
      return this.styles.leftIconLink(this.theme);
    }

    switch (size) {
      case 'large':
        return this.styles.leftIconLarge(theme);
      case 'medium':
        return this.styles.leftIconMedium(theme);
      case 'small':
      default:
        return this.styles.leftIconSmall(theme);
    }
  }

  private renderDefaultButton(params: ButtonParams) {
    const use = this.getProps().use;
    if (use === 'outline' || use === 'text') {
      return this.renderSelectButton(params, use);
    }
    return this.renderDeprecatedButton(params);
  }

  private renderSelectButton(params: ButtonParams, use: 'outline' | 'text') {
    const theme = this.props.theme ? ThemeFactory.create(this.props.theme, this.theme) : this.theme;
    const { id, disabled, error, warning, corners, onMouseEnter, onMouseLeave, onMouseOver } = this.props;
    const sizeClass = {
      small: this.styles.buttonSmall,
      medium: this.styles.buttonMedium,
      large: this.styles.buttonLarge,
    }[params.size](theme);
    const iconPadding = {
      small: theme.btnPaddingXSmall,
      medium: theme.btnPaddingXMedium,
      large: theme.btnPaddingXLarge,
    }[params.size];

    return (
      <button
        type="button"
        id={id}
        tabIndex={disabled ? -1 : 0}
        disabled={disabled}
        data-opened={params.opened || undefined}
        onClick={params.onClick}
        onKeyDown={params.onKeyDown}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onMouseOver={onMouseOver}
        style={{
          ...corners,
          ...(this.props._icon ? { paddingLeft: iconPadding } : undefined),
        }}
        className={this.cx(
          sizeClass,
          use === 'text' && this.styles.buttonText(theme),
          warning && this.styles.buttonWarning(theme),
          error && this.styles.buttonError(theme),
        )}
      >
        <div className={this.styles.selectButtonContainer()}>
          {this.props._icon && <div className={this.getLeftIconClass(params.size, theme)}>{this.props._icon}</div>}
          <span
            data-tid={SelectDataTids.label}
            className={this.cx(this.styles.label(), {
              [this.styles.placeholder(theme)]: params.isPlaceholder,
              [this.styles.placeholderDisabled(theme)]: params.isPlaceholder && disabled,
            })}
            style={{ paddingRight: this.getSelectIconGap(theme) }}
          >
            {params.label}
          </span>
          <div
            className={this.cx(this.styles.arrowWrap(theme), {
              [this.styles.arrowDisabled(theme)]: disabled,
            })}
          >
            <ArrowDownIcon size={params.size} />
          </div>
        </div>
      </button>
    );
  }

  private renderDeprecatedButton(params: ButtonParams) {
    const buttonProps: ButtonProps = {
      ...filterProps(this.props, PASS_BUTTON_PROPS),
      align: 'left' as React.CSSProperties['textAlign'],
      disabled: this.props.disabled,
      width: '100%',
      onClick: params.onClick,
      onKeyDown: params.onKeyDown,
      active: params.opened,
      size: params.size,
      _noWarningForUseDefault: true,
      _noWarningForDeprecatedUse: true,
    };
    const use = this.getProps().use;

    const labelProps = {
      'data-tid': SelectDataTids.label,
      className: this.cx({
        [this.styles.label()]: use !== 'link',
        [this.styles.placeholder(this.theme)]: params.isPlaceholder,
        [this.styles.customUsePlaceholder()]: params.isPlaceholder && use !== 'default',
        [this.styles.placeholderDisabled(this.theme)]: params.isPlaceholder && this.props.disabled,
      }),
      style: {
        paddingRight: this.getSelectIconGap(),
      },
    };

    const useIsCustom = use !== 'default';

    const icon = <ArrowDownIcon size={this.size} />;

    return (
      <Button {...buttonProps}>
        <div
          className={this.cx(this.styles.selectButtonContainer(), {
            [this.linkStyles.root(this.theme)]: use === 'link',
          })}
        >
          {this.props._icon && <div className={this.getLeftIconClass(this.size)}>{this.props._icon}</div>}
          <span {...labelProps}>{params.label}</span>

          <div
            className={this.cx(this.styles.arrowWrap(this.theme), {
              [this.styles.arrowDisabled(this.theme)]: this.props.disabled,
              [this.styles.customUseArrow()]: useIsCustom,
            })}
          >
            {icon}
          </div>
        </div>
      </Button>
    );
  }

  private getSelectIconGap(theme = this.theme): number {
    const getArrowPadding = () => {
      switch (this.size) {
        case 'large':
          return theme.selectIconGapLarge;
        case 'medium':
          return theme.selectIconGapMedium;
        case 'small':
        default:
          return theme.selectIconGapSmall;
      }
    };
    const arrowLeftPadding = parseFloat(getArrowPadding()) || 0;

    return arrowLeftPadding;
  }

  private renderMenu(): React.ReactNode {
    const search = this.props.search ? this.getSearch() : null;

    const value = this.getValue();
    const { menuWidth, menuPos, menuAlign, positions, preventIconsOffset } = this.getProps();
    const menuRole = !this.props.role || this.props.role === 'combobox' ? 'listbox' : 'menu';

    return (
      <Popup
        opened
        hasShadow
        id={!this.featureFlags.enableDropdownsA11y ? this.popupId : undefined}
        data-tid={SelectDataTids.menu}
        positions={positions ?? getMenuPositions(menuPos, menuAlign)}
        anchorElement={this.popupGetParent()}
        priority={ZIndex.priorities.PopupMenu}
        disablePortal={this.props.disablePortal}
        margin={parseInt(this.theme.menuOffsetY) - 1}
        width={menuWidth}
        minWidth={menuWidth === undefined ? '100%' : undefined}
        popupOffset={this.props.menuOffset}
      >
        <Menu
          id={this.featureFlags.enableDropdownsA11y ? this.menuId : undefined}
          aria-labelledby={this.featureFlags.enableDropdownsA11y ? this.buttonId : undefined}
          role={this.featureFlags.enableDropdownsA11y ? menuRole : undefined}
          hasMargin={false}
          ref={this.refMenu}
          onItemClick={this.close}
          maxHeight={this.props.maxMenuHeight}
          align={menuAlign}
          preventIconsOffset={preventIconsOffset}
          onHighlight={this.handleHighlight}
        >
          {search}
          {this.getMenuItems(value)}
        </Menu>
      </Popup>
    );
  }

  private getSearch = () => {
    return (
      <div className={this.styles.search()} onKeyDown={this.handleKey}>
        <Input
          {...(this.featureFlags.enableDropdownsA11y
            ? {
                role: 'combobox',
                'aria-expanded': this.state.opened,
                'aria-controls': this.menuId,
                'aria-activedescendant': this.state.activeItemId,
              }
            : {})}
          ref={this.debouncedFocusInput}
          onValueChange={this.handleSearch}
          width="100%"
        />
      </div>
    );
  };

  private renderMobileMenu(): React.ReactNode {
    const search = this.props.search ? this.getMobileSearch() : null;
    const value = this.getValue();

    const themeGTE6_1 = isThemeGTE(this.theme, '6.1');
    const themeDependentProps = themeGTE6_1
      ? {
          footerChildComponent: search,
          size: this.size,
        }
      : {
          headerChildComponent: search,
        };

    return (
      <MobilePopup
        {...themeDependentProps}
        caption={this.props.mobileMenuHeaderText}
        onCloseRequest={this.close}
        opened={this.state.opened}
      >
        <Menu
          id={this.featureFlags.enableDropdownsA11y ? this.menuId : undefined}
          tabIndex={this.featureFlags.enableDropdownsA11y ? -1 : undefined}
          role={this.featureFlags.enableDropdownsA11y ? 'listbox' : undefined}
          onItemClick={this.close}
          disableScrollContainer
          maxHeight={'auto'}
          ref={this.refMenu}
          onHighlight={this.handleHighlight}
        >
          {this.getMenuItems(value)}
        </Menu>
      </MobilePopup>
    );
  }

  private getMobileSearch = () => {
    return (
      <Input
        {...(this.featureFlags.enableDropdownsA11y
          ? {
              role: 'combobox',
              'aria-expanded': this.state.opened,
              'aria-controls': this.menuId,
              'aria-activedescendant': this.state.activeItemId,
            }
          : {})}
        autoFocus
        value={this.state.searchPattern}
        ref={this.debouncedFocusInput}
        onValueChange={this.handleSearch}
        width="100%"
      />
    );
  };

  private handleHighlight = (id?: string) => {
    this.setState({ activeItemId: id });
  };

  private getMenuItems = (value: Nullable<TValue>) => {
    const isMobile = this.isMobileLayout;
    const size = this.size;

    return this.mapItems(
      (iValue: TValue, item: TItem | (() => React.ReactNode), i: number, comment: Nullable<React.ReactNode>) => {
        if (isFunction(item)) {
          const element = item();

          if (React.isValidElement(element)) {
            return React.cloneElement(element, { key: i, isMobile, size } as MenuItemProps);
          }

          return null;
        }

        if (React.isValidElement(item)) {
          if (isReactUINode('MenuItem', item)) {
            return React.cloneElement(item, { key: i, isMobile, size } as MenuItemProps);
          }
          if (isReactUINode('MenuHeader', item)) {
            return React.cloneElement(item, { size } as MenuHeaderProps);
          }
          return React.cloneElement(item, { key: i });
        }

        return (
          <MenuItem
            key={i}
            state={this.areValuesEqual(iValue, value) ? 'selected' : null}
            onClick={this.select.bind(this, iValue)}
            comment={comment}
            isMobile={isMobile}
            size={this.size}
            aria-label={this.props.getItemAriaLabel?.(iValue, item)}
          >
            {this.getProps().renderItem(iValue, item)}
          </MenuItem>
        );
      },
    );
  };

  private popupGetParent = () => {
    return getRootNode(this);
  };

  // fix cases when an Input is rendered in portal
  // https://github.com/skbkontur/retail-ui/issues/1995
  private focusInput = (input: Input) => input?.focus();
  private debouncedFocusInput = debounce(this.focusInput);

  private refMenu = (menu: Menu) => {
    this.menu = menu;
  };

  private toggle = () => {
    if (this.state.opened) {
      this.close();
    } else {
      this.open();
    }
  };

  private handleKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!this.featureFlags.enableDropdownsA11y) {
      if (!this.state.opened) {
        if (isKeySpace(e) || isKeyArrowVertical(e)) {
          e.preventDefault();
          this.open();
        }
      } else {
        this.handleKeyOpened(e);
      }

      if (this.props.onKeyDown) {
        this.props.onKeyDown(e);
      }
      return;
    }

    if (this.props.onKeyDown) {
      this.props.onKeyDown(e);
    }

    if (e.defaultPrevented) {
      return;
    }

    if (!this.state.opened) {
      this.handleKeyClosed(e);
    } else {
      this.handleKeyOpened(e);
    }
  };

  private handleKeyClosed(e: React.KeyboardEvent<HTMLElement>) {
    const isButton = this.props.role === 'button';
    const isUp = isKeyArrowUp(e);
    const isDown = isKeyArrowDown(e);
    const isHome = isKeyHome(e);
    const isEnd = isKeyEnd(e);

    if (isUp || isDown || isHome || isEnd) {
      e.preventDefault();
      this.open(() => {
        if (isButton) {
          this.menu?.focus();
        }
        if (isUp) {
          this.menu?.up();
        } else if (isDown) {
          this.menu?.down();
        } else if (isHome) {
          this.menu?.highlightFirst();
        } else if (isEnd) {
          this.menu?.highlightLast();
        }
      });
      return;
    }

    if (isKeySpace(e) || isKeyEnter(e)) {
      e.preventDefault();
      this.open(() => {
        if (isButton) {
          this.menu?.focus();
          this.menu?.down();
        }
      });
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const key = e.key;
      this.open(() => {
        if (this.props.search) {
          this.setState({ searchPattern: key });
        }
      });
    }
  }

  private handleKeyOpened(e: React.KeyboardEvent<HTMLElement>) {
    const a11yEnabled = this.featureFlags.enableDropdownsA11y;

    switch (true) {
      case isKeyEscape(e):
        e.stopPropagation();
        this.focus();
        this.close();
        break;
      case isKeyArrowUp(e):
        e.preventDefault();
        this.menu?.up();
        break;
      case isKeyArrowDown(e):
        e.preventDefault();
        this.menu?.down();
        break;
      case isKeyEnter(e):
        e.preventDefault(); // To prevent form submission
        this.menu?.enter(e);
        break;
      case a11yEnabled && isKeySpace(e):
        if (!this.props.search) {
          e.preventDefault(); // To prevent form submission
          this.menu?.enter(e);
        } else {
          e.stopPropagation();
        }
        break;
      case a11yEnabled && isKeyTab(e):
        if (this.menu?.hasHighlightedItem()) {
          this.menu.enter(e);
        } else {
          this.close();
        }
        break;
      case a11yEnabled && isKeyHome(e):
        if (!this.props.search) {
          e.preventDefault();
          this.menu?.highlightFirst();
        } else {
          e.stopPropagation();
        }
        break;
      case a11yEnabled && isKeyEnd(e):
        if (!this.props.search) {
          e.preventDefault();
          this.menu?.highlightLast();
        } else {
          e.stopPropagation();
        }
        break;
    }
  }

  private handleSearch = (value: string) => {
    this.setState({ searchPattern: value });
    this.menu?.highlightFirst();
  };

  private select(value: TValue) {
    this.focus();
    this.setState({ opened: false, value });

    if (!this.areValuesEqual(this.getValue(), value)) {
      this.props.onValueChange?.(value);
    }
  }

  private getValue() {
    if (this.props.value !== undefined) {
      return this.props.value;
    }
    return this.state.value;
  }

  private mapItems(fn: (value: TValue, item: TItem, index: number, comment?: string) => React.ReactNode) {
    const { items } = this.props;
    if (!items) {
      return [];
    }
    const pattern = this.state.searchPattern && this.state.searchPattern.toLowerCase();

    const result: React.ReactNode[] = [];
    let index = 0;
    for (const entry of items) {
      const [value, item, comment] = normalizeEntry(entry as TItem);

      if (!pattern || this.getProps().filterItem(value, item, pattern)) {
        result.push(fn(value, item, index, comment));
        ++index;
      }
    }

    return result;
  }

  private getItemByValue(value?: Nullable<TValue>) {
    if (value === null || value === undefined) {
      return null;
    }

    const items = this.props.items || [];

    for (const entry of items) {
      const [itemValue, item] = normalizeEntry(entry);

      if (this.areValuesEqual(itemValue, value)) {
        return item;
      }
    }
    return null;
  }

  private areValuesEqual(value1: Nullable<TValue>, value2: Nullable<TValue>) {
    return isNonNullable(value1) && isNonNullable(value2) && this.getProps().areValuesEqual(value1, value2);
  }

  private scheduleScrollToSelectedItem = (): void => {
    if (this.featureFlags.selectAutoScrollToSelectedItem) {
      this.globalObject.requestAnimationFrame?.(() => {
        this.menu?.scrollToSelectedMenuItem();
      });
    }
  };

  private buttonRef = (element: FocusableReactElement | null) => {
    this.buttonElement = element;
  };

  private getButton = (buttonParams: ButtonParams) => {
    const button = this.props._renderButton
      ? this.props._renderButton(buttonParams)
      : this.renderDefaultButton(buttonParams);

    const buttonElement = React.Children.only(button);

    if (!React.isValidElement(buttonElement)) {
      return buttonElement;
    }

    const buttonElementProps = (buttonElement as React.ReactElement<any>).props;
    this.buttonId = this.props.id || buttonElementProps.id || this.fallbackButtonId;

    const ariaDescribedBy =
      [buttonElementProps['aria-describedby'], this.props['aria-describedby']].filter(Boolean).join(' ') || undefined;

    const commonProps = {
      ref: this.buttonRef,
      onFocus: this.props.onFocus,
      onBlur: this.props.onBlur,
      ...(typeof buttonElement.type === 'string' ? {} : { size: this.size }),
      ...(this.props.id ? { id: this.props.id } : {}),
      ...(this.props.role ? { role: this.props.role } : {}),
      'aria-describedby': ariaDescribedBy,
      'aria-expanded': this.state.opened,
      'aria-controls': this.popupId,
      'aria-label': buttonElementProps['aria-label'] ?? this.props['aria-label'],
      'aria-labelledby': buttonElementProps['aria-labelledby'] ?? this.props['aria-labelledby'],
    };

    if (!this.featureFlags.enableDropdownsA11y) {
      return React.cloneElement(buttonElement as React.ReactElement<any>, commonProps);
    }

    const role = this.props.role || 'combobox';
    const isCombobox = role === 'combobox';

    return React.cloneElement(buttonElement as React.ReactElement<any>, {
      ...commonProps,
      id: this.buttonId,
      role,
      'aria-controls': this.menuId,
      'aria-autocomplete': isCombobox ? 'none' : undefined,
      'aria-activedescendant': isCombobox && !this.props.search ? this.state.activeItemId : undefined,
      'aria-haspopup': this.props.role === 'button' ? 'menu' : undefined,
      tabIndex: this.props.disabled ? -1 : 0,
    });
  };
}

function renderValue<TValue, TItem>(value: TValue, item: Nullable<TItem>) {
  return item;
}

function renderItem<TValue, TItem>(value: TValue, item?: TItem) {
  return item;
}

function areValuesEqual<TValue>(value1: TValue, value2: TValue) {
  return value1 === value2;
}

function normalizeEntry(entry: unknown) {
  if (Array.isArray(entry)) {
    return entry;
  }

  return [entry, entry, undefined];
}

const getTextFromItem = (item: string | React.ReactNode | (() => React.ReactNode) | number): string => {
  if (typeof item === 'string') {
    return item;
  }

  if (isFunction(item)) {
    return getTextFromItem(item());
  }

  if (React.isValidElement(item)) {
    return reactGetTextContent(item);
  }

  if (typeof item === 'number') {
    return item.toString(10);
  }

  return '';
};

function filterItem<TValue>(value: TValue, item: any, pattern: string) {
  if (item === Select.SEP) {
    return false;
  }

  const itemText = getTextFromItem(item);

  if (!itemText) {
    return false;
  }

  return itemText.toLowerCase().indexOf(pattern) !== -1;
}
