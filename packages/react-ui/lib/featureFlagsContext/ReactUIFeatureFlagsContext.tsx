import React from 'react';

export interface ReactUIFeatureFlags {
  resizeDetectorUseIframe?: boolean;
  maskedInputUseLegacyBehavior?: boolean;
  selectAutoScrollToSelectedItem?: boolean;
  textareaAutoresizePlaceholder?: boolean;
  enableDropdownsA11y?: boolean;
  tabsFocusOnlyActiveTab?: boolean;
  modalAndSidePageReturnFocusOnClose?: boolean;
}

export const reactUIFeatureFlagsDefault: ReactUIFeatureFlags = {
  resizeDetectorUseIframe: false,
  selectAutoScrollToSelectedItem: false,
  maskedInputUseLegacyBehavior: false,
  textareaAutoresizePlaceholder: false,
  enableDropdownsA11y: false,
  tabsFocusOnlyActiveTab: false,
  modalAndSidePageReturnFocusOnClose: false,
};

export const ReactUIFeatureFlagsContext = React.createContext<ReactUIFeatureFlags>(reactUIFeatureFlagsDefault);

ReactUIFeatureFlagsContext.displayName = 'ReactUIFeatureFlagsContext';
ReactUIFeatureFlagsContext.__KONTUR_REACT_UI__ = 'ReactUIFeatureFlagsContext';
