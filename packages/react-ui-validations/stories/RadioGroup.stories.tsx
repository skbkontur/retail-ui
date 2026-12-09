import { Button } from '@skbkontur/react-ui/components/Button/Button';
import { Gapped } from '@skbkontur/react-ui/components/Gapped/Gapped';
import { Radio } from '@skbkontur/react-ui/components/Radio/Radio';
import { RadioGroup } from '@skbkontur/react-ui/components/RadioGroup/RadioGroup';
import type { SizeProp } from '@skbkontur/react-ui/lib/types/props';
import type { Meta, StoryFn } from '@storybook/react';
import React, { useRef, useState } from 'react';

import { ValidationContainer, ValidationWrapper, tooltip } from '../index.js';
import type { TooltipPosition, ValidationInfo } from '../index.js';
import { isNullable } from '../src/utils/isNullable/isNullable.js';
import { STANDARD_TOOLTIP_POSITIONS } from '../src/utils/tooltipPositions.js';
import type { Nullable } from '../typings/Types.js';

const meta: Meta = {
  title: 'RadioGroup',
};

export default meta;

type Sex = 'male' | 'female';

interface RadioGroupStoryState {
  sex: Nullable<Sex>;
}

export const RadioGroupWithItemsProp = () => {
  const refContainer = useRef<ValidationContainer>(null);
  const [sex, setSex] = useState<Nullable<Sex>>(null);

  const validateSex = (): Nullable<ValidationInfo> => {
    if (isNullable(sex)) {
      return { message: 'Должно быть не пусто', type: 'submit' };
    }
    return null;
  };

  return (
    <div style={{ padding: 20, width: 300, height: 250 }}>
      <ValidationContainer ref={refContainer}>
        <ValidationWrapper validationInfo={validateSex()}>
          <RadioGroup<RadioGroupStoryState['sex']>
            value={sex}
            items={['male', 'female'] as Sex[]}
            renderItem={(x) => <span>{x}</span>}
            onValueChange={setSex}
          />
        </ValidationWrapper>
        <div style={{ padding: '100px 0' }}>
          <Button data-tid="button" onClick={() => refContainer.current?.validate()}>
            Check
          </Button>
        </div>
      </ValidationContainer>
    </div>
  );
};

export const RadioGroupWithChildrenRadio = () => {
  const refContainer = useRef<ValidationContainer>(null);
  const [sex, setSex] = useState<Nullable<Sex>>(null);

  const validateSex = (): Nullable<ValidationInfo> => {
    if (isNullable(sex)) {
      return { message: 'Должно быть не пусто', type: 'submit' };
    }
    return null;
  };

  return (
    <div style={{ padding: 20, width: 300, height: 250 }}>
      <ValidationContainer ref={refContainer}>
        <ValidationWrapper validationInfo={validateSex()}>
          <RadioGroup<RadioGroupStoryState['sex']> value={sex} onValueChange={setSex}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Radio value={'male'}>male</Radio>
              <Radio value={'female'}>female</Radio>
            </div>
          </RadioGroup>
        </ValidationWrapper>
        <div style={{ padding: '100px 0' }}>
          <Button data-tid="button" onClick={() => refContainer.current?.validate()}>
            Check
          </Button>
        </div>
      </ValidationContainer>
    </div>
  );
};

/** Позволяет сравнить положения тултипа у радиогруппы с многострочными подписями. */
export const TooltipWithMultilineCaption: StoryFn<{ position: TooltipPosition; size: SizeProp }> = ({
  position,
  size,
}) => {
  const refContainer = useRef<ValidationContainer>(null);
  const [value, setValue] = useState<string | null>(null);

  return (
    <div style={{ padding: '84px 40px 60px', width: 700 }}>
      <div style={{ marginLeft: 240 }}>
        <ValidationContainer ref={refContainer}>
          <ValidationWrapper
            validationInfo={
              value === null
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
            <RadioGroup data-tid="tooltip-radio-group" value={value} onValueChange={setValue} width={200}>
              <Gapped vertical gap={10}>
                <Radio value="courier" size={size}>
                  Курьерская доставка по указанному адресу в удобное время
                </Radio>
                <Radio value="pickup" size={size}>
                  Самовывоз
                </Radio>
                <Radio value="post" size={size} comment="Срок доставки зависит от региона">
                  Почтовая доставка по указанному адресу в удобное время
                </Radio>
              </Gapped>
            </RadioGroup>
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

TooltipWithMultilineCaption.args = { position: 'right top', size: 'small' };
TooltipWithMultilineCaption.argTypes = {
  position: { name: 'Положение тултипа', control: 'select', options: STANDARD_TOOLTIP_POSITIONS },
  size: { name: 'Размер', control: 'select', options: ['small', 'medium', 'large'] },
};
