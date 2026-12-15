export const tokenSizeMixin = (
  tokenPaddingY: string,
  tokenPaddingX: string,
  tokenPaddingLeft: string,
  lineHeight: string,
  fontSize: string,
  tokenMarginY: string,
  tokenMarginX: string,
): string => {
  return `
    padding: ${tokenPaddingY} ${tokenPaddingX} ${tokenPaddingY} ${tokenPaddingLeft};
    margin: ${tokenMarginY} ${tokenMarginX};
    line-height: ${lineHeight};
    font-size: ${fontSize};
  `;
};
