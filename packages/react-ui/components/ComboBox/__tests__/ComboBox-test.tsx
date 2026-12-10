import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { ComboBoxViewIds } from '../../../internal/CustomComboBox/ComboBoxView.js';
import {
  ComboBoxMenuDataTids,
  DELAY_BEFORE_SHOW_LOADER,
  LOADER_SHOW_TIME,
} from '../../../internal/CustomComboBox/index.js';
import { CustomComboBoxLocaleHelper } from '../../../internal/CustomComboBox/locale/index.js';
import { InputLikeTextDataTids } from '../../../internal/InputLikeText/index.js';
import { MenuDataTids } from '../../../internal/Menu/index.js';
import { MenuMessageDataTids } from '../../../internal/MenuMessage/index.js';
import { MobilePopupDataTids } from '../../../internal/MobilePopup/index.js';
import { FocusLock } from '../../../internal/react-focus-lock/index.js';
import { setupAxeChecks } from '../../../lib/a11y/setupAxeChecks.js';
import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { reactUIFeatureFlagsDefault } from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { defaultLangCode } from '../../../lib/locale/constants.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import type { LocaleContextProps } from '../../../lib/locale/index.js';
import { LIGHT_THEME } from '../../../lib/theming/themes/LightTheme.js';
import { clickOutside, delay } from '../../../lib/utils.js';
import type { HTMLProps } from '../../../typings/html.js';
import { Input, InputDataTids } from '../../Input/index.js';
import { MenuItem, MenuItemDataTids } from '../../MenuItem/index.js';
import { SpinnerDataTids } from '../../Spinner/index.js';
import { ComboBox } from '../ComboBox.js';
import type { ComboBoxItem } from '../index.js';

const getInputRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'textbox');
const getMenuItemRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'button');
const getLinkRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'option' : 'link');

function searchFactory<T = string[]>(promise: Promise<T>): [ReturnType<typeof vi.fn>, Promise<void>] {
  let searchCalled: () => Promise<void>;
  const searchPromise = new Promise<void>(
    (resolve) =>
      (searchCalled = async () => {
        await delay(0);

        return resolve();
      }),
  );
  const search = vi.fn(() => {
    searchCalled();

    return promise;
  });

  promise.catch((error) => {
    console.error(error);
  });

  return [search, searchPromise];
}

const comboBoxA11yExceptions = [
  {
    reason: 'With enableDropdownsA11y=false, aria-controls remains on a closed menu.',
    rule: 'aria-valid-attr-value',
    html: /^<input(?![^>]*aria-expanded)[^>]*aria-controls="ComboBoxView__menu/,
  },
  {
    reason: 'With enableDropdownsA11y=false, label[aria-controls] points to a closed menu.',
    rule: 'aria-valid-attr-value',
    html: /^<label[^>]*aria-controls="ComboBoxView__menu/,
  },
  {
    reason: 'With enableDropdownsA11y=false, aria-controls remains on a closed menu.',
    rule: 'aria-valid-attr-value',
    html: /^<span(?![^>]*aria-expanded)[^>]*aria-controls="ComboBoxView__menu/,
  },
];

describe('ComboBox', () => {
  const comboboxRef = React.createRef<ComboBox>();
  const testValues = [
    { value: '1', label: 'One' },
    { value: '2', label: 'Two' },
    { value: '3', label: 'Three' },
    { value: '4', label: 'Four' },
  ];

  it('renders', () => {
    expect(() => render(<ComboBox getItems={() => Promise.resolve([])} />)).not.toThrow();
  });

  it('has id attribute', () => {
    const comboboxId = 'comboboxId';
    const result = render(<ComboBox id={comboboxId} getItems={() => Promise.resolve([])} />);
    expect(result.container.querySelector(`#${comboboxId}`)).not.toBeNull();
  });

  it('focuses on click to input', async () => {
    render(<ComboBox getItems={() => Promise.resolve([])} />);
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    expect(screen.getByRole(getInputRole())).toHaveFocus();
  });

  it('fetches item when focused', async () => {
    const search = vi.fn(() => Promise.resolve([]));
    render(<ComboBox getItems={search} />);
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    expect(search).toHaveBeenCalledWith('');
  });

  it('fetches items on input', async () => {
    const search = vi.fn(() => Promise.resolve([]));
    render(<ComboBox getItems={search} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'world' } });

    expect(search).toHaveBeenCalledTimes(2);
    expect((search.mock.calls as string[][])[1][0]).toBe('world');
  });

  it('opens menu in dropdown container on search resolve', async () => {
    const [search, promise] = searchFactory(Promise.resolve(testValues));
    render(<ComboBox getItems={search} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    expect(screen.queryAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(testValues.length);
  });

  it('sets items on search resolve', async () => {
    const items = ['one', 'two', 'three'];
    const [search, promise] = searchFactory(Promise.resolve(items));
    render(<ComboBox<string> getItems={search} renderItem={(x) => x} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));

    await promise;
    expect(screen.queryAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(items.length);

    screen.getAllByTestId(ComboBoxMenuDataTids.item).forEach((item, index) => {
      expect(item).toHaveTextContent(items[index]);
    });
  });

  it('calls onValueChange if clicked on item', async () => {
    const clickedItemIndex = 0;

    const items = ['one', 'two', 'three'];
    const [search, promise] = searchFactory(Promise.resolve(items));
    const onValueChange = vi.fn();
    render(<ComboBox getItems={search} onValueChange={onValueChange} renderItem={(x) => x} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    await act(async () => {
      screen.getAllByTestId(ComboBoxMenuDataTids.item)[clickedItemIndex].click();
    });

    expect(onValueChange).toHaveBeenCalledWith(items[clickedItemIndex]);
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('selects first item on Enter', async () => {
    const items = ['one', 'two', 'three'];
    const [search, promise] = searchFactory(Promise.resolve(items));
    const onValueChange = vi.fn();
    render(<ComboBox getItems={search} onValueChange={onValueChange} renderItem={(x) => x} value={'one'} />);
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    await userEvent.type(screen.getByRole(getInputRole()), '{enter}');

    expect(onValueChange).toHaveBeenCalledWith('one');
    expect(onValueChange).toHaveBeenCalledTimes(1);
  });

  it('not auto selecting an item on entry when the search is empty', async () => {
    const items = ['Item 1', 'Item 2', 'Item 3'];
    const onValueChange = vi.fn();
    render(
      <ComboBox
        getItems={async (q: string) => items.filter((x) => x.toLowerCase().includes(q.toLowerCase()))}
        onValueChange={onValueChange}
      />,
    );
    const root = screen.getByTestId(InputLikeTextDataTids.root);

    await userEvent.click(root);
    await userEvent.type(root, 'Item ');

    await delay(0);

    await userEvent.type(root, 'Item 4');
    await userEvent.keyboard('{enter}');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('selects the first item when search found multiple items', async () => {
    const items = ['Item 1', 'Item 2', 'Item 3'];
    const onValueChange = vi.fn();
    render(
      <ComboBox
        getItems={async (q: string) => items.filter((x) => x.toLowerCase().includes(q.toLowerCase()))}
        onValueChange={onValueChange}
      />,
    );

    const root = screen.getByTestId(InputLikeTextDataTids.root);

    await userEvent.click(root);
    await userEvent.type(root, 'Item ');
    await delay(100); // wait for load and render search list
    await userEvent.keyboard('{enter}');
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith('Item 1'));
  });

  it('opens menu on arrow down', async () => {
    const items = ['one', 'two', 'three'];
    const [search, promise] = searchFactory(Promise.resolve(items));
    render(<ComboBox getItems={search} renderItem={(x) => x} value={'one'} />);
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await userEvent.keyboard('{enter}');
    await userEvent.keyboard('{arrowdown}');
    await promise;

    expect(screen.queryAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(items.length);
  });

  it('retries request on Enter if rejected', async () => {
    const [search, promise] = searchFactory(Promise.reject());
    render(<ComboBox getItems={search} renderItem={(x) => x.label} />);
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    await delay(100);

    await userEvent.type(screen.getByRole(getInputRole()), '{enter}');

    await delay(0);

    expect(search).toHaveBeenCalledWith('');
    expect(search).toHaveBeenCalledTimes(2);
  });

  it('does not submit the form on the first Enter key press but submits on the second', async () => {
    const handleSubmit = vi.fn();

    const getItems = () => {
      return Promise.resolve(['one', 'two', 'three']);
    };
    render(
      <form onSubmit={handleSubmit}>
        <ComboBox getItems={getItems} value={'one'} />
      </form>,
    );

    const input = screen.getByTestId(InputLikeTextDataTids.root);
    fireEvent.click(input);
    fireEvent.keyPress(input, { key: 'Enter', code: 'Enter' });

    expect(handleSubmit).not.toHaveBeenCalled();

    fireEvent.submit(input);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it('keeps focus after a click on the refresh button', async () => {
    const [search, promise] = searchFactory(Promise.reject());
    render(<ComboBox getItems={search} renderItem={(x) => x.label} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    expect(screen.getByTestId(MenuMessageDataTids.root)).toBeInTheDocument();
    await userEvent.click(screen.getByTestId(MenuItemDataTids.root));
    await delay(0);

    expect(search).toHaveBeenCalledTimes(2);
    expect(screen.getByRole(getInputRole())).toHaveFocus();
  });

  it('calls onUnexpectedInput on click outside', async () => {
    const [search, promise] = searchFactory(Promise.reject());
    const onUnexpectedInput = vi.fn();
    render(<ComboBox getItems={search} onUnexpectedInput={onUnexpectedInput} />);
    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await promise;

      await userEvent.type(screen.getByRole(getInputRole()), 'one');

      await promise;

      clickOutside();
    });
    await delay(0);

    expect(onUnexpectedInput).toHaveBeenCalledWith('one');
    expect(onUnexpectedInput).toHaveBeenCalledTimes(1);
  });

  it('calls onValueChange if onUnexpectedInput return defined value', async () => {
    const onValueChange = vi.fn();
    const mockFn = vi
      .fn(() => 'default')
      .mockImplementationOnce(() => null as unknown as string)
      .mockImplementationOnce(() => 'one')
      .mockImplementationOnce(() => undefined as unknown as string);
    render(<ComboBox onValueChange={onValueChange} onUnexpectedInput={mockFn} getItems={() => Promise.resolve([])} />);

    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(0);
      await userEvent.type(screen.getByRole(getInputRole()), 'one');
      clickOutside();
    });

    await delay(0);
    expect(mockFn).toHaveBeenCalledWith('one');
    expect(mockFn).toHaveReturnedWith(null);
    expect(onValueChange).toHaveBeenCalledWith(null);

    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await userEvent.type(screen.getByRole(getInputRole()), 'one');
      await delay(0);
      clickOutside();
    });

    await delay(0);
    expect(mockFn).toHaveReturnedWith('one');
    expect(onValueChange).toHaveBeenCalledWith('one');

    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await userEvent.type(screen.getByRole(getInputRole()), 'one');
      await delay(0);
      clickOutside();
      await delay(0);
    });

    expect(mockFn).toHaveBeenCalledWith('one');
    expect(mockFn).toHaveReturnedWith(undefined);
    expect(onValueChange).not.toHaveBeenCalledWith(undefined);
  });

  it('calls onFocus on focus', async () => {
    const onFocus = vi.fn();
    render(<ComboBox onFocus={onFocus} getItems={() => Promise.resolve([])} />);

    await userEvent.tab();
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it('navigation from Tab open dropdown', async () => {
    render(
      <>
        <Input data-tid="test-input" />
        <ComboBox getItems={() => Promise.resolve([])} />
      </>,
    );
    await userEvent.click(screen.getByTestId('test-input'));
    await userEvent.keyboard('{tab}');
    expect(screen.queryByTestId(MenuDataTids.root)).toBeInTheDocument();
  });

  describe('with mask', () => {
    it('correct input value', async () => {
      const testValues = [
        { value: '79120439827', label: '+7 912 043-98-27' },
        { value: '79120432228', label: '+7 912 043-22-28' },
        { value: '79120432229', label: '+7 912 043-22-29' },
      ];

      const getItems = (query: string) => Promise.resolve(testValues.filter((item) => item.label.includes(query)));
      render(<ComboBox mask="+7 999 999-99-99" getItems={getItems} />);
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await userEvent.type(screen.getByRole(getInputRole()), '9120439827');
      expect(screen.getByRole(getInputRole())).toHaveValue('+7 912 043-98-27');
    });

    it('correct value on paste with mask', async () => {
      const testValues = [
        { value: '79120439827', label: '+7 912 043-98-27' },
        { value: '79120432228', label: '+7 912 043-22-28' },
        { value: '79120432229', label: '+7 912 043-22-29' },
      ];

      const getItems = (query: string) =>
        Promise.resolve(testValues.filter((item) => query && item.label.includes(query)));

      const changeHandler = vi.fn();
      const unexpectedInputHandler = vi.fn((value: string) => testValues.find((item) => item.label.includes(value)));
      const maskOnBeforePasteHandler = vi.fn((value: string) => value.slice(3)); // NOTE: подрезаем 3 символа '+7 ', иначе в маске будет +7 791-20-43-22
      render(
        <ComboBox
          onValueChange={changeHandler}
          getItems={getItems}
          mask="+7 999 999-99-99"
          onBeforePasteInMask={maskOnBeforePasteHandler}
          onUnexpectedInput={unexpectedInputHandler}
        />,
      );

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await userEvent.paste(testValues[1].label);
      expect(maskOnBeforePasteHandler).toHaveBeenCalledTimes(1);
      expect(screen.getByRole(getInputRole())).toHaveValue('+7 912 043-22-28');

      await act(async () => {
        await delay(300);
        clickOutside();
        await delay(0);
      });

      expect(unexpectedInputHandler).toHaveBeenCalledWith('912 043-22-28');
      expect(changeHandler).toHaveBeenCalledWith(testValues[1]);
    });

    describe('with default MaskedInputV2', () => {
      it('uses MaskedInputV2 inside ComboBox', async () => {
        render(<ComboBox mask="+7 999 999-99-99" getItems={() => Promise.resolve([])} />);
        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));

        expect(screen.getByTestId('masked-input-overlay')).toBeInTheDocument();
      });

      it('correct input value', async () => {
        const testValues = [
          { value: '79120439827', label: '+7 912 043-98-27' },
          { value: '79120432228', label: '+7 912 043-22-28' },
          { value: '79120432229', label: '+7 912 043-22-29' },
        ];

        const getItems = (query: string) => Promise.resolve(testValues.filter((item) => item.label.includes(query)));
        render(<ComboBox mask="+7 999 999-99-99" getItems={getItems} />);
        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
        await userEvent.type(screen.getByRole(getInputRole()), '9120439827');
        expect(screen.getByRole(getInputRole())).toHaveValue('+7 912 043-98-27');
      });

      it('correct value on paste with mask', async () => {
        const testValues = [
          { value: '79120439827', label: '+7 912 043-98-27' },
          { value: '79120432228', label: '+7 912 043-22-28' },
          { value: '79120432229', label: '+7 912 043-22-29' },
        ];

        const getItems = (query: string) =>
          Promise.resolve(testValues.filter((item) => query && item.label.includes(query)));

        const changeHandler = vi.fn();
        const unexpectedInputHandler = vi.fn((value: string) => testValues.find((item) => item.label.includes(value)));
        const maskOnBeforePasteHandler = vi.fn((value: string) => value.slice(3));
        render(
          <ComboBox
            onValueChange={changeHandler}
            getItems={getItems}
            mask="+7 999 999-99-99"
            onBeforePasteInMask={maskOnBeforePasteHandler}
            onUnexpectedInput={unexpectedInputHandler}
          />,
        );

        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
        await userEvent.paste(testValues[1].label);
        expect(maskOnBeforePasteHandler).toHaveBeenCalledTimes(1);
        expect(screen.getByRole(getInputRole())).toHaveValue('+7 912 043-22-28');

        await act(async () => {
          await delay(300);
          clickOutside();
          await delay(0);
        });

        expect(unexpectedInputHandler).toHaveBeenCalledWith('912 043-22-28');
        expect(changeHandler).toHaveBeenCalledWith(testValues[1]);
      });
    });
  });

  describe('call focus with param withoutOpenDropdown=true', () => {
    beforeEach(async () => {
      render(
        <ComboBox
          ref={comboboxRef}
          getItems={() => Promise.resolve([{ value: 'one', label: 'one' }])}
          key="ComboBox"
        />,
      );
      comboboxRef.current?.focus({ withoutOpenDropdown: true });
    });

    it('do not open dropdown', async () => {
      expect(screen.queryByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).not.toBeInTheDocument();
      expect(screen.getByRole(getInputRole())).toHaveFocus();
    });

    it('click on input should open dropdown', async () => {
      await userEvent.click(screen.getByRole(getInputRole()));
      expect(screen.queryByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
    });

    it('arrow down should open dropdown', async () => {
      await userEvent.keyboard('{arrowdown}');
      expect(screen.queryByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
    });

    it('arrow up should open dropdown', async () => {
      await userEvent.keyboard('{arrowup}');
      expect(screen.queryByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
    });

    it('edit value should open dropdown', async () => {
      await userEvent.keyboard('1');
      expect(screen.queryByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
    });
  });

  describe('onBlur callback', () => {
    const onBlur = vi.fn();
    const [search, promise] = searchFactory(Promise.resolve(['item']));
    const TestCombobox = () => <ComboBox getItems={search} onBlur={onBlur} />;

    beforeEach(() => {
      render(<TestCombobox />);
      onBlur.mockClear();
    });

    it('calls onBlur on click outside when menu is open', async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await promise;

      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toBeInTheDocument();
      await act(async () => {
        clickOutside();
        await delay(0);
      });
      expect(screen.queryByTestId(InputDataTids.root)).not.toBeInTheDocument();
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('calls onBlur on input blur when menu is closed', async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      act(() => {
        fireEvent.keyDown(screen.getByRole(getInputRole()), { key: 'Escape', code: 'Escape' });
      });
      expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();

      await act(async () => {
        fireEvent.blur(screen.getByRole(getInputRole()));
        await delay(0);
      });

      expect(onBlur).toHaveBeenCalledTimes(1);
    });
  });

  it('renders custom elements in menu', async () => {
    const content = 'Hello, world';
    const items = [<div key="0">{content}</div>];
    const [search, promise] = searchFactory(Promise.resolve(items));
    render(<ComboBox getItems={search} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
    expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toHaveTextContent(content);
  });

  it('calls default onClick on custom element select', async () => {
    const items = [
      <div key="0" id="hello" data-name="world">
        Hello, world
      </div>,
    ];
    const [search, promise] = searchFactory(Promise.resolve(items));
    const onValueChange = vi.fn();
    render(<ComboBox getItems={search} onValueChange={onValueChange} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    await userEvent.click(screen.getByText('Hello, world'));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenCalledWith({
      id: 'hello',
      'data-name': 'world',
      children: 'Hello, world',
    });
  });

  it('calls element onClick on custom element select', async () => {
    const onClick = vi.fn();
    const items = [
      <div key="0" onClick={onClick}>
        Hello, world
      </div>,
    ];
    const [search, promise] = searchFactory(Promise.resolve(items));

    render(<ComboBox getItems={search} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    await userEvent.click(screen.getByText('Hello, world'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('handles maxLength', async () => {
    const [search, promise] = searchFactory(Promise.resolve([]));
    render(<ComboBox getItems={search} maxLength={2} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    const input = screen.getByRole(getInputRole());
    expect(input).toHaveProperty('maxLength', 2);
  });

  it("don't focus on error and value change", () => {
    const { rerender } = render(<ComboBox getItems={() => Promise.resolve([])} />);

    rerender(<ComboBox getItems={() => Promise.resolve([])} value="1" error />);

    expect(screen.getByTestId(InputLikeTextDataTids.root)).not.toHaveFocus();
  });

  it('clear input value if onUnexpectedInput return null', async () => {
    render(<ComboBox onUnexpectedInput={() => null} getItems={() => Promise.resolve([])} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));

    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'foo' } });
    act(() => {
      clickOutside();
    });

    expect(screen.getByRole(getInputRole())).toHaveTextContent('');
  });

  it("shouldn't open on receive items if not focused", async () => {
    const [search] = searchFactory(delay(500).then(() => []));
    render(<ComboBox getItems={search} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await delay(300);

    expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
    expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));

    await act(async () => {
      clickOutside();
      await delay(0);
    });
    expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
    expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();

    await delay(1000);

    expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
    expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
  });

  it('does not highlight menu item on focus with empty input', async () => {
    const items = ['one', 'two', 'three'];
    const [search, promise] = searchFactory(Promise.resolve(items));
    render(<ComboBox getItems={search} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await promise;

    const menuItems = screen.getAllByTestId(ComboBoxMenuDataTids.item);
    expect(menuItems.find((element) => element.getAttribute('data-visual-state-hover') === '')).toBeFalsy();
  });

  it.each([false, true])(
    'highlights menu item on focus with non-empty input (enableDropdownsA11y=%s)',
    async (enabled) => {
      const items = ['one', 'two', 'three'];
      const [search, promise] = searchFactory(Promise.resolve(items));
      renderWithReactUIFeatureFlags(<ComboBox getItems={search} renderItem={(x) => x} value={'one'} />, {
        enableDropdownsA11y: enabled,
      });

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await promise;

      // При включённом флаге выбранный пункт помечается состоянием selected, а не hover.
      const highlightAttribute = enabled ? 'data-visual-state-selected' : 'data-visual-state-hover';
      const menuItems = screen.getAllByTestId(ComboBoxMenuDataTids.item);
      expect(menuItems.find((element) => element.hasAttribute(highlightAttribute))).toHaveAttribute(highlightAttribute);
    },
  );

  it('highlights the first enabled menu item when the first item is disabled', async () => {
    const items = [
      <MenuItem disabled key="0">
        Item 1
      </MenuItem>,
      'Item 2',
    ];
    const [search, promise] = searchFactory(Promise.resolve(items));
    render(<ComboBox getItems={search} />);

    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await promise;
      await userEvent.type(screen.getByRole(getInputRole()), 'y');
      await promise;
    });

    await waitFor(() => {
      expect(screen.getByText('Item 1').closest('button')).not.toHaveAttribute('data-visual-state-hover');
      const contents = screen.getAllByTestId(MenuItemDataTids.content);
      expect(contents[1].closest('button')).toHaveAttribute('data-visual-state-hover');
    });
  });

  describe('update input text when value changes if there was no editing', () => {
    const getItems = vi.fn((searchQuery: string) =>
      Promise.resolve(testValues.filter((x) => x.label.includes(searchQuery))),
    );

    it('in default mode', () => {
      const { rerender } = render(<ComboBox value={testValues[0]} getItems={getItems} />);
      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveTextContent(testValues[0].label);

      rerender(<ComboBox value={testValues[1]} getItems={getItems} />);
      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveTextContent(testValues[1].label);

      rerender(<ComboBox value={null} getItems={getItems} />);
      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveTextContent('');
    });

    it('in autocomplete mode', () => {
      const { rerender } = render(
        <ComboBox value={testValues[0]} drawArrow={false} searchOnFocus={false} getItems={getItems} />,
      );
      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveTextContent(testValues[0].label);

      rerender(<ComboBox value={testValues[1]} drawArrow={false} searchOnFocus={false} getItems={getItems} />);
      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveTextContent(testValues[1].label);

      rerender(<ComboBox value={null} drawArrow={false} searchOnFocus={false} getItems={getItems} />);
      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveTextContent('');
    });
  });

  it('does not do search on focus in autocomplete mode', async () => {
    const value = { value: 1, label: 'one' };
    const getItems = vi.fn();
    render(<ComboBox getItems={getItems} value={value} drawArrow={false} searchOnFocus={false} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await delay(0);

    expect(getItems).toHaveBeenCalledTimes(0);
    expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
  });

  it('reset', async () => {
    render(<ComboBox getItems={() => Promise.resolve([])} ref={comboboxRef} />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    fireEvent.change(screen.getByRole(getInputRole()), { target: { value: 'foo' } });

    expect(screen.getByRole(getInputRole())).toHaveValue('foo');

    act(() => {
      clickOutside();
      comboboxRef.current?.reset();
    });

    expect(screen.getByTestId(InputLikeTextDataTids.input)).toHaveTextContent('');
  });

  it('onValueChange if single item', async () => {
    const getItems = (query: string) => {
      return Promise.resolve(
        testValues.filter((item) => {
          return item.label.includes(query);
        }),
      );
    };

    const changeHandler = vi.fn();
    render(<ComboBox onValueChange={changeHandler} getItems={getItems} />);

    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));

      fireEvent.change(screen.getByRole(getInputRole()), { target: { value: testValues[1].label } });

      await delay(300);

      clickOutside();
      await delay(0);
    });
    expect(changeHandler).toHaveBeenCalledWith(testValues[1]);
  });

  describe('open/close methods', () => {
    beforeEach(() => {
      render(<ComboBox getItems={() => Promise.resolve([])} ref={comboboxRef} />);
    });

    it('opens', () => {
      act(() => {
        comboboxRef?.current?.open();
      });
      expect(screen.getByTestId(ComboBoxMenuDataTids.notFound)).toBeInTheDocument();
    });

    it('closes', () => {
      comboboxRef?.current?.open();
      comboboxRef?.current?.close();
      expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
    });

    it('closes on clickOutside', () => {
      comboboxRef?.current?.open();
      clickOutside();
      expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
    });
  });

  describe('search by method', () => {
    const query = 'One';

    const getItems = vi.fn((query: string) => Promise.resolve(testValues.filter((x) => x.label.includes(query))));

    beforeEach(() => {
      getItems.mockClear();
    });

    it('opens menu', async () => {
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      await act(async () => {
        comboboxRef.current?.search();
        await delay(0);
      });
      expect(screen.getAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(testValues.length);
    });

    it('searches current value by default', () => {
      const value = testValues[1];
      render(<ComboBox getItems={getItems} ref={comboboxRef} value={value} />);

      comboboxRef.current?.search();
      delay(0);

      expect(getItems).toHaveBeenCalledTimes(1);
      expect(getItems).toHaveBeenCalledWith(value.label);
    });

    it('searches given query', async () => {
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);
      comboboxRef.current?.search(query);
      await delay(0);

      expect(getItems).toHaveBeenCalledTimes(1);
      expect(getItems).toHaveBeenCalledWith(query);
    });
  });

  describe('keeps focus in input after', () => {
    const getItems = vi.fn((query: string) => Promise.resolve(testValues.filter((x) => x.label.includes(query))));
    const onFocus = vi.fn();
    const onBlur = vi.fn();

    beforeEach(async () => {
      render(<ComboBox getItems={getItems} onFocus={onFocus} onBlur={onBlur} />);
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      delay(0);
      onFocus.mockClear();
      onBlur.mockClear();
    });

    it('click on item', async () => {
      await userEvent.click(screen.getAllByTestId(ComboBoxMenuDataTids.item)[0]);
      await delay(0); // await for restore focus

      expect(screen.getByRole(getInputRole())).toHaveFocus();

      // input text is not selected
      expect((document.activeElement as HTMLInputElement).selectionStart).toBe(
        (document.activeElement as HTMLInputElement).selectionEnd,
      );

      expect(onFocus).toHaveBeenCalledTimes(0);
      expect(onBlur).toHaveBeenCalledTimes(0);
    });

    it('Enter on item', async () => {
      await userEvent.keyboard('{arrowdown}');
      await userEvent.keyboard('{enter}');

      await delay(0);

      expect(screen.getByRole(getInputRole())).toHaveFocus();

      // input text is not selected
      expect((document.activeElement as HTMLInputElement).selectionStart).toBe(
        (document.activeElement as HTMLInputElement).selectionEnd,
      );

      expect(onFocus).toHaveBeenCalledTimes(0);
      expect(onBlur).toHaveBeenCalledTimes(0);
    });
  });

  describe('click on input', () => {
    const getItems = vi.fn((query: string) => Promise.resolve(testValues.filter((x) => x.label.includes(query))));

    describe('in default mode', () => {
      beforeEach(async () => {
        render(<ComboBox getItems={getItems} ref={comboboxRef} />);
        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
        getItems.mockClear();
      });

      it('opens menu if it is closed', async () => {
        comboboxRef.current?.close();

        expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole(getInputRole()));
        await delay(0);

        expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
        expect(screen.getAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(testValues.length);
      });

      it('runs empty search if menu is closed', async () => {
        comboboxRef.current?.close();
        delay(0);
        expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole(getInputRole()));
        expect(getItems).toHaveBeenCalledWith('');
      });

      it("doesn't run search if menu is open", async () => {
        await userEvent.click(screen.getByRole(getInputRole()));
        expect(getItems).toHaveBeenCalledTimes(0);
      });
    });

    describe('in autocomplete mode', () => {
      beforeEach(async () => {
        render(<ComboBox drawArrow={false} searchOnFocus={false} getItems={getItems} ref={comboboxRef} />);
        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
        getItems.mockClear();
      });

      it("doesn't open menu if it is closed", async () => {
        comboboxRef.current?.close();
        await userEvent.click(screen.getByRole(getInputRole()));

        expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
      });

      it("doesn't run search if menu is closed", async () => {
        comboboxRef.current?.close();
        await userEvent.click(screen.getByRole(getInputRole()));
        expect(getItems).toHaveBeenCalledTimes(0);
      });

      it("doesn't run search if menu is open", async () => {
        await userEvent.click(screen.getByRole(getInputRole()));
        expect(getItems).toHaveBeenCalledTimes(0);
      });
    });
  });

  describe('click on arrow', () => {
    const getItems = vi.fn(() => Promise.resolve(testValues));

    beforeEach(() => {
      getItems.mockClear();
    });

    const renderComboBox = () => {
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);
    };

    it('opens menu, focuses input and allows keyboard navigation when input is not focused', async () => {
      const onValueChange = vi.fn();
      render(<ComboBox getItems={getItems} onValueChange={onValueChange} />);

      await userEvent.click(screen.getByTestId(ComboBoxViewIds.arrow));
      await delay(0);

      expect(screen.getByRole(getInputRole())).toHaveFocus();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(getItems).toHaveBeenCalledWith('');
      expect(getItems).toHaveBeenCalledTimes(1);

      await userEvent.keyboard('{arrowdown}');
      await userEvent.keyboard('{enter}');

      expect(onValueChange).toHaveBeenCalledWith(testValues[0]);
    });

    it('opens menu when input is focused', async () => {
      renderComboBox();
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(0);
      comboboxRef.current?.close();
      getItems.mockClear();

      expect(screen.getByRole(getInputRole())).toHaveFocus();

      await userEvent.click(screen.getByTestId(ComboBoxViewIds.arrow));
      await delay(0);

      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(getItems).toHaveBeenCalledWith('');
    });

    it('closes menu when input is focused', async () => {
      renderComboBox();

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(0);
      getItems.mockClear();

      expect(screen.getByRole(getInputRole())).toHaveFocus();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(ComboBoxViewIds.arrow));
      await delay(0);

      expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
      expect(getItems).not.toHaveBeenCalled();
      expect(screen.getByRole(getInputRole())).toHaveFocus();
    });

    it('cancels pending search on second click', async () => {
      let resolveItems: (items: typeof testValues) => void = () => undefined;
      const getItems = vi.fn(
        () =>
          new Promise<typeof testValues>((resolve) => {
            resolveItems = resolve;
          }),
      );
      render(<ComboBox getItems={getItems} />);

      await userEvent.click(screen.getByTestId(ComboBoxViewIds.arrow));
      await userEvent.click(screen.getByTestId(ComboBoxViewIds.arrow));

      await act(async () => resolveItems(testValues));
      await delay(0);

      expect(getItems).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
    });

    it('does not open menu when disabled', async () => {
      render(<ComboBox disabled getItems={getItems} />);

      await userEvent.click(screen.getByTestId(ComboBoxViewIds.arrow));
      await delay(0);

      expect(screen.queryByTestId(ComboBoxMenuDataTids.items)).not.toBeInTheDocument();
      expect(getItems).not.toHaveBeenCalled();
    });
  });

  describe('Search', () => {
    const query = 'One';

    it('without delay', async () => {
      const getItems = vi.fn((query: string) => Promise.resolve(testValues.filter((x) => x.label.includes(query))));

      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);
      await delay(0);

      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(query);
    });

    it(`with delay < ${DELAY_BEFORE_SHOW_LOADER}`, async () => {
      const getItems = vi.fn(async () => {
        await delay(DELAY_BEFORE_SHOW_LOADER - 200);

        return Promise.resolve(testValues.filter((x) => x.label.includes(query)));
      });

      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);
      await delay(0);

      expect(getItems).toHaveBeenCalledWith(query);

      await delay(DELAY_BEFORE_SHOW_LOADER);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(query);
    });

    it(`with delay > ${DELAY_BEFORE_SHOW_LOADER}`, async () => {
      const getItems = vi.fn(async () => {
        await delay(DELAY_BEFORE_SHOW_LOADER + 200);
        return Promise.resolve(testValues.filter((x) => x.label.includes(query)));
      });

      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      await act(async () => {
        comboboxRef.current?.search(query);
        await delay(0);
      });

      expect(getItems).toHaveBeenCalledWith(query);

      await act(async () => {
        await delay(DELAY_BEFORE_SHOW_LOADER);
      });

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();

      await delay(LOADER_SHOW_TIME);
      await delay(0);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(query);
    });

    it('rejected without delay', async () => {
      const getItems = vi.fn(() => Promise.reject());

      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);
      await delay(0);

      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(MenuMessageDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.failed} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();
    });

    it(`rejected with delay < ${DELAY_BEFORE_SHOW_LOADER}`, async () => {
      const getItems = vi.fn(async () => {
        await delay(DELAY_BEFORE_SHOW_LOADER - 200);
        return Promise.reject();
      });

      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);
      await delay(0);

      expect(getItems).toHaveBeenCalledWith(query);

      await delay(DELAY_BEFORE_SHOW_LOADER);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(MenuMessageDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.failed} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();
    });

    it(`rejected with delay > ${DELAY_BEFORE_SHOW_LOADER}`, async () => {
      const getItems = vi.fn(async () => {
        await delay(DELAY_BEFORE_SHOW_LOADER + 200);
        return Promise.reject();
      });

      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      await act(async () => {
        comboboxRef.current?.search(query);
        await delay(0);
      });
      expect(getItems).toHaveBeenCalledWith(query);
      await act(async () => {
        await delay(DELAY_BEFORE_SHOW_LOADER);
      });
      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(MenuMessageDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();

      await delay(LOADER_SHOW_TIME);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(MenuMessageDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.failed} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();
    });

    it('twice without delay', async () => {
      const secondQuery = 'Two';
      const getItems = vi.fn((searchQuery) => Promise.resolve(testValues.filter((x) => x.label.includes(searchQuery))));
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);
      comboboxRef.current?.search(secondQuery);

      await delay(0);

      expect(getItems).toHaveBeenCalledTimes(2);
      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(secondQuery);
    });

    it(`twice with delay < ${DELAY_BEFORE_SHOW_LOADER}`, async () => {
      const secondQuery = 'Two';
      const getItems = vi.fn(async (searchQuery) => {
        await delay(DELAY_BEFORE_SHOW_LOADER - 250);
        return Promise.resolve(testValues.filter((i) => i.label.includes(searchQuery)));
      });
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);

      await delay(DELAY_BEFORE_SHOW_LOADER - 300);

      comboboxRef.current?.search(secondQuery);

      await delay(DELAY_BEFORE_SHOW_LOADER);

      expect(getItems).toHaveBeenCalledTimes(2);
      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(secondQuery);
    });

    it(`twice with delay < ${DELAY_BEFORE_SHOW_LOADER} loader`, async () => {
      const secondQuery = 'Two';
      const getItems = vi.fn(async (searchQuery) => {
        await delay(DELAY_BEFORE_SHOW_LOADER + 200);

        return Promise.resolve(testValues.filter((i) => i.label.includes(searchQuery)));
      });
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      await act(async () => {
        comboboxRef.current?.search(query);
        await delay(DELAY_BEFORE_SHOW_LOADER - 200);

        comboboxRef.current?.search(secondQuery);
        await delay(DELAY_BEFORE_SHOW_LOADER - 100);
      });

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();

      await delay(LOADER_SHOW_TIME + 100);

      expect(getItems).toHaveBeenCalledTimes(2);
      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(secondQuery);
    });

    it(`twice with delay > ${DELAY_BEFORE_SHOW_LOADER}`, async () => {
      const secondQuery = 'Two';
      const getItems = vi.fn(async (searchQuery) => {
        await delay(DELAY_BEFORE_SHOW_LOADER + 200);

        return Promise.resolve(testValues.filter((i) => i.label.includes(searchQuery)));
      });
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);
      await act(async () => {
        comboboxRef.current?.search(query);

        await delay(DELAY_BEFORE_SHOW_LOADER - 300);

        comboboxRef.current?.search(secondQuery);

        await delay(300);
      });
      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();

      await delay(LOADER_SHOW_TIME + 100);

      expect(getItems).toHaveBeenCalledTimes(2);
      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(secondQuery);
    });

    it('twice with slow then fast requests', async () => {
      const delays = [DELAY_BEFORE_SHOW_LOADER + 200, DELAY_BEFORE_SHOW_LOADER - 200];
      const secondQuery = 'Two';
      const getItems = vi.fn(async (searchQuery) => {
        await delay(delays.shift() || 0);

        return Promise.resolve(testValues.filter((i) => i.label.includes(searchQuery)));
      });
      render(<ComboBox getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.search(query);

      await delay(300);

      comboboxRef.current?.search(secondQuery);

      await delay(DELAY_BEFORE_SHOW_LOADER - 300);

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();

      await delay(200);

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.loading} ${MenuDataTids.root}`));
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();

      await delay(LOADER_SHOW_TIME - 200);

      expect(getItems).toHaveBeenCalledTimes(2);
      expect(getItems).toHaveBeenCalledWith(query);

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();
      expect(screen.getByTestId(`${ComboBoxMenuDataTids.items} ${MenuDataTids.root}`)).toBeInTheDocument();
      expect(screen.getByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(secondQuery);
    });

    it('long request and blur before it resolves', async () => {
      const getItems = vi.fn(async () => {
        await delay(500);
        return Promise.resolve(testValues);
      });
      render(<ComboBox getItems={getItems} />);

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(300);

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
      await act(async () => {
        clickOutside();
        await delay(0);
      });
      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();

      await act(async () => {
        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
        await delay(300);
      });
      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
    });

    it('long request and blur after it resolves', async () => {
      const getItems = vi.fn(async () => {
        await delay(500);
        return Promise.resolve(testValues);
      });
      render(<ComboBox getItems={getItems} />);

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(600);

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();

      await act(async () => {
        clickOutside();
        await delay(0);
      });

      expect(screen.queryByTestId(SpinnerDataTids.root)).not.toBeInTheDocument();

      await act(async () => {
        await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
        await delay(300);
      });

      expect(screen.getByTestId(SpinnerDataTids.root)).toBeInTheDocument();
    });
  });

  describe('Locale', () => {
    let search: () => Promise<any>;
    let promise: Promise<void>;
    beforeEach(() => {
      [search, promise] = searchFactory(Promise.resolve(null));
    });
    const focus = async (): Promise<void> => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await promise;
    };

    const TestCombobox = () => <ComboBox getItems={search} />;

    const ComboboxWithLocaleProvider = ({ langCode = defaultLangCode, locale }: LocaleContextProps) => {
      return (
        <LocaleContext.Provider
          value={{
            langCode,
            locale,
          }}
        >
          <TestCombobox />
        </LocaleContext.Provider>
      );
    };

    it('render without LocaleProvider', async () => {
      const props = {};
      render(<TestCombobox {...props} />);
      const expectedText = CustomComboBoxLocaleHelper.get(defaultLangCode).notFound;

      await focus();
      expect(screen.getByTestId(ComboBoxMenuDataTids.notFound)).toHaveTextContent(expectedText);
    });

    it('render default locale', async () => {
      const props = {};
      render(<ComboboxWithLocaleProvider {...props} />);

      const expectedText = CustomComboBoxLocaleHelper.get(defaultLangCode).notFound;

      await focus();

      expect(screen.getByTestId(ComboBoxMenuDataTids.notFound)).toHaveTextContent(expectedText);
    });

    it('render correct locale when set langCode', async () => {
      const props = { langCode: LangCodes.en_GB };
      render(<ComboboxWithLocaleProvider {...props} />);

      const expectedText = CustomComboBoxLocaleHelper.get(LangCodes.en_GB).notFound;

      await focus();

      expect(screen.getByTestId(ComboBoxMenuDataTids.notFound)).toHaveTextContent(expectedText);
    });

    it('render custom locale', async () => {
      const customText = 'custom notFound';
      const props = { locale: { ComboBox: { notFound: customText } } };

      render(<ComboboxWithLocaleProvider {...props} />);

      await focus();

      expect(screen.getByTestId(ComboBoxMenuDataTids.notFound)).toHaveTextContent(customText);
    });

    it('updates when langCode changes', async () => {
      const { rerender } = render(<ComboboxWithLocaleProvider langCode={LangCodes.en_GB} />);

      const expected = CustomComboBoxLocaleHelper.get(LangCodes.ru_RU).notFound;

      rerender(<ComboboxWithLocaleProvider langCode={LangCodes.ru_RU} />);
      await focus();

      expect(screen.getByTestId(ComboBoxMenuDataTids.notFound)).toHaveTextContent(expected);
    });
  });

  it.each(['', null, undefined])('should clear the value when %s passed', async (testValue: unknown) => {
    const Comp = () => {
      const [value, setValue] = useState<unknown>({ value: 1, label: 'First' });

      const getItems = () => {
        return Promise.resolve([{ value: 1, label: 'First' }]);
      };

      return (
        <>
          <ComboBox getItems={getItems} onValueChange={setValue} value={value} />
          <button onClick={() => setValue(testValue)}>Clear</button>
        </>
      );
    };

    render(<Comp />);

    const input = screen.getByTestId('InputLikeText__input');
    expect(input).toHaveTextContent(/^First$/);

    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveTextContent('');
  });

  describe('with add button', () => {
    const Comp = () => {
      const [selected, setSelected] = useState({ value: 3, label: 'Third' });
      const [shouldRenderAddButton, setShouldRenderAddButton] = useState(false);
      const [query, setQuery] = useState('');
      const [items, setItems] = useState([
        { value: 1, label: 'First' },
        { value: 2, label: 'Second' },
        { value: 3, label: 'Third' },
      ]);

      const getItems = () => {
        return Promise.resolve(items);
      };

      const handleValueChange = (value: { value: number; label: string }) => {
        setSelected(value);
        setShouldRenderAddButton(false);
      };

      const handleInputValueChange = (query: string) => {
        const isItemExists = items.find((x) => x.label.toLowerCase() === query.toLowerCase());
        setQuery(query);
        setShouldRenderAddButton(!isItemExists);
      };

      const addItem = () => {
        const newItem = {
          value: Math.max(...items.map(({ value }) => value)) + 1,
          label: query,
        };
        setItems([...items, newItem]);
        setSelected(newItem);
        setShouldRenderAddButton(false);
      };

      const renderAddButton = () => {
        if (!shouldRenderAddButton) {
          return null;
        }
        return (
          <MenuItem onClick={addItem} data-tid={'addButton'}>
            + Добавить {query}
          </MenuItem>
        );
      };
      return (
        <ComboBox
          getItems={getItems}
          onValueChange={handleValueChange}
          value={selected}
          onInputValueChange={handleInputValueChange}
          renderAddButton={renderAddButton}
        />
      );
    };

    const addNewElement = async () => {
      render(<Comp />);
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await userEvent.clear(screen.getByRole(getInputRole()));
      await userEvent.type(screen.getByRole(getInputRole()), 'newItem');
      await delay(0);
      await userEvent.click(screen.getByTestId('addButton'));
    };

    it('add new element', async () => {
      await addNewElement();
      expect(screen.getByRole(getInputRole())).toHaveValue('newItem');
    });

    it('show added item after blur', async () => {
      await addNewElement();
      await userEvent.click(screen.getByRole(getInputRole()));
      await delay(0);
      expect(screen.getAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(4);
      await act(async () => {
        clickOutside();
        await delay(0);
      });
      expect(screen.queryByTestId(ComboBoxMenuDataTids.item)).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole(getInputRole()));
      await delay(0);
      expect(screen.getAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(4);
    });
  });

  it("should change item's wrapper if itemWrapper prop defined", async () => {
    const Comp = () => {
      const items = [
        { value: 1, label: 'First' },
        { value: 2, label: 'Second' },
      ];

      const itemWrapper = (item: { value: number; label: string }) => {
        if (item?.value === 2) {
          return (props: HTMLProps['a']) => <a {...props} href="#" />;
        }

        return (props: HTMLProps['button']) => <button {...props} />;
      };

      const getItems = () => Promise.resolve(items);

      return <ComboBox itemWrapper={itemWrapper} getItems={getItems} />;
    };

    render(<Comp />);

    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await delay(0);
    expect(screen.getByRole(getMenuItemRole(), { name: 'First' })).toBeInTheDocument();
    expect(screen.getByRole(getLinkRole(), { name: 'Second' })).toBeInTheDocument();
  });

  it('should have disabled input', () => {
    render(<ComboBox getItems={vi.fn()} disabled />);

    expect(screen.getByTestId(InputLikeTextDataTids.nativeInput)).toBeDisabled();
  });

  it('should disable default browser autofill', async () => {
    render(<ComboBox getItems={() => Promise.resolve([])} />);
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    expect(screen.getByRole(getInputRole())).toHaveAttribute('autocomplete', 'off');
  });

  describe('a11y', () => {
    setupAxeChecks({ exceptions: comboBoxA11yExceptions });
    it.each([true, false])('props aria-describedby applied correctly on Input (enableDropdownsA11y=%s)', (enabled) => {
      const getItems = () => {
        return Promise.resolve([{ value: 1, label: 'First' }]);
      };

      renderWithReactUIFeatureFlags(
        <div>
          <ComboBox aria-describedby="elementId" aria-label="ComboBox" getItems={getItems} autoFocus />
          <p id="elementId">Description</p>
        </div>,
        { enableDropdownsA11y: enabled },
      );
      const comboBox = screen.getByRole(enabled ? 'combobox' : 'textbox');
      expect(comboBox).toHaveAttribute('aria-describedby', 'elementId');
      expect(comboBox).toHaveAccessibleDescription('Description');
    });

    it.each([true, false])(
      'props aria-describedby applied correctly on InputLikeText (enableDropdownsA11y=%s)',
      (enabled) => {
        renderWithReactUIFeatureFlags(
          <div>
            <ComboBox getItems={vi.fn()} disabled aria-label="ComboBox" aria-describedby="elementId" />
            <p id="elementId">Description</p>
          </div>,
          { enableDropdownsA11y: enabled },
        );
        const comboBox = screen.getByRole(enabled ? 'combobox' : 'textbox');
        expect(comboBox).toHaveAttribute('aria-describedby', 'elementId');
        expect(comboBox).toHaveAccessibleDescription('Description');
      },
    );

    it('applies aria-label on InputLikeText in collapsed state', () => {
      render(<ComboBox getItems={vi.fn()} disabled aria-label="Label" />);

      expect(screen.getByTestId(InputLikeTextDataTids.root)).toHaveAccessibleName('Label');
    });

    it('should connect input and dropdown through aria-controls', async () => {
      renderWithReactUIFeatureFlags(
        <ComboBox aria-label="ComboBox" getItems={() => Promise.resolve([{ value: 1, label: 'One' }])} />,
        {
          enableDropdownsA11y: true,
        },
      );

      expect(screen.getByRole('combobox')).toHaveAttribute(
        'aria-controls',
        expect.stringContaining(ComboBoxViewIds.menu),
      );

      await userEvent.click(screen.getByRole('combobox'));

      expect(screen.getByRole('combobox')).toHaveAttribute(
        'aria-controls',
        expect.stringContaining(ComboBoxViewIds.menu),
      );

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toHaveAttribute('id', expect.stringContaining(ComboBoxViewIds.menu));
      });
    });

    it('should connect input and dropdown through aria-controls without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={vi.fn()} />, {
        enableDropdownsA11y: false,
      });

      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-controls', expect.stringContaining(ComboBoxViewIds.menu));

      await userEvent.click(input);

      expect(input).toHaveAttribute('aria-controls', expect.stringContaining(ComboBoxViewIds.menu));

      const controls = input.getAttribute('aria-controls') as string;
      await waitFor(() => {
        expect(document.getElementById(controls)).toBeInTheDocument();
      });

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('sets accessible attributes on input', async () => {
      const ariaLabel = 'aria-label';
      renderWithReactUIFeatureFlags(<ComboBox getItems={vi.fn()} aria-label={ariaLabel} />, {
        enableDropdownsA11y: true,
      });
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(screen.getByRole('combobox'));
      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-label', ariaLabel);
      expect(input).toHaveAttribute('role', 'combobox');
      expect(input).toHaveAttribute('aria-autocomplete', 'list');
    });

    it('does not set combobox attributes without enableDropdownsA11y', async () => {
      const ariaLabel = 'aria-label';
      renderWithReactUIFeatureFlags(<ComboBox getItems={vi.fn()} aria-label={ariaLabel} />, {
        enableDropdownsA11y: false,
      });
      const input = screen.getByRole('textbox');
      expect(input).not.toHaveAttribute('aria-expanded');

      await userEvent.click(input);
      const openedInput = screen.getByRole('textbox');
      expect(openedInput).toHaveAttribute('aria-label', ariaLabel);
      expect(openedInput).not.toHaveAttribute('aria-autocomplete');
    });

    it('updates aria-expanded and aria-activedescendant dynamically', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]);
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={getItems} />, {
        enableDropdownsA11y: true,
      });

      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      const input = screen.getByRole('combobox');
      expect(input).toHaveAttribute('aria-expanded', 'true');
      expect(input.getAttribute('aria-activedescendant')).toBeTruthy();
    });

    it('does not set aria-expanded and aria-activedescendant without enableDropdownsA11y', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]);
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={getItems} />, {
        enableDropdownsA11y: false,
      });

      const input = screen.getByRole('textbox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      expect(input).not.toHaveAttribute('aria-expanded');
      expect(input).not.toHaveAttribute('aria-activedescendant');
    });

    it('handles ArrowLeft/ArrowRight, Home/End to move text cursor without losing focus', async () => {
      render(<ComboBox aria-label="ComboBox" getItems={vi.fn()} value={{ value: 1, label: 'Hello' }} />);

      await userEvent.click(screen.getByRole(getInputRole()));
      const input = screen.getByRole(getInputRole()) as HTMLInputElement;
      expect(input).toHaveFocus();

      await userEvent.keyboard('{Home}');
      expect(input.selectionStart).toBe(0);
      expect(input).toHaveFocus();

      await userEvent.keyboard('{ArrowRight}');
      expect(input.selectionStart).toBe(1);
      expect(input).toHaveFocus();

      await userEvent.keyboard('{End}');
      expect(input.selectionStart).toBe(5);
      expect(input).toHaveFocus();

      await userEvent.keyboard('{ArrowLeft}');
      expect(input.selectionStart).toBe(4);
      expect(input).toHaveFocus();
    });

    it.each([true, false])('handles Enter to set value and close list (enableDropdownsA11y=%s)', async (enabled) => {
      const getItems = () => Promise.resolve([{ value: 1, label: 'One' }]);
      const onValueChange = vi.fn();
      renderWithReactUIFeatureFlags(
        <ComboBox aria-label="ComboBox" getItems={getItems} onValueChange={onValueChange} />,
        {
          enableDropdownsA11y: enabled,
        },
      );
      const input = screen.getByRole(enabled ? 'combobox' : 'textbox');

      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);
      await userEvent.keyboard('{Enter}');

      expect(onValueChange).toHaveBeenCalledWith({ value: 1, label: 'One' });
      if (enabled) {
        expect(input).toHaveAttribute('aria-expanded', 'false');
      }
      expect(screen.queryAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(0);
    });

    it('keeps the selected value when Escape closes the list and resets it on blur after clearing the text', async () => {
      const onUnexpectedInput = vi.fn(() => null);

      const App = () => {
        const [selectedValue, setSelectedValue] = useState<ComboBoxItem | null>({ value: '1', label: 'One' });
        const [inputText, setInputText] = useState('One');

        return (
          <>
            <ComboBox
              aria-label="ComboBox"
              getItems={() => Promise.resolve([{ value: '1', label: 'One' }])}
              onInputValueChange={setInputText}
              onUnexpectedInput={onUnexpectedInput}
              onValueChange={setSelectedValue}
              value={selectedValue}
            />
            <output data-tid="app-state">
              {`input text: "${inputText}", selected value: "${selectedValue?.label ?? 'none'}"`}
            </output>
          </>
        );
      };

      renderWithReactUIFeatureFlags(<App />, { enableDropdownsA11y: true });

      const input = screen.getByRole('combobox');
      await userEvent.click(input);
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      await userEvent.keyboard('{Escape}');
      expect(screen.getByTestId('app-state')).toHaveTextContent('input text: "One", selected value: "One"');

      await userEvent.keyboard('{Escape}');
      expect(screen.getByTestId('app-state')).toHaveTextContent('input text: "", selected value: "One"');
      expect(onUnexpectedInput).not.toHaveBeenCalled();

      await act(async () => {
        fireEvent.blur(screen.getByRole('combobox'));
        await delay(0);
      });

      expect(screen.getByTestId('app-state')).toHaveTextContent('input text: "", selected value: "none"');
      expect(onUnexpectedInput).toHaveBeenCalledTimes(1);
      expect(onUnexpectedInput).toHaveBeenCalledWith('');
    });

    it('keeps value on second Escape without enableDropdownsA11y', async () => {
      const getItems = () => Promise.resolve([{ value: 1, label: 'One' }]);
      const onValueChange = vi.fn();
      renderWithReactUIFeatureFlags(
        <ComboBox
          aria-label="ComboBox"
          getItems={getItems}
          onValueChange={onValueChange}
          value={{ value: 1, label: 'One' }}
        />,
        { enableDropdownsA11y: false },
      );

      await userEvent.click(screen.getByRole('textbox'));
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      await userEvent.keyboard('{Escape}');
      expect(screen.getByRole('textbox')).toHaveValue('One');

      await userEvent.keyboard('{Escape}');
      expect(screen.getByRole('textbox')).toHaveValue('One');
    });

    it('cycles through list using ArrowUp and ArrowDown', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
          { value: 3, label: 'Three' },
        ]);
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={getItems} />, {
        enableDropdownsA11y: true,
      });

      screen.getByRole('combobox').focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      await userEvent.keyboard('{ArrowDown}');
      let activeId = screen.getByRole('combobox').getAttribute('aria-activedescendant');
      expect(activeId).toBeTruthy();

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowDown}');

      expect(screen.getByRole('combobox').getAttribute('aria-activedescendant')).toBe(activeId);

      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('combobox').getAttribute('aria-activedescendant')).not.toBe(activeId);
    });

    it('cycles through list using ArrowUp and ArrowDown without enableDropdownsA11y', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
          { value: 3, label: 'Three' },
        ]);
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={getItems} />, {
        enableDropdownsA11y: false,
      });
      const getActiveItem = () =>
        screen.getAllByTestId(ComboBoxMenuDataTids.item).find((el) => el.hasAttribute('data-visual-state-hover')) ??
        null;
      const input = screen.getByRole('textbox');

      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      await userEvent.keyboard('{ArrowDown}');
      const activeItem = getActiveItem();
      expect(activeItem).not.toBeNull();

      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{ArrowDown}');

      expect(getActiveItem()).toBe(activeItem);

      await userEvent.keyboard('{ArrowUp}');
      expect(getActiveItem()).not.toBe(activeItem);
    });

    it('updates aria-activedescendant on item hover', async () => {
      const getItems = () => Promise.resolve([{ value: '1', label: 'Item 1' }]);
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={getItems} />, {
        enableDropdownsA11y: true,
      });

      await userEvent.click(screen.getByRole('combobox'));
      await delay(100);

      const option = screen.getByRole('option', { name: 'Item 1' });
      await userEvent.hover(option);

      expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', option.id);
    });

    it('does not set aria-activedescendant on item hover without enableDropdownsA11y', async () => {
      const getItems = () => Promise.resolve([{ value: '1', label: 'Item 1' }]);
      renderWithReactUIFeatureFlags(<ComboBox aria-label="ComboBox" getItems={getItems} />, {
        enableDropdownsA11y: false,
      });

      await userEvent.click(screen.getByRole('textbox'));
      await delay(100);

      await userEvent.hover(screen.getAllByTestId(ComboBoxMenuDataTids.item)[0]);

      expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-activedescendant');
    });

    it('sets aria-selected="true" on interaction and not on focus', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]);
      renderWithReactUIFeatureFlags(
        <ComboBox aria-label="ComboBox" getItems={getItems} value={{ value: 2, label: 'Two' }} />,
        {
          enableDropdownsA11y: true,
        },
      );

      await userEvent.tab();
      await delay(100);

      const options = screen.getAllByTestId(ComboBoxMenuDataTids.item);
      expect(options[0]).toHaveAttribute('aria-selected', 'false');
      expect(options[1]).toHaveAttribute('aria-selected', 'false');

      await userEvent.keyboard('{ArrowDown}');

      expect(options[0]).toHaveAttribute('aria-selected', 'false');
      expect(options[1]).toHaveAttribute('aria-selected', 'true');
    });

    it('does not set aria-selected without enableDropdownsA11y', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]);
      renderWithReactUIFeatureFlags(
        <ComboBox aria-label="ComboBox" getItems={getItems} value={{ value: 2, label: 'Two' }} />,
        {
          enableDropdownsA11y: false,
        },
      );

      await userEvent.tab();
      await delay(100);

      const items = screen.getAllByTestId(ComboBoxMenuDataTids.item);
      expect(items[0]).not.toHaveAttribute('aria-selected');
      expect(items[1]).not.toHaveAttribute('aria-selected');

      await userEvent.keyboard('{ArrowDown}');

      expect(items[0]).not.toHaveAttribute('aria-selected');
      expect(items[1]).not.toHaveAttribute('aria-selected');
    });

    it('sets aria-label on items using getItemAriaLabel', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]);
      renderWithReactUIFeatureFlags(
        <ComboBox aria-label="ComboBox" getItems={getItems} getItemAriaLabel={(item) => `Label for ${item.label}`} />,
        { enableDropdownsA11y: true },
      );
      const input = screen.getByRole('combobox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      const options = await screen.findAllByRole('option');
      expect(options[0]).toHaveAttribute('aria-label', 'Label for One');
      expect(options[1]).toHaveAttribute('aria-label', 'Label for Two');
    });

    it('sets aria-label on items using getItemAriaLabel without enableDropdownsA11y', async () => {
      const getItems = () =>
        Promise.resolve([
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ]);
      renderWithReactUIFeatureFlags(
        <ComboBox aria-label="ComboBox" getItems={getItems} getItemAriaLabel={(item) => `Label for ${item.label}`} />,
        { enableDropdownsA11y: false },
      );
      const input = screen.getByRole('textbox');
      input.focus();
      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      const items = await screen.findAllByTestId(ComboBoxMenuDataTids.item);
      expect(items[0]).toHaveAttribute('aria-label', 'Label for One');
      expect(items[1]).toHaveAttribute('aria-label', 'Label for Two');
    });
  });

  it('should focus by method', () => {
    const getItems = vi.fn((searchQuery: string) =>
      Promise.resolve(testValues.filter((x) => x.label.includes(searchQuery))),
    );
    render(<ComboBox getItems={getItems} ref={comboboxRef} />);
    comboboxRef.current?.focus();
    expect(screen.getByRole(getInputRole())).toHaveFocus();
  });

  it('should blur by method', async () => {
    const getItems = vi.fn((searchQuery: string) =>
      Promise.resolve(testValues.filter((x) => x.label.includes(searchQuery))),
    );
    render(<ComboBox getItems={getItems} ref={comboboxRef} />);
    comboboxRef.current?.focus();
    expect(screen.getByRole(getInputRole())).toHaveFocus();
    await act(async () => {
      comboboxRef.current?.blur();
      await delay(0);
    });
    expect(screen.queryByTestId(InputDataTids.root)).not.toBeInTheDocument();
    expect(screen.getByTestId(InputLikeTextDataTids.root)).not.toHaveFocus();
  });

  describe('allows value change in editing state', () => {
    const initialValue = testValues[0];
    const expectedValue = testValues[1];

    const getItems = vi.fn((searchQuery: string) =>
      Promise.resolve(testValues.filter((value) => value.label.includes(searchQuery))),
    );

    const TestComponent = ({ initValue, testValue }: { initValue?: ComboBoxItem; testValue?: ComboBoxItem }) => {
      const [selected, setSelected] = React.useState(initValue);

      const handleValueChange = () => {
        setSelected(expectedValue);
      };

      return (
        <>
          <button onClick={handleValueChange}>Обновить</button>
          <ComboBox
            ref={comboboxRef}
            value={testValue ?? selected}
            getItems={getItems}
            onValueChange={(value) => setSelected(value)}
          />
        </>
      );
    };

    it('should correctly render new value', async () => {
      render(<TestComponent initValue={initialValue} />);
      act(() => {
        comboboxRef.current?.focus();
      });
      expect(screen.getByRole(getInputRole())).toHaveValue(initialValue.label);
      await userEvent.clear(screen.getByRole(getInputRole()));

      expect(screen.getByRole(getInputRole())).toHaveValue('');
      await userEvent.click(screen.getByRole('button', { name: 'Обновить' }));
      expect(screen.getByRole(getInputRole())).toHaveValue(expectedValue.label);
    });

    it('should correctly render new value in menu without closing', async () => {
      const { rerender } = render(<TestComponent testValue={initialValue} />);
      comboboxRef.current?.focus();
      expect(await screen.findAllByTestId(ComboBoxMenuDataTids.item)).toHaveLength(testValues.length);
      rerender(<TestComponent testValue={expectedValue} />);

      expect(screen.getByRole(getInputRole())).toHaveValue(expectedValue.label);
      expect(await screen.findByTestId(ComboBoxMenuDataTids.item)).toHaveTextContent(expectedValue.label);
    });
  });

  describe('with clear cross', () => {
    const testValues = [
      { value: '1', label: 'One' },
      { value: '2', label: 'Two' },
      { value: '3', label: 'Three' },
      { value: '4', label: 'Four' },
    ];
    const getItems = vi.fn((searchQuery: string) =>
      Promise.resolve(testValues.filter((x) => x.label.includes(searchQuery))),
    );

    const getTextbox = () => screen.getByRole(getInputRole());
    const getClearCross = () => screen.getByTestId(InputDataTids.clearCross);
    const queryClearCross = () => screen.queryByTestId(InputDataTids.clearCross);

    it('clears controlled combobox', async () => {
      const ControlledCombobox = () => {
        const [value, setValue] = React.useState({ value: '2', label: 'Two' });
        return <ComboBox getItems={getItems} showClearIcon="always" value={value} onValueChange={setValue} />;
      };
      render(<ControlledCombobox />);

      expect(screen.getByText('Two')).toBeInTheDocument();
      await userEvent.click(getClearCross());
      expect(screen.queryByText('Two')).not.toBeInTheDocument();
    });

    it('clears uncontrolled combobox', async () => {
      render(<ComboBox showClearIcon="always" getItems={getItems} ref={comboboxRef} />);

      comboboxRef.current?.focus();
      await userEvent.type(getTextbox(), 'z');
      expect(getTextbox()).toHaveValue('z');
      const cross = getClearCross();
      expect(cross).toBeInTheDocument();

      await userEvent.click(cross);
      expect(cross).not.toBeInTheDocument();
      expect(getTextbox()).toHaveValue('');
    });

    it('tests showClearIcon=always clear cross', async () => {
      render(<ComboBox showClearIcon="always" getItems={getItems} ref={comboboxRef} />);
      expect(queryClearCross()).toBeNull();

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      expect(queryClearCross()).toBeNull();

      const texbox = getTextbox();
      await userEvent.type(texbox, 'z');
      expect(getClearCross()).toBeInTheDocument();

      await userEvent.click(document.body);
      // necessary because userEvent.click(document.body) doesn't unhover previous hovered element
      await userEvent.unhover(texbox);
      expect(getClearCross()).toBeInTheDocument();

      await userEvent.clear(texbox);
      expect(queryClearCross()).toBeNull();
    });

    it('tests showClearIcon=auto clear cross', async () => {
      render(<ComboBox showClearIcon="auto" getItems={getItems} ref={comboboxRef} />);
      expect(queryClearCross()).toBeNull();

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      const texbox = getTextbox();
      await userEvent.type(texbox, 'z');
      expect(texbox).toHaveValue('z');
      expect(getClearCross()).toBeInTheDocument();

      await userEvent.click(document.body);
      // necessary because userEvent.click(document.body) doesn't unhover previous hovered element
      await userEvent.unhover(texbox);
      expect(screen.getByRole(getInputRole())).not.toHaveFocus();
      expect(queryClearCross()).toBeNull();

      await userEvent.hover(texbox);
      expect(queryClearCross()).toBeInTheDocument();
    });

    it('tests showClearIcon=never clear cross', async () => {
      render(<ComboBox showClearIcon="never" value={testValues[0]} getItems={getItems} ref={comboboxRef} />);

      expect(queryClearCross()).not.toBeInTheDocument();

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      expect(queryClearCross()).not.toBeInTheDocument();
    });

    it('tests showClearIcon when disabled', async () => {
      render(<ComboBox disabled showClearIcon="always" value={testValues[0]} getItems={getItems} ref={comboboxRef} />);

      expect(queryClearCross()).not.toBeInTheDocument();

      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      expect(queryClearCross()).not.toBeInTheDocument();
    });

    it('FocusLock allow to blur', async () => {
      render(
        <FocusLock autoFocus={false}>
          <ComboBox value={testValues[0]} getItems={getItems} ref={comboboxRef} />
        </FocusLock>,
      );

      await userEvent.click(screen.getByRole(getInputRole()));
      await userEvent.click(document.body);

      expect(screen.getByRole(getInputRole())).not.toHaveFocus();
    });
  });
});

describe('mobile comboBox', () => {
  const calcMatches = (query: string) => query === LIGHT_THEME.mobileMediaQuery;
  const oldMatchMedia = window.matchMedia;
  const matchMediaMock = vi.fn().mockImplementation((query) => {
    return {
      matches: calcMatches(query),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
  });

  const comboBoxRef = React.createRef<ComboBox<{ value: number; label: string }>>();

  const items = [
    { value: 1, label: 'First' },
    { value: 2, label: 'Second' },
    { value: 3, label: 'Third' },
  ];

  const getItems = (query: string) =>
    Promise.resolve(
      items.filter((x) => x.label.toLowerCase().includes(query.toLowerCase()) || x.value.toString(10) === query),
    );

  const close = () => comboBoxRef.current?.close();
  const menuItemsCount = items.length;

  beforeEach(() => {
    window.matchMedia = matchMediaMock;
  });

  afterEach(() => {
    window.matchMedia = oldMatchMedia;
  });

  const TestComponent = (props: { 'aria-label'?: string; 'aria-describedby'?: string }) => (
    <ComboBox ref={comboBoxRef} getItems={getItems} {...props} />
  );

  const openMobilePopup = async () => {
    await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
    await delay(500);
  };

  it('should fully close by method', async () => {
    render(<TestComponent />);
    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(500);

      close();
    });

    expect(screen.queryByTestId(MobilePopupDataTids.root)).not.toBeInTheDocument();
  });

  it('should close and open again after being closed by public method', async () => {
    render(<TestComponent />);

    await act(async () => {
      await userEvent.click(screen.getByTestId(InputLikeTextDataTids.root));
      await delay(500);

      close();

      await userEvent.click(screen.getByTestId(InputDataTids.root));
      await delay(500);
    });

    expect(screen.getByTestId(MobilePopupDataTids.root)).toBeInTheDocument();
    expect(await screen.findAllByRole(getMenuItemRole())).toHaveLength(menuItemsCount);
  });

  it('should fire onKeyDown on input value', async () => {
    const onInputKeyDown = vi.fn();
    render(<ComboBox ref={comboBoxRef} getItems={getItems} onInputKeyDown={onInputKeyDown} />);

    await userEvent.type(screen.getByTestId(InputLikeTextDataTids.root), 'ab');
    expect(onInputKeyDown).toHaveBeenCalledTimes(2);
  });

  describe('a11y', () => {
    setupAxeChecks({ exceptions: comboBoxA11yExceptions });
    it('sets accessible attributes on mobile input when popup is opened', async () => {
      const ariaLabel = 'Mobile Label';
      const ariaDescribedby = 'descId';

      renderWithReactUIFeatureFlags(<TestComponent aria-label={ariaLabel} aria-describedby={ariaDescribedby} />, {
        enableDropdownsA11y: true,
      });

      await openMobilePopup();

      const mobileInput = within(screen.getByTestId(MobilePopupDataTids.container)).getByRole('combobox');

      expect(mobileInput).toHaveAttribute('aria-expanded', 'true');
      expect(mobileInput).toHaveAttribute('aria-autocomplete', 'list');
      expect(mobileInput).toHaveAttribute('aria-controls', expect.stringContaining(ComboBoxViewIds.menu));
      expect(mobileInput).toHaveAttribute('aria-label', ariaLabel);
      expect(mobileInput).toHaveAttribute('aria-describedby', ariaDescribedby);
    });

    it('updates aria-activedescendant on mobile input', async () => {
      renderWithReactUIFeatureFlags(<TestComponent aria-label="ComboBox" />, { enableDropdownsA11y: true });

      await openMobilePopup();

      const popupContainer = screen.getByTestId(MobilePopupDataTids.container);
      const mobileInput = within(popupContainer).getByRole('combobox');

      await act(async () => {
        await userEvent.type(mobileInput, 'First');
        await delay(100);
      });

      await userEvent.keyboard('{ArrowDown}');
      await delay(100);

      expect(mobileInput.getAttribute('aria-activedescendant')).toBeTruthy();
    });

    it('does not set combobox attributes on mobile input without enableDropdownsA11y', async () => {
      renderWithReactUIFeatureFlags(<TestComponent aria-label="ComboBox" />, { enableDropdownsA11y: false });
      await openMobilePopup();

      const mobileInput = within(screen.getByTestId(MobilePopupDataTids.container)).getByRole('textbox');

      expect(mobileInput).not.toHaveAttribute('aria-expanded');
      expect(mobileInput).not.toHaveAttribute('aria-autocomplete');
      expect(mobileInput).not.toHaveAttribute('aria-activedescendant');

      await userEvent.keyboard('{ArrowDown}');
      await delay(100);
      expect(mobileInput).not.toHaveAttribute('aria-activedescendant');
    });
  });
});
