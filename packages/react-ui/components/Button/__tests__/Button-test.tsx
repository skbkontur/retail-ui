import { IconCheckALight16 } from '@skbkontur/icons/IconCheckALight16';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import { LIGHT_THEME, LIGHT_THEME_6_5, LIGHT_THEME_6_8 } from '../../../lib/theming/themes/LightTheme.js';
import { Button, ButtonDataTids } from '../Button.js';
import type { ButtonType } from '../Button.js';
import { globalClasses } from '../Button.styles.js';

describe('Button', () => {
  describe('icon layout', () => {
    it('gives a numeric zero the same layout as a text label', () => {
      const button = (label: string | number) => <Button icon={<span />}>{label}</Button>;
      const { rerender } = render(button('0'));
      const textLayout = screen.getByRole('button').outerHTML;
      rerender(button(0));
      expect(screen.getByRole('button').outerHTML).toBe(textLayout);
    });

    it('uses the local theme for icon sizes and independent text-side gaps', () => {
      render(
        <Button
          size="medium"
          theme={{ btnIconSizeMedium: '24px', btnIconGapMediumLeft: '7px', btnIconGapMediumRight: '11px' }}
          icon={<span data-tid="left-icon" />}
          rightIcon={<span data-tid="right-icon" />}
        >
          Add
        </Button>,
      );
      expect(screen.getByText('Add')).toHaveStyle({ paddingLeft: '7px', paddingRight: '11px' });
      expect(screen.getByTestId('left-icon').parentElement).toHaveStyle({ width: '24px', marginRight: '0px' });
      expect(screen.getByTestId('right-icon').parentElement).toHaveStyle({ width: '24px', marginLeft: '0px' });
    });
  });

  describe.each([
    { version: '6.8', theme: LIGHT_THEME_6_8 },
    { version: '6.5', theme: LIGHT_THEME_6_5 },
  ])('documented loading behavior in theme $version', ({ theme }) => {
    it.each([
      { name: 'no icons', left: false, right: false },
      { name: 'left icon', left: true, right: false },
      { name: 'right icon', left: false, right: true },
      { name: 'both icons', left: true, right: true },
    ])('replaces the correct content with a spinner for $name', ({ left, right }) => {
      render(
        <ThemeContext.Provider value={theme}>
          <Button
            loading
            icon={left ? <span data-tid="left-icon" /> : undefined}
            rightIcon={right ? <span data-tid="right-icon" /> : undefined}
          >
            Add
          </Button>
        </ThemeContext.Provider>,
      );
      expect(screen.getAllByTestId(ButtonDataTids.spinner)).toHaveLength(1);
      expect(screen.getByRole('button')).toBeDisabled();
      expect(screen.queryByTestId('left-icon')).not.toBeInTheDocument();
      if (left || right) {
        expect(screen.getByText('Add')).toBeVisible();
      } else {
        expect(screen.getByText('Add')).not.toBeVisible();
      }
      if (left && right) {
        expect(screen.getByTestId('right-icon')).toBeVisible();
      } else {
        expect(screen.queryByTestId('right-icon')).not.toBeInTheDocument();
      }
    });
  });
  it('has id attribute', () => {
    const buttonId = 'buttonId';
    const result = render(<Button id={buttonId}>Foo</Button>);
    expect(result.container.querySelector(`button#${buttonId}`)).toHaveTextContent('Foo');
  });

  it('has correct label', () => {
    render(<Button>Foo</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Foo');
  });

  (['submit', 'button', 'reset'] as ButtonType[]).forEach((type) => {
    it(`sets type ${type} when type=${type} specified`, () => {
      render(<Button type={type} />);
      expect(screen.getByRole('button')).toHaveProperty('type', type);
    });
  });

  it('handles click event', async () => {
    const onClick = vi.fn();

    render(<Button onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));

    expect(onClick.mock.calls).toHaveLength(1);
  });

  it('handles onBlur event', async () => {
    const onBlur = vi.fn();
    render(<Button onBlur={onBlur} />);

    await userEvent.click(screen.getByRole('button'));
    screen.getByRole('button').blur();

    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('handles onFocus event', async () => {
    const onFocus = vi.fn();
    render(<Button onFocus={onFocus} />);

    await userEvent.click(screen.getByRole('button'));

    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('handles onKeyDown event', async () => {
    const onKeyDown = vi.fn();
    render(<Button onKeyDown={onKeyDown} />);

    await userEvent.type(screen.getByRole('button'), '{enter}');

    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('handles onMouseEnter event', async () => {
    const onMouseEnter = vi.fn();
    render(<Button onMouseEnter={onMouseEnter} />);

    await userEvent.type(screen.getByRole('button'), '{mouseenter}');

    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  it('handles onMouseOver event', async () => {
    const onMouseOver = vi.fn();
    render(<Button onMouseOver={onMouseOver} />);

    await userEvent.type(screen.getByRole('button'), '{mouseover}');
    expect(onMouseOver).toHaveBeenCalledTimes(1);
  });

  it('handles onMouseLeave event', () => {
    const onMouseLeave = vi.fn();
    render(<Button onMouseLeave={onMouseLeave} />);

    fireEvent.mouseLeave(screen.getByRole('button'));

    expect(onMouseLeave).toHaveBeenCalledTimes(1);
  });

  it('autofocus', () => {
    render(<Button autoFocus />);
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('unable to focus disabled element', async () => {
    render(<Button disabled />);
    await userEvent.tab();
    expect(screen.getByRole('button')).not.toHaveFocus();
  });

  it('unable to focus loading element', async () => {
    render(<Button loading />);
    await userEvent.tab();
    expect(screen.getByRole('button')).not.toHaveFocus();
  });

  it('has focus() method', () => {
    const btnRef = React.createRef<Button>();
    render(<Button ref={btnRef} />);
    screen.getByRole('button').focus();
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('has blur() method', () => {
    const btnRef = React.createRef<Button>();
    render(<Button ref={btnRef} />);
    screen.getByRole('button').focus();
    expect(screen.getByRole('button')).toHaveFocus();
    btnRef.current?.blur();
    expect(screen.getByRole('button')).not.toHaveFocus();
  });

  describe('a11y', () => {
    it('props aria-describedby applied correctly', () => {
      render(
        <div>
          <Button aria-describedby="elementId" />
          <p id="elementId">Description</p>
        </div>,
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-describedby', 'elementId');
      expect(button).toHaveAccessibleDescription('Description');
    });

    it('passes `aria-haspopup` attribute', () => {
      render(<Button aria-haspopup />);

      expect(screen.getByRole('button')).toHaveAttribute('aria-haspopup', 'true');
    });

    it('passes `aria-expanded` attribute', () => {
      render(<Button aria-expanded />);

      expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    });

    it('passes correct value into `aria-controls` attribute', () => {
      const controlsId = 'controls';
      render(<Button aria-controls={controlsId} />);

      expect(screen.getByRole('button')).toHaveAttribute('aria-controls', controlsId);
    });

    it('passes correct value to `aria-label` attribute', () => {
      const label = 'label';
      render(<Button aria-label={label} />);

      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });

    it('passes correct value to `role` attribute', () => {
      const role = 'link';
      render(<Button role={role} />);

      expect(screen.getByRole(role)).toBeInTheDocument();
    });

    it('switches `aria-checked` from `false` to `true`', async () => {
      const Component = () => {
        const [isChecked, setIsChecked] = useState(false);
        return <Button role="switch" onClick={() => setIsChecked(true)} aria-checked={isChecked} />;
      };

      render(<Component />);

      const button = screen.getByRole('switch');
      expect(button).not.toBeChecked();
      await userEvent.click(button);
      expect(button).toBeChecked();
    });

    it('passes correct value to `aria-disabled` attribute', () => {
      render(<Button aria-disabled="true" />);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveClass(globalClasses.disabled);
    });
  });

  it('event `onClickCapture` works correctly', async () => {
    const onClickCapture = vi.fn();
    render(<Button onClickCapture={onClickCapture} />);

    expect(onClickCapture).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button'));

    expect(onClickCapture).toHaveBeenCalledTimes(1);
  });

  it('events `onMouseDown` and `onMouseUp` work correctly', async () => {
    const onMouseDown = vi.fn();
    const onMouseUp = vi.fn();
    render(<Button onMouseDown={onMouseDown} onMouseUp={onMouseUp} />);

    expect(onMouseDown).not.toHaveBeenCalled();
    expect(onMouseUp).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button'));

    expect(onMouseDown).toHaveBeenCalledTimes(1);
    expect(onMouseUp).toHaveBeenCalledTimes(1);
  });

  it('has data-tid `Button__spinner` when component in loading state (THEME_2022)', () => {
    render(
      <ThemeContext.Provider value={LIGHT_THEME}>
        <Button loading />
      </ThemeContext.Provider>,
    );

    expect(screen.getByTestId(ButtonDataTids.spinner)).toBeInTheDocument();
  });

  it(`className prop shouldn't override value on root`, () => {
    const props = { className: '' };
    render(<Button {...props}>Button</Button>);

    const button = screen.getByRole('button');
    expect(button).not.toHaveClass('', { exact: true });
  });

  it(`data-tid prop shouldn't override value on root`, () => {
    const props = { 'data-tid': 'foo' };

    render(<Button {...props}>Button</Button>);
    const button = screen.getByRole('button');

    expect(button).toHaveAttribute('data-tid', ButtonDataTids.rootElement);
  });

  describe('with use=link prop', () => {
    const handleSubmit = vi.fn();
    const handleReset = vi.fn();
    const TestForm = ({ submit }: { submit?: boolean }) => {
      return (
        <ThemeContext.Provider value={LIGHT_THEME}>
          <form onSubmit={handleSubmit} onReset={handleReset}>
            <Button type={submit ? 'submit' : 'reset'} use={'link'} size={'medium'}>
              {submit ? 'Submit' : 'Reset'}
            </Button>
          </form>
        </ThemeContext.Provider>
      );
    };
    it('type=submit submits form on click (THEME_2022)', async () => {
      render(<TestForm submit />);
      await userEvent.click(screen.getByText('Submit'));
      expect(handleSubmit).toHaveBeenCalled();
    });

    it('type=reset resets form on click (THEME_2022)', async () => {
      render(<TestForm />);
      await userEvent.click(screen.getByText('Reset'));
      expect(handleReset).toHaveBeenCalled();
    });
  });

  describe('with component=a prop', () => {
    it('should render <a> tag', () => {
      render(
        <Button component="a" href="/">
          Button as Link
        </Button>,
      );

      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('should render <button> tag when omitted', () => {
      render(<Button>Button</Button>);

      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it.each([{ disabled: true }, { loading: true }])(`shouldn't be focusable when %p`, (prop) => {
      render(
        <Button href="/" component="a" {...prop}>
          Button Link
        </Button>,
      );

      userEvent.tab();
      expect(screen.getByRole('link')).not.toHaveFocus();
    });

    it(`should have correct tabIndex`, () => {
      render(
        // eslint-disable-next-line jsx-a11y/tabindex-no-positive
        <Button component="a" href="/" tabIndex={1}>
          Button Link
        </Button>,
      );

      expect(screen.getByRole('link')).toHaveAttribute('tabindex', '1');
    });

    it('should not pass disabled prop to root', () => {
      render(
        <Button component="a" href="/" disabled>
          Button Link
        </Button>,
      );

      expect(screen.getByRole('link')).not.toHaveAttribute('disabled');
    });

    it('should pass disabled prop to root with component="button" prop', () => {
      render(
        <Button component="button" disabled>
          Button
        </Button>,
      );

      expect(screen.getByRole('button')).toHaveAttribute('disabled');
    });
  });
  describe('theme prop', () => {
    it.each(['small', 'medium', 'large'] as const)('applies %s arrow layout overrides on both sides', (size) => {
      const suffix = { small: 'Small', medium: 'Medium', large: 'Large' }[size];
      const { container } = render(
        <>
          {([true, 'left'] as const).map((arrow) => (
            <Button
              key={String(arrow)}
              arrow={arrow}
              size={size}
              theme={{ [`btnIconSize${suffix}`]: '28px', [`btnWithIconPadding${suffix}`]: '14px' }}
            >
              Caption
            </Button>
          ))}
        </>,
      );
      const arrows = container.querySelectorAll(`.${globalClasses.arrow}`);
      expect(arrows).toHaveLength(2);
      arrows.forEach((arrow) => {
        expect(arrow).toHaveStyle({ width: '28px', paddingLeft: 'calc(13px)', paddingRight: 'calc(13px)' });
      });
    });

    it.each(['children', 'icon', 'rightIcon'] as const)('does not pass theme overrides to custom %s', (prop) => {
      const surroundingTheme = ThemeFactory.create({ linkColor: '#0000ff' });
      const CustomContent = () => <span data-tid="custom-content">{React.useContext(ThemeContext).linkColor}</span>;
      render(
        <ThemeContext.Provider value={surroundingTheme}>
          <Button theme={{ linkColor: '#ff0000' }} {...{ [prop]: <CustomContent /> }} />
        </ThemeContext.Provider>,
      );

      expect(screen.getByTestId('custom-content')).toHaveTextContent('#0000ff');
    });

    it.each(['small', 'medium', 'large'] as const)('applies %s icon size overrides', (size) => {
      const suffix = { small: 'Small', medium: 'Medium', large: 'Large' }[size];
      render(
        <Button
          size={size}
          theme={{ [`btnIconSize${suffix}`]: '28px' }}
          icon={<IconCheckALight16 align="none" data-tid="left-icon" />}
          rightIcon={<IconCheckALight16 align="none" data-tid="right-icon" />}
        >
          Caption
        </Button>,
      );

      const left = screen.getByTestId('left-icon');
      const right = screen.getByTestId('right-icon');
      expect(left.parentElement).toHaveStyle({ width: '28px' });
      expect(right.parentElement).toHaveStyle({ width: '28px' });
      expect(left).toHaveAttribute('width', '28');
      expect(right).toHaveAttribute('width', '28');
    });

    it.each(['small', 'medium', 'large'] as const)('supports distinct %s left and right gaps', (size) => {
      const suffix = { small: 'Small', medium: 'Medium', large: 'Large' }[size];
      render(
        <Button
          size={size}
          theme={{ [`btnIconGap${suffix}Left`]: '11px', [`btnIconGap${suffix}Right`]: '17px' }}
          icon={<span data-tid="left-icon" />}
          rightIcon={<span data-tid="right-icon" />}
        >
          Caption
        </Button>,
      );

      expect(screen.getByText('Caption')).toHaveStyle({ paddingLeft: '11px', paddingRight: '17px' });
    });

    it('updates icon spacing when theme prop changes', () => {
      const button = (gap: string) => (
        <Button theme={{ btnIconGapSmallLeft: gap }} icon={<span data-tid="icon" />}>
          Caption
        </Button>
      );
      const { rerender } = render(button('13px'));
      expect(screen.getByText('Caption')).toHaveStyle({ paddingLeft: '13px' });

      rerender(button('19px'));
      expect(screen.getByText('Caption')).toHaveStyle({ paddingLeft: '19px' });
    });

    it.each(['none', 'icon', 'rightIcon'] as const)(
      'preserves the surrounding loading icon theme with %s',
      (iconProp) => {
        const surroundingTheme = ThemeFactory.create({ spinnerDimmedColor: 'rgb(12, 34, 56)' });
        render(
          <ThemeContext.Provider value={surroundingTheme}>
            <Button
              loading
              theme={{ spinnerDimmedColor: 'rgb(65, 43, 21)' }}
              {...(iconProp === 'none' ? {} : { [iconProp]: <span /> })}
            >
              Caption
            </Button>
          </ThemeContext.Provider>,
        );
        expect(screen.getByTestId(ButtonDataTids.spinner).querySelector('svg')).toHaveStyle({
          stroke: 'rgb(12, 34, 56)',
        });
      },
    );
  });
});
