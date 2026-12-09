import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

import { Toast, ToastDataTids } from '../Toast.js';

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('renders', () => {
    act(() => {
      expect(() => render(<Toast />)).not.toThrow();
    });
  });

  it("doesn't throw on push", () => {
    const toastRef = React.createRef<Toast>();
    render(<Toast ref={toastRef} />);
    act(() => {
      expect(() => toastRef.current?.push('message')).not.toThrow();
    });
  });

  it('shows right message', () => {
    const message = 'message';
    const toastRef = React.createRef<Toast>();
    render(<Toast ref={toastRef} />);
    act(() => {
      toastRef.current?.push(message);
    });
    expect(screen.getByTestId(ToastDataTids.toastView)).toHaveTextContent(message);
  });

  it('hides message after interval', () => {
    const toastRef = React.createRef<Toast>();
    render(<Toast ref={toastRef} />);
    act(() => {
      toastRef.current?.push('message');
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.queryByTestId(ToastDataTids.toastView)).not.toBeInTheDocument();
  });

  it('does not hide message with showTime Infinity', () => {
    const toastRef = React.createRef<Toast>();
    render(<Toast ref={toastRef} />);
    act(() => {
      toastRef.current?.push('message', { showTime: Infinity });
    });
    act(() => {
      // При `Infinity` таймер не ставится вовсе, поэтому тост должен пережить прогон всех таймеров.
      vi.runAllTimers();
    });
    expect(screen.getByTestId(ToastDataTids.toastView)).toBeInTheDocument();
  });

  it('calls onPush at push', () => {
    const toastRef = React.createRef<Toast>();
    const onPush = vi.fn();
    render(<Toast onPush={onPush} ref={toastRef} />);
    act(() => {
      toastRef.current?.push('somemessage');
    });
    expect(onPush.mock.calls[0][0]).toBe('somemessage');
    expect(onPush.mock.calls).toHaveLength(1);
  });

  it('calls onClose after close', () => {
    const toastRef = React.createRef<Toast>();
    const onClose = vi.fn();
    render(<Toast onClose={onClose} ref={toastRef} />);
    act(() => {
      toastRef.current?.push('message');
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onClose.mock.calls[0][0]).toBe('message');
    expect(onClose.mock.calls).toHaveLength(1);
  });

  it('support actions in tosts', () => {
    const actionLabel = 'action';
    const toastRef = React.createRef<Toast>();
    render(<Toast ref={toastRef} />);
    act(() => {
      toastRef.current?.push('message', {
        action: {
          label: actionLabel,
          handler: () => undefined,
        },
      });
    });
    expect(screen.getByTestId(ToastDataTids.action)).toBeInTheDocument();
    expect(screen.getByTestId(ToastDataTids.action)).toHaveTextContent(actionLabel);
  });

  it('passes right actions in tosts', async () => {
    const toastRef = React.createRef<Toast>();
    const handler = vi.fn();

    render(<Toast ref={toastRef} />);
    act(() => {
      toastRef.current?.push('message', {
        action: {
          label: 'action',
          handler,
        },
      });
    });
    act(() => {
      fireEvent.click(screen.getByTestId(ToastDataTids.action));
    });
    expect(handler).toHaveBeenCalled();
  });

  it('has correct data-tids', () => {
    const toastRef = React.createRef<Toast>();
    const customDataTid = 'custom-data-tid';
    render(<Toast data-tid={customDataTid} ref={toastRef} />);

    act(() => {
      toastRef.current?.push('message');
    });

    expect(screen.getByTestId(customDataTid)).toBeInTheDocument();
    expect(screen.getByTestId(ToastDataTids.toastView)).toBeInTheDocument();
  });
});
