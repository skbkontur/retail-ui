import { IconArrowARightRegular20 } from '@skbkontur/icons/IconArrowARightRegular20';
import { IconArrowARightRegular24 } from '@skbkontur/icons/IconArrowARightRegular24';
import { IconMinusCircleRegular16 } from '@skbkontur/icons/IconMinusCircleRegular16';
import { IconPlusRegular16 } from '@skbkontur/icons/IconPlusRegular16';
import { IconPlusRegular20 } from '@skbkontur/icons/IconPlusRegular20';
import { IconTrashCanRegular20 } from '@skbkontur/icons/IconTrashCanRegular20';
import { Button, Gapped } from '@skbkontur/react-ui';
import React from 'react';

import type { Meta, Story } from '../../../typings/stories.js';

const meta: Meta = {
  title: 'Button/Button',
  component: Button,
  parameters: { creevey: { skip: true } },
};

export default meta;

export const ExampleBasic: Story = () => {
  return <Button>Кнопка</Button>;
};
ExampleBasic.storyName = 'Базовый пример';

/** Проп `use` задаёт стиль кнопки. Список доступных:
 * - outline — кнопка второстепенного действия с обводкой, но без заливки
 * - fill — кнопка второстепенного действия с заливкой, но без обводки
 * - text — кнопка второстепенного действия без заливки и обводки
 * - accent — кнопка основного действия
 * - danger — кнопка деструктивного действия
 * - success — кнопка позитивного действия
 * - pay — кнопка, связанная с оплатой
 *
 * ⚠️ Deprecated-стили, будут удалены в следующих мажорных версиях:
 * - use="primary" → use="accent"
 * - use="backless" → use="outline"
 * - use="link" → &lt;Link component="button"&gt;
 * - use="default" → use="outline" для границ или use="fill" для фона
 * */
export const ExampleStyles: Story = () => {
  return (
    <Gapped>
      <Button use="outline">Outline</Button>
      <div style={{ background: 'var(--k-color-surface-low)', padding: 8 }}>
        <Button use="fill">Fill</Button>
      </div>
      <Button use="text">Text</Button>
      <Button use="accent">Accent</Button>
      <Button use="danger">Danger</Button>
      <Button use="success">Success</Button>
      <Button use="pay">Pay</Button>
    </Gapped>
  );
};
ExampleStyles.storyName = 'Стиль';

/** Проп `size` задаёт размер. По умолчанию: `'small'`. */
export const ExampleSize: Story = () => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'end',
        gap: '10px',
      }}
    >
      <Button size="small">Small</Button>
      <Button size="medium">Medium</Button>
      <Button size="large">Large</Button>
    </div>
  );
};
ExampleSize.storyName = 'Размер';

/** Пропом `width` можно задать свою ширину кнопки. Может принимать как абсолютные значения — например, 150, так и относительные — например, 50%. */
export const ExampleWidth: Story = () => {
  return <Button width={150}>Закрыть</Button>;
};
ExampleWidth.storyName = 'Ширина';

/** Проп `align` задаёт выравнивание текста внутри кнопки. */
export const ExampleAlign: Story = () => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'end',
        gap: '10px',
      }}
    >
      <Button width={150} align="left">
        Left
      </Button>
      <Button width={150} align="center">
        Center
      </Button>
      <Button width={150} align="right">
        Right
      </Button>
    </div>
  );
};
ExampleAlign.storyName = 'Выравнивание текста';

/** В кнопку можно передать иконку.
 * Иконка может находиться слева от текста кнопки — проп `icon`, справа — проп `rightIcon`, в обоих позициях одновременно.
 * Если не передавать текст кнопки, будет отображаться кнопка-иконка. Для кнопки-иконки есть рекомендации по соблюдению доступности, изучите раздел <a href="#доступность" target="-_self"> Доступность </a>.
 *
 * Под разный размер кнопок используйте подходящие начертания и размер иконок:
 * - Small — Regular 16
 * - Medium — Regular 20
 * - Large — Regular 24
 */
export const ExampleIcon: Story = () => {
  return (
    <Gapped gap={5}>
      <Button icon={<IconPlusRegular16 />}></Button>
      <Button icon={<IconPlusRegular16 />}>Создать</Button>
      <Button size="medium" icon={<IconPlusRegular20 />} rightIcon={<IconArrowARightRegular20 />}>
        Создать
      </Button>
      <Button size="large" rightIcon={<IconArrowARightRegular24 />}>
        Создать
      </Button>
    </Gapped>
  );
};
ExampleIcon.storyName = 'Иконки в кнопке';

/** Проп `arrow` создаёт кнопку со стрелкой. Рекомендуется использовать для пошаговых мастеров.
 * При указании `arrow` без значения будет добавлена кнопка со стрелкой вправо, для кнопки со стрелкой влево укажите значение `arrow="left"`.
 * При изменении ширины кнопки стрелка будет оставаться прикреплена к внешнему краю кнопки, а не к тексту, как это происходит при добавлении отдельной иконки.
 */
export const ExampleArrow: Story = () => {
  return (
    <Gapped gap={10}>
      <Button arrow="left" size="medium">
        Назад
      </Button>
      <Button arrow size="medium">
        Далее
      </Button>
      <Button arrow="left" width={150}>
        Назад
      </Button>
      <Button arrow width={150}>
        Далее
      </Button>
    </Gapped>
  );
};
ExampleArrow.storyName = 'Кнопки-стрелки';

/** Проп `loading` переводит кнопку в состояние загрузки.
 * Кнопка на время загрузки отключается.
 *
 * Если в кнопке есть иконка, на время загрузки иконка заменяется на спиннер, если иконки нет — весь контент кнопки заменяется на спиннер. Когда иконки две — заменяется только левая. */
export const ExampleLoading: Story = () => {
  const [loading, setLoading] = React.useState(false);

  const delay = (time: number) => (args?: unknown) => new Promise((resolve) => setTimeout(resolve, time, args));

  const handleLoadingStart = () => {
    delay(2000)().then(() => {
      setLoading(false);
    });
  };

  const handleClick = () => {
    setLoading(true);
    handleLoadingStart();
  };

  return (
    <Gapped>
      <Button width={150} onClick={handleClick} loading={loading}>
        Удалить
      </Button>
      <Button icon={<IconMinusCircleRegular16 />} width={150} onClick={handleClick} loading={loading}>
        Удалить
      </Button>
      <Button rightIcon={<IconMinusCircleRegular16 />} width={150} onClick={handleClick} loading={loading}>
        Удалить
      </Button>
      <Button
        icon={<IconMinusCircleRegular16 />}
        rightIcon={<IconMinusCircleRegular16 />}
        width={150}
        onClick={handleClick}
        loading={loading}
      >
        Удалить
      </Button>
    </Gapped>
  );
};
ExampleLoading.storyName = 'Состояние загрузки';

/** Проп `disabled` блокирует кнопку. Кнопка меняет цвет на серый и становится недоступна для нажатия. */
export const ExampleDisabled: Story = () => {
  return <Button disabled>Кнопка</Button>;
};
ExampleDisabled.storyName = 'Состояние блокировки';

/** Кнопка может рендерить ссылку в качестве корневого элемента.
 * Переопределить корневой элемент можно c помощью пропа `component`. Кнопка принимает все пропсы переданного компонента. */
export const ExampleLink: Story = () => {
  return (
    <Button component="a" href="https://kontur.ru" target="_blank">
      Ссылка, но выглядит как кнопка
    </Button>
  );
};
ExampleLink.storyName = 'Кнопка-ссылка';

/**  Проп `theme` позволяет кастомизировать кнопку через свойства темы. Заданные переменные будут объединены с темой из `<ThemeContext>`.
 *
 * Общие переменные темы и переменные для кнопки (с префиксом `btn`) смотрите на странице [ThemePlayground](https://tech.skbkontur.ru/kontur-ui/?path=/docs/react-ui_information-themeplayground--docs) . */
export const ExampleTheme: Story = () => {
  return (
    <Gapped>
      <Button
        use="accent"
        theme={{
          btnPrimaryBg: '#26AD50',
          btnPrimaryBorderColor: '#26AD50',
          btnPrimaryHoverBg: '#23A14A',
          btnPrimaryHoverBorderColor: '#23A14A',
          btnPrimaryActiveBg: '#209644',
          btnPrimaryActiveBorderColor: '#209644',
        }}
      >
        Открыть
      </Button>
      <Button
        use="accent"
        theme={{
          btnPrimaryBg: '#00B59A',
          btnPrimaryBorderColor: '#00B59A',
          btnPrimaryHoverBg: '#00A58D',
          btnPrimaryHoverBorderColor: '#00A58D',
          btnPrimaryActiveBg: '#00957F',
          btnPrimaryActiveBorderColor: '#00957F',
        }}
      >
        Открыть
      </Button>
      <Button
        use="accent"
        theme={{
          btnPrimaryBg: '#2291FF',
          btnPrimaryBorderColor: '#2291FF',
          btnPrimaryHoverBg: '#1F87EF',
          btnPrimaryHoverBorderColor: '#1F87EF',
          btnPrimaryActiveBg: '#1C7EDF',
          btnPrimaryActiveBorderColor: '#1C7EDF',
        }}
      >
        Открыть
      </Button>
      <Button
        use="accent"
        theme={{
          btnPrimaryBg: '#366AF3',
          btnPrimaryBorderColor: '#366AF3',
          btnPrimaryHoverBg: '#3365E8',
          btnPrimaryHoverBorderColor: '#3365E8',
          btnPrimaryActiveBg: '#3060DC',
          btnPrimaryActiveBorderColor: '#3060DC',
        }}
      >
        Открыть
      </Button>
      <Button
        use="accent"
        theme={{
          btnPrimaryBg: '#B750D1',
          btnPrimaryBorderColor: '#B750D1',
          btnPrimaryHoverBg: '#AA49C3',
          btnPrimaryHoverBorderColor: '##AA49C3',
          btnPrimaryActiveBg: '#9E43B5',
          btnPrimaryActiveBorderColor: '#9E43B5',
        }}
      >
        Открыть
      </Button>
    </Gapped>
  );
};
ExampleTheme.storyName = 'Кастомизация: брендовая кнопка через переменные темы';

export const ExampleHoverColor: Story = () => {
  return (
    <Button
      use="text"
      size="medium"
      icon={<IconTrashCanRegular20 />}
      theme={{ btnTextHoverBg: '#ED3F3F', btnTextActiveBg: '#DD3333', btnTextHoverTextColor: '#FFF' }}
    >
      Удалить
    </Button>
  );
};
ExampleHoverColor.storyName = 'Кастомизация: смена цвета при наведении';
