import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { FxInput, FxInputDataTids } from '../FxInput.js';

describe('FxInput', () => {
  const inputVariants = [
    ['Input', {}],
    ['MaskedInput', { mask: '99' }],
    ['CurrencyInput', { type: 'currency', value: 0 }],
  ] as const;

  describe.each(inputVariants)('%s', (_, props) => {
    it.each([
      [undefined, 'right'],
      ['left', 'left'],
      ['center', 'center'],
    ] as const)('align=%s → text-align: %s', (align, expected) => {
      render(<FxInput {...props} align={align} onValueChange={vi.fn()} />);
      expect(screen.getByRole('textbox')).toHaveStyle({ textAlign: expected });
    });

    it('renders math function icon when auto is set', () => {
      render(<FxInput {...props} auto onValueChange={vi.fn()} />);
      expect(screen.getByTestId(FxInputDataTids.mathFunctionIcon)).toBeInTheDocument();
    });

    it('does not render math function icon when auto is not set', () => {
      render(<FxInput {...props} onValueChange={vi.fn()} />);
      expect(screen.queryByTestId(FxInputDataTids.mathFunctionIcon)).not.toBeInTheDocument();
    });

    it('prefers the provided leftIcon when auto is set', () => {
      render(<FxInput {...props} auto leftIcon={<svg data-tid="custom-icon" />} onValueChange={vi.fn()} />);
      expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
      expect(screen.queryByTestId(FxInputDataTids.mathFunctionIcon)).not.toBeInTheDocument();
    });
  });

  it('render without crash', () => {
    const onValueChange = vi.fn();
    render(<FxInput onValueChange={onValueChange} />);
    expect(screen.getByTestId(FxInputDataTids.root)).toBeInTheDocument();
  });

  it('programmatically set focus and blur', () => {
    const onValueChange = vi.fn();
    const refFxInput = React.createRef<FxInput>();
    render(<FxInput onValueChange={onValueChange} ref={refFxInput} />);
    const input = screen.getByRole('textbox');

    refFxInput.current?.focus();
    expect(input).toHaveFocus();

    refFxInput.current?.blur();
    expect(input).not.toHaveFocus();
    expect(document.body).toHaveFocus();
  });

  it.each(['', undefined])('should clear the value when %s passed', async (testValue) => {
    const Comp = () => {
      const [value, setValue] = useState<string | undefined>('12345');

      return (
        <>
          <FxInput value={value} onValueChange={setValue} />
          <button onClick={() => setValue(testValue)}>Clear</button>
        </>
      );
    };

    render(<Comp />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('12345');

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');

    await userEvent.type(input, '123');
    expect(input).toHaveValue('123');
  });

  describe('type="currency"', () => {
    it('shows trailing zeros when hideTrailingZeros is not set', () => {
      render(<FxInput type="currency" value={1.2} fractionDigits={2} onValueChange={vi.fn()} />);

      expect(screen.getByRole('textbox')).toHaveValue('1,20');
    });

    it('hides trailing zeros when hideTrailingZeros is set', () => {
      render(<FxInput type="currency" value={1.2} fractionDigits={2} hideTrailingZeros onValueChange={vi.fn()} />);

      expect(screen.getByRole('textbox')).toHaveValue('1,2');
    });
  });

  describe('a11y', () => {
    it('sets value for aria-label attribute (input)', () => {
      const ariaLabel = 'aria-label';
      render(<FxInput onValueChange={vi.fn()} aria-label={ariaLabel} />);

      expect(screen.getByRole('textbox')).toHaveAttribute('aria-label', ariaLabel);
    });

    it('sets value for aria-label attribute (button)', () => {
      const ariaLabel = 'aria-label';
      render(<FxInput onValueChange={vi.fn()} buttonAriaLabel={ariaLabel} />);

      expect(screen.getByRole('button')).toHaveAttribute('aria-label', ariaLabel);
    });
  });

  describe('Warnings', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const getMaskCurrencyWarnings = (consoleCalls: unknown[][]) =>
      consoleCalls.filter(
        ([msg]) =>
          typeof msg === 'string' && msg.includes(`[FxInput]: Prop "mask" is not supported when type="currency"`),
      );

    beforeEach(() => {
      consoleSpy.mockClear();
    });

    afterAll(() => {
      consoleSpy.mockRestore();
    });

    it('should throw error if type="currency" and prop mask is specified', () => {
      render(<FxInput mask="9" type="currency" onValueChange={() => {}} />);
      const warnings = getMaskCurrencyWarnings(consoleSpy.mock.calls);
      expect(warnings.length).toBe(1);
    });

    it(`shouldn't throw error if prop mask is specified without type="currency"`, () => {
      render(<FxInput mask="9" onValueChange={() => {}} />);
      const warnings = getMaskCurrencyWarnings(consoleSpy.mock.calls);
      expect(warnings.length).toBe(0);
    });

    it(`shouldn't throw error if type="currency" without mask`, () => {
      render(<FxInput type="currency" onValueChange={() => {}} />);
      const warnings = getMaskCurrencyWarnings(consoleSpy.mock.calls);
      expect(warnings.length).toBe(0);
    });
  });
});
