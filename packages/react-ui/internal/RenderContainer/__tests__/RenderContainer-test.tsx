import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';

import { RenderContainer } from '../RenderContainer.js';
import { RenderInnerContainer } from '../RenderInnerContainer.js';

describe('<RenderInnerContainer />', () => {
  const rootId = 'test-root-id';

  it('should render anchor content', () => {
    const anchor = <div data-tid="anchor">Anchor Content</div>;
    render(
      <RenderInnerContainer anchor={anchor} domContainer={null} rootId={rootId}>
        {null}
      </RenderInnerContainer>,
    );

    expect(screen.getByTestId('anchor')).toBeInTheDocument();
  });

  it('should render children inside a portal', () => {
    const domContainer = document.createElement('div');
    document.body.appendChild(domContainer);

    render(
      <RenderInnerContainer anchor={<div>Anchor</div>} domContainer={domContainer} rootId={rootId}>
        <div data-tid="portal-content">Portal Content</div>
      </RenderInnerContainer>,
    );

    const portalContent = screen.getByTestId('portal-content');
    expect(domContainer).toContainElement(portalContent);

    document.body.removeChild(domContainer);
  });

  it('should apply brand, accent and theme KonturColor attributes to domContainer', () => {
    const domContainer = document.createElement('div');
    const brand = 'blue';
    const accent = 'brand';
    const theme = 'dark';

    render(
      <div data-k-brand={brand} data-k-accent={accent} data-k-theme={theme}>
        <RenderInnerContainer anchor={<div>Anchor</div>} domContainer={domContainer} rootId={rootId}>
          <div>Child</div>
        </RenderInnerContainer>
      </div>,
    );

    expect(domContainer).toHaveAttribute('data-k-brand', brand);
    expect(domContainer).toHaveAttribute('data-k-accent', accent);
    expect(domContainer).toHaveAttribute('data-k-theme', theme);
  });

  it('should update attributes on domContainer when they change', () => {
    const domContainer = document.createElement('div');
    const { rerender } = render(
      <div data-k-brand="blue" data-k-accent="brand" data-k-theme="dark">
        <RenderInnerContainer anchor={<div>Anchor</div>} domContainer={domContainer} rootId={rootId}>
          <div>Child</div>
        </RenderInnerContainer>
      </div>,
    );

    expect(domContainer).toHaveAttribute('data-k-brand', 'blue');
    expect(domContainer).toHaveAttribute('data-k-accent', 'brand');
    expect(domContainer).toHaveAttribute('data-k-theme', 'dark');

    rerender(
      <div data-k-brand="red" data-k-theme="dark">
        <RenderInnerContainer anchor={<div>Anchor</div>} domContainer={domContainer} rootId={rootId}>
          <div>Child</div>
        </RenderInnerContainer>
      </div>,
    );

    expect(domContainer).toHaveAttribute('data-k-brand', 'red');
    expect(domContainer).not.toHaveAttribute('data-k-accent');
    expect(domContainer).toHaveAttribute('data-k-theme', 'dark');
  });

  it('should inherit the document color scheme without copying its attributes', () => {
    const root = document.documentElement;
    root.setAttribute('data-k-brand', 'blue');
    root.setAttribute('data-k-accent', 'brand');
    root.setAttribute('data-k-theme', 'dark');

    try {
      const ref = React.createRef<RenderContainer>();
      const { rerender } = render(<RenderContainer ref={ref}>{null}</RenderContainer>);
      rerender(
        <RenderContainer ref={ref}>
          <div data-tid="portal-content">Portal Content</div>
        </RenderContainer>,
      );

      const outlet = ref.current?.getRootNode();
      expect(outlet).toContainElement(screen.getByTestId('portal-content'));
      expect(outlet).not.toHaveAttribute('data-k-brand');
      expect(outlet).not.toHaveAttribute('data-k-accent');
      expect(outlet).not.toHaveAttribute('data-k-theme');

      root.removeAttribute('data-k-theme');
      expect(outlet).not.toHaveAttribute('data-k-theme');
    } finally {
      root.removeAttribute('data-k-brand');
      root.removeAttribute('data-k-accent');
      root.removeAttribute('data-k-theme');
    }
  });

  it('should apply local theme changes without rerendering the open portal', async () => {
    const ref = React.createRef<RenderContainer>();
    const renderPortal = (open: boolean) => (
      <div data-tid="colors-scope" data-k-brand="blue" data-k-accent="brand" data-k-theme="dark">
        <RenderContainer ref={ref}>{open ? <div data-tid="portal-content">Portal Content</div> : null}</RenderContainer>
      </div>
    );
    const { rerender } = render(renderPortal(false));
    rerender(renderPortal(true));

    const source = screen.getByTestId('colors-scope');
    const outlet = ref.current?.getRootNode();
    const content = screen.getByTestId('portal-content');
    expect(outlet).toHaveAttribute('data-k-theme', 'dark');

    source.removeAttribute('data-k-theme');
    await waitFor(() => expect(outlet).not.toHaveAttribute('data-k-theme'));

    source.setAttribute('data-k-theme', 'dark');
    await waitFor(() => expect(outlet).toHaveAttribute('data-k-theme', 'dark'));
    expect(outlet).toHaveAttribute('data-k-brand', 'blue');
    expect(outlet).toHaveAttribute('data-k-accent', 'brand');
    expect(screen.getByTestId('portal-content')).toBe(content);
  });

  it('should render SSRPlaceholder when domContainer is null', () => {
    const { container } = render(
      <RenderInnerContainer anchor={<div>Anchor</div>} domContainer={null} rootId={rootId}>
        <div data-tid="child">Child</div>
      </RenderInnerContainer>,
    );

    expect(container.querySelector('script[data-id="ssr-placeholder"]')).toBeInTheDocument();
    expect(screen.queryByTestId('child')).not.toBeInTheDocument();
  });
});
