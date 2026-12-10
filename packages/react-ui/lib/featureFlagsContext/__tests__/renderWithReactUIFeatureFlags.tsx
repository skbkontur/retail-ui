import { render } from '@testing-library/react';
import React from 'react';

import type { ReactUIFeatureFlags } from '../ReactUIFeatureFlagsContext.js';
import { ReactUIFeatureFlagsContext } from '../ReactUIFeatureFlagsContext.js';

/**
 * Обёртка над `render` из @testing-library/react, которая включает
 * указанные фича-флаги в тесте
 *
 * Использование:
 *   renderWithReactUIFeatureFlags(<Select />, { enableDropdownsA11y: true });
 */
export function renderWithReactUIFeatureFlags(
  ui: React.ReactNode,
  flags: ReactUIFeatureFlags,
  options?: Parameters<typeof render>[1],
) {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ReactUIFeatureFlagsContext.Provider value={flags}>{children}</ReactUIFeatureFlagsContext.Provider>
  );

  return render(ui, { ...options, wrapper: Wrapper });
}
