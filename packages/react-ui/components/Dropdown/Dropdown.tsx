import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, HTMLAttributes, JSX } from 'react';
import React from 'react';

import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import type { CommonProps } from '../../internal/CommonWrapper/types.js';
import { getFullReactUIFlagsContext } from '../../lib/featureFlagsContext/FeatureFlagsHelpers.js';
import type { ReactUIFeatureFlags } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { filterProps } from '../../lib/filterProps.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode//rootNodeDecorator.js';
import { rootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { isThemeGTE } from '../../lib/theming/ThemeHelpers.js';
import type { SizeProp } from '../../lib/types/props.js';
import type { Nullable } from '../../typings/utility-types.js';
import type { ButtonUse } from '../Button/index.js';
import { Button } from '../Button/index.js';
import { MenuHeader } from '../MenuHeader/index.js';
import { MenuItem } from '../MenuItem/index.js';
import { MenuSeparator } from '../MenuSeparator/index.js';
import { Select } from '../Select/index.js';
import type { ButtonParams } from '../Select/Select.js';
import { getStyles as getSelectStyles } from '../Select/Select.styles.js';
import { getStyles } from './Dropdown.styles.js';
import { DropdownChevron } from './DropdownChevron.js';
import { getDropdownButtonTheme } from './getDropdownButtonTheme.js';
import { getDropdownTheme } from './getDropdownTheme.js';

const PASS_PROPS = {
  _renderButton: true,
  error: true,
  disabled: true,
  disablePortal: true,
  menuAlign: true,
  menuWidth: true,
  maxMenuHeight: true,
  use: true,
  size: true,
  warning: true,
  width: true,
  onOpen: true,
  onClose: true,
  onMouseEnter: true,
  onMouseLeave: true,
  onMouseOver: true,
  menuPos: true,
  corners: true,
  id: true,
  preventIconsOffset: true,
  'aria-describedby': true,
  'aria-label': true,
  'aria-labelledby': true,
};

export interface DropdownProps
  extends
    Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby'>,
    Pick<HTMLAttributes<HTMLElement>, 'id'>,
    CommonProps {
  /** Текст кнопки-меню. */
  caption: React.ReactNode;

  /** Добавляет иконку слева от текста кнопки. */
  icon?: React.ReactElement;

  /** Ширина кнопки-меню. Если `menuWidth` не задан, такая же минимальная ширина применяется к раскрывающемуся меню. */
  width?: React.CSSProperties['width'];

  /** @ignore */
  _renderButton?: (params: any) => JSX.Element;

  /** Отключает использование портала. */
  disablePortal?: boolean;

  /** Блокирует компонент. */
  disabled?: boolean;

  /** Переводит кнопку-меню в состояние ошибки. */
  error?: boolean;

  /** Переводит кнопку-меню в состояние предупреждения. */
  warning?: boolean;

  /** Ограничивает максимальную высоту раскрывающегося меню. */
  maxMenuHeight?: number;

  /** Фиксирует положение раскрывающегося меню относительно кнопки-меню. */
  menuPos?: 'top' | 'bottom';

  /** Выравнивает раскрывающееся меню относительно кнопки-меню. */
  menuAlign?: 'left' | 'right';

  /** Ширина раскрывающегося меню. */
  menuWidth?: number | string;

  /** Размер кнопки-меню. */
  size?: SizeProp;

  /** Визуальный стиль кнопки-меню. */
  use?: ButtonUse;

  /** @ignore */
  corners?: React.CSSProperties;

  /** Событие закрытия раскрывающегося меню. */
  onClose?: () => void;

  /** Событие открытия раскрывающегося меню. */
  onOpen?: () => void;

  /** Событие наведения курсора (событие `onmouseenter`). Разницу с `onMouseOver` смотрите в [документации](https://learn.javascript.ru/mousemove-mouseover-mouseout-mouseenter-mouseleave). */
  onMouseEnter?: (event: React.MouseEvent<HTMLElement>) => void;

  /** Событие ухода курсора с элемента (событие `onmouseleave`). */
  onMouseLeave?: (event: React.MouseEvent<HTMLElement>) => void;

  /** Событие движения курсора над элементом (событие `onmouseover`). */
  onMouseOver?: (event: React.MouseEvent<HTMLElement>) => void;

  /** Отключает выравнивание текста пунктов меню относительно иконок в других пунктах. */
  preventIconsOffset?: boolean;
}

type DropdownSelectType = Select<React.ReactNode, React.ReactNode>;

export const DropdownDataTids = {
  root: 'Dropdown__root',
} as const;

/**
 * Кнопка-меню содержит несколько команд, объединенных по смыслу..
 */
@rootNode
@withRenderEnvironment
export class Dropdown extends React.Component<DropdownProps> {
  public static __KONTUR_REACT_UI__ = 'Dropdown';
  public static displayName = 'Dropdown';

  public static Header = MenuHeader;
  public static MenuItem = MenuItem;
  public static Separator = MenuSeparator;

  private _select: Nullable<DropdownSelectType>;
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;
  private theme!: Theme;
  private featureFlags!: ReactUIFeatureFlags;
  private buttonTheme!: Theme;
  private emotion!: Emotion;

  public render(): React.JSX.Element {
    return (
      <ThemeContext.Consumer>
        {(theme) => {
          this.theme = getDropdownTheme(theme);
          this.buttonTheme = getDropdownButtonTheme(theme);
          return (
            <ReactUIFeatureFlagsContext.Consumer>
              {(flags) => {
                this.featureFlags = getFullReactUIFlagsContext(flags);
                return <ThemeContext.Provider value={this.theme}>{this.renderMain()}</ThemeContext.Provider>;
              }}
            </ReactUIFeatureFlagsContext.Consumer>
          );
        }}
      </ThemeContext.Consumer>
    );
  }

  public renderMain = (): React.JSX.Element => {
    const { caption, icon, ...rest } = this.props;
    const items = React.Children.map(this.props.children, (item) => item) || [];
    const useNewButtonLayout = rest.use !== 'link' && isThemeGTE(this.theme, '6.8');

    return (
      <CommonWrapper rootNodeRef={this.setRootNode} {...rest}>
        <Select<React.ReactNode, React.ReactNode>
          data-tid={DropdownDataTids.root}
          ref={this._refSelect}
          {...filterProps(rest, PASS_PROPS)}
          value={caption}
          items={items}
          _icon={icon}
          _isDropdown
          _renderButton={rest._renderButton ?? (useNewButtonLayout ? this.renderButton : undefined)}
          renderValue={renderValue}
          role={this.featureFlags.enableDropdownsA11y ? 'button' : undefined}
        />
      </CommonWrapper>
    );
  };

  private renderButton = (params: ButtonParams): React.JSX.Element => {
    const {
      caption,
      icon,
      id,
      use = 'default',
      error,
      warning,
      corners,
      onMouseEnter,
      onMouseLeave,
      onMouseOver,
    } = this.props;
    const styles = getStyles(this.emotion);
    const selectStyles = getSelectStyles(this.emotion);
    const chevronGap = {
      small: this.buttonTheme.btnIconGapSmallRight,
      medium: this.buttonTheme.btnIconGapMediumRight,
      large: this.buttonTheme.btnIconGapLargeRight,
    }[params.size];

    return (
      <Button
        theme={this.buttonTheme}
        className={styles.button()}
        id={id}
        use={use}
        error={error}
        warning={warning}
        corners={corners}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        onMouseOver={onMouseOver}
        onClick={params.onClick}
        onKeyDown={params.onKeyDown}
        disabled={params.disabled}
        active={params.opened}
        size={params.size}
        width="100%"
        align="left"
        icon={icon}
        rightIcon={
          <span
            style={{ display: 'inline-flex', paddingLeft: chevronGap }}
            className={this.emotion.cx(
              selectStyles.arrowWrap(this.buttonTheme),
              params.disabled && selectStyles.arrowDisabled(this.buttonTheme),
              use !== 'default' && selectStyles.customUseArrow(),
            )}
          >
            <DropdownChevron size={params.size} />
          </span>
        }
        _noWarningForUseDefault
      >
        {/* Preserve Dropdown padding even when the caption is empty. */}
        <>{caption}</>
      </Button>
    );
  };

  /**
   * @public
   */
  public open(): void {
    if (this._select) {
      this._select.open();
    }
  }

  /**
   * @public
   */
  public close(): void {
    if (this._select) {
      this._select.close();
    }
  }

  private _refSelect = (element: DropdownSelectType): void => {
    this._select = element;
  };
}

function renderValue(value: any) {
  return value;
}
