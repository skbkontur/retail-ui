import { IconSearchLoupeRegular24 } from '@skbkontur/icons/IconSearchLoupeRegular24';
import { linkTo } from '@storybook/addon-links';
import React, { useState } from 'react';

import { ComponentTable } from '../../../internal/ComponentTable.js';
import type { SizeProp } from '../../../lib/types/props.js';
import type { Story } from '../../../typings/stories.js';
import { Button } from '../../Button/index.js';
import { Gapped } from '../../Gapped/index.js';
import { Modal } from '../../Modal/index.js';
import type { TabsProps } from '../index.js';
import type { TabProps } from '../Tab.js';
import { Tabs } from '../Tabs.js';

const { Tab } = Tabs;

const Img: React.FC<{ size: string }> = ({ size }) => (
  <img
    src={`data:image/svg+xml;base64,${btoa(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect fill="grey" width="100%" height="100%" /></svg>`,
    )}`}
    alt="test"
  />
);

enum Mountain {
  fuji = 'Fuji',
  tahat = 'Tahat',
  alps = 'Alps',
}

interface UncTabsProps {
  vertical?: boolean;
  size?: SizeProp;
}
interface UncTabsState {
  value: Mountain;
}
class UncTabs extends React.Component<UncTabsProps> {
  public state: UncTabsState = {
    value: Mountain.fuji,
  };

  public render() {
    return (
      <Tabs<Mountain>
        value={this.state.value}
        onValueChange={(v) => this.setState({ value: v })}
        vertical={this.props.vertical}
        size={this.props.size}
      >
        <Tab id={Mountain.fuji}>{Mountain.fuji}</Tab>
        <Tab id={Mountain.tahat}>{Mountain.tahat}</Tab>
        <Tab id={Mountain.alps}>{Mountain.alps}</Tab>
      </Tabs>
    );
  }
}

const RouteTab = (props: { to: string; children: React.ReactNode }) => (
  <Tab id={props.to} onClick={linkTo('Tabs', props.to)}>
    {props.children}
  </Tab>
);

interface RouterTabsProps {
  value: string;
}
class RouterTabs extends React.Component<RouterTabsProps> {
  public render() {
    return (
      <div>
        <h2>Router Tabs</h2>
        <Tabs value={this.props.value}>
          <RouteTab to="first">First Page</RouteTab>
          <RouteTab to="another">Another</RouteTab>
        </Tabs>
      </div>
    );
  }
}

const MyLink = React.forwardRef<any, any>(function MyLink(props: any, ref) {
  return (
    <a ref={ref} {...props}>
      {props.children}
    </a>
  );
});

interface TabsWithLinkState {
  value: string;
}
class TabsWithLink extends React.Component<Partial<TabsProps>> {
  public state: TabsWithLinkState = {
    value: 'fuji',
  };

  public render() {
    return (
      <Tabs
        value={this.state.value}
        onValueChange={(v) =>
          this.setState({
            value: v,
          })
        }
        vertical={this.props.vertical}
      >
        <Tab
          id="fuji"
          component={React.forwardRef<any, any>(function Component(props: any, ref) {
            return <MyLink ref={ref} {...props} to="/1" />;
          })}
        >
          <span role="img" aria-label="fuji">
            🌋&nbsp;&nbsp;Fuji
          </span>
        </Tab>
        <Tab
          id="tahat"
          component={React.forwardRef<any, any>(function Component(props: any, ref) {
            return <MyLink ref={ref} {...props} to="/2" />;
          })}
        >
          <span role="img" aria-label="tahat">
            ⛰&nbsp;&nbsp;Tahat
          </span>
        </Tab>
        <Tab
          id="alps"
          component={React.forwardRef<any, any>(function Component(props: any, ref) {
            return <MyLink ref={ref} {...props} to="/3" />;
          })}
        >
          <span role="img" aria-label="alps">
            🗻&nbsp;&nbsp;Alps
          </span>
        </Tab>
      </Tabs>
    );
  }
}

const TabsWithCustomComponent = ({ component }: { component: React.ComponentType }) => {
  const [active, setActive] = useState('fuji');
  return (
    <Tabs value={active} onValueChange={setActive}>
      <Tab id="fuji" component={component}>
        <span aria-label="fuji">Fuji</span>
      </Tab>
      <Tab id="tahat" component={component}>
        <span aria-label="tahat">Tahat</span>
      </Tab>
      <Tab id="alps" component={component}>
        <span aria-label="alps">Alps</span>
      </Tab>
    </Tabs>
  );
};

interface UnexpectedUpdatedTabProps {
  id: string;
}

class UnexpectedUpdatedTab extends React.Component<React.PropsWithChildren<UnexpectedUpdatedTabProps>> {
  public state = {
    updated: false,
  };

  public render() {
    return (
      <Tab {...this.props}>
        {this.state.updated ? ':P' : <button onClick={() => this.setState({ updated: true })}>Update me</button>}
      </Tab>
    );
  }
}

interface OhMyTabsState {
  value: string;
}
class OhMyTabs extends React.Component<Partial<TabsProps>, OhMyTabsState> {
  public state = {
    value: 'fuji',
  };

  public render() {
    return (
      <Tabs value={this.state.value} onValueChange={(v) => this.setState({ value: v })} vertical={this.props.vertical}>
        <UnexpectedUpdatedTab id="fuji">
          <span role="img" aria-label="fuji">
            🌋&nbsp;&nbsp;Fuji
          </span>
        </UnexpectedUpdatedTab>
        <UnexpectedUpdatedTab id="tahat">
          <span role="img" aria-label="tahat">
            ⛰&nbsp;&nbsp;Tahat
          </span>
        </UnexpectedUpdatedTab>
        <UnexpectedUpdatedTab id="alps">
          <span role="img" aria-label="alps">
            🗻&nbsp;&nbsp;Alps
          </span>
        </UnexpectedUpdatedTab>
      </Tabs>
    );
  }
}

interface DisabledTabState {
  value: string;
}
class DisabledTab extends React.Component {
  public state: DisabledTabState = {
    value: 'first',
  };

  public render() {
    return (
      <Tabs value={this.state.value} onValueChange={(v) => this.setState({ value: v })}>
        <Tab id="first">First</Tab>
        <Tab id="second" disabled>
          Second (disabled)
        </Tab>
        <Tab id="third" disabled>
          Third (disabled)
        </Tab>
        <Tab id="fourth">Fourth</Tab>
      </Tabs>
    );
  }
}

interface TabsInModalState {
  opened: boolean;
  value: string;
  success: boolean;
  error: boolean;
  warning: boolean;
  primary: boolean;
}
class TabsInModal extends React.Component {
  public state: TabsInModalState = {
    value: '1',
    opened: false,
    error: true,
    warning: true,
    success: true,
    primary: true,
  };

  public render() {
    return (
      <div>
        {this.state.opened && this.renderModal()}
        <Button onClick={this.open}>Open modal</Button>
      </div>
    );
  }

  private renderModal() {
    const TabElement = function GetTabElement(props: { style?: React.CSSProperties; children: React.ReactNode }) {
      return <div style={{ marginLeft: 10, fontSize: 14, ...props.style }}>{props.children}</div>;
    };

    return (
      <Modal onClose={this.close} width={600}>
        <Modal.Header>Title</Modal.Header>
        <Modal.Body>
          <div style={{ marginLeft: -30 }}>
            <Tabs vertical value={this.state.value} onValueChange={(v) => this.setState({ value: v })}>
              <Tab id="1">
                <TabElement>Normal</TabElement>
              </Tab>
              <Tab id="2" success>
                <TabElement>Success</TabElement>
              </Tab>
              <Tab id="3" success={this.state.success} onClick={this.toggleSuccess}>
                <TabElement>Success-dynamic</TabElement>
              </Tab>
              <Tab id="4" warning>
                <TabElement>Warning</TabElement>
              </Tab>
              <Tab id="5" warning={this.state.warning} onClick={this.toggleWarning}>
                <TabElement>Warning-dynamic</TabElement>
              </Tab>
              <Tab id="6" error>
                <TabElement style={{ color: '#e14c30' }}>Error</TabElement>
              </Tab>
              <Tab id="7" error={this.state.error} warning onClick={this.toggleError}>
                <TabElement style={{ color: '#e14c30' }}>Error-dynamic over warning</TabElement>
              </Tab>
              <Tab id="8" primary>
                <TabElement style={{ color: '#1e8dd4' }}>Primary</TabElement>
              </Tab>
              <Tab id="9" primary={this.state.primary} onClick={this.togglePrimary}>
                <TabElement style={{ color: '#1e8dd4' }}>Primary-dynamic</TabElement>
              </Tab>
              <Tab id="10" disabled>
                <TabElement>Disabled</TabElement>
              </Tab>
            </Tabs>
          </div>
        </Modal.Body>
        <Modal.Footer panel>
          <Button onClick={this.close}>Close</Button>
        </Modal.Footer>
      </Modal>
    );
  }

  private open = () => {
    this.setState({ opened: true });
  };

  private close = () => {
    this.setState({ opened: false });
  };

  private toggleError = () => {
    this.setState({ error: !this.state.error });
  };

  private toggleWarning = () => {
    this.setState({ warning: !this.state.warning });
  };

  private toggleSuccess = () => {
    this.setState({ success: !this.state.success });
  };

  private togglePrimary = () => {
    this.setState({ primary: !this.state.primary });
  };
}

type TabsTableProps = TabProps & { vertical?: boolean };
class TabsTable extends React.Component {
  public static TestTab = class TestTab extends React.Component<TabsTableProps> {
    public render() {
      const { vertical, ...tabProps } = this.props;
      return (
        <Tabs vertical={vertical} value="">
          <Tab {...tabProps}>Tab</Tab>
        </Tabs>
      );
    }
  };

  public render() {
    const rows = [{}, { primary: true }, { error: true }, { warning: true }];
    const cols = [{}, { vertical: true }, { disabled: true }, { vertical: true, disabled: true }];
    return (
      <div>
        <ComponentTable
          Component={TabsTable.TestTab}
          rows={rows.map((x) => ({ props: x }))}
          cols={cols.map((x) => ({ props: x }))}
        />
      </div>
    );
  }
}

export default {
  title: 'Tabs',
  component: Tabs,
};

export const Simple: Story = () => <UncTabs size="large" />;
Simple.storyName = 'simple';

export const SimpleMedium: Story = () => <UncTabs size="medium" />;
SimpleMedium.storyName = 'simple (size=medium)';

export const SimpleSmall: Story = () => <UncTabs size="small" />;
SimpleSmall.storyName = 'simple (size=small)';

export const First = () => <RouterTabs value="first" />;
First.storyName = 'first';
First.parameters = { creevey: { skip: true } };

export const Another = () => <RouterTabs value="another" />;
Another.storyName = 'another';
Another.parameters = { creevey: { skip: true } };

export const HrefsFirst = () => (
  <Tabs value="/iframe.html?selectedKind=Tabs&selectedStory=hrefs first">
    <Tab href="/iframe.html?selectedKind=Tabs&selectedStory=hrefs first">Hrefs first</Tab>
    <Tab href="/iframe.html?selectedKind=Tabs&selectedStory=hrefs second">Hrefs second</Tab>
  </Tabs>
);
HrefsFirst.storyName = 'hrefs first';
HrefsFirst.parameters = { creevey: { skip: true } };

export const HrefsSecond = () => (
  <Tabs value="/iframe.html?selectedKind=Tabs&selectedStory=hrefs second">
    <Tab href="/iframe.html?selectedKind=Tabs&selectedStory=hrefs first">Hrefs first</Tab>
    <Tab href="/iframe.html?selectedKind=Tabs&selectedStory=hrefs second">Hrefs second</Tab>
  </Tabs>
);
HrefsSecond.storyName = 'hrefs second';
HrefsSecond.parameters = { creevey: { skip: true } };

export const Vertical: Story = () => <UncTabs vertical />;
Vertical.storyName = 'vertical';

export const VerticalMedium: Story = () => <UncTabs vertical size="medium" />;
VerticalMedium.storyName = 'vertical (size=medium)';

export const VerticalSmall: Story = () => <UncTabs vertical size="small" />;
VerticalSmall.storyName = 'vertical (size=small)';

export const InitiallyHidden: Story = ({ vertical }: Pick<TabsProps, 'vertical'>) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(Mountain.alps);

  const toggleVisibility = () => {
    const container = containerRef.current;
    if (container) {
      container.style.display = container.style.display === 'none' ? 'block' : 'none';
    }
  };

  return (
    <div>
      <Button onClick={toggleVisibility}>Show / hide tabs</Button>
      <div ref={containerRef} style={{ display: 'none', marginTop: 20 }}>
        <Tabs value={value} onValueChange={setValue} vertical={vertical}>
          <Tab id={Mountain.fuji}>{Mountain.fuji}</Tab>
          <Tab id={Mountain.tahat}>{Mountain.tahat}</Tab>
          <Tab id={Mountain.alps}>{Mountain.alps}</Tab>
        </Tabs>
      </div>
    </div>
  );
};

InitiallyHidden.args = { vertical: false };
InitiallyHidden.argTypes = { vertical: { control: 'boolean' } };
InitiallyHidden.parameters = { creevey: { skip: true } };

export const WithLink = () => <TabsWithLink />;
WithLink.parameters = { creevey: { skip: true } };

export const WithCustomTabComponent = () => {
  type Props = React.PropsWithChildren<unknown>;

  const FCWithForwardRef = React.forwardRef<HTMLElement, Props>(function FC(props, ref) {
    return <span {...props} ref={ref} />;
  });

  class ClassComponentWithRootNode extends React.Component<Props> {
    rootRef = React.createRef<HTMLElement>();
    getRootNode = () => this.rootRef.current;
    render = () => <span {...this.props} ref={this.rootRef} />;
  }

  return (
    <div>
      <h3>Functional Component with forwardRef</h3>
      <TabsWithCustomComponent component={FCWithForwardRef} />
      <h3>Calss Component with getRootNode</h3>
      <TabsWithCustomComponent component={ClassComponentWithRootNode} />
    </div>
  );
};

export const WithUnexpectedTabSizeChange = () => <OhMyTabs />;
WithUnexpectedTabSizeChange.storyName = 'with unexpected tab size change';
WithUnexpectedTabSizeChange.parameters = { creevey: { skip: true } };

function ResizableTabContent() {
  const [expanded, setExpanded] = useState(false);

  return (
    <span>
      <Button
        size="small"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setExpanded(!expanded);
        }}
      >
        Toggle
      </Button>{' '}
      {expanded ? 'Tab with dynamically expanded content' : 'Tab'}
    </span>
  );
}

export const WithInternalTabSizeChange: Story = () => (
  <Gapped vertical gap={32}>
    <div data-tid="ActiveTabResize">
      <p>Resize the active tab: the indicator width should follow its content.</p>
      <Tabs value="first">
        <Tab id="first">
          <ResizableTabContent />
        </Tab>
        <Tab id="second">Second tab</Tab>
      </Tabs>
    </div>
    <div data-tid="PreviousTabResize">
      <p>Resize the previous tab: the indicator should stay under the active tab.</p>
      <Tabs value="second">
        <Tab id="first">
          <ResizableTabContent />
        </Tab>
        <Tab id="second">Active tab</Tab>
      </Tabs>
    </div>
  </Gapped>
);
WithInternalTabSizeChange.storyName = 'with internal tab size change';

export const WithDisabledTab: Story = () => <DisabledTab />;
WithDisabledTab.storyName = 'with disabled tab';

export const WithIconAndDivider: Story = () => {
  const [value, setValue] = useState(Mountain.fuji);
  return (
    <Tabs value={value} onValueChange={setValue} divider>
      <Tab id={Mountain.fuji} icon={<IconSearchLoupeRegular24 align="none" />}>
        {Mountain.fuji}
      </Tab>
      <Tab id={Mountain.tahat} icon={<IconSearchLoupeRegular24 align="none" />}>
        {Mountain.tahat}
      </Tab>
      <Tab id={Mountain.alps} icon={<IconSearchLoupeRegular24 align="none" />}>
        {Mountain.alps}
      </Tab>
    </Tabs>
  );
};
WithIconAndDivider.storyName = 'with icon and divider';

export const VerticalWithIconAndDivider: Story = () => {
  const [value, setValue] = useState(Mountain.fuji);
  return (
    <Tabs value={value} onValueChange={setValue} vertical divider>
      <Tab id={Mountain.fuji} icon={<IconSearchLoupeRegular24 align="none" />}>
        {Mountain.fuji}
      </Tab>
      <Tab id={Mountain.tahat} icon={<IconSearchLoupeRegular24 align="none" />}>
        {Mountain.tahat}
      </Tab>
      <Tab id={Mountain.alps} icon={<IconSearchLoupeRegular24 align="none" />}>
        {Mountain.alps}
      </Tab>
    </Tabs>
  );
};
VerticalWithIconAndDivider.storyName = 'vertical with icon and divider';

export const TabsInModalStory = () => <TabsInModal />;
TabsInModalStory.storyName = 'tabs in modal';
TabsInModalStory.parameters = { creevey: { skip: true } };

export const HoverTable = () => <TabsTable />;
HoverTable.storyName = 'hover table';
HoverTable.parameters = { creevey: { skip: true } };

export const TabsWithImage: Story = () => {
  const [activeTab, setActiveTab] = React.useState('search4');

  return (
    <Tabs value={activeTab} vertical onValueChange={(tab) => setActiveTab(tab)}>
      <Tabs.Tab id="search1">
        <Img size={'75px'} />
      </Tabs.Tab>
      <Tabs.Tab id="search2">
        <Img size={'105px'} />
      </Tabs.Tab>
      <Tabs.Tab id="search3">
        <Img size={'25px'} />
      </Tabs.Tab>
      <Tabs.Tab id="search4">
        <Img size={'150px'} />
      </Tabs.Tab>
      <Tabs.Tab id="search5">
        <Img size={'30px'} />
      </Tabs.Tab>
      <Tabs.Tab id="search6">
        <Img size={'100px'} />
      </Tabs.Tab>
    </Tabs>
  );
};
TabsWithImage.storyName = 'Tabs with images';

TabsWithImage.parameters = {
  creevey: {
    delay: 500,
  },
};
