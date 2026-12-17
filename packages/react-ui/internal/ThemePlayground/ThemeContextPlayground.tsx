import type { Emotion } from '@emotion/css/create-instance';
import { DocsContext } from '@storybook/addon-docs';
import React, { useContext } from 'react';
import type { ReactNode } from 'react';

import { Link } from '../../components/Link/index.js';
import { SidePage } from '../../components/SidePage/index.js';
import { Switcher } from '../../components/Switcher/index.js';
import { withRenderEnvironment } from '../../lib/renderEnvironment/index.js';
import * as ColorFunctions from '../../lib/styles/ColorFunctions.js';
import type { Theme, ThemeIn } from '../../lib/theming/Theme.js';
import { ThemeContext } from '../../lib/theming/ThemeContext.js';
import { ThemeFactory } from '../../lib/theming/ThemeFactory.js';
import { findPropertyDescriptor } from '../../lib/theming/ThemeHelpers.js';
import { DARK_THEME } from '../../lib/theming/themes/DarkTheme.js';
import { LIGHT_THEME } from '../../lib/theming/themes/LightTheme.js';
import type { Writeable } from '../../typings/utility-types.js';
import { ThemeType } from './constants.js';
import { Playground } from './Playground.js';
import { getStyles } from './Playground.styles.js';
import { ThemeEditor } from './ThemeEditor.js';

interface PlaygroundState {
  editorOpened: boolean;
  editingThemeType: ThemeType;
  themes: Themes;
  themesErrors: ThemesErrors;
  currentTheme: Theme;
  currentThemeType: ThemeType;
}
interface Themes {
  lightTheme: Theme;
  darkTheme: Theme;
}
interface ThemesErrors {
  lightTheme: ThemeErrorsType;
  darkTheme: ThemeErrorsType;
}
interface PlaygroundProps {
  children?: ReactNode;
}

interface PlaygroundWrapperProps {
  globalBrand: string;
  globalAccent: string;
}

export type ThemeErrorsType = Writeable<{ [key in keyof Theme]?: boolean }>;

@withRenderEnvironment
class ThemeContextPlaygroundInternal extends React.Component<
  PlaygroundProps & PlaygroundWrapperProps,
  PlaygroundState
> {
  private readonly editableThemesItems = [
    { value: ThemeType.LightTheme, label: 'Светлая' },
    { value: ThemeType.DarkTheme, label: 'Тёмная' },
  ];

  constructor(props: PlaygroundProps & PlaygroundWrapperProps) {
    super(props);
    this.state = {
      currentTheme: LIGHT_THEME,
      currentThemeType: ThemeType.LightTheme,
      editorOpened: false,
      editingThemeType: ThemeType.LightTheme,
      themes: {
        lightTheme: LIGHT_THEME,
        darkTheme: DARK_THEME,
      },
      themesErrors: {
        lightTheme: {},
        darkTheme: {},
      },
    };
  }

  private emotion!: Emotion;
  private styles!: ReturnType<typeof getStyles>;

  public render() {
    const { currentTheme, editorOpened, currentThemeType } = this.state;
    const { globalBrand, globalAccent } = this.props;

    const themeAttribute = currentThemeType === ThemeType.DarkTheme ? 'dark' : 'light';

    this.styles = getStyles(this.emotion);

    return (
      <ThemeContext.Provider value={currentTheme}>
        <div data-k-brand={globalBrand} data-k-accent={globalAccent} data-k-theme={themeAttribute}>
          {editorOpened && this.renderSidePage()}
          {
            <Playground
              onThemeChange={this.handleThemeChange}
              currentThemeType={currentThemeType}
              onEditLinkClick={this.handleOpen}
            />
          }
        </div>
      </ThemeContext.Provider>
    );
  }

  private renderSidePage = () => {
    const { currentTheme, themesErrors, editingThemeType, themes } = this.state;
    const themeErrors = themesErrors[editingThemeType];

    return (
      <SidePage disableAnimations ignoreBackgroundClick width={600} onClose={this.handleClose}>
        <SidePage.Header>
          <Switcher
            caption="Тема для редактирования"
            size="small"
            items={this.editableThemesItems}
            value={editingThemeType}
            onValueChange={this.handleEditingThemeSwitch}
          />
          <div style={{ fontSize: 14, marginTop: 8 }}>
            <Link onClick={this.handleGetTheme}>Вывести тему в консоль</Link>
          </div>
        </SidePage.Header>
        <SidePage.Body>
          <div className={this.styles.sidePageBody()}>
            <ThemeEditor
              editingTheme={themes[editingThemeType]}
              currentTheme={currentTheme}
              currentErrors={themeErrors}
              onValueChange={this.handleThemeVariableChange}
            />
          </div>
        </SidePage.Body>
      </SidePage>
    );
  };

  private handleGetTheme = () => {
    const currentTheme = this.state.currentTheme;
    const themeObject: Writeable<ThemeIn> = {};
    ThemeFactory.getKeys(currentTheme).forEach((key) => {
      const descriptor = Object.getOwnPropertyDescriptor(currentTheme, key);
      if (descriptor && !descriptor.get && LIGHT_THEME[key] && currentTheme[key] !== LIGHT_THEME[key]) {
        themeObject[key] = currentTheme[key] as keyof Theme;
      }
    });

    console.log(JSON.stringify(themeObject));
  };

  private handleOpen = () => {
    this.setState((state) => ({
      editorOpened: true,
      editingThemeType: state.currentThemeType,
    }));
  };

  private handleClose = () => {
    this.setState({
      editorOpened: false,
    });
  };

  private handleThemeChange = (value: string) => {
    const themeType = value as ThemeType;
    this.setState({
      currentThemeType: themeType,
      currentTheme: this.state.themes[themeType],
    });
  };

  private handleThemeVariableChange = (variable: keyof Theme, value: string) => {
    const { editingThemeType, currentTheme, themes, themesErrors } = this.state;

    const theme = themes[editingThemeType];
    const currentValue = theme[variable] as string;

    let canSetVariable = true;
    if (ColorFunctions.isValid(currentValue)) {
      canSetVariable = ColorFunctions.isValid(value);
      themesErrors[editingThemeType][variable] = !canSetVariable;
    }

    const nextThemeErrors: ThemesErrors = { ...themesErrors };
    nextThemeErrors[editingThemeType][variable] = !canSetVariable;
    const stateUpdate = { themes, currentTheme, themesErrors: nextThemeErrors };

    if (canSetVariable) {
      const result = this.changeThemeVariable(theme, variable, value);
      stateUpdate.themes[editingThemeType] = result;
      if (this.state.currentThemeType === editingThemeType) {
        stateUpdate.currentTheme = result;
      }
    }

    this.setState(stateUpdate);
  };

  private handleEditingThemeSwitch = (value: string) => {
    this.setState({ editingThemeType: value as ThemeType });
  };

  private changeThemeVariable = (theme: Theme, variableName: keyof Theme, variableValue: string): Theme => {
    const result: ThemeIn = {};
    ThemeFactory.getKeys(theme).forEach((key) => {
      const descriptor = findPropertyDescriptor(theme, key);
      descriptor.enumerable = true;
      descriptor.configurable = true;
      if (key === variableName) {
        delete descriptor.get;
        delete descriptor.set;
        descriptor.value = variableValue;
      }
      Object.defineProperty(result, key, descriptor);
    });

    return ThemeFactory.create<ThemeIn>(result);
  };
}

export const ThemeContextPlayground = (props: PlaygroundProps) => {
  const context = useContext(DocsContext) as any;
  const globals = context?.store.userGlobals?.globals || {};
  const brand = globals.brand || 'red';
  const accent = globals.accent || 'gray';

  return <ThemeContextPlaygroundInternal {...props} globalBrand={brand} globalAccent={accent} />;
};
