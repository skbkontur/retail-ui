import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useState } from 'react';

import { renderWithReactUIFeatureFlags } from '../../../lib/featureFlagsContext/__tests__/renderWithReactUIFeatureFlags.js';
import { getSafeWindow } from '../../../lib/globalObject.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import { ModalStack } from '../../../lib/ModalStack.js';
import { StickyDataTids } from '../../Sticky/index.js';
import { componentsLocales as ModalLocalesEn } from '../locale/locales/en.js';
import { componentsLocales as ModalLocalesRu } from '../locale/locales/ru.js';
import { Modal, ModalDataTids } from '../Modal.js';

function emulateRealClick(
  mouseDownTarget: Element | null,
  mouseUpTarget?: Element | null,
  clickTarget?: Element | null,
) {
  const mouseElementTarget = mouseUpTarget || mouseDownTarget;
  const clickElementTarget = clickTarget || mouseDownTarget;

  if (mouseDownTarget && mouseElementTarget && clickElementTarget) {
    const mouseDownEvent = document.createEvent('HTMLEvents');
    const mouseUpEvent = document.createEvent('HTMLEvents');
    const clickEvent = document.createEvent('HTMLEvents');

    mouseDownEvent.initEvent('mousedown', true, true);
    mouseUpEvent.initEvent('mouseup', true, true);
    clickEvent.initEvent('click', true, true);

    mouseDownTarget.dispatchEvent(mouseDownEvent);
    mouseElementTarget.dispatchEvent(mouseUpEvent);
    clickElementTarget.dispatchEvent(clickEvent);
  }
}

describe('Modal', () => {
  it('Simple render without crash', () => {
    expect(() =>
      render(
        <Modal>
          <Modal.Header>Header</Modal.Header>
          <Modal.Body>Body</Modal.Body>
          <Modal.Footer>Footer</Modal.Footer>
        </Modal>,
      ),
    ).not.toThrow();
  });

  it('Non-sticky header works', async () => {
    const Component = () => {
      const [isSticky, setIsSticky] = useState(true);

      return (
        <>
          <button onClick={() => setIsSticky(false)}>disable sticky</button>
          <Modal.Header sticky={isSticky}>Footer</Modal.Header>
        </>
      );
    };

    render(<Component />);
    expect(screen.getByTestId(StickyDataTids.root)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    expect(screen.queryByTestId(StickyDataTids.root)).not.toBeInTheDocument();
  });

  it('Non-sticky footer works', async () => {
    const Component = () => {
      const [isSticky, setIsSticky] = useState(true);

      return (
        <>
          <button onClick={() => setIsSticky(false)}>disable sticky</button>
          <Modal.Footer sticky={isSticky}>Footer</Modal.Footer>
        </>
      );
    };

    render(<Component />);
    expect(screen.getByTestId(StickyDataTids.root)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    expect(screen.queryByTestId(StickyDataTids.root)).not.toBeInTheDocument();
  });

  it('onClose handler works', async () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal onClose={onCloseHandler}>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );
    expect(onCloseHandler).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId(ModalDataTids.close));
    expect(onCloseHandler).toHaveBeenCalledTimes(1);
  });

  it('disableClose prop works', () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal onClose={onCloseHandler} disableClose>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );

    expect(onCloseHandler).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId(ModalDataTids.close));
    expect(onCloseHandler).not.toHaveBeenCalled();
  });

  it('Close button show without header', () => {
    render(
      <Modal>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );

    expect(screen.getByTestId(ModalDataTids.close)).toBeInTheDocument();
  });

  it('noClose prop works', () => {
    render(
      <Modal noClose>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );

    expect(screen.queryByTestId(ModalDataTids.close)).not.toBeInTheDocument();
  });

  it('direct click on background calls onClose', () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal onClose={onCloseHandler}>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(screen.getByTestId(ModalDataTids.container));
    expect(onCloseHandler).toHaveBeenCalledTimes(1);
  });

  it("click on background doesn't call onClose if started/ended on modal content", () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal onClose={onCloseHandler}>
        <Modal.Body>
          <div data-tid="modal-body-content" />
        </Modal.Body>
      </Modal>,
    );

    const containerNode = screen.getByTestId(ModalDataTids.container);
    const contentNode = screen.getByTestId('modal-body-content');

    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(contentNode, containerNode, containerNode);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(containerNode, contentNode, containerNode);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
  });

  it("click on content doesn't call onClose", () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal onClose={onCloseHandler}>
        <Modal.Body>
          <div data-tid="modal-body-content" />
        </Modal.Body>
      </Modal>,
    );

    const contentNode = screen.getByTestId('modal-body-content');
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(contentNode);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
  });

  it('click on background works if noClose is true', () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal noClose onClose={onCloseHandler}>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );

    const containerNode = screen.getByTestId(ModalDataTids.container);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(containerNode);
    expect(onCloseHandler).toHaveBeenCalledTimes(1);
  });

  it("click on background doesn't work if disableClose is true", () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal disableClose onClose={onCloseHandler}>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );

    const containerNode = screen.getByTestId(ModalDataTids.container);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(containerNode);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
  });

  it('ignoreBackgroundClick prop works', () => {
    const onCloseHandler = vi.fn();
    render(
      <Modal ignoreBackgroundClick onClose={onCloseHandler}>
        <Modal.Body>Modal content</Modal.Body>
      </Modal>,
    );

    const containerNode = screen.getByTestId(ModalDataTids.container);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
    emulateRealClick(containerNode);
    expect(onCloseHandler).toHaveBeenCalledTimes(0);
  });

  it('correct position in stack', () => {
    const modal1Ref = React.createRef<Modal>();
    const modal2Ref = React.createRef<Modal>();
    const add = vi.spyOn(ModalStack, 'add');
    const { rerender } = render(<Modal ref={modal1Ref} />);

    expect(add).toHaveBeenCalledTimes(1);

    rerender(
      <Modal ref={modal1Ref}>
        <Modal ref={modal2Ref} />
      </Modal>,
    );

    expect(add).toHaveBeenCalledTimes(2);

    const { mounted } = ModalStack.getStackInfo(getSafeWindow());

    expect(mounted[0]).toStrictEqual(modal2Ref.current);
    expect(mounted[1]).toStrictEqual(modal1Ref.current);
  });

  describe('returnFocus', () => {
    it('should return focus to the trigger button after closing via close button', async () => {
      const App = () => {
        const [opened, setOpened] = useState(false);
        return (
          <>
            <button data-tid="trigger" onClick={() => setOpened(true)}>
              Open
            </button>
            {opened && (
              <Modal onClose={() => setOpened(false)}>
                <Modal.Body>Content</Modal.Body>
              </Modal>
            )}
          </>
        );
      };

      renderWithReactUIFeatureFlags(<App />, { modalAndSidePageReturnFocusOnClose: true });

      const trigger = screen.getByTestId('trigger');
      trigger.focus();
      expect(document.activeElement).toBe(trigger);

      await userEvent.click(trigger);
      expect(screen.getByTestId(ModalDataTids.close)).toBeInTheDocument();

      await userEvent.click(screen.getByTestId(ModalDataTids.close));
      expect(screen.queryByTestId(ModalDataTids.close)).not.toBeInTheDocument();
      expect(document.activeElement).toBe(trigger);
    });

    it('should not return focus to the trigger button without modalAndSidePageReturnFocusOnClose', async () => {
      const App = () => {
        const [opened, setOpened] = useState(false);
        return (
          <>
            <button data-tid="trigger" onClick={() => setOpened(true)}>
              Open
            </button>
            {opened && (
              <Modal onClose={() => setOpened(false)}>
                <Modal.Body>Content</Modal.Body>
              </Modal>
            )}
          </>
        );
      };

      renderWithReactUIFeatureFlags(<App />, { modalAndSidePageReturnFocusOnClose: false });

      const trigger = screen.getByTestId('trigger');
      trigger.focus();

      await userEvent.click(trigger);
      await userEvent.click(screen.getByTestId(ModalDataTids.close));

      expect(screen.queryByTestId(ModalDataTids.close)).not.toBeInTheDocument();
      expect(document.activeElement).not.toBe(trigger);
    });
  });

  describe('a11y', () => {
    it('should have `aria-modal` attribute set to `true`', () => {
      render(<Modal>test</Modal>);
      expect(screen.getAllByTestId(ModalDataTids.content)[0]).toHaveAttribute('aria-modal', 'true');
    });

    it('should change role to `alertdialog`', () => {
      render(<Modal role="alertdialog" />);

      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    });

    it('passes correct value to `aria-label` attribute', () => {
      const label = 'label';
      render(<Modal aria-label={label} />);

      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });

    it('has correct value on close button aria-label attribute (ru)', () => {
      render(<Modal />);

      expect(screen.getAllByTestId(ModalDataTids.close)[0]).toHaveAttribute(
        'aria-label',
        ModalLocalesRu.closeButtonAriaLabel,
      );
    });

    it('has correct value on close button aria-label attribute (en)', () => {
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <Modal />
        </LocaleContext.Provider>,
      );

      expect(screen.getByTestId(ModalDataTids.close)).toHaveAttribute(
        'aria-label',
        ModalLocalesEn.closeButtonAriaLabel,
      );
    });

    it('sets custom value for `closeButtonAriaLabel` locale', () => {
      const customAriaLabel = 'test';
      render(
        <LocaleContext.Provider value={{ locale: { Modal: { closeButtonAriaLabel: customAriaLabel } } }}>
          <Modal />
        </LocaleContext.Provider>,
      );

      expect(screen.getByTestId(ModalDataTids.close)).toHaveAttribute('aria-label', customAriaLabel);
    });
  });
});
