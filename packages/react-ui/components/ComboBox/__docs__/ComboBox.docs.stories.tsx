import { IconCheckARegular16 } from '@skbkontur/icons/IconCheckARegular16';
import { IconPlusLight16 } from '@skbkontur/icons/IconPlusLight16';
import { IconUiFilterFunnelRegular16 } from '@skbkontur/icons/IconUiFilterFunnelRegular16';
import {
  Button,
  ComboBox,
  Gapped,
  MenuFooter,
  MenuHeader,
  MenuItem,
  MenuSeparator,
  Tooltip,
} from '@skbkontur/react-ui';
import type { ComboBoxExtendedItem, ComboBoxItem } from '@skbkontur/react-ui';
import React from 'react';

import type { Meta, Story } from '../../../typings/stories.js';
import type { Nullable } from '../../../typings/utility-types.js';

const meta: Meta = {
  title: 'Input data/ComboBox',
  component: ComboBox,
  parameters: { creevey: { skip: true } },
};

export default meta;

interface Selected {
  value: number;
  label: string;
}

export const ExampleBasic: Story = () => {
  const delay =
    (time: number) =>
    (args: Selected[]): Promise<Selected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));

  const maybeReject = (x: Selected[]) => (Math.random() * 3 < 1 ? Promise.reject() : Promise.resolve(x));

  const getItems = (q: string): Promise<Selected[]> =>
    Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
        { value: 7, label: 'Анадырь' },
        { value: 8, label: 'Анапа' },
        { value: 9, label: 'Архангельск' },
        { value: 10, label: 'Архангельская область' },
        { value: 11, label: 'Астраханская область' },
        { value: 12, label: 'Астрахань' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    )
      .then(delay(500))
      .then(maybeReject);

  const [selected, setSelected] = React.useState<Nullable<Selected>>({ value: 1, label: 'Абакан' });

  const [error, setError] = React.useState(false);

  const handleValueChange = (value: Selected) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  return (
    <Tooltip closeButton={false} render={() => 'Выберите значение из списка'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        placeholder="Введите или выберите из списка"
        value={selected}
      />
    </Tooltip>
  );
};

/** Проп `size` задаёт размер комбобокса. По умолчанию `"small"`. */
export const ExampleSize: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Маленький' },
        { value: 2, label: 'Средний' },
        { value: 3, label: 'Большой' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [valueSmall, setValueSmall] = React.useState({ value: 1, label: 'Маленький' });
  const [valueMedium, setValueMedium] = React.useState({ value: 2, label: 'Средний' });
  const [valueLarge, setValueLarge] = React.useState({ value: 3, label: 'Большой' });

  return (
    <Gapped vertical>
      <ComboBox
        getItems={getItems}
        onValueChange={setValueSmall}
        placeholder="Введите размер"
        value={valueSmall}
        size={'small'}
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueMedium}
        placeholder="Выберите размер"
        value={valueMedium}
        size={'medium'}
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueLarge}
        placeholder="Выберите размер"
        value={valueLarge}
        size={'large'}
      />
    </Gapped>
  );
};
ExampleSize.storyName = 'Размер';

/** Проп `width` задаёт ширину поля комбобокса. Может быть в пикселях, процентах или других конкретных единицах.
 * На ширину выпадающего списка не влияет: список не уже поля, длинные пункты могут сделать его шире.
 */
export const ExampleWidth: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [valuePercent, setValuePercent] = React.useState({ value: 1, label: 'Абакан' });
  const [valueNumber, setValueNumber] = React.useState({ value: 2, label: 'Амурская область' });

  return (
    <Gapped vertical>
      <ComboBox
        getItems={getItems}
        onValueChange={setValuePercent}
        placeholder="Выберите значение"
        value={valuePercent}
        width={'150px'}
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueNumber}
        placeholder="Выберите значение"
        value={valueNumber}
        width={'40%'}
      />
    </Gapped>
  );
};
ExampleWidth.storyName = 'Ширина комбобокса';

/** Проп `menuWidth` задаёт ширину выпадающего списка и не влияет на ширину поля.
 * Список не уже поля: если задать меньшую ширину, сработает минимум по ширине поля.
 * В мобильном режиме проп не ограничивает попап.
 */
export const ExampleMenuWidth: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [valuePercent, setValuePercent] = React.useState({ value: 1, label: 'Абакан' });
  const [valueNumber, setValueNumber] = React.useState({ value: 2, label: 'Амурская область' });

  return (
    <Gapped vertical>
      <ComboBox
        getItems={getItems}
        onValueChange={setValuePercent}
        placeholder="Выберите значение"
        value={valuePercent}
        width={'120px'}
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueNumber}
        placeholder="Выберите значение"
        value={valueNumber}
        width={'120px'}
        menuWidth={'100%'}
      />
    </Gapped>
  );
};
ExampleMenuWidth.storyName = 'Ширина выпадающего списка';

/** Проп `viewMode` позволяет сделать поле многострочным.
 *
 * Доступные значения:
 *
 * - `"singleline"` (по умолчанию) — однострочное поле;
 * - `"multiline"` — многострочное поле;
 * - `"multiline-editing"` — поле становится многострочным только при редактировании.
 *
 * Для многострочных полей можно дополнительно ограничить количество отображаемых строк через проп `maxRows`.
 *
 * Многострочные режимы не работают, если указан проп `mask`. В таком случае будет отображаться однострочное поле. */
export const ExampleViewMode: Story = () => {
  const items: Record<string, string> = {
    1: 'Начос кукурузные ДЕЛИКАДОС с кусочками оливок и паприкой 150 г',
    2: 'Плетенка с изюмом ИВАНОВСКАЯ с корицей и лимонной цедрой 300 г',
    3: `Булочка с корицей ПЕКАРНЯ АРОМА с глазурью и изюмом, нежная внутри и с тонким ароматом корицы, идеально подходит к чаю или кофе 90 г`,
  };
  const getItems = (q: string) => {
    return Promise.resolve(Object.keys(items).filter((key) => items[key].toLowerCase().includes(q.toLowerCase())));
  };
  const render = (v: string) => items[v];

  const [valueMultilineEditing, setValueMultilineEditing] = React.useState('1');
  const [valueMultiline, setValueMultiline] = React.useState('2');
  const [valueMultilineRestricted, setValueMultilineRestricted] = React.useState('3');

  return (
    <Gapped vertical>
      <Gapped>
        <ComboBox
          getItems={getItems}
          onValueChange={setValueMultilineEditing}
          value={valueMultilineEditing}
          renderValue={render}
          valueToString={render}
          renderItem={render}
          viewMode="multiline-editing"
          showClearIcon="auto"
        />
        <span>viewMode="multiline-editing"</span>
      </Gapped>
      <Gapped>
        <ComboBox
          getItems={getItems}
          onValueChange={setValueMultiline}
          value={valueMultiline}
          renderValue={render}
          valueToString={render}
          renderItem={render}
          viewMode="multiline"
          showClearIcon="auto"
        />
        <span>viewMode="multiline"</span>
      </Gapped>
      <Gapped>
        <ComboBox
          getItems={getItems}
          onValueChange={setValueMultilineRestricted}
          value={valueMultilineRestricted}
          renderValue={render}
          valueToString={render}
          renderItem={render}
          viewMode="multiline"
          showClearIcon="auto"
          maxRows={3}
        />
        <span>viewMode="multiline" maxRows={3}</span>
      </Gapped>
    </Gapped>
  );
};
ExampleViewMode.storyName = 'Многострочное поле';

/** Проп `maxMenuHeight` фиксирует максимальную высоту выпадающего списка. */
export const ExampleMenuHeight: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [value, setValue] = React.useState({ value: 2, label: 'Амурская область' });

  return (
    <ComboBox
      getItems={getItems}
      onValueChange={setValue}
      placeholder="Выберите значение"
      value={value}
      maxMenuHeight={'150px'}
    />
  );
};
ExampleMenuHeight.storyName = 'Высота выпадающего списка';

/** Проп `menuPos` фиксирует расположение выпадающего списка. Оно может быть под полем — `"bottom"` или над полем — `"top"`.
 * По умолчанию список раскрывается под полем, а если список находится близко к нижней границе страницы, то он динамически меняет расположение и раскрывается над полем. */
export const ExampleMenuPos: Story = () => {
  const delay =
    (time: number) =>
    (args: Selected[]): Promise<Selected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));

  const maybeReject = (x: Selected[]) => (Math.random() * 3 < 1 ? Promise.reject() : Promise.resolve(x));

  const getItems = (q: string) =>
    Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    )
      .then(delay(500))
      .then(maybeReject);

  const [selected, setSelected] = React.useState<Nullable<Selected>>();
  const [error, setError] = React.useState(false);

  const handleValueChange = (value: Selected) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  return (
    <Tooltip closeButton={false} render={() => 'Выберите значение из списка'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        placeholder="Введите или выберите из списка"
        value={selected}
        menuPos={'top'}
      />
    </Tooltip>
  );
};
ExampleMenuPos.storyName = 'Расположение выпадающего списка';

/** Проп `menuAlign` выравнивает выпадающий список. Выпадающий список может быть прикреплен к левому краю — `"left"` или к правому — `"right"`. */
export const ExampleMenuAlign: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Булочка с корицей ПЕКАРНЯ АРОМА с глазурью и изюмом 90 г' },
        { value: 2, label: 'Плетенка с изюмом ИВАНОВСКАЯ с корицей и лимонной цедрой 300 г' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [valueLeft, setValueLeft] = React.useState({
    value: 1,
    label: 'Булочка с корицей ПЕКАРНЯ АРОМА с глазурью и изюмом 90 г',
  });
  const [valueRight, setValueRight] = React.useState({
    value: 2,
    label: 'Плетенка с изюмом ИВАНОВСКАЯ с корицей и лимонной цедрой 300 г',
  });

  return (
    <Gapped vertical>
      <ComboBox
        getItems={getItems}
        onValueChange={setValueLeft}
        placeholder="Выберите значение"
        value={valueLeft}
        menuAlign="left"
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueRight}
        placeholder="Выберите значение"
        value={valueRight}
        menuAlign="right"
      />
    </Gapped>
  );
};
ExampleMenuAlign.storyName = 'Выравнивание выпадающего списка';

/** Проп `borderless` убирает обводку у поля. */
export const ExampleBorderless: Story = () => {
  const delay =
    (time: number) =>
    (args: Selected[]): Promise<Selected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));

  const maybeReject = (x: Selected[]) => (Math.random() * 3 < 1 ? Promise.reject() : Promise.resolve(x));

  const getItems = (q: string) =>
    Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    )
      .then(delay(500))
      .then(maybeReject);

  const [selected, setSelected] = React.useState<Nullable<Selected>>();
  const [error, setError] = React.useState(false);

  const handleValueChange = (value: Selected) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  return (
    <Tooltip closeButton={false} render={() => 'Выберите значение из списка'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        placeholder="Введите или выберите из списка"
        value={selected}
        borderless
      />
    </Tooltip>
  );
};
ExampleBorderless.storyName = 'Поле без обводки';

/**  */
export const ExampleIcon: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [selected, setSelected] = React.useState<Nullable<Selected>>();

  return (
    <ComboBox
      getItems={getItems}
      onValueChange={setSelected}
      placeholder="Введите или выберите значение"
      value={selected}
      leftIcon={<IconUiFilterFunnelRegular16 />}
    />
  );
};
ExampleIcon.storyName = 'Иконка';

/** Проп `align` задаёт выравнивание текста в поле. Выравнивается только текст внутри поля, проп не влияет на выравнивание значений в выпадающем списке. */
export const ExampleAlign: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Слева' },
        { value: 2, label: 'По центру' },
        { value: 3, label: 'Справа' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [valueLeft, setValueLeft] = React.useState({ value: 1, label: 'Слева' });
  const [valueCenter, setValueCenter] = React.useState({ value: 2, label: 'По центру' });
  const [valueRight, setValueRight] = React.useState({ value: 3, label: 'Справа' });

  return (
    <Gapped vertical>
      <ComboBox
        getItems={getItems}
        onValueChange={setValueLeft}
        placeholder="Выберите значение"
        value={valueLeft}
        align="left"
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueCenter}
        placeholder="Выберите значение"
        value={valueCenter}
        align="center"
      />
      <ComboBox
        getItems={getItems}
        onValueChange={setValueRight}
        placeholder="Выберите значение"
        value={valueRight}
        align="right"
      />
    </Gapped>
  );
};
ExampleAlign.storyName = 'Выравнивание текста в поле';

/** Проп `maxLength` задаёт максимальную длину значения, которое пользователь может ввести в поле. Значение пропа должно быть целым числом. */
export const ExampleMaxLength: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [value, setValue] = React.useState<Nullable<Selected>>();

  return (
    <ComboBox
      getItems={getItems}
      onValueChange={setValue}
      placeholder="Введите или выберите значение"
      value={value}
      maxLength={10}
    />
  );
};
ExampleMaxLength.storyName = 'Максимальная длина значения';

/** Для комбобокса может быть задана маска. Комбобокс наследует от [MaskedInput](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_input-data-maskedinput--docs) пропсы:
 * - `mask` — определяет шаблон маски, используемый для форматирования и проверки корректности вводимых данных в поле.
 * - `maskChar` — задаёт символ маски. Он отображается в шаблоне маски в качестве плейсхолдера
 * - `formatChars` — задаёт словарь символов-регулярок. С помощью него вы можете настроить собственный словарь символов.
 */
export const ExampleMask: Story = () => {
  const [value, setValue] = React.useState<{ value: number; label: string } | null>(null);
  const getOnlyDigits = (value: string) => value.match(/\d+/g)?.join('') || '';
  const getItems = (q: string) => {
    const numbers = getOnlyDigits(q);
    return Promise.resolve(
      [
        {
          value: 79120439827,
          label: '+7 912 043-98-27',
        },
        {
          value: 79120432228,
          label: '+7 912 043-22-28',
        },
      ].filter((x) => x.value.toString().startsWith(numbers)),
    );
  };
  return (
    <ComboBox
      showClearIcon="always"
      getItems={getItems}
      value={value}
      onValueChange={setValue}
      mask="+7 999 999-99-99"
      maskChar="_"
    />
  );
};
ExampleMask.storyName = 'Маска ввода';

/** Проп `renderAddButton` позволяет разрешить пользователю добавлять свои значения в список.
 * Используйте проп `renderAddButton`, в котором задаётся функция отрисовки кнопки добавления в выпадающем списке.
 *
 * Проп `preventIconsOffset` отключает выравнивание текста пунктов списка относительно иконок в других пунктах.
 * С его помощью можно отключить смещение пунктов в списке, если в кнопке есть иконка "+". */
export const ExampleAddButton: Story = () => {
  const delay =
    (time: number) =>
    (args: Selected[]): Promise<Selected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));

  interface ComboboxExampleState {
    items: Selected[];
    query: string;
    selected: Nullable<Selected>;
    error: boolean;
    shouldRenderAddButton: boolean;
  }
  class ComboboxExample extends React.Component<Record<string, never>, ComboboxExampleState> {
    comboBoxElement: ComboBox<Nullable<Selected>> | null = null;
    constructor(props: Record<string, never>) {
      super(props);

      this.state = {
        items: [
          { value: 1, label: 'Абакан' },
          { value: 2, label: 'Алексин' },
          { value: 3, label: 'Алматы' },
          { value: 4, label: 'Альметьевск' },
          { value: 5, label: 'Алтайский край' },
          { value: 6, label: 'Амурская область' },
        ],
        query: '',
        selected: { value: 3, label: 'Алматы' },
        error: false,
        shouldRenderAddButton: false,
      };

      this.comboBoxElement = null;

      this.getItems = this.getItems.bind(this);
      this.handleValueChange = this.handleValueChange.bind(this);
      this.handleFocus = this.handleFocus.bind(this);
      this.handleInputValueChange = this.handleInputValueChange.bind(this);
      this.renderAddButton = this.renderAddButton.bind(this);
      this.refComboBox = this.refComboBox.bind(this);
      this.addItem = this.addItem.bind(this);
    }

    render() {
      return (
        <ComboBox
          preventIconsOffset
          error={this.state.error}
          getItems={this.getItems}
          onValueChange={this.handleValueChange}
          onFocus={this.handleFocus}
          placeholder="Enter number"
          value={this.state.selected}
          onInputValueChange={this.handleInputValueChange}
          renderAddButton={this.renderAddButton}
          ref={this.refComboBox}
        />
      );
    }

    getItems(q: string): Promise<Selected[]> {
      return Promise.resolve(
        this.state.items.filter(
          (x: Selected) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q,
        ),
      ).then(delay(500));
    }

    handleInputValueChange(query: string) {
      const isItemExists = this.state.items.find((x) => x.label.toLowerCase() === query.toLowerCase());
      this.setState({ query, shouldRenderAddButton: !isItemExists });
    }

    handleValueChange(value: Nullable<Selected>) {
      this.setState({ selected: value, error: false, shouldRenderAddButton: false });
    }

    handleFocus() {
      this.setState({ error: false });
    }

    renderAddButton() {
      if (!this.state.shouldRenderAddButton) {
        return null;
      }
      return (
        <MenuItem onClick={this.addItem} icon={<IconPlusLight16 />}>
          Добавить «{this.state.query}»
        </MenuItem>
      );
    }

    refComboBox(element: ComboBox<Nullable<Selected>> | null) {
      this.comboBoxElement = element;
    }

    addItem() {
      this.setState((currentState) => {
        const newItem = {
          value: Math.max(...currentState.items.map(({ value }) => value)) + 1,
          label: currentState.query,
        };

        return {
          items: [...currentState.items, newItem],
          selected: newItem,
          error: false,
          shouldRenderAddButton: false,
        };
      });
    }
  }

  return <ComboboxExample />;
};
ExampleAddButton.storyName = 'Добавление значений в список';

/** Очистить значение в поле можно с помощью пустой строки, `null` или `undefined`. */
export const ExampleClear: Story = () => {
  const [value, setValue] = React.useState<Nullable<Selected | string>>({ value: 2, label: 'Алексин' });

  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  return (
    <Gapped gap={30}>
      <ComboBox getItems={getItems} onValueChange={setValue} placeholder="Выберите значение" value={value} />
      <Gapped>
        <label htmlFor="combobox-id">Передать:</label>
        <Button onClick={() => setValue(null)}>Null</Button>
        <Button onClick={() => setValue(undefined)}>Undefined</Button>
        <Button onClick={() => setValue('')}>Пустая строка</Button>
      </Gapped>
    </Gapped>
  );
};
ExampleClear.storyName = 'Очистка поля';

/** Проп `showClearIcon` добавляет в поле иконку очистки, по нажатию на иконку поле будет очищаться.
 *
 * Доступные значения:
 *
 * - `"never"` (по умолчанию) — не показывает иконку очистки;
 * - `"always"` — всегда показывает иконку очистки в заполненном поле, при очистке значения возвращается стрелка для раскрытия списка;
 * - `"auto"` — показывает иконку в заполненном поле, только когда оно в состоянии hover или focus.
 */
export const ExampleShowClearIcon: Story = () => {
  const items = [
    { value: 'always', label: 'showClearIcon="always"' },
    { value: 'auto', label: 'showClearIcon="auto"' },
    { value: 'never', label: 'showClearIcon="never"' },
  ];
  const [valueAlways, setValueAlways] = React.useState(items[0]);
  const [valueAuto, setValueAuto] = React.useState(items[1]);
  const [valueNever, setValueNever] = React.useState(items[2]);

  const getItems = (q: string) => Promise.resolve(items.filter((x) => x.label.toLowerCase().includes(q.toLowerCase())));

  return (
    <Gapped vertical>
      <ComboBox
        showClearIcon="always"
        value={valueAlways}
        onValueChange={setValueAlways}
        getItems={getItems}
        width="375px"
      />
      <ComboBox showClearIcon="auto" getItems={getItems} value={valueAuto} onValueChange={setValueAuto} width="375px" />
      <ComboBox
        showClearIcon="never"
        value={valueNever}
        onValueChange={setValueNever}
        getItems={getItems}
        width="375px"
      />
    </Gapped>
  );
};
ExampleShowClearIcon.storyName = 'Иконка очистки поля';

/** Метод `reset()` позволяет сбросить введённое пользователем вручную значение без изменения `value`. */
export const ExampleReset: Story = () => {
  const [selected, setSelected] = React.useState({ value: 2, label: 'Алексин' });
  const ref = React.useRef<ComboBox<Selected>>(null);

  const handleReset = () => {
    if (ref.current) {
      ref.current.reset();
    }
  };

  const getItems = (q: string) =>
    Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );

  return (
    <Gapped>
      <ComboBox
        ref={ref}
        getItems={getItems}
        onValueChange={setSelected}
        placeholder="Выберите значение"
        value={selected}
      />
      <Button onClick={handleReset}>Вызвать Reset</Button>
    </Gapped>
  );
};
ExampleReset.storyName = 'Сброс значения';

/** Проп `disabled` переводит комбобокс в состояние блокировки. Поле визуально приглушается и становится недоступно для редактирования. */
export const ExampleDisabled: Story = () => {
  const getItems = (q: string) => {
    return Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    );
  };

  const [value, setValue] = React.useState<Nullable<Selected>>();

  return (
    <ComboBox
      getItems={getItems}
      onValueChange={setValue}
      placeholder="Введите или выберите значение"
      value={value}
      disabled
    />
  );
};
ExampleDisabled.storyName = 'Состояние блокировки';

/** Проп `error` переводит комбобокс в состояние ошибки. */
export const ExampleError: Story = () => {
  const delay =
    (time: number) =>
    (args: Selected[]): Promise<Selected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));
  const maybeReject = (x: Selected[]) => (Math.random() * 3 < 1 ? Promise.reject() : Promise.resolve(x));

  const getItems = (q: string) =>
    Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
        { value: 7, label: 'Анадырь' },
        { value: 8, label: 'Анапа' },
        { value: 9, label: 'Архангельск' },
        { value: 10, label: 'Архангельская область' },
        { value: 11, label: 'Астраханская область' },
        { value: 12, label: 'Астрахань' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    )
      .then(delay(500))
      .then(maybeReject);

  const [selected, setSelected] = React.useState<Nullable<Selected>>();
  const [error, setError] = React.useState(true);

  const handleValueChange = (value: Selected) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  return (
    <Tooltip closeButton={false} render={() => 'Выберите значение из списка'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        placeholder="Введите или выберите из списка"
        value={selected}
      />
    </Tooltip>
  );
};
ExampleError.storyName = 'Состояние ошибки';

/** Пропсы `totalCount` и `renderTotalCount` позволяют добавить в выпадающий список счётчик найденных значений.
 * - `renderTotalCount` — задаёт функцию, которая отображает сообщение о количестве значений.
 * - `totalCount` — определяет общее количество значений.
 */
export const ExampleCounter: Story = () => {
  const [foundLength, setFoundLength] = React.useState(0);
  const items: ComboBoxItem[] = [];

  for (const key in document.body.style) {
    if (Object.hasOwnProperty.call(document.body.style, key)) {
      items.push({
        value: key,
        label: key,
      });
    }
  }

  const getItems = (query: string) => {
    const found: Array<ComboBoxExtendedItem<ComboBoxItem>> = items.filter(({ value }) =>
      value.toLowerCase().includes(query.toLowerCase()),
    );
    const filtered = found.slice(0, 5);

    setFoundLength(found.length);

    return Promise.resolve(filtered);
  };

  return (
    <ComboBox
      getItems={getItems}
      placeholder="Начните вводить свойство css"
      totalCount={foundLength}
      renderTotalCount={(found, total) => `Показано ${found} из ${total} найденных свойств`}
    />
  );
};
ExampleCounter.storyName = 'Счётчик найденных значений';

/**
 * В массиве, возвращаемом `getItems`, могут быть переданы React-компоненты:
 * `<MenuHeader>`, `<MenuFooter>`, `<MenuSeparator />` и любые другие.
 *
 * В таких случаях поиск необходимо контролировать дополнительно.
 * */
export const ExampleExtendedItems: Story = () => {
  interface Item {
    value: number;
    label: string;
  }
  const delay =
    (time: number) =>
    <T,>(args: T): Promise<T> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const maybeReject = <T,>(x: T) => (Math.random() * 3 < 1 ? Promise.reject() : Promise.resolve(x));

  const getItems = (q: string): Promise<Array<ComboBoxExtendedItem<Item>>> =>
    Promise.resolve<Array<ComboBoxExtendedItem<Item>>>(
      [
        <MenuHeader key="ext-header">MenuHeader</MenuHeader>,
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
        <MenuSeparator key="ext-sep" />,
        { value: 7, label: 'Анадырь' },
        { value: 8, label: 'Анапа' },
        { value: 9, label: 'Архангельск' },
        { value: 10, label: 'Архангельская область' },
        { value: 11, label: 'Астраханская область' },
        { value: 12, label: 'Астрахань' },
        <MenuFooter key="ext-footer">MenuFooter</MenuFooter>,
      ].filter((x) => ('label' in x ? x.label.toLowerCase().includes(q.toLowerCase()) : q === '')),
    )
      .then(delay(500))
      .then(maybeReject);

  const [selected, setSelected] = React.useState<Item | null>(null);
  const [error, setError] = React.useState(false);

  const handleValueChange = (value: Item | null) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  return (
    <Tooltip closeButton={false} render={() => 'Выберите значение из списка'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox<Item>
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        placeholder="Введите или выберите из списка"
        value={selected}
      />
    </Tooltip>
  );
};
ExampleExtendedItems.storyName = 'Шапка, разделитель и футер в списке';

/** В примере с помощью пропсов `renderValue`, `renderItem` и `itemWrapper` переопределён внешний вид элементов списка и выбранного значения, задано отображение галочки для одобренных элементов. */
export const ExampleCustom: Story = () => {
  type ExtendedSelected = Selected & {
    approved: boolean;
    label: string;
    email: string;
  };

  const delay =
    (time: number) =>
    (args: ExtendedSelected[]): Promise<ExtendedSelected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));

  const getItems = (q: string): Promise<ExtendedSelected[]> =>
    Promise.resolve(
      [
        { approved: true, value: 1, label: 'Леонид Долецкий', email: 'first@skbkontur.ru' },
        { approved: true, value: 2, label: 'Владислав Нашкодивший', email: 'second@skbkontur.ru' },
        { approved: false, value: 3, label: 'Розенкранц Харитонов', email: 'third@skbkontur.ru' },
        { approved: false, value: 4, label: 'Надежда Дубова', email: 'fourth@skbkontur.ru' },
        { approved: true, value: 5, label: 'Владислав Сташкеевич', email: 'fifth@skbkontur.ru' },
        { approved: true, value: 6, label: 'Василиса Александровна Поволоцкая', email: 'sixth@skbkontur.ru' },
      ].filter((x) => x.label.toLowerCase().includes(q.toLowerCase()) || x.value.toString(10) === q),
    ).then(delay(500));

  const [selected, setSelected] = React.useState<Nullable<ExtendedSelected>>({
    approved: false,
    value: 3,
    label: 'Розенкранц Харитонов',
    email: 'third@skbkontur.ru',
  });
  const [error, setError] = React.useState(false);

  const handleValueChange = (value: ExtendedSelected) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  const customRenderItem = (item: ExtendedSelected) => (
    <div
      style={{
        display: 'flex',
      }}
    >
      <div
        style={{
          width: '55%',
          display: 'flex',
        }}
      >
        <span
          style={{
            minWidth: '20px',
          }}
        >
          {item.approved ? <IconCheckARegular16 /> : null}
        </span>
        <span
          style={{
            flexGrow: '1',
          }}
        >
          {item.label}
        </span>
      </div>
      <div
        style={{
          opacity: '0.6',
          paddingLeft: '10px',
          boxSizing: 'border-box',
        }}
      >
        {item.email}
      </div>
    </div>
  );

  const customItemWrapper = (item: { value: number }) => {
    if (item.value === 3) {
      return (props: React.HTMLAttributes<HTMLDivElement>) => <div {...props} />;
    }

    return (props: React.HTMLAttributes<HTMLButtonElement>) => <button {...props} />;
  };

  const customRenderValue = (item: { label: string; email: string }) => (
    <div
      style={{
        display: 'flex',
      }}
    >
      <div
        style={{
          width: '55%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {item.label}
      </div>
      <div
        style={{
          opacity: '0.6',
          paddingLeft: '10px',
          boxSizing: 'border-box',
        }}
      >
        {item.email}
      </div>
    </div>
  );

  return (
    <Tooltip closeButton={false} render={() => 'Item must be selected!'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox<ExtendedSelected>
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        placeholder="Введите или выберите значение"
        value={selected}
        renderItem={customRenderItem}
        itemWrapper={customItemWrapper}
        renderValue={customRenderValue}
        width="400px"
      />
    </Tooltip>
  );
};
ExampleCustom.storyName = 'Кастомизация: переопределение `renderValue`, `renderItem` и `itemWrapper`';

/** В примере настроено кастомное поведение, которое при поиске подсвечивает совпадающие части в значениях. */
export const ExampleHighlightedLabel: Story = () => {
  const delay =
    (time: number) =>
    (args: Selected[]): Promise<Selected[]> =>
      new Promise((resolve) => setTimeout(() => resolve(args), time));

  const getItems = (query: string): Promise<Selected[]> =>
    Promise.resolve(
      [
        { value: 1, label: 'Абакан' },
        { value: 2, label: 'Алексин' },
        { value: 3, label: 'Алматы' },
        { value: 4, label: 'Альметьевск' },
        { value: 5, label: 'Алтайский край' },
        { value: 6, label: 'Амурская область' },
        { value: 7, label: 'Анадырь' },
        { value: 8, label: 'Анапа' },
        { value: 9, label: 'Архангельск' },
        { value: 10, label: 'Архангельская область' },
        { value: 11, label: 'Астраханская область' },
        { value: 12, label: 'Астрахань' },
      ]
        .filter((x) => x.label.toLowerCase().includes(query.toLowerCase()) || x.value.toString(10) === query)
        .map(({ label, ...rest }) => {
          const start = label.toLowerCase().indexOf(query.toLowerCase());
          const end = start + query.length;

          return {
            ...rest,
            label,
            highlightedLabel:
              start >= 0 ? (
                <span>
                  {label.substring(0, start)}
                  <strong
                    style={{
                      fontSize: '1.1em',
                    }}
                  >
                    {label.substring(start, end)}
                  </strong>
                  {label.substring(end)}
                </span>
              ) : null,
          };
        }),
    ).then(delay(500));

  const [selected, setSelected] = React.useState<Nullable<Selected>>();
  const [error, setError] = React.useState(false);

  const handleValueChange = (value: Nullable<Selected>) => {
    setSelected(value);
    setError(false);
  };

  const handleUnexpectedInput = () => {
    setSelected(null);
    setError(true);
  };

  const handleFocus = () => setError(false);

  const renderItem = (item: Selected & { highlightedLabel?: React.ReactNode }) => {
    if (item.highlightedLabel) {
      return item.highlightedLabel;
    }

    return item.label;
  };

  return (
    <Tooltip closeButton={false} render={() => 'Выберите значение'} trigger={error ? 'opened' : 'closed'}>
      <ComboBox
        error={error}
        getItems={getItems}
        onValueChange={handleValueChange}
        onFocus={handleFocus}
        onUnexpectedInput={handleUnexpectedInput}
        value={selected}
        renderItem={renderItem}
        placeholder="Введите город на букву А"
      />
    </Tooltip>
  );
};
ExampleHighlightedLabel.storyName = 'Кастомизация: подсветка совпадающей части в результате поиска';
