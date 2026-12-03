import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import { SpinnerDataTids } from '../../Spinner/Spinner.js';
import type { LinkProps } from '../index.js';
import { Link, LinkDataTids } from '../Link.js';

const renderRTL = (props?: LinkProps) => render(<Link {...props} />);

describe('Link', () => {
  describe('theme prop', () => {
    it.each(['children', 'icon', 'rightIcon'] as const)('does not pass theme overrides to custom %s', (prop) => {
      const surroundingTheme = ThemeFactory.create({ linkColor: '#0000ff' });
      const CustomContent = () => <span data-tid="custom-content">{React.useContext(ThemeContext).linkColor}</span>;
      render(
        <ThemeContext.Provider value={surroundingTheme}>
          <Link theme={{ linkColor: '#ff0000' }} {...{ [prop]: <CustomContent /> }} />
        </ThemeContext.Provider>,
      );

      expect(screen.getByTestId('custom-content')).toHaveTextContent('#0000ff');
    });

    it('applies left and right icon spacing overrides', () => {
      render(
        <Link
          theme={{ linkIconMarginRight: '13px', linkIconMarginLeft: '17px' }}
          icon={<span data-tid="left-icon" />}
          rightIcon={<span data-tid="right-icon" />}
        >
          Caption
        </Link>,
      );

      expect(screen.getByTestId('left-icon').parentElement).toHaveStyle({ marginRight: '13px' });
      expect(screen.getByTestId('right-icon').parentElement).toHaveStyle({ marginLeft: '17px' });
    });

    it('updates icon spacing when theme prop changes', () => {
      const link = (gap: string) => (
        <Link theme={{ linkIconMarginRight: gap }} icon={<span data-tid="left-icon" />}>
          Caption
        </Link>
      );
      const { rerender } = render(link('13px'));

      expect(screen.getByTestId('left-icon').parentElement).toHaveStyle({ marginRight: '13px' });

      rerender(link('19px'));

      expect(screen.getByTestId('left-icon').parentElement).toHaveStyle({ marginRight: '19px' });
    });

    it.each(['icon', 'rightIcon'] as const)(
      'preserves the surrounding loading spinner theme when using %s',
      (iconProp) => {
        const surroundingTheme = ThemeFactory.create({ spinnerDimmedColor: 'rgb(12, 34, 56)' });
        render(
          <ThemeContext.Provider value={surroundingTheme}>
            <Link loading theme={{ spinnerDimmedColor: 'rgb(65, 43, 21)' }} {...{ [iconProp]: <span /> }}>
              Caption
            </Link>
          </ThemeContext.Provider>,
        );

        expect(screen.getByTestId(SpinnerDataTids.root).querySelector('svg')).toHaveStyle({
          stroke: 'rgb(12, 34, 56)',
        });
      },
    );
  });

  it('calls `onClick` when link clicked', async () => {
    const onClick = vi.fn();

    renderRTL({ onClick });
    await userEvent.click(screen.getByTestId(LinkDataTids.root));
    expect(onClick).toHaveBeenCalled();
  });

  describe('disabled link', () => {
    it('does not call `onClick` when link clicked', async () => {
      const onClick = vi.fn();

      renderRTL({ onClick, disabled: true });

      const linkElement = screen.getByTestId(LinkDataTids.root);
      fireEvent.click(linkElement);

      expect(onClick).toHaveBeenCalledTimes(0);
    });

    it('does not call `onClick` when Enter pressed', async () => {
      const onClick = vi.fn();

      renderRTL({ onClick, disabled: true });
      fireEvent.keyDown(screen.getByTestId(LinkDataTids.root), { key: 'Enter', code: 'Enter' });
      expect(onClick).toHaveBeenCalledTimes(0);
    });

    it('does not follow the link', async () => {
      const initialLocation = window.location.href;
      renderRTL({ href: 'https://kontur.ru', disabled: true });
      await userEvent.click(screen.getByTestId(LinkDataTids.root));
      expect(window.location.href).toBe(initialLocation);
    });
  });

  describe('"rel" attribute', () => {
    it("doesn't change if defined in props", () => {
      renderRTL({ href: 'https://example.com', rel: 'nofollow' });

      expect(screen.getByTestId(LinkDataTids.root)).toHaveProperty('rel', 'nofollow');
    });

    it("doesn't get filled if there is no href", () => {
      renderRTL();
      expect(screen.getByTestId(LinkDataTids.root)).toHaveProperty('rel', '');
    });

    describe('external hrefs', () => {
      it.each([['https://example.com:8080/home'], ['http://example.com'], ['//example.com/'], ['HTTP://EXAMPLE.COM']])(
        '%s',
        (href) => {
          renderRTL({ href });
          expect(screen.getByTestId(LinkDataTids.root)).toHaveProperty('rel', 'noopener noreferrer');
        },
      );
    });

    describe('internal hrefs', () => {
      it.each([
        [`https://${location.host}/home`],
        [`http://${location.host}`],
        [`//${location.host}`],
        ['/home'],
        ['/home?redirect=http://example.com'],
        ['../home'],
        ['page.html'],
        ['#anchor'],
      ])('%s', (href) => {
        renderRTL({ href });
        expect(screen.getByTestId(LinkDataTids.root)).toHaveProperty('rel', 'noopener');
      });
    });
  });

  describe('a11y', () => {
    it('sets value for aria-label attribute', () => {
      const ariaLabel = 'aria-label';
      render(<Link aria-label={ariaLabel} href="" />);

      expect(screen.getByTestId(LinkDataTids.root)).toHaveAttribute('aria-label', ariaLabel);
    });
  });

  describe('with component prop', () => {
    it('should render <a> tag when omitted', () => {
      renderRTL({ href: 'https://kontur.ru' });

      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('should render <button> tag', () => {
      render(<Link component="button">Link as button</Link>);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it.each([{ disabled: true }, { loading: true }])(`shouldn't be focusable when %p`, (prop) => {
      render(
        <Link component="button" {...prop}>
          Button Link
        </Link>,
      );

      userEvent.tab();
      expect(screen.getByRole('button')).not.toHaveFocus();
    });

    it(`should have correct tabIndex`, () => {
      render(
        // eslint-disable-next-line jsx-a11y/tabindex-no-positive
        <Link component="button" tabIndex={1}>
          Button Link
        </Link>,
      );

      expect(screen.getByRole('button')).toHaveAttribute('tabindex', '1');
    });

    it('should pass disabled prop to root', () => {
      render(
        <Link component="button" disabled>
          Button Link
        </Link>,
      );

      expect(screen.getByRole('button')).toHaveAttribute('disabled');
    });

    it('should not pass disabled prop to root with component="a" prop', () => {
      render(
        <Link component="a" href="/" disabled>
          Link
        </Link>,
      );

      expect(screen.getByRole('link')).not.toHaveAttribute('disabled');
    });
  });
});
