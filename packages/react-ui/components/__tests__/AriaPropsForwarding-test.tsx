import { render, screen } from '@testing-library/react';
import React from 'react';
import { vi } from 'vitest';

import * as ReactUI from '../../index.js';
import { PopupMenu } from '../../internal/PopupMenu/PopupMenu.js';
import { reactUIFeatureFlagsDefault } from '../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import { isValidElementType } from '../../lib/react-is.js';
import { ButtonDataTids } from '../Button/Button.js';
import { DatePickerDataTids } from '../DatePicker/DatePicker.js';
import { FileUploaderDataTids } from '../FileUploader/FileUploader.js';
import { LinkDataTids } from '../Link/Link.js';
import { MenuItem } from '../MenuItem/index.js';
import { PasswordInputDataTids } from '../PasswordInput/PasswordInput.js';
import { Radio } from '../Radio/index.js';
import { TokenInputType } from '../TokenInput/TokenInput.js';

const getInputRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'textbox');
const getTriggerRole = () => (reactUIFeatureFlagsDefault.enableDropdownsA11y ? 'combobox' : 'button');

const LABEL_ID = 'aria-labelledby-label';
const LABEL_TEXT = 'aria-labelledby description';

const getItems = () => Promise.resolve([{ value: 1, label: 'First' }]);

interface AriaLabelledbyCase {
  displayName: string;
  componentName?: keyof typeof ReactUI;
  component?: React.ElementType;
  props: Record<string, unknown>;
  assertAccessibleName?: boolean;
  getTarget: () => HTMLElement;
}

function runTestCase(testCase: AriaLabelledbyCase): void {
  const Component = testCase.component ?? (testCase.componentName ? ReactUI[testCase.componentName] : undefined);

  if (!isValidElementType(Component)) {
    throw new Error(`Component for "${testCase.displayName}" is not a valid React element type`);
  }
  const { children, ...componentProps } = testCase.props;
  const childrenNode = children as React.ReactNode | undefined;

  render(
    <div>
      {React.createElement(Component, { ...componentProps, 'aria-labelledby': LABEL_ID }, childrenNode)}
      <p id={LABEL_ID}>{LABEL_TEXT}</p>
    </div>,
  );

  const target = testCase.getTarget();
  expect(target).toHaveAttribute('aria-labelledby', LABEL_ID);
  if (testCase.assertAccessibleName !== false) {
    expect(target).toHaveAccessibleName(LABEL_TEXT);
  }
}

const ARIA_LABELLEDBY_CASES: AriaLabelledbyCase[] = [
  {
    displayName: 'Input',
    componentName: 'Input',
    props: {},
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'Autocomplete',
    componentName: 'Autocomplete',
    props: { source: ['one', 'two'], value: 'one', onValueChange: vi.fn() },
    getTarget: () => screen.getByRole(getInputRole()),
  },
  {
    displayName: 'Textarea',
    componentName: 'Textarea',
    props: {},
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'Checkbox',
    componentName: 'Checkbox',
    props: {},
    getTarget: () => screen.getByRole('checkbox'),
  },
  {
    displayName: 'Radio',
    componentName: 'Radio',
    props: { value: 'one' },
    getTarget: () => screen.getByRole('radio'),
  },
  {
    displayName: 'CurrencyInput',
    componentName: 'CurrencyInput',
    props: { onValueChange: vi.fn() },
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'FxInput',
    componentName: 'FxInput',
    props: { onValueChange: vi.fn() },
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'Toggle',
    componentName: 'Toggle',
    props: {},
    getTarget: () => screen.getByRole('switch'),
  },
  {
    displayName: 'TokenInput',
    componentName: 'TokenInput',
    props: { getItems, type: TokenInputType.Combined },
    getTarget: () => screen.getByRole(getInputRole()),
  },
  {
    displayName: 'ComboBox',
    componentName: 'ComboBox',
    props: { getItems, autoFocus: true },
    getTarget: () => screen.getByRole(getInputRole()),
  },
  {
    displayName: 'ComboBox (InputLikeText)',
    componentName: 'ComboBox',
    props: { getItems: vi.fn(), disabled: true },
    getTarget: () => screen.getByRole(getInputRole()),
  },
  {
    displayName: 'Select',
    componentName: 'Select',
    props: {},
    getTarget: () => screen.getByRole(getTriggerRole()),
  },
  {
    displayName: 'Dropdown',
    componentName: 'Dropdown',
    props: { caption: 'button', children: <MenuItem>Item</MenuItem> },
    getTarget: () => screen.getByRole('button'),
  },
  {
    displayName: 'Kebab',
    componentName: 'Kebab',
    props: { children: <MenuItem>Item</MenuItem> },
    getTarget: () => screen.getByRole('button'),
  },
  {
    displayName: 'DropdownMenu',
    componentName: 'DropdownMenu',
    props: { caption: <button>test</button>, children: <MenuItem>Item</MenuItem> },
    getTarget: () => screen.getByRole('button'),
  },
  {
    displayName: 'TooltipMenu',
    componentName: 'TooltipMenu',
    props: { caption: <button>test</button> },
    getTarget: () => screen.getByRole('button'),
  },
  {
    displayName: 'PopupMenu',
    component: PopupMenu,
    props: { caption: <button>test</button>, children: <MenuItem>Item</MenuItem> },
    getTarget: () => screen.getByRole('button'),
  },
  {
    displayName: 'RadioGroup',
    componentName: 'RadioGroup',
    props: { children: <Radio value="one" /> },
    getTarget: () => screen.getByRole('radiogroup'),
  },
  {
    displayName: 'SidePage',
    componentName: 'SidePage',
    props: {},
    getTarget: () => screen.getByRole('dialog'),
  },
  {
    displayName: 'TimePicker',
    componentName: 'TimePicker',
    props: {},
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'DatePicker',
    componentName: 'DatePicker',
    props: { onValueChange: vi.fn() },
    getTarget: () => screen.getByTestId(DatePickerDataTids.input),
  },
  {
    displayName: 'DateInput',
    componentName: 'DateInput',
    props: {},
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'Modal',
    componentName: 'Modal',
    props: {},
    getTarget: () => screen.getByRole('dialog'),
  },
  {
    displayName: 'DateRangePicker',
    componentName: 'DateRangePicker',
    props: { children: <div>content</div> },
    getTarget: () => screen.getByRole('group'),
  },
  {
    displayName: 'Tooltip',
    componentName: 'Tooltip',
    props: { trigger: 'opened', role: 'dialog', render: () => 'Tooltip content', children: <button>Anchor</button> },
    getTarget: () => screen.getByRole('dialog'),
  },
  {
    displayName: 'Button',
    componentName: 'Button',
    props: {},
    getTarget: () => screen.getByTestId(ButtonDataTids.rootElement),
  },
  {
    displayName: 'Link',
    componentName: 'Link',
    props: { href: '#test' },
    getTarget: () => screen.getByTestId(LinkDataTids.root),
  },
  {
    displayName: 'FileUploader',
    componentName: 'FileUploader',
    props: {},
    getTarget: () => screen.getByTestId(FileUploaderDataTids.input),
  },
  {
    displayName: 'MaskedInput',
    componentName: 'MaskedInput',
    props: { mask: '99:99' },
    getTarget: () => screen.getByRole('textbox'),
  },
  {
    displayName: 'PasswordInput',
    componentName: 'PasswordInput',
    props: {},
    getTarget: () => screen.getByTestId(PasswordInputDataTids.root).querySelector('input') as HTMLElement,
  },
];

describe('aria-labelledby forwarding', () => {
  it.each(ARIA_LABELLEDBY_CASES)('$displayName', (testCase) => {
    runTestCase(testCase);
  });
});
