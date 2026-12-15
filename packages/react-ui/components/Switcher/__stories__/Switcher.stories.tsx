import { IconCheckARegular16 } from '@skbkontur/icons/IconCheckARegular16';
import React from 'react';

import type { CommonProps } from '../../../internal/CommonWrapper/types.js';
import type { Theme } from '../../../lib/theming/Theme.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../../lib/theming/ThemeFactory.js';
import { LIGHT_THEME_6_5, LIGHT_THEME_6_8 } from '../../../lib/theming/themes/LightTheme.js';
import type { SizeProp } from '../../../lib/types/props.js';
import type { Story } from '../../../typings/stories.js';
import { Button } from '../../Button/index.js';
import type { ButtonProps } from '../../Button/index.js';
import { Gapped } from '../../Gapped/index.js';
import { Hint } from '../../Hint/index.js';
import { Select } from '../../Select/index.js';
import { Tooltip } from '../../Tooltip/index.js';
import type { SwitcherItems, SwitcherProps } from '../Switcher.js';
import { Switcher } from '../Switcher.js';

interface ComponentState {
  value: string;
}

class Component extends React.Component<SwitcherProps, ComponentState> {
  constructor(props: SwitcherProps) {
    super(props);
    this.state = {
      value: props.value || '',
    };
  }

  public render() {
    const { value, ...rest } = this.props;
    return (
      <Switcher value={this.state.value} onValueChange={this.handleChange} caption={'Label for Switcher'} {...rest} />
    );
  }

  private handleChange = (value: string) => {
    this.setState({ value });
  };
}

export default {
  title: 'Switcher',
  component: Switcher,
};

export const Horizontal: Story = () => {
  return <Component items={['One', 'Two', 'Three']} />;
};
Horizontal.storyName = 'horizontal';

export const Errored: Story = () => {
  return <Component error items={['One', 'Two', 'Three']} />;
};
Errored.storyName = 'errored';

export const WithWarning: Story = () => {
  return <Component warning items={['One', 'Two', 'Three']} />;
};
WithWarning.storyName = 'With Warning';

export const Disabled: Story = () => {
  return (
    <Gapped vertical>
      <Switcher disabled value={'One'} caption={'Label for Switcher'} items={['One', 'Two', 'Three']} />
      <Switcher disabled value={'Two'} caption={'Label for Switcher'} items={['One', 'Two', 'Three']} />
      <Switcher disabled value={'Three'} caption={'Label for Switcher'} items={['One', 'Two', 'Three']} />
    </Gapped>
  );
};
Disabled.storyName = 'disabled';

export const WithDisabledItem: Story = () => {
  return <Switcher items={['One', { label: 'Two', value: 'Two', buttonProps: { disabled: true } }, 'Three']} />;
};
WithDisabledItem.storyName = 'with disabled item';

export const SizesAndLayouts: Story = () => {
  const items: SwitcherItems[] = [
    { label: 'Text', value: 'text' },
    { label: 'Icon and text', value: 'icon-text', buttonProps: { icon: <IconCheckARegular16 /> } },
    { label: '', value: 'icon', 'aria-label': 'Icon only', buttonProps: { icon: <IconCheckARegular16 /> } },
  ];

  return (
    <Gapped vertical>
      <Component size="small" value="text" items={items} />
      <Component size="medium" value="icon-text" items={items} />
      <Component size="large" value="icon" items={items} />
    </Gapped>
  );
};
SizesAndLayouts.storyName = 'sizes and item layouts';

const items: SwitcherItems[] = [
  {
    label: 'One',
    value: '111',
    buttonProps: {
      'data-tid': '1-1-1',
    },
  },
  {
    label: 'Two',
    value: '222',
    buttonProps: {
      'data-tid': '2-2-2',
      disabled: true,
    },
  },
  {
    label: 'Three',
    value: '333',
    buttonProps: {
      'data-tid': '3-3-3',
    },
  },
  {
    label: 'four',
    value: '444',
    buttonProps: {
      disabled: true,
    },
  },
];

const renderItem = (label: string, value: string, buttonProps: ButtonProps, renderDefault: () => React.ReactNode) => {
  if (value === '111') {
    return (
      <Hint text="Текст Хинта" opened manual>
        {renderDefault()}
      </Hint>
    );
  }
  if (value === '333') {
    return (
      <Tooltip pos="bottom center" trigger="opened" render={() => '⚠️ Лучше не трогай...'}>
        {renderDefault()}
      </Tooltip>
    );
  }
  return renderDefault();
};

export const WithCustomRenderItems: Story = () => {
  return (
    <div style={{ padding: '65px 20px' }}>
      <Component items={items} renderItem={renderItem} />
    </div>
  );
};
WithCustomRenderItems.storyName = 'with custom render item';

export const CompareWithButton: Story = () => {
  const [value, setValue] = React.useState<string>();
  const [view, setView] = React.useState<'switcher' | 'button'>('switcher');
  const [size, setSize] = React.useState<SizeProp>('small');
  return (
    <div>
      <ThemeContext.Provider
        value={ThemeFactory.create({
          borderColorError: 'red',
        })}
      >
        {view === 'button' && (
          <Gapped vertical gap={5}>
            <Button width="148px" size={size}>
              Button
            </Button>
            <Button error width="148px" size={size}>
              Button
            </Button>
          </Gapped>
        )}
        {view === 'switcher' && (
          <Gapped vertical gap={5}>
            <Switcher
              value={value}
              onValueChange={setValue}
              size={size}
              style={{ display: 'inline-block' }}
              items={['1', '2', '3'].map((i) => ({ label: i, value: i, buttonProps: { width: 50, autoFocus: true } }))}
            />
            <Switcher
              error
              value={value}
              onValueChange={setValue}
              size={size}
              style={{ display: 'inline-block' }}
              items={['1', '2', '3'].map((i) => ({ label: i, value: i, buttonProps: { width: 50, autoFocus: true } }))}
            />
          </Gapped>
        )}
      </ThemeContext.Provider>
      <br />
      <br />
      <Switcher
        style={{ display: 'inline-block' }}
        items={['switcher', 'button']}
        value={view}
        onValueChange={setView as any}
      />
      <br />
      <br />
      <Select items={['small', 'medium', 'large'] as SizeProp[]} value={size} onValueChange={setSize} />
    </div>
  );
};
CompareWithButton.parameters = {
  creevey: { skip: true },
};

interface LabelledSwitcherExampleProps extends CommonProps {
  label?: string;
}

function LabelledSwitcherExample({ label, children }: LabelledSwitcherExampleProps): React.ReactElement {
  return (
    <div>
      <div style={{ color: '#AAAAAA' }}>{label}</div>
      {children}
    </div>
  );
}

export const WithCustomWidth: Story = () => {
  const items: SwitcherItems[] = ['One', 'Two', 'Three'];
  const itemsWithProps: SwitcherItems[] = [
    {
      label: '100px',
      value: '1',
      buttonProps: {
        width: 100,
      },
    },
    {
      label: '200px',
      value: '2',
      buttonProps: {
        width: 200,
      },
    },
    {
      label: 'Should stretch',
      value: '3',
    },
  ];

  return (
    <Gapped vertical gap={16}>
      <LabelledSwitcherExample label="width=500px">
        <Switcher items={items} width={'500px'} />
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=500px + caption">
        <Switcher caption="Надпись учитывается в ширине" items={items} width={'500px'} />
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=50%">
        <div style={{ width: '300px', backgroundColor: 'lightgreen', padding: '8px' }}>
          <Switcher items={items} width={'50%'} />
        </div>
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=100%">
        <div style={{ width: '300px', backgroundColor: 'lightgreen', padding: '8px' }}>
          <Switcher items={items} width={'100%'} />
        </div>
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=150px">
        <Switcher items={items} width={'150px'} />
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=150px + caption">
        <Switcher caption="Этой надписи будет плохо" items={items} width={'150px'} />
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=800px + buttonProps:{width}">
        <Switcher items={itemsWithProps} width={'800px'} />
      </LabelledSwitcherExample>

      <LabelledSwitcherExample label="width=800px + buttonProps:{width} + caption">
        <Switcher caption="Название" items={itemsWithProps} width={'800px'} />
      </LabelledSwitcherExample>
    </Gapped>
  );
};
WithCustomWidth.storyName = 'with custom width';

export const WithCustomWidthAndRenderItem: Story = () => {
  return (
    <div style={{ padding: '65px 20px' }}>
      <Component items={items} renderItem={renderItem} width={'500px'} />
    </div>
  );
};
WithCustomWidthAndRenderItem.storyName = 'with custom width and renderItem';

export const WithOverflow: Story = () => {
  return (
    <Component items={['День', 'Месяц', 'Год', 'Пятилетка', 'Десятилетие', 'Столетие']} value="День" width="320px" />
  );
};
WithOverflow.storyName = 'with overflow';

export const ScrollbarLayouts: Story = () => {
  const [containerWidth, setContainerWidth] = React.useState(400);
  const layouts: Array<{ name: string; props: Partial<SwitcherProps> }> = [
    { name: 'natural', props: {} },
    { name: 'narrow', props: { width: 180 } },
    { name: 'wide', props: { width: 700 } },
    { name: 'percentage', props: { width: '50%' } },
    { name: 'caption', props: { width: 240, caption: 'Caption' } },
    { name: 'error', props: { width: 180, error: true } },
    { name: 'warning', props: { width: 180, warning: true } },
    { name: 'disabled', props: { width: 180, disabled: true } },
  ];

  return (
    <>
      <label>
        Container width
        <input
          type="range"
          min={150}
          max={800}
          value={containerWidth}
          onChange={(event) => setContainerWidth(Number(event.target.value))}
        />
      </label>
      <Gapped vertical gap={16}>
        {(['small', 'medium', 'large'] as const).map((size) => (
          <Gapped key={size} vertical gap={8}>
            {layouts.map(({ name, props }) => (
              <div key={name} data-tid={`SwitcherScrollbarCase_${size}_${name}`} style={{ width: containerWidth }}>
                <div>{`${size}: ${name}`}</div>
                <Component
                  caption=""
                  size={size}
                  items={['Day', 'Month', 'Year', 'Five years', 'Decade', 'Century']}
                  value="Day"
                  {...props}
                />
              </div>
            ))}
          </Gapped>
        ))}
      </Gapped>
    </>
  );
};
ScrollbarLayouts.storyName = 'scrollbar layouts';

const overflowItems: SwitcherItems[] = ['День', 'Месяц', 'Год', 'Пятилетка', 'Десятилетие', 'Столетие'];

interface ThemedSwitcherProps {
  theme: Theme;
  width?: React.CSSProperties['width'];
}

function ThemedSwitcher({ theme, width }: ThemedSwitcherProps): React.ReactElement {
  const [value, setValue] = React.useState('День');

  return (
    <ThemeContext.Provider value={theme}>
      <Switcher items={overflowItems} value={value} onValueChange={setValue} width={width} />
    </ThemeContext.Provider>
  );
}

export const CompareThemesAndContainerWidth: Story = () => {
  const containers = [
    { label: 'контейнер шире контента — 700px', width: 700 },
    { label: 'контейнер уже контента — 280px', width: 280 },
  ];
  const themes = [
    { label: 'тема 6.5 — старый свитчер', theme: LIGHT_THEME_6_5 },
    { label: 'тема 6.8 — новый свитчер', theme: LIGHT_THEME_6_8 },
  ];
  const widths = [
    { label: 'без width', width: undefined },
    { label: 'width="100%"', width: '100%' as const },
  ];

  return (
    <Gapped vertical gap={32}>
      {containers.map(({ label: containerLabel, width: containerWidth }) => (
        <div key={containerLabel}>
          <div style={{ marginBottom: 12, fontWeight: 'bold' }}>{containerLabel}</div>
          <Gapped vertical gap={16}>
            {widths.map(({ label: widthLabel, width }) =>
              themes.map(({ label: themeLabel, theme }) => (
                <div key={`${widthLabel}-${themeLabel}`}>
                  <div style={{ marginBottom: 4, color: '#858585' }}>
                    {themeLabel}, {widthLabel}
                  </div>
                  <div style={{ width: containerWidth, padding: 8, outline: '1px dashed #ff8c00' }}>
                    <ThemedSwitcher theme={theme} width={width} />
                  </div>
                </div>
              )),
            )}
          </Gapped>
        </div>
      ))}
    </Gapped>
  );
};
CompareThemesAndContainerWidth.storyName = 'compare themes and container width';
CompareThemesAndContainerWidth.parameters = {
  creevey: { skip: true },
};
