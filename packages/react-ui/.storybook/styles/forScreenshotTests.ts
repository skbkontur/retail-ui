import { injectGlobal } from '@emotion/css';

import { isChrome, isFirefox } from '../../lib/client.js';

// This is for screenshot tests
const Highlight = isChrome ? '#3390ff' : '#3399ff';

// hold selection color
injectGlobal`
  *::selection {
    background-color: ${Highlight};
  }
  input::selection,
  textarea::selection {
    color: white;
    -webkit-text-fill-color: white;
  }

  pre,
  code {
    font-family: 'DejaVu Sans Mono', monospace;
  }
`;

if (isFirefox) {
  // disable scrollbars in firefox, because they are animated and break screenshots
  // https://github.com/skbkontur/retail-ui/pull/2891#issuecomment-1145985140

  injectGlobal`
  * {
    scrollbar-width: none;
  }
`;
}
