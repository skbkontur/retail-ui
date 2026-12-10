import React from 'react';

import { Button } from '../../../components/Button/Button.js';
import { ComboBox } from '../../../components/ComboBox/ComboBox.js';
import { MaskedInput } from '../../../components/MaskedInput/MaskedInput.js';
import { MaskedInputMasks } from '../../../components/MaskedInputV2/MaskedInputV2.phone.js';
import { Modal } from '../../../components/Modal/Modal.js';
import { Select } from '../../../components/Select/Select.js';
import { SidePage } from '../../../components/SidePage/SidePage.js';
import { Tabs } from '../../../components/Tabs/index.js';
import { Textarea } from '../../../components/Textarea/Textarea.js';
import { ReactUIFeatureFlagsContext } from '../../../lib/featureFlagsContext/ReactUIFeatureFlagsContext.js';
import type { Meta, Story } from '../../../typings/stories.js';
import { FeatureFlagToggle } from '../../FeatureFlagToggle.js';

const meta: Meta = {
  title: 'Information/Feature flags',
  parameters: { creevey: { skip: true } },
};

export default meta;

export const SelectAutoScrollToSelectedItem: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState(true);
  const [value, setValue] = React.useState('ten');
  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ selectAutoScrollToSelectedItem: isFlagEnabled }}>
        <Select
          value={value}
          onValueChange={setValue}
          items={['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']}
        />
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};

export const TextareaAutoresizePlaceholder: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState(true);
  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ textareaAutoresizePlaceholder: isFlagEnabled }}>
        <Textarea
          autoResize
          rows={1}
          placeholder="Длинный плейсхолдер, который не помещается в одну строку и должен увеличивать высоту поля при автоматическом ресайзе"
        />
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};

export const ComboBoxMaskedInputLegacyBehavior: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState<boolean>(false);
  const [value, setValue] = React.useState({ value: '', label: '' });

  const getItems = () =>
    Promise.resolve([
      { value: '+7 912 043-98-27', label: '+7 912 043-98-27' },
      { value: '+7 912 999-11-22', label: '+7 912 999-11-22' },
    ]);

  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ maskedInputUseLegacyBehavior: isFlagEnabled }}>
        <ComboBox value={value} width={200} mask="+7 999 999-99-99" getItems={getItems} onValueChange={setValue} />
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};

export const MaskedInputLegacyBehavior: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState<boolean>(false);
  const [value, setValue] = React.useState('');

  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ maskedInputUseLegacyBehavior: isFlagEnabled }}>
        <MaskedInput
          mask={MaskedInputMasks.PhoneRU}
          placeholder="+7"
          alwaysShowMask
          width={200}
          value={value}
          onValueChange={setValue}
        />
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};

export const EnableDropdownsA11y: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState(true);
  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ enableDropdownsA11y: isFlagEnabled }}>
        <Select items={['one', 'two', 'three']} placeholder="Выберите значение" />
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};
EnableDropdownsA11y.storyName = 'enableDropdownsA11y';

export const TabsFocusOnlyActiveTab: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState(true);
  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ tabsFocusOnlyActiveTab: isFlagEnabled }}>
        <Tabs value="first">
          <Tabs.Tab id="first">First</Tabs.Tab>
          <Tabs.Tab id="second">Second</Tabs.Tab>
          <Tabs.Tab id="third">Third</Tabs.Tab>
        </Tabs>
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};
TabsFocusOnlyActiveTab.storyName = 'tabsFocusOnlyActiveTab';

export const ModalAndSidePageReturnFocusOnClose: Story = () => {
  const [isFlagEnabled, setIsFlagEnabled] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isSidePageOpen, setIsSidePageOpen] = React.useState(false);
  return (
    <>
      <FeatureFlagToggle {...{ isFlagEnabled, setIsFlagEnabled }} />
      <ReactUIFeatureFlagsContext.Provider value={{ modalAndSidePageReturnFocusOnClose: isFlagEnabled }}>
        <div>
          <Button onClick={() => setIsModalOpen(true)}>Открыть Modal</Button>
          {isModalOpen && (
            <Modal onClose={() => setIsModalOpen(false)}>
              <Modal.Body>
                <div style={{ padding: 20 }}>Содержимое Modal</div>
                <Button onClick={() => setIsModalOpen(false)}>Закрыть</Button>
              </Modal.Body>
            </Modal>
          )}

          <Button onClick={() => setIsSidePageOpen(true)}>Открыть SidePage</Button>
          {isSidePageOpen && (
            <SidePage blockBackground onClose={() => setIsSidePageOpen(false)}>
              <SidePage.Container>
                <SidePage.Body>
                  <div style={{ padding: 20 }}>Содержимое SidePage</div>
                  <Button onClick={() => setIsSidePageOpen(false)}>Закрыть</Button>
                </SidePage.Body>
              </SidePage.Container>
            </SidePage>
          )}
        </div>
      </ReactUIFeatureFlagsContext.Provider>
    </>
  );
};
ModalAndSidePageReturnFocusOnClose.storyName = 'modalAndSidePageReturnFocusOnClose';
