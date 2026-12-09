import { Button } from '@skbkontur/react-ui/components/Button/Button';
import { Checkbox } from '@skbkontur/react-ui/components/Checkbox/Checkbox';
import type { SizeProp } from '@skbkontur/react-ui/lib/types/props';
import type { Meta, StoryFn } from '@storybook/react';
import React, { useRef, useState } from 'react';

import { tooltip, ValidationContainer, ValidationWrapper } from '../index.js';
import type { TooltipPosition, ValidationInfo } from '../index.js';
import { STANDARD_TOOLTIP_POSITIONS } from '../src/utils/tooltipPositions.js';
import type { Nullable } from '../typings/Types.js';

const meta: Meta = {
  title: 'Checkbox',
};

export default meta;

export const Required = () => {
  const refContainer = useRef<ValidationContainer>(null);
  const [checked, setChecked] = useState<boolean>(false);

  const validateSex = (): Nullable<ValidationInfo> => {
    if (!checked) {
      return { message: 'Поле обязательно', type: 'submit' };
    }
    return null;
  };

  return (
    <div style={{ padding: 20, width: 250, height: 80 }}>
      <ValidationContainer ref={refContainer}>
        <ValidationWrapper validationInfo={validateSex()}>
          <Checkbox data-tid="checkbox" checked={checked ? checked : false} onValueChange={setChecked}>
            Checkbox
          </Checkbox>
        </ValidationWrapper>
        <div style={{ padding: '20px 0' }}>
          <Button data-tid="button" onClick={() => refContainer.current?.validate()}>
            Check
          </Button>
        </div>
      </ValidationContainer>
    </div>
  );
};

interface CheckboxGroupProps {
  value: string[];
  onValueChange: (value: string[]) => void;
  error?: boolean;
  warning?: boolean;
  size: SizeProp;
  onBlur?: React.FocusEventHandler<HTMLDivElement>;
}

/** Задаёт общий якорь для валидации и вызывает onBlur только при выходе фокуса из всей группы. */
const CheckboxGroup = React.forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  { value, onValueChange, error, warning, size, onBlur },
  ref,
) {
  return (
    <div
      ref={ref}
      data-tid="checkbox-group"
      tabIndex={-1}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onBlur?.(event);
        }
      }}
      style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12, width: 220 }}
    >
      {(
        [
          ['Курьером по указанному адресу в удобное время', undefined],
          ['Самовывоз', 'Заказ можно забрать бесплатно'],
          ['Почтовая доставка по указанному адресу', 'Срок доставки зависит от региона'],
        ] as const
      ).map(([item, comment]) => (
        <Checkbox
          key={item}
          size={size}
          checked={value.includes(item)}
          error={error}
          warning={warning}
          comment={comment}
          onValueChange={(checked) =>
            onValueChange(checked ? [...value, item] : value.filter((value) => value !== item))
          }
        >
          {item}
        </Checkbox>
      ))}
    </div>
  );
});

/** Проверяет валидацию группы чекбоксов с общим тултипом. */
export const TooltipWithCheckboxGroup: StoryFn<{ position: TooltipPosition; size: SizeProp }> = ({
  position,
  size,
}) => {
  const refContainer = useRef<ValidationContainer>(null);
  const [value, setValue] = useState<string[]>([]);

  return (
    <div style={{ padding: '84px 40px 60px', width: 700 }}>
      <div style={{ marginLeft: 240 }}>
        <ValidationContainer ref={refContainer}>
          <div style={{ marginBottom: 12 }}>Способ доставки</div>
          <ValidationWrapper
            validationInfo={
              value.length === 0
                ? {
                    message: (
                      <>
                        Выберите способ доставки
                        <br />
                        Выберите хотя бы один вариант
                      </>
                    ),
                    type: 'submit',
                  }
                : null
            }
            renderMessage={tooltip(position)}
          >
            <CheckboxGroup value={value} onValueChange={setValue} size={size} />
          </ValidationWrapper>
          <div style={{ paddingTop: 84 }}>
            <Button data-tid="button" onClick={() => refContainer.current?.validate()}>
              Проверить
            </Button>
          </div>
        </ValidationContainer>
      </div>
    </div>
  );
};

TooltipWithCheckboxGroup.args = { position: 'right top', size: 'small' };
TooltipWithCheckboxGroup.argTypes = {
  position: { name: 'Положение тултипа', control: 'select', options: STANDARD_TOOLTIP_POSITIONS },
  size: { name: 'Размер', control: 'select', options: ['small', 'medium', 'large'] },
};

/** Позволяет сравнить положения тултипа у одиночного чекбокса с многострочной подписью. */
export const TooltipWithSingleCheckbox: StoryFn<{ position: TooltipPosition; size: SizeProp }> = ({
  position,
  size,
}) => {
  const refContainer = useRef<ValidationContainer>(null);
  const [checked, setChecked] = useState(false);

  return (
    <div style={{ padding: '84px 40px 60px', width: 700 }}>
      <div data-tid="single-checkbox" style={{ marginLeft: 240, width: 220 }}>
        <ValidationContainer ref={refContainer}>
          <ValidationWrapper
            validationInfo={
              checked
                ? null
                : {
                    message: (
                      <>
                        Подтвердите согласие
                        <br />
                        Это обязательное поле
                      </>
                    ),
                    type: 'submit',
                  }
            }
            renderMessage={tooltip(position)}
          >
            <Checkbox checked={checked} onValueChange={setChecked} size={size}>
              Я принимаю условия пользовательского соглашения
            </Checkbox>
          </ValidationWrapper>
          <div style={{ paddingTop: 84 }}>
            <Button data-tid="button" onClick={() => refContainer.current?.validate()}>
              Проверить
            </Button>
          </div>
        </ValidationContainer>
      </div>
    </div>
  );
};

TooltipWithSingleCheckbox.args = { position: 'right top', size: 'small' };
TooltipWithSingleCheckbox.argTypes = TooltipWithCheckboxGroup.argTypes;
