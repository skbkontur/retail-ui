/**
 * Components on the same HTML page reuse one hidden text measurer.
 * Each iframe uses its own measurer because it has a separate DOM tree.
 * WeakMap allows unused DOM trees and their measurers to be garbage-collected.
 */
const measurers = new WeakMap<Document, { sample: HTMLSpanElement; text: Text; marker: HTMLSpanElement }>();

/**
 * Returns a detached sample to measure the offset from a character's top to its baseline.
 * The sample holds a character in the original font and an empty inline-block marking the baseline.
 * Reuses the DOM nodes on the same HTML page.
 */
function getMeasurer(document: Document) {
  let measurer = measurers.get(document);
  if (!measurer) {
    const sample = document.createElement('span');
    Object.assign(sample.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      width: '0',
      height: '0',
      overflow: 'hidden',
      visibility: 'hidden',
      whiteSpace: 'pre',
    });
    const text = sample.appendChild(document.createTextNode(''));
    const marker = document.createElement('span');
    Object.assign(marker.style, {
      display: 'inline-block',
      width: '0',
      height: '0',
      verticalAlign: 'baseline',
    });
    sample.appendChild(marker);
    measurer = { sample, text, marker };
    measurers.set(document, measurer);
  }
  return measurer;
}

/** Returns the first text baseline in viewport coordinates, or undefined if it cannot be measured.
 * The element and its selection are left unchanged.
 */
export function getFirstLineBaseline(element: Element): number | undefined {
  const document = element.ownerDocument;
  const view = document.defaultView;
  if (!view) {
    return;
  }

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null;

  while ((node = walker.nextNode())) {
    const text = node.textContent || '';
    const offset = text.search(/\S/);
    const parent = node.parentElement;
    if (offset < 0 || !parent) {
      continue;
    }

    const font = view.getComputedStyle(parent);
    if (font.visibility === 'hidden') {
      continue;
    }

    let inFlow = true;
    for (let ancestor: Element | null = parent; ancestor && ancestor !== element; ancestor = ancestor.parentElement) {
      const position = view.getComputedStyle(ancestor).position;
      if (position === 'absolute' || position === 'fixed') {
        inFlow = false;
        break;
      }
    }
    if (!inFlow) {
      continue;
    }

    const character = Array.from(text.slice(offset))[0];
    range.setStart(node, offset);
    range.setEnd(node, offset + character.length);

    const rect = range.getClientRects()[0];
    if (rect && rect.height > 0) {
      const { sample, text: sampleText, marker } = getMeasurer(document);
      for (const property of ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight'] as const) {
        sample.style[property] = font[property];
      }
      sampleText.data = character;
      document.body.appendChild(sample);
      try {
        range.selectNodeContents(sampleText);
        const sampleRect = range.getClientRects()[0];
        if (sampleRect && sampleRect.height > 0) {
          const scale = rect.height / sampleRect.height;
          const baselineOffset = marker.getBoundingClientRect().top - sampleRect.top;
          return rect.top + baselineOffset * scale;
        }
        return;
      } finally {
        sample.remove();
        sampleText.data = '';
      }
    }
  }
}
