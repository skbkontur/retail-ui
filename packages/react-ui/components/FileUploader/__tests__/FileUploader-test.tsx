import type { Emotion } from '@emotion/css/create-instance';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import React, { useRef, useState } from 'react';

import { BasicTheme } from '../../../internal/themes/BasicTheme.js';
import { defaultLangCode } from '../../../lib/locale/constants.js';
import { LangCodes, LocaleContext } from '../../../lib/locale/index.js';
import { SizeControlContext } from '../../../lib/size/SizeControlContext.js';
import { ThemeContext } from '../../../lib/theming/ThemeContext.js';
import { LIGHT_THEME_6_8 } from '../../../lib/theming/themes/LightTheme.js';
import type { SizeProp } from '../../../lib/types/props.js';
import { delay } from '../../../lib/utils.js';
import { FileUploader, FileUploaderDataTids } from '../FileUploader.js';
import type { FileUploaderProps } from '../FileUploader.js';
import { getJsStyles } from '../FileUploader.styles.js';
import { FileUploaderFile, FileUploaderFileDataTids } from '../FileUploaderFile.js';
import { FileUploaderFileDataTids as FileUploaderFileListDataTids } from '../FileUploaderFileList/FileUploaderFileList.js';
import type { FileUploaderAttachedFile } from '../fileUtils.js';
import { createFile } from '../fileUtils.js';
import { FileUploaderLocaleHelper } from '../locale/index.js';

const renderComponent = (localeProviderValue = {}, props: FileUploaderProps = {}) =>
  render(
    <LocaleContext.Provider value={localeProviderValue}>
      <FileUploader {...props} />
    </LocaleContext.Provider>,
  );

const getBaseButtonContent = (): string | undefined => {
  const content = screen.getByTestId(FileUploaderDataTids.content).textContent?.replace(/\s/g, ' ');
  return content;
};

const getFilesList = () => {
  return screen.queryByTestId(FileUploaderFileListDataTids.fileList);
};

const renderAndGetFileSize = (getComponent: (renderFile: FileUploaderProps['renderFile']) => React.ReactElement) => {
  let size: SizeProp | undefined;
  const renderFile: FileUploaderProps['renderFile'] = (props) => {
    size = props.size;
    return null;
  };

  const { unmount } = render(getComponent(renderFile));
  unmount();

  if (!size) {
    throw new Error('FileUploader size was not resolved');
  }

  return size;
};

const addFiles = async (files: File[]) => {
  await act(async () => {
    const input = screen.getByTestId(FileUploaderDataTids.input);
    if (input !== null) {
      fireEvent.change(input, { target: { files } });
    }
    // ждем отрисовки файлов
    await delay(100);
  });
};

const removeFile = async (filename?: string) => {
  await act(async () => {
    if (filename) {
      const element = screen
        .getByText(filename)
        .closest(`[data-tid="${FileUploaderFileDataTids.file}"]`) as HTMLElement;
      const removeIcon = within(element).getByTestId(FileUploaderFileDataTids.fileIcon);
      await userEvent.click(removeIcon);
    } else {
      await userEvent.click(screen.getByTestId(FileUploaderFileDataTids.fileIcon));
    }
  });
};

const getFile = () => new Blob(['fileContents'], { type: 'text/plain' }) as File;

const fastItemValueLookup = Symbol('item-value');

class DataTransferItemList extends Array {
  /**
   * https://html.spec.whatwg.org/multipage/dnd.html#dom-datatransferitemlist-add
   */
  add(stringValueOrFile: File | string, stringMimeType: string): DataTransferItem | null {
    if (stringValueOrFile instanceof File) {
      const item = {
        kind: 'file',
        type: stringValueOrFile.type,
        getAsFile: () => stringValueOrFile,
        getAsString() {},
        webkitGetAsEntry() {
          throw new Error('webkitGetAsEntry() not implemented');
        },
        [fastItemValueLookup]: stringValueOrFile,
      };
      this.push(item);
      return item;
    }
    if (typeof stringValueOrFile === 'string') {
      const type = stringMimeType.toLocaleLowerCase();
      const exists = this.some((item) => item.kind === 'string' && item.type === type);
      if (exists) {
        throw new DOMException('NotSupportedError');
      }

      const item = {
        kind: 'string',
        type,
        getAsFile: () => null,
        getAsString: (callback: (arg0: string) => void) => setTimeout(() => callback(stringValueOrFile)),
        webkitGetAsEntry() {
          throw new Error('webkitGetAsEntry() not implemented');
        },
        [fastItemValueLookup]: stringValueOrFile,
      };
      this.push(item);
      return item;
    }
    throw new Error('Unexpected arguments. Expected: .add(file: File) or .add(data: string, type: string)');
  }

  remove(index: number): void {
    this.splice(index, 1);
  }

  clear(): void {
    this.length = 0;
  }
}

describe('FileUploader', () => {
  const originalDT = global.DataTransfer;
  const originalFiles = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'files');

  beforeAll(() => {
    global.DataTransfer = class DataTransfer {
      public items: DataTransferItemList;
      public files: FileList;
      public dropEffect: 'none' | 'copy' | 'link' | 'move' = 'none';
      public effectAllowed:
        | 'none'
        | 'copy'
        | 'copyLink'
        | 'copyMove'
        | 'link'
        | 'linkMove'
        | 'move'
        | 'all'
        | 'uninitialized' = 'uninitialized';
      public types: readonly string[] = [];

      constructor() {
        this.items = new DataTransferItemList();
        this.files = this.items as unknown as FileList;
      }

      getData(): string {
        return '';
      }

      setData(): void {
        // Mock implementation
      }

      clearData(): void {
        // Mock implementation
      }

      setDragImage(): void {
        // Mock implementation
      }
    } as unknown as typeof DataTransfer;
  });

  beforeEach(() =>
    Object.defineProperty(HTMLInputElement.prototype, 'files', {
      writable: true,
      value: [],
    }),
  );

  afterAll(() => {
    global.DataTransfer = originalDT;
    if (originalFiles) {
      Object.defineProperty(HTMLInputElement.prototype, 'files', originalFiles);
    }
  });

  describe('Locale', () => {
    it('render without LocaleProvider', () => {
      render(<FileUploader />);
      const expectedText = FileUploaderLocaleHelper.get(defaultLangCode).chooseFile;

      expect(screen.getByTestId(FileUploaderDataTids.link)).toHaveTextContent(expectedText);
    });

    it('render default locale', () => {
      renderComponent();
      const expectedText = FileUploaderLocaleHelper.get(defaultLangCode).chooseFile;

      expect(screen.getByTestId(FileUploaderDataTids.link)).toHaveTextContent(expectedText);
    });

    it('render correct locale when set langCode', () => {
      renderComponent({ langCode: LangCodes.en_GB });
      const expectedText = FileUploaderLocaleHelper.get(LangCodes.en_GB).chooseFile;

      expect(screen.getByTestId(FileUploaderDataTids.link)).toHaveTextContent(expectedText);
    });

    it('render locale for file size', async () => {
      const file = createFile('test.txt');
      const renderFile: FileUploaderProps['renderFile'] = (props) => <FileUploaderFile {...props} showSize />;
      render(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <FileUploader renderFile={renderFile} />
        </LocaleContext.Provider>,
      );
      await addFiles([file]);

      expect(screen.getByTestId(FileUploaderFileDataTids.fileSize)).toHaveTextContent('7 Bytes');
    });

    it('render custom locale', () => {
      const customText = 'custom text';
      renderComponent({
        locale: {
          FileUploader: {
            chooseFile: customText,
            requestErrorText: customText,
          },
        },
      });

      expect(screen.getByTestId(FileUploaderDataTids.link)).toHaveTextContent(customText);
    });

    it('updates when langCode changes', () => {
      const expectedText = FileUploaderLocaleHelper.get(LangCodes.en_GB).chooseFile;

      const { rerender } = render(
        <LocaleContext.Provider value={{}}>
          <FileUploader />
        </LocaleContext.Provider>,
      );

      rerender(
        <LocaleContext.Provider value={{ langCode: LangCodes.en_GB }}>
          <FileUploader />
        </LocaleContext.Provider>,
      );

      expect(screen.getByTestId(FileUploaderDataTids.link)).toHaveTextContent(expectedText);
    });
  });

  describe('size', () => {
    it('applies size from SizeControlContext', () => {
      expect(renderAndGetFileSize((renderFile) => <FileUploader renderFile={renderFile} />)).toBe('small');
      expect(renderAndGetFileSize((renderFile) => <FileUploader size="medium" renderFile={renderFile} />)).toBe(
        'medium',
      );
      expect(
        renderAndGetFileSize((renderFile) => (
          <SizeControlContext.Provider value={{ size: 'medium' }}>
            <FileUploader renderFile={renderFile} />
          </SizeControlContext.Provider>
        )),
      ).toBe('medium');
    });

    it('prefers explicit size prop over SizeControlContext', () => {
      expect(
        renderAndGetFileSize((renderFile) => (
          <SizeControlContext.Provider value={{ size: 'large' }}>
            <FileUploader size="small" renderFile={renderFile} />
          </SizeControlContext.Provider>
        )),
      ).toBe('small');
    });
  });

  describe('Handlers', () => {
    const renderComp = (props: FileUploaderProps) => render(<FileUploader {...props} />);
    let file: File;

    const readFile = {
      id: expect.any(String),
      originalFile: expect.any(Blob),
      status: 'Attached',
      validationResult: { isValid: true, message: undefined },
    };

    beforeEach(() => {
      file = getFile();
    });

    describe('onFocus', () => {
      it('should handle onFocus, when element focuses by tab', async () => {
        const onFocus = vi.fn();
        renderComp({ onFocus });

        await userEvent.tab();
        const input = screen.getByTestId(FileUploaderDataTids.input);
        expect(input).toHaveFocus();
        expect(onFocus).toHaveBeenCalledTimes(1);
      });

      it('should not handle focus if element is disabled', async () => {
        const onFocus = vi.fn();
        renderComp({ onFocus, disabled: true });

        await userEvent.tab();
        const input = screen.getByTestId(FileUploaderDataTids.input);

        expect(input).not.toHaveFocus();
        expect(onFocus).not.toHaveBeenCalled();
      });
    });

    describe('onBlur', () => {
      it('should handle onFocus, when element focuses by tab', async () => {
        const onBlur = vi.fn();
        renderComp({ onBlur });

        await userEvent.tab();
        const input = screen.getByTestId(FileUploaderDataTids.input);
        expect(input).toHaveFocus();
        if (input !== null) {
          fireEvent.blur(input);
        }
        expect(onBlur).toHaveBeenCalledTimes(1);
      });
    });

    describe('onAttach', () => {
      it('should handle onAttach, when select file', async () => {
        const onAttach = vi.fn();
        renderComp({ onAttach });

        await addFiles([file]);

        expect(onAttach).toHaveBeenCalledTimes(1);
        expect(onAttach).toHaveBeenCalledWith([readFile]);
      });

      it('should handle onAttach, when all files aren"t valid', async () => {
        const onAttach = vi.fn();
        renderComp({
          onAttach,
          validateBeforeUpload: () => Promise.resolve('validation error'),
          multiple: true,
        });

        await addFiles([file, file]);

        expect(onAttach).toHaveBeenCalledTimes(1);
        expect(onAttach).toHaveBeenCalledWith([readFile, readFile]);
      });

      it('should handle onAttach by one, when add files by one', async () => {
        const onAttach = vi.fn();
        renderComp({ onAttach });

        await addFiles([file]);

        expect(onAttach).toHaveBeenCalledTimes(1);
        expect(onAttach).toHaveBeenCalledWith([readFile]);

        await addFiles([file]);

        expect(onAttach).toHaveBeenCalledTimes(2);
        expect(onAttach).toHaveBeenCalledWith([readFile]);
      });
    });

    describe('onRemove', () => {
      it('should handle onRemove, when click delete button', async () => {
        const onRemove = vi.fn();
        renderComp({ onRemove, multiple: true });

        await addFiles([file]);
        await removeFile();

        expect(onRemove).toHaveBeenCalledTimes(1);
      });

      it('should handle onRemove, when reselect file in single control', async () => {
        const onRemove = vi.fn();
        renderComp({ onRemove });

        await addFiles([file]);
        await addFiles([file]);

        expect(onRemove).toHaveBeenCalledTimes(1);
      });
    });

    describe('onValueChange', () => {
      it('should handle onValueChange with current files when select files', async () => {
        const onValueChange = vi.fn();
        renderComp({ onValueChange });

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith([readFile]);
      });

      it('should handle onValueChange with empty array when remove last file', async () => {
        const onValueChange = vi.fn();
        renderComp({ onValueChange });

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith([readFile]);

        await removeFile();

        expect(onValueChange).toHaveBeenCalledTimes(2);
        expect(onValueChange).toHaveBeenCalledWith([]);
      });

      it('should handle onValueChange with all attached files for multiple control', async () => {
        const onValueChange = vi.fn();
        renderComp({ onValueChange, multiple: true });

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith([readFile]);

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(2);
        expect(onValueChange).toHaveBeenCalledWith([readFile, readFile]);
      });

      it('should handle onValueChange 2 times after second add for single control', async () => {
        const onValueChange = vi.fn();
        const onRemove = vi.fn();
        renderComp({ onValueChange, onRemove });

        await addFiles([file]);

        expect(onRemove).toHaveBeenCalledTimes(0);
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith([readFile]);

        await addFiles([file]);

        expect(onRemove).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledTimes(2);
        expect(onValueChange).toHaveBeenCalledWith([readFile]);
      });

      it('should handle onValueChange after status changing', async () => {
        const onValueChange = vi.fn();
        const request = vi.fn(() => Promise.resolve());
        renderComp({ onValueChange, request });

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(2);
      });

      it('should handle onValueChange after file validation changing', async () => {
        const onValueChange = vi.fn();
        const validateBeforeUpload = () => Promise.resolve('validation error');
        renderComp({ onValueChange, validateBeforeUpload });

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(2);
      });

      it('should handle onValueChange after reset', async () => {
        const onValueChange = vi.fn();
        const ref = React.createRef<FileUploader>();
        render(<FileUploader onValueChange={onValueChange} ref={ref} />);

        await addFiles([file]);

        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith([readFile]);

        ref.current?.reset();
        await delay(100);

        expect(onValueChange).toHaveBeenCalledTimes(2);
        expect(onValueChange).toHaveBeenCalledWith([]);
      });
    });

    describe('request, onRequestSuccess, onRequestError', () => {
      let request: (file: FileUploaderAttachedFile) => Promise<void>;
      let onRequestSuccess: () => void;
      let onRequestError: () => void;

      beforeEach(() => {
        request = vi.fn(() => Promise.resolve());
        onRequestSuccess = vi.fn();
        onRequestError = vi.fn();
      });

      it('should handle request and onRequestSuccess after selection of valid file', async () => {
        renderComp({ request, onRequestSuccess, onRequestError });

        await addFiles([file]);

        expect(request).toHaveBeenCalledTimes(1);
        expect(request).toHaveBeenCalledWith(readFile);
        expect(onRequestSuccess).toHaveBeenCalledTimes(1);
        expect(onRequestSuccess).toHaveBeenCalledWith(expect.any(String));
        expect(onRequestError).toHaveBeenCalledTimes(0);
      });

      it('should handle one request for one valid and one invalid files', async () => {
        let count = 0;
        const validateBeforeUpload = () => {
          count++;
          const result = count % 2 === 0 ? null : 'Ошибка';
          return Promise.resolve(result);
        };
        renderComp({
          request,
          onRequestSuccess,
          onRequestError,
          validateBeforeUpload,
          multiple: true,
        });

        await addFiles([file, file]);

        expect(request).toHaveBeenCalledTimes(1);
        expect(request).toHaveBeenCalledWith(readFile);
        expect(onRequestSuccess).toHaveBeenCalledTimes(1);
        expect(onRequestSuccess).toHaveBeenCalledWith(expect.any(String));
        expect(onRequestError).toHaveBeenCalledTimes(0);
      });

      it('shouldn"t handle request after selection of invalid file', async () => {
        renderComp({
          request,
          onRequestSuccess,
          onRequestError,
          validateBeforeUpload: () => Promise.resolve('ERROR'),
        });

        await addFiles([file]);

        expect(request).toHaveBeenCalledTimes(0);
        expect(onRequestSuccess).toHaveBeenCalledTimes(0);
        expect(onRequestError).toHaveBeenCalledTimes(0);
      });

      it('should handle request and onRequestError after file selection and throw error on upload file', async () => {
        request = vi.fn(() => Promise.reject());
        renderComp({ request, onRequestSuccess, onRequestError });

        await addFiles([file]);

        expect(request).toHaveBeenCalledTimes(1);
        expect(onRequestSuccess).toHaveBeenCalledTimes(0);
        expect(onRequestError).toHaveBeenCalledTimes(1);
        expect(onRequestError).toHaveBeenCalledWith(expect.any(String));
      });
    });

    describe('validateBeforeUpload', () => {
      it('should handle validateBeforeUpload for every files', async () => {
        const request = vi.fn(() => Promise.resolve());
        const validateBeforeUpload = vi.fn(() => Promise.resolve(null));
        renderComp({ request, validateBeforeUpload, multiple: true });

        await addFiles([file, file]);

        expect(validateBeforeUpload).toHaveBeenCalledTimes(2);
        expect(request).toHaveBeenCalledTimes(2);
      });

      it('should handle validateBeforeUpload before request', async () => {
        let count = 1;
        let requestOrder = 0;
        let validationOrder = 0;
        const increment = () => count++;

        const request = vi.fn(() => {
          requestOrder = increment();
          return Promise.resolve();
        });
        const validateBeforeUpload = vi.fn(() => {
          validationOrder = increment();
          return Promise.resolve(null);
        });
        renderComp({ request, validateBeforeUpload });

        await addFiles([file]);

        expect(validateBeforeUpload).toHaveBeenCalledTimes(1);
        expect(request).toHaveBeenCalledTimes(1);
        expect(validationOrder).toBeLessThan(requestOrder);
      });
    });

    it('should handle one request, validateBeforeUpload, onAttach, onValueChange for single control, if try add several files', async () => {
      const request = vi.fn();
      const validateBeforeUpload = vi.fn();
      const onAttach = vi.fn();
      const onValueChange = vi.fn();
      renderComp({ request, validateBeforeUpload, onAttach, onValueChange });

      await addFiles([file, file, file]);

      expect(request).toHaveBeenCalledTimes(1);
      expect(validateBeforeUpload).toHaveBeenCalledTimes(1);

      expect(onAttach).toHaveBeenCalledTimes(1);
      expect(onAttach).toHaveBeenCalledWith([readFile]);

      expect(onValueChange).toHaveBeenCalledTimes(3);
      expect(onValueChange).toHaveBeenCalledWith([readFile]);
    });
  });

  describe('hideFiles', () => {
    const expectation = async () => {
      const locale = FileUploaderLocaleHelper.get(defaultLangCode);
      const { chooseFile } = locale;
      const expectedText = `${chooseFile} `;

      expect(getBaseButtonContent()).toBe(expectedText);

      await addFiles([getFile(), getFile()]);

      expect(getFilesList()).not.toBeInTheDocument();
      expect(getBaseButtonContent()).toBe(expectedText);
    };

    it('shouldn"t render files for multiple control', async () => {
      render(<FileUploader multiple hideFiles />);
      await expectation();
    });

    it('shouldn"t render file for single control', async () => {
      render(<FileUploader hideFiles />);
      await expectation();
    });
  });

  describe('renderFile', () => {
    const fileItem = 'fileItem';
    const fileSize = '7 Байт';
    const renderFile = () => fileItem;
    const renderFileWithProps: FileUploaderProps['renderFile'] = (props) => {
      return <FileUploaderFile {...props} showSize />;
    };

    it('should render custom file item control', async () => {
      render(<FileUploader multiple renderFile={renderFile} />);

      await addFiles([getFile()]);

      expect(getFilesList()).toHaveTextContent(fileItem);
    });

    it('should render correctly when props argument is used', async () => {
      const { rerender } = render(<FileUploader renderFile={renderFileWithProps} />);

      await addFiles([createFile(''), createFile('')]);

      expect(screen.getByTestId(FileUploaderDataTids.content)).toHaveTextContent(fileSize);

      rerender(<FileUploader multiple renderFile={renderFileWithProps} />);

      expect(getFilesList()).toHaveTextContent(fileSize);
    });
  });

  describe('rootNode', () => {
    it('getRootNode is defined', () => {
      const ref = React.createRef<FileUploader>();
      render(<FileUploader ref={ref} />);

      expect(ref.current?.getRootNode).toBeDefined();
    });

    it('getRootNode returns correct node', () => {
      const ref = React.createRef<FileUploader>();
      render(<FileUploader ref={ref} />);

      const rootNode = ref.current?.getRootNode?.();
      expect(rootNode).toBeInTheDocument();
      expect(rootNode).toBe(screen.getByTestId(FileUploaderDataTids.root));
    });
  });

  describe('initialFiles', () => {
    describe('single mode', () => {
      it('should remove file', async () => {
        render(<FileUploader multiple={false} initialFiles={[createFile('test.txt')]} />);
        expect(screen.getByText('test.txt')).toBeInTheDocument();
        await removeFile('test.txt');
        expect(screen.queryByText('test.txt')).not.toBeInTheDocument();
        screen.debug();
      });

      it('should render one initialFile when many files', () => {
        render(<FileUploader multiple={false} initialFiles={[createFile('test.txt'), createFile('test2.txt')]} />);

        expect(screen.getByText('test.txt')).toBeInTheDocument();
        expect(screen.queryByText('test2.txt')).not.toBeInTheDocument();
      });
    });

    describe('multiple mode', () => {
      it('should remove multiple files', async () => {
        render(<FileUploader multiple initialFiles={[createFile('test.txt'), createFile('test2.txt')]} />);

        expect(screen.getByText('test.txt')).toBeInTheDocument();
        expect(screen.getByText('test2.txt')).toBeInTheDocument();

        await removeFile('test.txt');
        expect(screen.queryByText('test.txt')).not.toBeInTheDocument();
        expect(screen.getByText('test2.txt')).toBeInTheDocument();

        await removeFile('test2.txt');
        expect(screen.queryByText('test.txt')).not.toBeInTheDocument();
      });
    });
  });

  describe('methods exposed in ref', () => {
    const TestComponent = () => {
      const fileUploaderRef = useRef<FileUploader>(null);
      const [fileList, setFileList] = useState<FileUploaderAttachedFile[]>([]);
      return (
        <>
          <FileUploader ref={fileUploaderRef} multiple onValueChange={(files) => setFileList(files)} />
          {fileList.map((file) => {
            return (
              <button key={file.id} onClick={() => fileUploaderRef.current?.removeFile(file.id)}>
                Delete file
              </button>
            );
          })}
          <button onClick={() => fileUploaderRef.current?.reset()}>Reset</button>
        </>
      );
    };
    it('removeFiles should delete files completely', async () => {
      render(<TestComponent />);
      const input = screen.getByTestId(`${FileUploaderDataTids.input}`) as HTMLInputElement;
      const files = [createFile('foo'), createFile('bar')];
      await addFiles(files);

      expect(input.files?.length).toBe(files.length);

      await userEvent.click(screen.getAllByRole('button')[0]);

      expect(input.files?.length).toBe(1);
      expect(screen.queryByText('bar')).toBeInTheDocument();
      expect(screen.queryByText('foo')).not.toBeInTheDocument();
    });

    it('reset should remove files completely', async () => {
      render(<TestComponent />);
      const input = screen.getByTestId(`${FileUploaderDataTids.input}`) as HTMLInputElement;
      const files = [createFile('bar')];

      await addFiles(files);
      await userEvent.click(screen.getByText('Reset'));

      expect(input.files?.length).toBe(0);
      expect(screen.queryByText('bar')).not.toBeInTheDocument();

      await addFiles(files);
      expect(screen.queryByText('bar')).toBeInTheDocument();
    });
  });

  describe('drag-and-drop', () => {
    it('should not accept multiple files in single mode', async () => {
      renderComponent();
      await addFiles([createFile('1', '1'), createFile('2', '2'), createFile('3', '3')]);
      expect(getFilesList()).toBeNull();
    });
  });

  describe('styles', () => {
    it('windowDragOver does not throw on calcPulse call', () => {
      const emotion = {
        css: () => 'mock-class',
        keyframes: () => 'mock-keyframes-name',
      } as Emotion;

      const styles = getJsStyles(emotion);
      expect(() => styles.windowDragOver(BasicTheme)).not.toThrow();

      const className = styles.windowDragOver(BasicTheme);
      expect(typeof className).toBe('string');
      expect(className.length).toBeGreaterThan(0);
    });
  });

  describe('progressive border radius', () => {
    const sizes: Array<[SizeProp, string]> = [
      ['small', '8px'],
      ['medium', '10px'],
      ['large', '12px'],
    ];

    it.each(sizes)('row view: %s size uses %s on root, upload button, file wrapper and remove icon', (size, radius) => {
      const { container } = render(
        <ThemeContext.Provider value={LIGHT_THEME_6_8}>
          <FileUploader size={size} multiple initialFiles={[createFile('test.txt')]} />
        </ThemeContext.Provider>,
      );

      const root = screen.getByTestId(FileUploaderDataTids.root);
      const uploadButton = container.querySelector('label');
      const fileRoot = screen.getByTestId(FileUploaderFileDataTids.file);
      const fileWrapper = fileRoot.parentElement?.parentElement;
      const removeIcon = within(fileRoot).getByTestId(FileUploaderFileDataTids.fileIcon);

      expect(getComputedStyle(root).borderRadius).toBe(radius);
      expect(uploadButton).not.toBeNull();
      expect(getComputedStyle(uploadButton as HTMLLabelElement).borderRadius).toBe(radius);
      expect(fileWrapper).not.toBeNull();
      expect(getComputedStyle(fileWrapper as Element).borderRadius).toBe(radius);
      expect(getComputedStyle(removeIcon).borderRadius).toBe(radius);
    });

    it.each(sizes)('tile view: %s size uses %s on root, upload button and file type icon', (size, radius) => {
      const { container } = render(
        <ThemeContext.Provider value={LIGHT_THEME_6_8}>
          <FileUploader size={size} view="tile" multiple initialFiles={[createFile('test.txt')]} />
        </ThemeContext.Provider>,
      );

      const root = screen.getByTestId(FileUploaderDataTids.root);
      const uploadButton = container.querySelector('label');
      const fileTypeIcon = screen.getByTestId(FileUploaderFileDataTids.fileTypeIcon);

      expect(getComputedStyle(root).borderRadius).toBe(radius);
      expect(uploadButton).not.toBeNull();
      expect(getComputedStyle(uploadButton as HTMLLabelElement).borderRadius).toBe(radius);
      expect(getComputedStyle(fileTypeIcon).borderRadius).toBe(radius);
    });
  });
});
