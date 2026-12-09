import { Checkbox } from '@skbkontur/react-ui/components/Checkbox/Checkbox';
import { Radio } from '@skbkontur/react-ui/components/Radio/Radio';
import { RadioGroup } from '@skbkontur/react-ui/components/RadioGroup/RadioGroup';
import { Select } from '@skbkontur/react-ui/components/Select/Select';
import { PopupHelper } from '@skbkontur/react-ui/internal/Popup/PopupHelper';
import { render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React from 'react';

import { tooltip, ValidationContainer, ValidationWrapper } from '../index.js';
import type { RenderErrorMessage } from '../src/ValidationWrapperInternal.js';

function renderControl(
  control: React.ReactElement,
  renderMessage?: RenderErrorMessage,
  message: React.ReactNode = 'Choose an option',
) {
  render(
    <ValidationContainer>
      <ValidationWrapper
        data-tid="validation-tooltip"
        validationInfo={{ message, type: 'immediate' }}
        renderMessage={renderMessage}
      >
        {control}
      </ValidationWrapper>
    </ValidationContainer>,
  );
}

const CheckboxGroup = React.forwardRef<
  HTMLDivElement,
  { children: Array<React.ReactElement<{ error?: boolean }>>; error?: boolean }
>(function CheckboxGroup({ children, error }, ref) {
  return <div ref={ref}>{React.Children.map(children, (child) => React.cloneElement(child, { error }))}</div>;
});

async function expectPosition(position: string) {
  await waitFor(() => {
    expect(screen.getByTestId('validation-tooltip')).toHaveAttribute(`data-visual-state-position-${position}`);
  });
}

describe('validation tooltip positioning', () => {
  const anchorRect = { left: 300, top: 200, width: 100, height: 80 };
  const firstCaptionTop = anchorRect.top + 7;
  const firstMessageTop = anchorRect.top + 17;
  const firstOptionTooltipTop = `${anchorRect.top + firstCaptionTop - firstMessageTop}px`;
  let textTops: Record<string, number>;

  beforeEach(() => {
    textTops = {
      'Choose an option': firstMessageTop,
      'First message line': firstMessageTop,
    };
    vi.spyOn(PopupHelper, 'isFullyVisible').mockReturnValue(true);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const height = this.getAttribute('data-tid') === 'validation-tooltip' ? 40 : anchorRect.height;
      return new DOMRect(anchorRect.left, anchorRect.top, anchorRect.width, height);
    });

    /** jsdom does not provide text geometry. */
    Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
    vi.spyOn(Range.prototype, 'getClientRects').mockImplementation(function (this: Range) {
      const top = textTops[this.startContainer.textContent || ''] ?? firstCaptionTop;
      return [new DOMRect(anchorRect.left, top, 10, 16)] as unknown as DOMRectList;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { name: 'items', control: <RadioGroup items={['First', 'Second']} /> },
    {
      name: 'children',
      control: (
        <RadioGroup>
          <Radio value="first">First</Radio>
          <Radio value="second">Second</Radio>
        </RadioGroup>
      ),
    },
  ])('aligns the default tooltip with the first option in RadioGroup with $name', async ({ control }) => {
    renderControl(control);
    await userEvent.hover(screen.getByText('First'));
    await expectPosition('right-top');
    expect(screen.getByTestId('validation-tooltip')).toHaveStyle({ top: firstOptionTooltipTop });
  });

  it('falls back when the baseline-aligned position does not fit', async () => {
    const viewportBottom = anchorRect.top + anchorRect.height;
    textTops['Last'] = firstCaptionTop + 60;
    vi.mocked(PopupHelper.isFullyVisible).mockImplementation(
      (coordinates, popupRect) => coordinates.top + popupRect.height <= viewportBottom,
    );
    renderControl(<RadioGroup items={['First', 'Last']} />, tooltip('right bottom'));

    await userEvent.hover(screen.getByText('First'));
    await expectPosition('right-middle');
    expect(screen.getByTestId('validation-tooltip')).toHaveStyle({ top: `${anchorRect.top}px` });
  });

  it('keeps default top left positioning for Select and Checkbox', async () => {
    renderControl(
      <CheckboxGroup>
        <Select items={['First', 'Second']} />
        <Checkbox>Checkbox caption</Checkbox>
      </CheckboxGroup>,
      tooltip('top left'),
    );

    await userEvent.hover(screen.getByText('Checkbox caption'));
    await expectPosition('top-left');
    expect(screen.getByTestId('validation-tooltip')).toHaveStyle({
      top: `${anchorRect.top - anchorRect.height - 10}px`,
    });
  });

  it.each(['right bottom', 'left bottom'] as const)(
    'aligns the first line of the last radio at %s',
    async (position) => {
      const lastCaptionTop = firstCaptionTop + 60;
      textTops['Last'] = lastCaptionTop;
      textTops['Caption continuation'] = lastCaptionTop + 30;
      textTops['Last message line'] = firstMessageTop + 30;
      renderControl(
        <RadioGroup>
          <Radio value="first">First</Radio>
          <Radio value="last">
            Last
            <br />
            Caption continuation
          </Radio>
        </RadioGroup>,
        tooltip(position),
        <>
          First message line
          <br />
          Last message line
        </>,
      );
      await userEvent.hover(screen.getByText('First'));
      await expectPosition(position.replace(' ', '-'));
      expect(screen.getByTestId('validation-tooltip')).toHaveStyle({
        top: `${anchorRect.top + lastCaptionTop - firstMessageTop}px`,
      });
      expect(screen.getByTestId('PopupPin__root')).toHaveStyle({ top: '17px' });
    },
  );

  it.each(['right bottom', 'left bottom'] as const)(
    'aligns the last checkbox caption and ignores its comment at %s',
    async (position) => {
      const lastCaptionTop = firstCaptionTop + 60;
      textTops['Last'] = lastCaptionTop;
      textTops['Last comment'] = lastCaptionTop + 10;
      textTops['Last message line'] = firstMessageTop + 30;
      renderControl(
        <CheckboxGroup>
          <Checkbox>First</Checkbox>
          <Checkbox comment="Last comment">Last</Checkbox>
        </CheckboxGroup>,
        tooltip(position),
        <>
          First message line
          <br />
          Last message line
        </>,
      );
      await userEvent.hover(screen.getByText('First'));
      await expectPosition(position.replace(' ', '-'));
      expect(screen.getByTestId('validation-tooltip')).toHaveStyle({
        top: `${anchorRect.top + lastCaptionTop - firstMessageTop}px`,
      });
    },
  );

  it.each([
    { position: 'right top', top: firstOptionTooltipTop },
    { position: 'right bottom', top: firstOptionTooltipTop },
    { position: 'right middle', top: `${anchorRect.top}px` },
  ] as const)('positions a multiline single Checkbox at $position', async ({ position, top }) => {
    textTops['Last'] = firstCaptionTop + 30;
    textTops['Last message line'] = firstMessageTop + 30;
    renderControl(
      <Checkbox>
        First
        <br />
        Last
      </Checkbox>,
      tooltip(position),
      <>
        First message line
        <br />
        Last message line
      </>,
    );
    await userEvent.hover(screen.getByRole('checkbox'));
    await expectPosition(position.replace(' ', '-'));
    expect(screen.getByTestId('validation-tooltip')).toHaveStyle({ top });
  });

  it('shows one tooltip for the whole group of checkboxes', async () => {
    textTops['Second'] = firstCaptionTop + 30;
    renderControl(
      <CheckboxGroup>
        <Checkbox>First</Checkbox>
        <Checkbox>Second</Checkbox>
      </CheckboxGroup>,
    );
    await userEvent.hover(screen.getByText('Second'));
    await expectPosition('right-top');
    expect(screen.getByTestId('validation-tooltip')).toHaveStyle({ top: firstOptionTooltipTop });
    await userEvent.hover(screen.getByText('First'));
    await expectPosition('right-top');
    expect(screen.getByTestId('validation-tooltip')).toHaveStyle({ top: firstOptionTooltipTop });
  });

  describe('visual anchors', () => {
    const firstBox = { left: anchorRect.left, top: anchorRect.top, width: 16, height: 16 };
    const lastBox = { ...firstBox, left: firstBox.left + 30, top: firstBox.top + 60 };
    const popupHeight = 40;
    const gap = 10;

    beforeEach(() => {
      vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
        const label = this.closest('label');
        if (label?.style.display === 'none') {
          return new DOMRect();
        }

        const box = label?.querySelector('input')?.nextElementSibling;
        const rect = label?.textContent?.startsWith('First') ? firstBox : lastBox;
        if (this === box) {
          return new DOMRect(rect.left, rect.top, rect.width, rect.height);
        }
        /**
         * The outer wrapper includes the Checkbox border, but the inner square does not.
         * Different sizes make the test fail if the inner square is used as the tooltip anchor.
         */
        if (this.parentElement === box) {
          return new DOMRect(rect.left + 1, rect.top + 1, rect.width - 2, rect.height - 2);
        }
        const tid = this.getAttribute('data-tid');
        const height = tid === 'validation-tooltip' || tid === 'PopupContent' ? popupHeight : anchorRect.height;
        return new DOMRect(anchorRect.left, anchorRect.top, anchorRect.width, height);
      });
    });

    it('points top left at the first visible checkbox with a gap from its outer border', async () => {
      renderControl(
        <CheckboxGroup>
          <Checkbox style={{ display: 'none' }}>Hidden first</Checkbox>
          <Checkbox>First</Checkbox>
          <Checkbox>Last</Checkbox>
        </CheckboxGroup>,
        tooltip('top left'),
      );
      await userEvent.hover(screen.getByText(/^Last/));
      await expectPosition('top-left');
      const popup = screen.getByTestId('validation-tooltip');
      const pin = screen.getByTestId('PopupPin__root');
      const centerX = parseFloat(popup.style.left) + parseFloat(pin.style.left) + parseFloat(pin.style.width) / 2;
      expect(centerX).toBe(firstBox.left + firstBox.width / 2);
      expect(parseFloat(popup.style.top) + popupHeight - parseFloat(pin.style.bottom)).toBe(firstBox.top - gap);
    });

    it('points bottom left at the last visible box below the whole group', async () => {
      renderControl(
        <RadioGroup>
          <Radio value="first">First</Radio>
          <Radio value="last" comment="Last comment">
            Last
            <br />
            Caption continuation
          </Radio>
          <Radio value="hidden" style={{ display: 'none' }}>
            Hidden last
          </Radio>
        </RadioGroup>,
        tooltip('bottom left'),
      );
      await userEvent.hover(screen.getByText('First'));
      await expectPosition('bottom-left');
      const popup = screen.getByTestId('validation-tooltip');
      const pin = screen.getByTestId('PopupPin__root');
      const centerX = parseFloat(popup.style.left) + parseFloat(pin.style.left) + parseFloat(pin.style.width) / 2;
      expect(centerX).toBe(lastBox.left + lastBox.width / 2);
      expect(parseFloat(popup.style.top) + parseFloat(pin.style.top)).toBe(anchorRect.top + anchorRect.height + gap);
    });
  });
});
