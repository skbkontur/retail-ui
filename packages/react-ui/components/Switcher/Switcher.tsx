import type { Emotion } from '@emotion/css/create-instance';
import type { HTMLAttributes } from 'react';
import React from 'react';
import warning from 'warning';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { isKeyArrowHorizontal, isKeyArrowLeft, isKeyEnter } from '../../lib/events/keyboard/identifiers.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import * as LayoutEvents from '../../lib/LayoutEvents.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import { withSize } from '../../lib/size/SizeDecorator.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { SizeProp } from '../../lib/types/props.js';
import type { Nullable } from '../../typings/utility-types.js';
import { Button } from '../Button/index.js';
import type { ButtonProps } from '../Button/index.js';
import { Group, getButtonCorners } from '../Group/index.js';
import { ScrollContainer } from '../ScrollContainer/index.js';
import type { ScrollContainerProps } from '../ScrollContainer/index.js';
import { mod } from './helpers.js';
import { getStyles } from './Switcher.styles.js';
import { SwitcherItem as SwitcherNativeItem } from './SwitcherItem.js';
import { getSwitcherTheme } from './switcherTheme.js';

export type SwitcherItems = string | SwitcherItem;

export const SwitcherDataTids = {
  root: 'Switcher__root',
  items: 'Switcher__items',
  item: 'Switcher__item',
} as const;

export interface SwitcherProps extends Pick<HTMLAttributes<unknown>, 'role'>, CommonProps {
  /** Задаёт список элементов в свитчере. Это массив строк или объектов типа `{ label: string, value: string, buttonProps?: Partial<ButtonProps> }`. В темах 6.8+ `buttonProps.use` игнорируется. */
  items: SwitcherItems[];

  /** Значение свитчера. */
  value?: string;

  /** Событие изменения значения свитчера (value). */
  onValueChange?: (value: string) => void;

  /** Подпись около свитчера. */
  caption?: string;

  /** Переводит свитчер в состояние ошибки. */
  error?: boolean;

  /** Переводит свитчер в состояние предупреждения. */
  warning?: boolean;

  /** Размер свитчера. */
  size?: SizeProp;

  /** Ширина свитчера. С этим пропом элементы внутри автоматически равномерно растянутся. */
  width?: React.CSSProperties['width'];

  /** Определяет, когда показывать полосу прокрутки в темах 6.8+.
   * @default 'hover' */
  showScrollBar?: ScrollContainerProps['showScrollBar']; // TODO: update prop description in 7.0

  /** Блокирует свитчер. */
  disabled?: boolean;

  /** Задаёт функцию отрисовки элемента. Параметр `renderDefault` - это встроенная дефолтная функция отрисовки элемента, которую можно вызывать в `renderItem`. */
  renderItem?: (
    label: string,
    value: string,
    buttonProps: ButtonProps,
    renderDefault: () => React.ReactNode,
    ariaLabel?: string,
  ) => React.ReactNode;
}

type DefaultProps = Required<Pick<SwitcherProps, 'role' | 'showScrollBar'>>;

export interface SwitcherState {
  focusedIndex: Nullable<number>;
  indicatorStyles: Nullable<React.CSSProperties>;
  indicatorAnimated: boolean;
  indicatorAppearing: boolean;
}

interface SwitcherItem {
  value: string;
  label: string;
  'aria-label'?: string;
  buttonProps?: Partial<ButtonProps>;
}

/**
 * Переключатель используется для выбора одного значения из нескольких. Похож на [группу радиокнопок](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_input-data-radiogroup--docs), но более компактный.
 */
@withRenderEnvironment
@rootNode
@withSize
export class Switcher extends React.Component<SwitcherProps, SwitcherState> {
  public static __KONTUR_REACT_UI__ = 'Switcher';
  public static displayName = 'Switcher';

  public static defaultProps: DefaultProps = {
    role: 'switch',
    showScrollBar: 'hover',
  };
  private size!: SizeProp;

  public state: SwitcherState = {
    focusedIndex: null,
    indicatorStyles: null,
    indicatorAnimated: false,
    indicatorAppearing: false,
  };

  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;
  private globalObject!: GlobalObject;
  private useNewVisuals = false;
  private warnedButtonUseItems = new Set<string>();
  private itemNodes: Array<Nullable<HTMLElement>> = [];
  private itemsNode: Nullable<HTMLElement> = null;
  private scrollNode: Nullable<HTMLDivElement> = null;
  private scrollContainer = React.createRef<ScrollContainer>();
  private resizeObserver: Nullable<ResizeObserver> = null;
  private inputNode: Nullable<HTMLInputElement> = null;
  private pointerFocus = false;
  private layoutEventsToken: Nullable<{ remove: () => void }> = null;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  public componentDidMount() {
    this.layoutEventsToken = LayoutEvents.addListener(this.handleLayout, this.globalObject);
    this.updateIndicator(false);
    this.scrollSelectedIntoView();
  }

  public componentDidUpdate(prevProps: SwitcherProps) {
    this.updateIndicator();
    if (prevProps.value !== this.props.value) {
      this.scrollSelectedIntoView();
    }
  }

  public componentWillUnmount() {
    this.layoutEventsToken?.remove();
    this.resizeObserver?.disconnect();
  }

  public render(): React.JSX.Element {
    this.styles = getStyles(this.emotion);

    return (
      <ThemeContext.Consumer>
        {(theme) => {
          this.useNewVisuals = isThemeGTE(theme, '6.8');
          this.theme = getSwitcherTheme(theme);
          return <ThemeContext.Provider value={this.theme}>{this.renderMain()}</ThemeContext.Provider>;
        }}
      </ThemeContext.Consumer>
    );
  }

  private renderMain() {
    const inputProps = {
      type: 'checkbox',
      disabled: this.props.disabled,
      onKeyDown: this.handleKey,
      onFocus: this._handleFocus,
      onBlur: this._handleBlur,
      className: this.styles.input(),
    };
    const renderedItems = this._renderItems();
    const items = this.useNewVisuals ? (
      <ScrollContainer
        ref={this.scrollContainer}
        scrollRef={this.setScrollNode}
        className={this.styles.scrollContainer(this.theme)}
        showScrollBar={this.props.showScrollBar}
        offsetX={{ left: this.theme.switcherPadding, right: this.theme.switcherPadding }}
      >
        <div ref={this.setItemsNode} data-tid={SwitcherDataTids.items} className={this.styles.items(this.theme)}>
          {this.renderIndicator()}
          {renderedItems}
        </div>
      </ScrollContainer>
    ) : (
      <Group width={'100%'}>{renderedItems}</Group>
    );

    const captionClassName = this.cx(this.styles.caption(this.theme), this.getLabelSizeClassName());
    const wrapperClassName = this.cx(this.styles.wrap(), {
      [this.styles.wrap6_6(this.theme)]: this.useNewVisuals,
      [this.getWrapSizeClassName()]: this.useNewVisuals,
      [this.styles.error(this.theme)]: !this.useNewVisuals && this.props.error,
      [this.styles.error6_6(this.theme)]: this.useNewVisuals && this.props.error,
      [this.styles.warning6_6(this.theme)]: this.useNewVisuals && this.props.warning,
      [this.styles.wrapCustomWidth()]: this.props.width !== undefined,
    });

    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
        <div
          data-tid={SwitcherDataTids.root}
          className={this.cx(this.styles.root(), {
            [this.styles.root6_6()]: this.useNewVisuals,
            [this.styles.rootCustomWidth()]: this.useNewVisuals && this.props.width !== undefined,
          })}
          style={{ width: this.props.width }}
        >
          {this.props.caption ? <div className={captionClassName}>{this.props.caption}</div> : null}
          <div className={wrapperClassName} tabIndex={this.useNewVisuals ? -1 : undefined}>
            <input
              ref={(node) => {
                this.inputNode = node;
              }}
              {...inputProps}
            />
            {items}
          </div>
        </div>
      </CommonWrapper>
    );
  }

  private renderIndicator() {
    const { indicatorStyles, indicatorAnimated } = this.state;

    if (!indicatorStyles) {
      return null;
    }

    const selectedIndex = this.getSelectedIndex();
    const isSelectedDisabled = this.props.disabled || this.isItemDisabled(selectedIndex);

    return (
      <span
        className={this.cx(this.styles.indicator(this.theme), this.getIndicatorSizeClassName(), {
          [this.styles.indicatorStatic()]: !indicatorAnimated,
          [this.styles.indicatorAppearing()]: this.state.indicatorAppearing,
          [this.styles.indicatorHidden()]: selectedIndex < 0,
          [this.styles.indicatorDisabled(this.theme)]: isSelectedDisabled,
        })}
        style={indicatorStyles}
      />
    );
  }

  private scrollSelectedIntoView = () => {
    this.scrollItemIntoView(this.getSelectedIndex());
  };

  private handleLayout = () => {
    this.updateIndicator();
    this.scrollContainer.current?.reflow();
  };

  private setItemsNode = (node: Nullable<HTMLDivElement>) => {
    if (this.itemsNode) {
      this.resizeObserver?.unobserve(this.itemsNode);
    }
    this.itemsNode = node;
    if (node) {
      this.resizeObserver?.observe(node);
    }
  };

  private setScrollNode = (node: Nullable<HTMLDivElement>) => {
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.scrollNode = node;
    if (!node) {
      return;
    }

    // The hidden input remains the Switcher's only keyboard focus target.
    node.tabIndex = -1;
    if (this.globalObject.ResizeObserver) {
      this.resizeObserver = new this.globalObject.ResizeObserver(this.handleLayout);
      this.resizeObserver.observe(node);
      if (this.itemsNode) {
        this.resizeObserver.observe(this.itemsNode);
      }
    }
  };

  private scrollItemIntoView = (index: number) => {
    if (!this.useNewVisuals || index < 0) {
      return;
    }

    const scroller = this.scrollNode;
    const node = this.itemNodes[index];
    if (!scroller || !node || scroller.scrollWidth <= scroller.clientWidth) {
      return;
    }

    const padding = parseInt(this.theme.switcherPadding, 10);
    const left = node.offsetLeft;
    const right = left + node.offsetWidth;

    if (left < scroller.scrollLeft) {
      scroller.scrollLeft = left - padding;
    } else if (right > scroller.scrollLeft + scroller.clientWidth) {
      scroller.scrollLeft = right - scroller.clientWidth + padding;
    }
  };

  private updateIndicator = (animateAppearance = true) => {
    if (!this.useNewVisuals) {
      return;
    }

    const node = this.itemNodes[this.getSelectedIndex()];
    if (!node) {
      if (this.state.indicatorStyles) {
        this.setState({ indicatorStyles: null, indicatorAnimated: false, indicatorAppearing: false });
      }
      return;
    }

    const { indicatorStyles } = this.state;
    const { offsetLeft: left, offsetWidth: width } = node;

    if (!indicatorStyles || indicatorStyles.left !== left || indicatorStyles.width !== width) {
      this.setState({
        indicatorStyles: { left, width },
        indicatorAnimated: indicatorStyles !== null,
        indicatorAppearing: indicatorStyles === null && animateAppearance,
      });
    }
  };

  private getSelectedIndex = (): number => {
    return this._extractValuesFromItems().indexOf(this.props.value as string);
  };

  private isItemDisabled = (index: number): boolean => {
    const item = this.props.items[index];
    return item ? Boolean(this._extractPropsFromItem(item).buttonProps?.disabled) : false;
  };

  private selectItem = (value: string) => {
    if (this.props.onValueChange) {
      this.props.onValueChange(value);
    }
  };

  private _extractPropsFromItem = (item: string | SwitcherItem): SwitcherItem => {
    return typeof item === 'object' ? item : { label: item, value: item };
  };

  private _extractValuesFromItems = (): string[] => {
    return this.props.items.map((item) => {
      const { value } = this._extractPropsFromItem(item);
      return value;
    });
  };

  private _focus = (index: number) => {
    this.scrollItemIntoView(index);
    this.setState({ focusedIndex: index });
  };

  private handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isKeyArrowHorizontal(e)) {
      e.preventDefault();
      const current = typeof this.state.focusedIndex === 'number' ? this.state.focusedIndex : this.getSelectedIndex();
      const start = current > -1 ? current : 0;
      this._focus(this._getNextFocusedIndex(isKeyArrowLeft(e), start));
      return;
    }

    const focusedIndex = this.state.focusedIndex;
    if (typeof focusedIndex !== 'number') {
      return;
    }

    if (isKeyEnter(e)) {
      if (this.props.onValueChange) {
        const { value, buttonProps } = this._extractPropsFromItem(this.props.items[focusedIndex]);
        if (!buttonProps?.disabled) {
          this.selectItem(value);
        }
      }
      return;
    }
  };

  private _getNextFocusedIndex = (left: boolean, focusedIndex: number): number => {
    const { items, disabled } = this.props;
    if (disabled) {
      return focusedIndex;
    }

    for (let i = 1; i < items.length; i++) {
      const index = mod(focusedIndex + (left ? -i : i), items.length);
      const { buttonProps } = this._extractPropsFromItem(items[index]);
      if (!buttonProps?.disabled) {
        return index;
      }
    }
    return focusedIndex;
  };

  private _handleFocus = () => {
    if (this.props.disabled || this.pointerFocus) {
      return;
    }

    const { value } = this.props;

    const items = this._extractValuesFromItems();
    const currentIndex = [...items].indexOf(value as string);
    const index = currentIndex > -1 ? currentIndex : 0;

    this.scrollItemIntoView(index);
    this.setState({ focusedIndex: index });
  };

  private _handleBlur = () => {
    this.setState({ focusedIndex: null });
  };

  private _renderItems = () => {
    const { items, value, width, disabled, role, renderItem } = this.props;
    const selectedIndex = this.getSelectedIndex();

    return items.map((item, i) => {
      const {
        'aria-label': ariaLabel,
        label,
        value: itemValue,
        buttonProps: customButtonProps,
      } = this._extractPropsFromItem(item);

      const isChecked = value === itemValue;
      const itemDisabled = Boolean(disabled || customButtonProps?.disabled);
      const commonButtonProps = {
        use: this.useNewVisuals ? undefined : 'default',
        _noWarningForUseDefault: true,
        'aria-checked': isChecked,
        role,
        checked: isChecked,
        visuallyFocused: this.state.focusedIndex === i && !itemDisabled,
        onClick: () => {
          if (itemDisabled) {
            return;
          }
          this.selectItem(itemValue);
          if (this.useNewVisuals) {
            this.pointerFocus = true;
            this.inputNode?.focus();
            this.pointerFocus = false;
            this.setState({ focusedIndex: null });
          }
        },
        disableFocus: true,
        size: this.size,
        disabled,
        corners: this.useNewVisuals ? undefined : getButtonCorners(i === 0, i === items.length - 1),
      } satisfies ButtonProps;

      if (this.useNewVisuals && customButtonProps?.use) {
        const warningKey = `${i}:${itemValue}`;
        if (!this.warnedButtonUseItems.has(warningKey)) {
          warning(false, '[Switcher]: Button `use` variants are not supported on Switcher items in theme 6.8+.');
          this.warnedButtonUseItems.add(warningKey);
        }
      }

      const buttonProps: ButtonProps = {
        ...commonButtonProps,
        ...customButtonProps,
        ...(this.useNewVisuals && {
          use: undefined,
        }),
        disabled: itemDisabled,
      };

      if (!buttonProps.width && width) {
        buttonProps.width = '100%';
      }

      const renderDefault = () =>
        this.renderDefaultItem(label, itemValue, buttonProps, Boolean(buttonProps.visuallyFocused), ariaLabel);
      const renderedItem = renderItem
        ? renderItem(label, itemValue, buttonProps, renderDefault, ariaLabel)
        : renderDefault();

      if (!this.useNewVisuals) {
        return renderedItem;
      }

      const showSeparator = i < items.length - 1;
      const hideSeparator = selectedIndex === i || selectedIndex === i + 1;

      return (
        <div
          key={itemValue}
          ref={(node) => {
            this.itemNodes[i] = node;
          }}
          className={this.cx(this.styles.item(this.theme), {
            [this.styles.itemStretch()]: buttonProps.width === '100%',
            [this.styles.separator(this.theme)]: showSeparator,
            [this.getSeparatorSizeClassName()]: showSeparator,
            [this.styles.separatorHidden()]: showSeparator && hideSeparator,
          })}
        >
          {renderedItem}
        </div>
      );
    });
  };

  private renderDefaultItem = (
    label: string,
    value: string,
    buttonProps: ButtonProps,
    visuallyFocused: boolean,
    ariaLabel?: string,
  ) => {
    if (!this.useNewVisuals) {
      return (
        <Button aria-label={ariaLabel} key={value} {...buttonProps}>
          {label}
        </Button>
      );
    }

    return (
      <SwitcherNativeItem
        key={value}
        label={label}
        buttonProps={buttonProps}
        visuallyFocused={visuallyFocused}
        ariaLabel={ariaLabel}
      />
    );
  };

  private getLabelSizeClassName = (): string => {
    switch (this.size) {
      case 'large':
        return this.styles.captionLarge(this.theme);
      case 'medium':
        return this.styles.captionMedium(this.theme);
      case 'small':
      default:
        return this.styles.captionSmall(this.theme);
    }
  };

  private getIndicatorSizeClassName = (): string => {
    switch (this.size) {
      case 'large':
        return this.styles.indicatorLarge(this.theme);
      case 'medium':
        return this.styles.indicatorMedium(this.theme);
      case 'small':
      default:
        return this.styles.indicatorSmall(this.theme);
    }
  };

  private getSeparatorSizeClassName = (): string => {
    switch (this.size) {
      case 'large':
        return this.styles.separatorLarge(this.theme);
      case 'medium':
        return this.styles.separatorMedium(this.theme);
      case 'small':
      default:
        return this.styles.separatorSmall(this.theme);
    }
  };

  private getWrapSizeClassName = (): string => {
    switch (this.size) {
      case 'large':
        return this.styles.wrapLarge6_6(this.theme);
      case 'medium':
        return this.styles.wrapMedium6_6(this.theme);
      case 'small':
      default:
        return this.styles.wrapSmall6_6(this.theme);
    }
  };
}
