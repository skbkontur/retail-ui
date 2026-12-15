import * as colors from '@skbkontur/colors/tokens-default/light';
import {
  Gapped,
  MenuFooter,
  MenuHeader,
  MenuSeparator,
  ThemeContext,
  ThemeFactory,
  Token,
  TokenInput,
  TokenInputType,
} from '@skbkontur/react-ui';
import React from 'react';

import { LocaleContext } from '../../../lib/locale/index.js';
import type { ThemeIn } from '../../../lib/theming/Theme.js';
import type { Meta, Story } from '../../../typings/stories.js';
import { cities } from '../../ComboBox/__mocks__/cities.js';

const meta: Meta = {
  title: 'Input data/TokenInput',
  component: TokenInput,
  parameters: { creevey: { skip: true } },
};

export default meta;

export const ExampleBasic: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState(['Красный', 'Синий']);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x === q,
      ),
    ).then(delay(500));

  return (
    <TokenInput
      getItems={getItems}
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
      placeholder="Выберите или введите значения"
    />
  );
};

/** Проп `size` задаёт размер поля с токенами. */
export const ExampleSize: Story = () => {
  const [selectedItemsSmall, setSelectedItemsSmall] = React.useState(['Маленький']);
  const [selectedItemsMedium, setSelectedItemsMedium] = React.useState(['Средний']);
  const [selectedItemsLarge, setSelectedItemsLarge] = React.useState(['Большой']);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Маленький', 'Средний', 'Большой'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x.toString() === q,
      ),
    ).then(delay(500));

  return (
    <Gapped vertical>
      <TokenInput
        size={'small'}
        placeholder="Введите значение"
        getItems={getItems}
        selectedItems={selectedItemsSmall}
        onValueChange={setSelectedItemsSmall}
      />
      <TokenInput
        size={'medium'}
        placeholder="Введите значение"
        getItems={getItems}
        selectedItems={selectedItemsMedium}
        onValueChange={setSelectedItemsMedium}
      />
      <TokenInput
        size={'large'}
        placeholder="Введите значение"
        getItems={getItems}
        selectedItems={selectedItemsLarge}
        onValueChange={setSelectedItemsLarge}
      />
    </Gapped>
  );
};
ExampleSize.storyName = 'Размер';

/** Проп `width` задаёт ширину поля с токенами. */
export const ExampleWidth: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<string[]>([]);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string): Promise<string[]> =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x.toString() === q,
      ),
    ).then(delay(500));

  return (
    <TokenInput
      width={'350px'}
      placeholder="Введите значения через запятую"
      getItems={getItems}
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
    />
  );
};
ExampleWidth.storyName = 'Ширина поля с токенами';

/** Проп `maxHeight` ограничивает высоту поля с токенами. При достижении этой высоты будет появляться скроллбар. */
export const ExampleMaxHeight: Story = () => {
  const items = Array(30)
    .fill('')
    .map(
      (t, i1) =>
        i1 +
        Array(5 + (i1 % 10))
          .fill('')
          .map((_, i2) => i2)
          .join(''),
    );
  const [value, setValue] = React.useState<string[]>(items);

  const getItems = (query: string) => {
    return Promise.resolve(items.filter((item) => item.includes(query)));
  };

  return (
    <TokenInput<string>
      maxHeight={200}
      width={350}
      type={TokenInputType.Combined}
      getItems={getItems}
      selectedItems={value}
      onValueChange={setValue}
    />
  );
};
ExampleMaxHeight.storyName = 'Высота поля с токенами';

/** Проп `menuWidth` задаёт максимальную ширину выпадающего списка. Может быть `auto` — по ширине текста, в пикселях, процентах от ширины поля и других конкретных единицах.
 *
 * Проп зависит от другого пропа `menuAlign`. Ширина выпадающего списка всегда будет равна `"auto"`, когда  'menuAlign'='cursor' — для поля с токенами является значением по умолчанию. */
export const ExampleMenuWidth: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<string[]>([]);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x.toString() === q,
      ),
    ).then(delay(500));

  return (
    <Gapped vertical>
      <TokenInput
        placeholder="Введите значение"
        menuWidth="auto"
        getItems={getItems}
        selectedItems={selectedItems}
        onValueChange={setSelectedItems}
      />
      <TokenInput
        placeholder="Введите значение"
        menuAlign="left"
        menuWidth={'200px'}
        getItems={getItems}
        selectedItems={selectedItems}
        onValueChange={setSelectedItems}
      />
      <TokenInput
        placeholder="Введите значение"
        menuAlign="left"
        menuWidth={'120%'}
        getItems={getItems}
        selectedItems={selectedItems}
        onValueChange={setSelectedItems}
      />
    </Gapped>
  );
};
ExampleMenuWidth.storyName = 'Ширина выпадающего списка';

/** Проп `maxMenuHeight` задаёт максимальную высоту выпадающего списка. */
export const ExampleMaxMenuHeight: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<string[]>([]);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x.toString() === q,
      ),
    ).then(delay(500));

  return (
    <TokenInput
      placeholder="Введите значение"
      maxMenuHeight={'100px'}
      getItems={getItems}
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
    />
  );
};
ExampleMaxMenuHeight.storyName = 'Высота выпадающего списка';

/** Проп `menuAlign` выравнивает выпадающий список. По умолчанию `cursor` — выпадающий список отображается по линии текущего положения курсора в поле с токенами. Можно закрепить строго по левому краю через значение `"left"`. */
export const ExampleMenuAlign: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState(['Красный']);
  const [selectedItemsLeft, setSelectedItemsLeft] = React.useState(['Красный']);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x.toString() === q,
      ),
    ).then(delay(500));

  return (
    <Gapped vertical>
      <Gapped>
        <TokenInput
          placeholder="Введите значение"
          menuAlign="cursor"
          getItems={getItems}
          selectedItems={selectedItems}
          onValueChange={setSelectedItems}
        />
        <span>menuAlign="cursor"</span>
      </Gapped>
      <Gapped>
        <TokenInput
          placeholder="Введите значение"
          menuAlign="left"
          getItems={getItems}
          selectedItems={selectedItemsLeft}
          onValueChange={setSelectedItemsLeft}
        />
        <span>menuAlign="left"</span>
      </Gapped>
    </Gapped>
  );
};
ExampleMenuAlign.storyName = 'Выравнивание выпадающего списка';

/** По умолчанию выпадающий список с подсказками появляется сразу при фокусе в поле и продолжает отображаться всё время, пока пользователь вводит в поле токены.
 *
 * Проп `hideMenuIfEmptyInputValue` отключает это поведение. Такой режим похож на работу [автокомплита](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_input-data-autocomplete--docs). Выпадающий список появляется, когда введён первый символ первого или последующего токена. */
export const ExampleHideMenuIfEmptyInputValue: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<string[]>([]);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x === q,
      ),
    ).then(delay(500));

  return (
    <Gapped vertical>
      <Gapped>
        <TokenInput
          placeholder="Введите значение"
          getItems={getItems}
          selectedItems={selectedItems}
          onValueChange={setSelectedItems}
        />
        <span>Обычное поле</span>
      </Gapped>
      <Gapped>
        <TokenInput
          placeholder="Введите значение"
          hideMenuIfEmptyInputValue
          getItems={getItems}
          selectedItems={selectedItems}
          onValueChange={setSelectedItems}
        />
        <span>С пропом "hideMenuIfEmptyInputValue"</span>
      </Gapped>
    </Gapped>
  );
};
ExampleHideMenuIfEmptyInputValue.storyName = 'Скрытие выпадающего списка до ввода первого символа';

/** Проп `type` задаёт тип поля:
 * - `TokenInputType.Combined` — можно и выбирать, и добавлять значения.
 * - `TokenInputType.WithReference` — в поле можно ввести только значения из справочника, но нельзя добавлять свои.
 * - `TokenInputType.WithoutReference` — можно добавлять любые значения, но подсказок из справочника нет. */
export const ExampleType: Story = () => {
  const [selectedItemsCombined, setSelectedItemsCombined] = React.useState<string[]>([]);
  const [selectedItemsWithReference, setSelectedItemsWithReference] = React.useState<string[]>([]);
  const [selectedItemsWithoutReference, setSelectedItemsWithoutReference] = React.useState<string[]>([]);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Маленький', 'Средний', 'Большой'].filter((x) => x.toLowerCase().includes(q.toLowerCase()) || x === q),
    ).then(delay(500));

  return (
    <Gapped vertical>
      <Gapped>
        <TokenInput
          width={280}
          placeholder="Введите значение"
          type={TokenInputType.Combined}
          getItems={getItems}
          selectedItems={selectedItemsCombined}
          onValueChange={setSelectedItemsCombined}
        />
        <span>TokenInputType.Combined</span>
      </Gapped>
      <Gapped>
        <TokenInput
          width={280}
          placeholder="Введите значение"
          type={TokenInputType.WithReference}
          getItems={getItems}
          selectedItems={selectedItemsWithReference}
          onValueChange={setSelectedItemsWithReference}
        />
        <span>TokenInputType.WithReference</span>
      </Gapped>
      <Gapped>
        <TokenInput
          width={280}
          placeholder="Введите значение через запятую"
          type={TokenInputType.WithoutReference}
          getItems={getItems}
          selectedItems={selectedItemsWithoutReference}
          onValueChange={setSelectedItemsWithoutReference}
        />
        <span>TokenInputType.WithoutReference</span>
      </Gapped>
    </Gapped>
  );
};
ExampleType.storyName = 'Тип';

/** Проп `delimiters` определяет знак разделителя токенов при вводе. По умолчанию запятая.
 *
 * Работает только с типами `TokenInputType.WithoutReference` и `TokenInputType.Combined`.
 *
 * При смене разделителей смените текст для подсказки добавления нового токена, по умолчанию — «Нажмите запятую».
 */
export const ExampleDelimiters: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState(['Красный', 'Синий']);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x === q,
      ),
    ).then(delay(500));

  const customLocale = {
    TokenInput: {
      addButtonComment: 'Нажмите точку',
    },
  };

  return (
    <LocaleContext.Provider
      value={{
        locale: customLocale,
      }}
    >
      <TokenInput
        getItems={getItems}
        selectedItems={selectedItems}
        onValueChange={setSelectedItems}
        type={TokenInputType.Combined}
        placeholder="Выберите или введите значения"
        delimiters={['.']}
      />
    </LocaleContext.Provider>
  );
};
ExampleDelimiters.storyName = 'Знак разделителя';

/** Проп `disabled` блокирует поле с токенами. Поле меняет цвет на серый и становится недоступно для редактирования. */
export const ExampleDisabled: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState(['Красный', 'Синий']);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string): Promise<string[]> =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x.toString() === q,
      ),
    ).then(delay(500));

  return (
    <TokenInput
      getItems={getItems}
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
      placeholder="Выберите или введите значения"
      disabled
    />
  );
};
ExampleDisabled.storyName = 'Состояние блокировки';

/**  Проп `error` переводит поле с токенами в состояние ошибки. Поле подсвечивается красной рамкой. */
export const ExampleError: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState(['Красный', 'Синий']);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getItems = (q: string) =>
    Promise.resolve(
      ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'].filter(
        (x) => x.toLowerCase().includes(q.toLowerCase()) || x === q,
      ),
    ).then(delay(500));

  return (
    <TokenInput
      getItems={getItems}
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
      placeholder="Выберите или введите значения"
      error
    />
  );
};
ExampleError.storyName = 'Состояние ошибки';

/** Проп `renderToken` задаёт функцию, которая отображает токен и даёт возможность кастомизировать внешний вид и поведение токена.
 * В примере цвет токена зависит от значения и задаётся переменными темы `tokenBg`, `tokenBgHover`, `tokenBgPressed`, `tokenBgActive` и `tokenColorActive`. */
export const ExampleRenderToken: Story = () => {
  const items = ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'];
  const tokenThemes: Record<string, ThemeIn> = {
    Красный: {
      tokenBg: colors.customizableFaintRed,
      tokenBgHover: colors.customizablePaleRed,
      tokenBgPressed: colors.customizableSoftRed,
      tokenBgActive: colors.customizableBoldRed,
      tokenColorActive: colors.textConstHeavyWhite,
    },
    Оранжевый: {
      tokenBg: colors.customizableFaintOrange,
      tokenBgHover: colors.customizablePaleOrange,
      tokenBgPressed: colors.customizableSoftOrange,
      tokenBgActive: colors.customizableBoldOrange,
      tokenColorActive: colors.textConstHeavyWhite,
    },
    Жёлтый: {
      tokenBg: colors.customizableFaintYellow,
      tokenBgHover: colors.customizablePaleYellow,
      tokenBgPressed: colors.customizableSoftYellow,
      tokenBgActive: colors.customizableBoldYellow,
      tokenColorActive: colors.textConstHeavyWhite,
    },
    Зелёный: {
      tokenBg: colors.customizableFaintGreen,
      tokenBgHover: colors.customizablePaleGreen,
      tokenBgPressed: colors.customizableSoftGreen,
      tokenBgActive: colors.customizableBoldGreen,
      tokenColorActive: colors.textConstHeavyWhite,
    },
    Голубой: {
      tokenBg: colors.customizableFaintBlue,
      tokenBgHover: colors.customizablePaleBlue,
      tokenBgPressed: colors.customizableSoftBlue,
      tokenBgActive: colors.customizableBoldBlue,
      tokenColorActive: colors.textConstHeavyWhite,
    },
    Синий: {
      tokenBg: colors.customizableFaintBlueDeep,
      tokenBgHover: colors.customizablePaleBlueDeep,
      tokenBgPressed: colors.customizableSoftBlueDeep,
      tokenBgActive: colors.customizableBoldBlueDeep,
      tokenColorActive: colors.textConstHeavyWhite,
    },
    Фиолетовый: {
      tokenBg: colors.customizableFaintViolet,
      tokenBgHover: colors.customizablePaleViolet,
      tokenBgPressed: colors.customizableSoftViolet,
      tokenBgActive: colors.customizableBoldViolet,
      tokenColorActive: colors.textConstHeavyWhite,
    },
  };

  const [selectedItems, setSelectedItems] = React.useState(items);

  async function getItems(query: string): Promise<string[]> {
    return items.filter((s) => s.includes(query));
  }

  return (
    <ThemeContext.Consumer>
      {(theme) => (
        <TokenInput
          type={TokenInputType.Combined}
          getItems={getItems}
          selectedItems={selectedItems}
          onValueChange={setSelectedItems}
          renderToken={(item, tokenProps) => (
            <ThemeContext.Provider key={item.toString()} value={ThemeFactory.create(tokenThemes[item] ?? {}, theme)}>
              <Token {...tokenProps}>{item}</Token>
            </ThemeContext.Provider>
          )}
        />
      )}
    </ThemeContext.Consumer>
  );
};
ExampleRenderToken.storyName = 'Поле с кастомными токенами';
// Палитра нужна только этому live-примеру, поэтому подключаем её в scope конкретной истории, а не глобально.
ExampleRenderToken.parameters = { scope: { colors } };

/** Пропсы `totalCount` и `renderTotalCount` позволяют добавить в выпадающий список счётчик найденных значений.
 * - `renderTotalCount` — задаёт функцию, которая отображает сообщение о количестве значений.
 * - `totalCount` — определяет общее количество значений.
 *
 * В примере также настроено ограничение количества значений в результате поиска.
 */
export const ExampleTotalCount: Story = () => {
  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));
  const maxItems = 5;

  const [totalCount, setTotalCount] = React.useState(cities.length);
  const [value, setValue] = React.useState<string[]>([]);

  const getItems = (query: string): Promise<string[]> => {
    const items = cities
      .map((x) => x.City)
      .filter((x) => x.toLowerCase().includes(query.toLowerCase()) || x.toString() === query);
    const result = items.slice(0, maxItems);
    setTotalCount(items.length);

    return Promise.resolve(result).then(delay(500));
  };

  const renderTotalCount = (foundCount: number, totalCount: number) => (
    <span>
      Показано {foundCount} из {totalCount} найденных городов
    </span>
  );

  return (
    <div style={{ width: '300px' }}>
      <TokenInput
        type={TokenInputType.Combined}
        selectedItems={value}
        onValueChange={setValue}
        getItems={getItems}
        placeholder="Выберите или введите значение"
        renderTotalCount={renderTotalCount}
        totalCount={totalCount}
      />
    </div>
  );
};
ExampleTotalCount.storyName = 'Счётчик найденных значений и ограничение количества значений в выпадающем списке';

/** Проп `onKeyDown` вызывает HTML-событие `onkeydown`. Вызывая `preventDefault` на его события можно нативно блокировать ввод конкретных символов. */
export const ExampleOnKeyDown: Story = () => {
  const [value, setValue] = React.useState<string[]>([]);
  const tokenInputRef = React.useRef<TokenInput>(null);

  const items = ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'];

  const getItems = (query: string) => {
    return Promise.resolve(items.filter((item) => item.includes(query)));
  };

  return (
    <TokenInput<string>
      ref={tokenInputRef}
      selectedItems={value}
      onValueChange={setValue}
      getItems={getItems}
      placeholder="Запрещён символ @"
      onKeyDown={(e) => {
        if (e.key === '@') {
          e.preventDefault();
          tokenInputRef.current?.blink();
        }
      }}
    />
  );
};
ExampleOnKeyDown.storyName = 'Запрет ввода определённых символов';

/** В примере показано, как передать кастомный тип значений для справочника. */
export const ExampleCustomItems: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<Array<{ id: string; value: string }>>([]);

  const delay =
    (time: number) =>
    (args?: string[]): Promise<string[]> =>
      new Promise((resolve) => setTimeout(resolve, time, args));

  const getGenericItems = () => [
    { id: '1', value: 'Красный' },
    { id: '2', value: 'Оранжевый' },
    { id: '3', value: 'Жёлтый' },
    { id: '4', value: 'Зелёный' },
  ];
  const renderItem = (item: { id: string; value: string }) => item.value;
  const valueToString = (value: { id: string; value: string }) => value.value;
  const valueToItem = (value: string) => ({
    id: Math.random().toString(),
    value,
  });
  const getModelItems = async (query: string): Promise<Array<{ id: string; value: string }>> => {
    await delay(400);
    return getGenericItems().filter((s) => s.value.includes(query));
  };

  return (
    <div style={{ width: '300px' }}>
      <TokenInput
        selectedItems={selectedItems}
        renderItem={renderItem}
        valueToItem={valueToItem}
        valueToString={valueToString}
        getItems={getModelItems}
        onValueChange={setSelectedItems}
        placeholder="Выберите или введите значение"
        type={TokenInputType.Combined}
        renderToken={(item, tokenProps) => (
          <Token key={item.id} {...tokenProps}>
            {item.value}
          </Token>
        )}
      />
    </div>
  );
};
ExampleCustomItems.storyName = 'Кастомный тип элементов списка';

/**
 * В массиве, возвращаемом `getItems`, могут быть переданы React-компоненты:
 * `<MenuHeader>`, `<MenuFooter>`, `<MenuSeparator />` и любые другие.
 *
 * В таких случаях поиск необходимо контролировать дополнительно.
 * */
export const ExampleExtendedItems: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<string[]>();

  return (
    <TokenInput
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
      getItems={async (q: string) =>
        [
          <MenuHeader key="ext-header">MenuHeader</MenuHeader>,
          'Красный',
          'Синий',
          <MenuSeparator key="ext-sep" />,
          'Жёлтый',
          'Зелёный',
          <MenuFooter key="ext-footer">MenuFooter</MenuFooter>,
        ].filter((i) => (typeof i === 'string' ? i.toLowerCase().includes(q.toLowerCase()) : q === ''))
      }
    />
  );
};
ExampleExtendedItems.storyName = 'Шапка, разделитель и футер в списке';

/** Проп `isTokenValid` задаёт функцию, которая проверяет, можно ли сделать токен из введённого текста. Если текст не проходит проверку, токен не создаётся — поле мигает, текст остаётся.
 * На выбор из справочника проверка не производится. Функция должна быть без побочных эффектов.
 * Значение, возвращённое из `onUnexpectedInput`, проверяется по результату `isTokenValid`.
 * Сообщение об ошибке на поле — в разделе [Валидация](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_input-data-tokeninput-tokeninput--docs#%D0%B2%D0%B0%D0%BB%D0%B8%D0%B4%D0%B0%D1%86%D0%B8%D1%8F). */
export const ExampleIsTokenValid: Story = () => {
  const [selectedItems, setSelectedItems] = React.useState<string[]>([
    '+7 950 000-00-01',
    '+7 950 000-00-02',
    '+380 000 000-00-03',
  ]);
  const phoneNumbers = [
    '+7 950 000-00-01',
    '+7 950 000-00-02',
    '+380 000 000-00-03',
    '+375 000 000-00-04',
    '+49 800 000-0002',
    '+775 000 000-00-04',
  ];

  return (
    <TokenInput
      type={TokenInputType.Combined}
      placeholder="Введите номер телефона"
      delimiters={[',', ';']}
      getItems={async (query) => phoneNumbers.filter((item) => item.includes(query))}
      selectedItems={selectedItems}
      onValueChange={setSelectedItems}
      isTokenValid={(value) => value.trim().startsWith('+')}
    />
  );
};
ExampleIsTokenValid.storyName = 'Проверка перед добавлением токена';

/** Функция `debounce` из lodash некорректно работает с `async/promise`, поэтому лучше использовать кастомную функцию, как в примере ниже. */
export const ExampleFuncDebounceAsync: Story = () => {
  const [value, setValue] = React.useState<string[]>([]);

  function debounceAsync<T extends (...args: string[]) => Promise<string[]>>(callback: T, wait: number): T {
    let timeoutId: NodeJS.Timeout | null = null;

    return ((...args: string[]) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      return new Promise((resolve) => {
        const timeoutPromise = new Promise((resolve) => {
          timeoutId = setTimeout(resolve, wait);
        });
        timeoutPromise.then(async () => {
          resolve(await callback(...args));
        });
      });
    }) as T;
  }

  const items = ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Голубой', 'Синий', 'Фиолетовый'];

  const getItems = async (query: string): Promise<string[]> => {
    console.log('query: ', query);
    return items.filter((item) => item.includes(query));
  };

  return (
    <TokenInput
      style={{ width: '300px' }}
      type={TokenInputType.Combined}
      selectedItems={value}
      onValueChange={setValue}
      getItems={debounceAsync(getItems, 300)}
      placeholder="Выберите или введите значение"
    />
  );
};
ExampleFuncDebounceAsync.storyName = 'Кастомизация debounce-функции getItems()';
