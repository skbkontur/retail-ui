import React, { type JSX } from 'react';

import type { Meta } from '../../../typings/stories.js';
import { Gapped } from '../../Gapped/index.js';
import { Token } from '../Token.js';

const meta: Meta = {
  title: 'Token',
  component: Token,
  decorators: [
    (Story: () => JSX.Element) => (
      <div className="token-test-container" style={{ margin: 40, padding: 4 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default = () => {
  return (
    <>
      <Token>test</Token>
      <Token isActive>test</Token>
    </>
  );
};
Default.storyName = 'default';

export const Size = () => {
  return (
    <Gapped vertical>
      <Token>Size: no size chosen</Token>
      <Token size="small">Size: small</Token>
      <Token size="medium">Size: medium</Token>
      <Token size="large">Size: large</Token>
    </Gapped>
  );
};
Size.storyName = 'size';

export const Disabled = () => {
  return (
    <>
      <Token disabled>test disabled 01</Token>
      <Token disabled>test disabled 02</Token>
    </>
  );
};
Disabled.storyName = 'disabled';

export const LongText = () => {
  return (
    <>
      <Token>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</Token>
      <Token isActive>Lorem ipsum dolor sit amet, consectetur adipisicing elit.</Token>
    </>
  );
};
LongText.storyName = 'long text';

export const Multiline = () => {
  return (
    <Gapped vertical>
      {(['small', 'medium', 'large'] as const).map((size) => (
        <Gapped key={size}>
          <Token size={size}>First line</Token>
          <Token size={size}>
            First line
            <br />
            Second line
          </Token>
        </Gapped>
      ))}
    </Gapped>
  );
};
Multiline.storyName = 'multiline';
Multiline.parameters = {
  creevey: {
    skip: { in: /Dark$/ },
  },
};

export const Validations = () => {
  return (
    <Gapped>
      <Token error>test</Token>
      <Token warning isActive>
        test
      </Token>
    </Gapped>
  );
};
Validations.storyName = 'validations';
