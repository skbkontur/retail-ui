import type { Emotion } from '@emotion/css/create-instance';
import type { AriaAttributes, JSX } from 'react';
import React from 'react';

import type { CommonProps } from '../../internal/CommonWrapper/index.js';
import { CommonWrapper } from '../../internal/CommonWrapper/index.js';
import { createPropsGetter } from '../../lib/createPropsGetter.js';
import type { GlobalObject } from '../../lib/globalObject.js';
import { isInstanceOf } from '../../lib/isInstanceOf.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import { getRootNode } from '../../lib/rootNode/getRootNode.js';
import type { TGetRootNode, TSetRootNode } from '../../lib/rootNode/index.js';
import { rootNode } from '../../lib/rootNode/index.js';
import type { Theme } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import type { SizeProp } from '../../lib/types/props.js';
import type { emptyHandler } from '../../lib/utils.js';
import { Indicator } from './Indicator.js';
import { Tab } from './Tab.js';
import { getStyles } from './Tabs.styles.js';
import { TabsContext } from './TabsContext.js';
import type { TabsContextType } from './TabsContext.js';

type ValueBaseType = string;
interface TabType<T extends ValueBaseType> {
  getNode: () => Tab<T> | null;
  id: T;
}

export interface TabsProps<T extends ValueBaseType = string> extends CommonProps {
  /** Кастомный класс для индикатора (подчёркивания) активного таба. */
  indicatorClassName?: string;

  /** Размер табов. */
  size?: SizeProp;

  /** Идентификатор активного таба. Совпадает с `id` выбранного `<Tab />`. */
  value: T;

  /** Событие смены активного таба. */
  onValueChange?: (value: T) => void;

  /** Располагает табы вертикально.
   * @default false */
  vertical?: boolean;

  /** Добавляет линию-разделитель под горизонтальными табами или слева от вертикальных.
   * @default false */
  divider?: boolean;

  /** Ширина компонента. */
  width?: number | string;

  /** @ignore */
  'aria-describedby'?: AriaAttributes['aria-describedby'];
}

export const TabsDataTids = {
  root: 'Tabs__root',
  indicatorRoot: 'Indicator__root',
  divider: 'Tabs__divider',
} as const;

type DefaultProps = Required<Pick<TabsProps, 'vertical' | 'size'>>;

/**
 * Табы группируют контент и помогают в навигации.
 */
@withRenderEnvironment
@rootNode
export class Tabs<T extends string = string> extends React.Component<TabsProps<T>> {
  public static __KONTUR_REACT_UI__ = 'Tabs';
  public static displayName = 'Tabs';

  public static defaultProps: DefaultProps = {
    vertical: false,
    size: 'large',
  };

  private getProps = createPropsGetter(Tabs.defaultProps);

  public static Tab = Tab;

  private globalObject!: GlobalObject;
  private emotion!: Emotion;
  private cx!: Emotion['cx'];
  private styles!: ReturnType<typeof getStyles>;
  private theme!: Theme;

  private tabs: Array<TabType<T>> = [];

  private tabUpdates = {
    on: (cb: () => void) => {
      const index = this.listeners.push(cb);
      return () => {
        this.listeners.splice(index, 1);
      };
    },
  };

  private listeners: Array<typeof emptyHandler> = [];
  public getRootNode!: TGetRootNode;
  private setRootNode!: TSetRootNode;

  public render(): JSX.Element {
    const { value, width, children, indicatorClassName, divider, 'aria-describedby': ariaDescribedby } = this.props;
    const { vertical, size } = this.getProps();
    this.styles = getStyles(this.emotion);

    return (
      <ThemeContext.Consumer>
        {(theme) => {
          this.theme = theme;
          return (
            <CommonWrapper rootNodeRef={this.setRootNode} {...this.props}>
              <div
                data-tid={TabsDataTids.root}
                className={this.cx({
                  [this.styles.rootSmall(this.theme)]: size === 'small',
                  [this.styles.rootMedium(this.theme)]: size === 'medium',
                  [this.styles.rootLarge(this.theme)]: size === 'large',
                  [this.styles.vertical()]: vertical,
                })}
                style={{ width }}
                aria-describedby={ariaDescribedby}
              >
                <TabsContext.Provider
                  value={{
                    vertical,
                    activeTab: value,
                    size,
                    getTab: this.getTab,
                    addTab: this.addTab,
                    removeTab: this.removeTab,
                    notifyUpdate: this.notifyUpdate,
                    shiftFocus: this.shiftFocus,
                    switchTab: this.switchTab,
                  }}
                >
                  {divider && (
                    <div
                      data-tid={TabsDataTids.divider}
                      className={this.cx({
                        [this.styles.dividerHorizontal(this.theme)]: !vertical,
                        [this.styles.dividerVertical(this.theme)]: vertical,
                      })}
                    />
                  )}
                  {children}
                  <Indicator
                    className={indicatorClassName}
                    tabUpdates={this.tabUpdates}
                    vertical={this.getProps().vertical}
                  />
                </TabsContext.Provider>
              </div>
            </CommonWrapper>
          );
        }}
      </ThemeContext.Consumer>
    );
  }

  private shiftFocus: TabsContextType<T>['shiftFocus'] = (fromTab, delta) => {
    const enabledTabs = this.getEnabledTabs();
    const index = enabledTabs.findIndex((x) => x.id === fromTab);
    const newIndex = Math.max(0, Math.min(index + delta, enabledTabs.length - 1));
    const tab = enabledTabs[newIndex];

    const tabNode = tab.getNode();
    const htmlNode = getRootNode(tabNode);

    if (isInstanceOf(htmlNode, this.globalObject.HTMLElement) && typeof htmlNode.focus === 'function') {
      htmlNode.focus();
    }
  };

  private getEnabledTabs = () => {
    return this.tabs.filter((tab) => !tab.getNode()?.props.disabled);
  };

  private notifyUpdate: TabsContextType<T>['notifyUpdate'] = () => {
    this.listeners.forEach((cb) => cb());
  };

  private switchTab: TabsContextType<T>['switchTab'] = (id) => {
    const { onValueChange, value } = this.props;
    if (id !== value && onValueChange) {
      onValueChange(id);
    }
  };

  private getTab: TabsContextType<T>['getTab'] = (id) => {
    const { getNode = null } = this.tabs.find((x) => x.id === id) || {};
    return getNode && getNode();
  };

  private addTab: TabsContextType<T>['addTab'] = (id, getNode) => {
    this.tabs = this.tabs.concat({ id, getNode });
  };

  private removeTab: TabsContextType<T>['removeTab'] = (id) => {
    this.tabs = this.tabs.filter((tab) => tab.id !== id);
  };
}
