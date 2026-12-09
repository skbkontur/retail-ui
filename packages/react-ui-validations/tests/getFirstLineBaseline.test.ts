import { getFirstLineBaseline } from '../src/utils/getFirstLineBaseline.js';

describe('getFirstLineBaseline', () => {
  const textTop = 80;
  const baselineY = 100;
  const characterWidth = 10;
  const characterHeight = 20;
  let measurements: Array<{ text: string; node: Node; start: number; end: number }>;

  beforeEach(() => {
    measurements = [];
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, baselineY, 0, 0));

    /** jsdom does not implement this method. */
    Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
    vi.spyOn(Range.prototype, 'getClientRects').mockImplementation(function (this: Range) {
      measurements.push({
        text: this.startContainer.textContent || '',
        node: this.startContainer,
        start: this.startOffset,
        end: this.endOffset,
      });
      return [new DOMRect(0, textTop, characterWidth, characterHeight)] as unknown as DOMRectList;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('measures the first visible character after whitespace', () => {
    const caption = document.createElement('div');
    caption.append(document.createTextNode('  '), document.createTextNode('\n  First second'));
    expect(getFirstLineBaseline(caption)).toBe(baselineY);
    expect(measurements[0].node).toBe(caption.lastChild);
    expect(measurements[0].start).toBe(3);
    expect(measurements[0].end).toBe(4);
  });

  it('skips hidden and positioned text', () => {
    const caption = document.createElement('div');
    caption.innerHTML =
      '<span style="visibility:hidden">Hidden</span>' +
      '<span style="position:absolute">Absolute</span><span style="position:fixed">Fixed</span>' +
      '<span style="position:absolute"><span>Absolute</span></span>' +
      '<span style="position:fixed"><span>Fixed</span></span><span>Visible</span>';
    expect(getFirstLineBaseline(caption)).toBe(baselineY);
    expect(measurements[0].node).toBe(caption.lastChild?.firstChild);
  });

  it('skips text without a rendered rectangle', () => {
    const caption = document.createElement('div');
    caption.innerHTML = '<span>Not rendered</span><span>Visible</span>';
    vi.mocked(Range.prototype.getClientRects).mockReturnValueOnce([] as unknown as DOMRectList);

    expect(getFirstLineBaseline(caption)).toBe(baselineY);
    expect(measurements[0].node).toBe(caption.lastChild?.firstChild);
  });

  it('reuses the measurer while updating its text, font and geometry', () => {
    const baselineShift = 10;
    const updatedFontSize = '20px';
    const caption = document.createElement('div');
    caption.textContent = 'First';
    expect(getFirstLineBaseline(caption)).toBe(baselineY);
    const sample = measurements.find(({ text }) => text === 'F')?.node.parentElement;
    expect(sample).toBeInstanceOf(HTMLSpanElement);
    expect(sample).not.toBeInTheDocument();

    caption.textContent = 'Second';
    caption.style.fontSize = updatedFontSize;
    vi.mocked(Element.prototype.getBoundingClientRect).mockReturnValue(new DOMRect(0, baselineY + baselineShift, 0, 0));
    expect(getFirstLineBaseline(caption)).toBe(baselineY + baselineShift);
    expect(measurements.find(({ text }) => text === 'S')?.node.parentElement).toBe(sample);
    expect(sample).not.toBeInTheDocument();
    expect(sample?.style.fontSize).toBe(updatedFontSize);
    expect(sample?.textContent).toBe('');
  });

  it('preserves a flex caption and its backward selection', () => {
    const caption = document.createElement('div');
    caption.style.display = 'inline-flex';
    const text = document.createTextNode('  First second');
    caption.append(text);
    document.body.append(caption);

    const selection = window.getSelection();
    if (!selection) {
      throw new Error('Selection is unavailable');
    }
    selection.setBaseAndExtent(text, 7, text, 2);

    try {
      expect(getFirstLineBaseline(caption)).toBe(baselineY);
      expect(caption.childNodes).toHaveLength(1);
      expect(caption.firstChild).toBe(text);
      expect(caption.textContent).toBe('  First second');
      expect(selection.toString()).toBe('First');
      expect(selection.anchorNode).toBe(text);
      expect(selection.anchorOffset).toBe(7);
      expect(selection.focusNode).toBe(text);
      expect(selection.focusOffset).toBe(2);
    } finally {
      selection.removeAllRanges();
      caption.remove();
    }
  });
});
