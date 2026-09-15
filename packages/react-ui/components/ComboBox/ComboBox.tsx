import type { AriaAttributes, HTMLAttributes } from 'react';
import React from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/types.js';
import { CustomComboBox } from '../../internal/CustomComboBox/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode//rootNodeDecorator.js';
import { rootNode } from '../../lib/rootNode/index.js';
import type { SizeProp } from '../../lib/types/props.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { InputIconType, ShowClearIcon } from '../Input/Input.js';
import type { MaskedInputOnBeforePasteValue, MaskedInputProps } from '../MaskedInput/MaskedInput.js';
import type { MenuItemState } from '../MenuItem/MenuItem.js';

export type ComboBoxViewMode = 'singleline' | 'multiline' | 'multiline-editing';

export interface ComboBoxProps<T>
  extends
    Pick<AriaAttributes, 'aria-labelledby' | 'aria-describedby' | 'aria-label'>,
    Pick<HTMLAttributes<HTMLElement>, 'id'>,
    Partial<Pick<MaskedInputProps, 'mask' | 'maskChar' | 'formatChars'>>,
    CommonProps {
  /** Показывает иконку очистки значения в заполненном поле.
   * @default never */
  showClearIcon?: ShowClearIcon;

  /** Ввыравнивание текста в поле. */
  align?: 'left' | 'center' | 'right';

  /** Вызывает функцию поиска `getItems` при фокусе и очистке поля ввода. */
  searchOnFocus?: boolean;

  /** Отображает справа иконку в виде стрелки. */
  drawArrow?: boolean;

  /** Устанавливает фокус на комбобоксе после окончания загрузки страницы. */
  autoFocus?: boolean;

  /** Убирает обводку поля. */
  borderless?: boolean;

  /** По умолчанию выпадающий список рендерится через [паттерн Portal](https://react.dev/reference/react-dom/createPortal). Проп отключает использование Portal и список рендерится как обычный блок с абсолютным позиционированием внутри компонента. */
  disablePortal?: boolean;

  /**  Блокирует комбобокс. */
  disabled?: boolean;

  /** Переводит комбобокс в состояние ошибки. */
  error?: boolean;

  /** Добавляет иконку слева.
   При использовании `ReactNode` применяются дефолтные стили для иконки.
   При использовании `() => ReactNode` применяются только стили для позиционирования. */
  leftIcon?: InputIconType;

  /** Добавляет иконку справа.
   При использовании `ReactNode` применяются дефолтные стили для иконки.
   При использовании `() => ReactNode` применяются только стили для позиционирования. */
  rightIcon?: InputIconType;

  /** Задаёт функцию поиска элементов, которая должна возвращать Promise с массивом значений.
   * По умолчанию ожидаются объекты с типом `{ value: string, label: string }`.
   * Элементы могут быть любого типа. В этом случае необходимо определить свойства `itemToId`, `renderValue`, `renderItem`, `valueToString`. */
  getItems: (query: string) => Promise<Array<ComboBoxExtendedItem<T>>>;

  /** Сравнивает полученные результаты с `value`. */
  itemToId?: (item: T) => string | number;

  /** Mаксимальная длина значения, которое пользователь может ввести в поле. */
  maxLength?: number;

  /** Расположение выпадающего списка — над или под полем.
   */
  menuPos?: 'top' | 'bottom';

  /** Выравнивание выпадающего меню. */
  menuAlign?: 'left' | 'right';

  /** Ширина выпадающего списка. На ширину поля не влияет.
   * Список не уже поля: если задать меньшую ширину, сработает минимум по ширине поля.
   * В мобильном режиме не ограничивает попап. */
  menuWidth?: string | number;

  /** Событие потери комбобоксом фокуса. */
  onBlur?: () => void;

  /** Событие изменения значения (`value`) в поле. */
  onValueChange?: (value: T) => void;

  /** Событие получения комбобоксом фокуса. */
  onFocus?: () => void;

  /** Событие, которое вызывается при изменении текста в поле ввода, если результатом функции будет строка, то она станет следующим состоянием полем ввода.
   *
   * **Не рекомендуется менять значение, передаваемое в проп `value`, внутри этой функции. Используйте для этих целей `onValueChange` или `onUnexpectedInput`. Иначе возможно неожиданное поведение компонента.**
   */
  onInputValueChange?: (value: string) => Nullable<string> | void;

  /** Событие обработки ввода строки в поле ввода и последующей потерей фокуса компонентом.
   * Функция срабатывает с аргументом поля строки.
   * Если при потере фокуса в выпадающем списке будет только один элемент и результат `valueToString` с этим элементом будет совпадать со значение в текстовом поле, то сработает `onValueChange` со значением данного элемента.
   * Сама функция также может вернуть значение, не равное undefined, с которым будет вызван `onValueChange`. Если возвращаемое значение будет равно null, то сработает очистка текущего значения поля, а в режиме редактирования токен будет удален. */
  onUnexpectedInput?: (value: string) => void | null | T;

  /** Текст, который отображается если не введено никакое значение. */
  placeholder?: string;

  /** Отрисовывает элементы результата поиска.
   * Не применяется, если элемент является функцией или React-элементом.
   * @default item => item.label
   * @param {T} item - элемент из результата поиска.
   * @param {MenuItemState} state? - состояние элемента.
   * @returns {React.ReactNode} React-элемент. */
  renderItem?: (item: T, state?: MenuItemState) => React.ReactNode;

  /** Устанавливает компонент, заменяющий собой обёртку элементов результата поиска.
   * По умолчанию все элементы результата поиска оборачиваются в тег <button />.
   * @example
   * itemWrapper={(item) => {
   *    if (item.value === 3) {
   *      return (props) => {
   *        return <a {...props} />
   *      }
   *    }
   * }}
   */
  itemWrapper?: (item: T) => React.ComponentType;

  /** Отображает сообщение о пустом результате поиска. При `renderAddButton` не работает. */
  renderNotFound?: () => React.ReactNode;

  /** Отображает сообщение об общем количестве элементов.
   * @param {number} found - количество элементов по результатам поиска. Учитывает только компонент MenuItem. Им "оборачиваются" элементы, возвращаемые `getItems()`.
   * @param {number} total - количество всех элементов. */
  renderTotalCount?: (found: number, total: number) => React.ReactNode;

  /** Отображает выбранное значение.
   * @default item => item.label */
  renderValue?: (item: T) => React.ReactNode;

  /** Отрисовывает кнопку добавления в выпадающем списке. */
  renderAddButton?: (query?: string) => React.ReactNode;

  /** Определяет общее количество элементов. Необходим для работы renderTotalCount. */
  totalCount?: number;

  /** Устанавливает выбранное в комбобоксе значение. Тип `value` совпадает с типом элементов в массиве, возвращаемом в `getItems`. */
  value?: Nullable<T>;

  /** Возвращает строковое представление `value`. Необходимо при фокусировке. */
  valueToString?: (item: T) => string;

  /** Размер комбобокса. */
  size?: SizeProp;

  /** Переводит комбобокс в состояние предупреждения. */
  warning?: boolean;

  /** Ширина комбобокса. Задаёт ширину поля, на выпадающий список не влияет. */
  width?: string | number;

  /** Максимальная высота выпадающего списка. */
  maxMenuHeight?: number | string;

  /** Событие наведения мышкой (событие `onmouseenter`). Смотрите разницу с `onMouseOver` в [документации](https://learn.javascript.ru/mousemove-mouseover-mouseout-mouseenter-mouseleave)  */
  onMouseEnter?: (e: React.MouseEvent) => void;

  /** Событие наведения мышкой (событие `onmouseover`). */
  onMouseOver?: (e: React.MouseEvent) => void;

  /** Событие ухода мышки с объекта (событие `onmouseleave`). */
  onMouseLeave?: (e: React.MouseEvent) => void;

  /** Событие нажатия кнопки на клавиатуре. */
  onInputKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;

  /** Задаёт типы вводимых данных. */
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];

  /** Событие вставки значения в поле с маской. */
  onBeforePasteInMask?: MaskedInputOnBeforePasteValue;

  /** Режим отображения комбобокса:
   * - `"singleline"` — однострочное поле;
   * - `"multiline"` — многострочное поле;
   * - `"multiline-editing"` — поле становится многострочным только при редактировании.
   *
   * Многострочные режимы не работают, если указан проп `mask`. В таком случае будет отображаться однострочное поле.
   * @default singleline */
  viewMode?: ComboBoxViewMode;

  /** Максимальное количество отображаемых строк, если для поля добавлен проп многострочного режима  — `"multiline"` или `"multiline-editing"`. */
  maxRows?: number;

  /** Отключает выравнивание текста пунктов списка относительно иконок в других пунктах. */
  preventIconsOffset?: boolean;

  /** Задает функцию, которая должна возвращать aria-label для пункта меню. */
  getItemAriaLabel?: (item: T) => string | undefined;
}

export interface ComboBoxItem {
  value: string;
  label: string;
}

export type ComboBoxExtendedItem<T> = T | (() => React.ReactElement<T>) | React.ReactElement<T>;

type DefaultProps<T> = Required<
  Pick<
    ComboBoxProps<T>,
    | 'itemToId'
    | 'valueToString'
    | 'renderValue'
    | 'renderItem'
    | 'menuAlign'
    | 'searchOnFocus'
    | 'drawArrow'
    | 'showClearIcon'
    | 'viewMode'
  >
>;

/**
 * Комбобокс — поле ввода с выпадающим списком подсказок, из которых пользователь может выбрать нужное. Открыть выпадающий список можно ещё до начала ввода значения, нажав на поле. */
@rootNode
export class ComboBox<T = ComboBoxItem> extends React.Component<ComboBoxProps<T>> {
  public static __KONTUR_REACT_UI__ = 'ComboBox';
  public static displayName = 'ComboBox';

  public static defaultProps: DefaultProps<any> = {
    itemToId: (item: ComboBoxItem) => item.value,
    valueToString: (item: ComboBoxItem) => item.label,
    renderValue: (item: ComboBoxItem) => item.label,
    renderItem: (item: ComboBoxItem) => item.label,
    menuAlign: 'left',
    searchOnFocus: true,
    drawArrow: true,
    showClearIcon: 'never',
    viewMode: 'singleline',
  };

  private getProps = createPropsGetter(ComboBox.defaultProps);

  private comboboxElement: Nullable<CustomComboBox<T>> = null;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  /** Программно устанавливает фокус на комбобокс.
   * @public
   */
  public focus(opts?: { withoutOpenDropdown?: boolean }): void {
    if (this.comboboxElement) {
      this.comboboxElement.focus(opts);
    }
  }

  /** Программно снимает фокус с комбобокса.
   * @public
   */
  public blur(): void {
    if (this.comboboxElement) {
      this.comboboxElement.blur();
    }
  }

  /** Открывает список значений и запускает поиск.
   *
   * По умолчанию для поиска используется введенное в поле значение или результат `valueToString(value)`.
   *
   * @public
   * @param {string} [query] Текст поиска.`
   */
  public search(query?: string): void {
    if (this.comboboxElement) {
      this.comboboxElement.search(query);
    }
  }

  /** Отменяет текущий поиск — останавливает фильтрацию и очищает результаты поиска.
   * @public
   */
  public cancelSearch(): void {
    if (this.comboboxElement) {
      this.comboboxElement.cancelSearch();
    }
  }

  /** Открывает выпадающий список.
   * @public
   */
  public open(): void {
    if (this.comboboxElement) {
      this.comboboxElement.open();
    }
  }

  /** Закрывает выпадающий список.
   * @public
   */
  public close(): void {
    if (this.comboboxElement) {
      this.comboboxElement.close();
    }
  }

  /**
   * Переводит фокус в поле, если ещё не в фокусе, и выделяет весь текст в нём.
   * @public
   */
  public selectInputText(): void {
    if (this.comboboxElement) {
      this.comboboxElement.selectInputText();
    }
  }

  /**
   * Сбрасывает введённое пользователем значение без изменения `value`.
   * @public
   */
  public reset(): void {
    if (this.comboboxElement) {
      this.comboboxElement.reset();
    }
  }

  public render(): React.JSX.Element {
    return <CustomComboBox {...this.getProps()} size={this.props.size} ref={this.customComboBoxRef} />;
  }

  private customComboBoxRef = (element: Nullable<CustomComboBox<T>>) => {
    this.setRootNode(element);
    this.comboboxElement = element;
  };
}
