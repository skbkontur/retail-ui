import React from 'react';
import ReactDOM from 'react-dom';

import type { Nullable } from '../../typings/utility-types.js';
import { PORTAL_INLET_ATTR } from './RenderContainer.js';
import type { PortalProps, RenderContainerProps } from './RenderContainerTypes.js';

const KONTUR_COLORS_ATTRIBUTES = ['data-k-brand', 'data-k-accent', 'data-k-theme'];
const KONTUR_COLORS_SELECTOR = KONTUR_COLORS_ATTRIBUTES.map((attribute) => `[${attribute}]`).join(',');

interface RenderInnerContainerProps extends RenderContainerProps {
  domContainer: Nullable<HTMLElement>;
  rootId: string;
}

// Заглушка нужна для корректной гидрации порталов после SSR,
// которую реакт сам пока не поддерживает.
// @see https://github.com/facebook/react/issues/13097
// А также для вставки актуального render-container-id на клиенте.
//
// Дело в том, что во время гидрации, структура HTML на сервере
// и на клиенте должна совпадать, иначе возможны артефакты.
// Алгоритм там примерно такой. Клиент во время гидрации идет
// по этим двум деревьям и сравнивает узлы. Элементы разных типов
// он подменяет на свои. А те, что совпадают, он оставляет как есть
// вместе со всеми атрибутами, навесив только обработчики событий.
//
// Поэтому, для портала, который рендерится только на клиенте,
// нужно использовать серверную заглушку, чтобы при гидрации
// он не испортил какой-то другой элемент. Null не подходит,
// т.к. на сервере он тоже не рендерится.
// А элемент с render-container-id нужно отрендерить с нуля.

const SSRPlaceholder = () => <script data-id="ssr-placeholder" />;

export const Portal = ({ container, rt_rootID, children }: PortalProps) => {
  // container exists only in browser
  return (
    <React.Fragment>
      {container ? ReactDOM.createPortal(children, container) : <SSRPlaceholder />}
      {container ? <noscript {...{ [PORTAL_INLET_ATTR]: rt_rootID }} /> : <SSRPlaceholder />}
    </React.Fragment>
  );
};

export class RenderInnerContainer extends React.Component<RenderInnerContainerProps> {
  public static __KONTUR_REACT_UI__ = 'RenderInnerContainer';
  public static displayName = 'RenderInnerContainer';

  private kColorsCheckerRef = React.createRef<HTMLSpanElement>();
  private colorsSource: Nullable<Element> = null;
  private colorsObserver: Nullable<MutationObserver> = null;

  public componentDidMount() {
    this.syncKonturColorsAttributes();
  }

  public componentDidUpdate() {
    this.syncKonturColorsAttributes();
  }

  public componentWillUnmount() {
    this.observeColorsSource(null);
  }

  private syncKonturColorsAttributes = () => {
    const { domContainer } = this.props;
    const ancestor = this.kColorsCheckerRef.current?.closest(KONTUR_COLORS_SELECTOR);

    // A shared ancestor already supplies its CSS variables to the portal through inheritance.
    const source = domContainer && ancestor && !ancestor.contains(domContainer) ? ancestor : null;
    this.observeColorsSource(source);

    if (!domContainer) {
      return;
    }

    for (const attribute of KONTUR_COLORS_ATTRIBUTES) {
      const value = source?.getAttribute(attribute);
      if (value) {
        domContainer.setAttribute(attribute, value);
      } else {
        domContainer.removeAttribute(attribute);
      }
    }
  };

  private observeColorsSource(source: Nullable<Element>) {
    if (this.colorsSource === source) {
      return;
    }

    this.colorsObserver?.disconnect();
    this.colorsObserver = null;
    this.colorsSource = source;

    const Observer = source?.ownerDocument.defaultView?.MutationObserver;
    if (source && Observer) {
      this.colorsObserver = new Observer(this.syncKonturColorsAttributes);
      this.colorsObserver.observe(source, { attributeFilter: KONTUR_COLORS_ATTRIBUTES });
    }
  }

  public render() {
    const { anchor, children, domContainer, rootId } = this.props;
    let inner = anchor;

    if (children) {
      inner = (
        <React.Fragment>
          {anchor}
          <Portal key="portal-ref" rt_rootID={rootId} container={domContainer}>
            {children}
          </Portal>
          <span ref={this.kColorsCheckerRef} style={{ display: 'none' }} />
        </React.Fragment>
      );
    }

    return inner;
  }
}

Portal.__KONTUR_REACT_UI__ = 'Portal';
Portal.displayName = 'Portal';
