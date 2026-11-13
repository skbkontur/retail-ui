import 'creevey/playwright';
import { expect } from '@playwright/test';
import { kind, story, test } from 'creevey';

import { tid, waitForAnimationFrame, waitForPopup } from '../../__creevey__/helpers.mjs';

kind('TokenInput', () => {
  story('EmptyWithReference', ({ setStoryParameters }) => {
    setStoryParameters({
      captureElement: '.tokens-test-container',
      skip: {
        "themes don't affect logic": {
          in: /^(?!(chrome2022|firefox2022)$)/,
          tests: ['input fills free space', 'long input wraps only when the textarea line is full'],
        },
        'do not pass on teamcity': {
          in: ['firefox', 'firefox8px', 'firefoxFlat8px', 'firefoxDark', 'firefox2022', 'firefox2022Dark'],
          tests: ['clicked', 'withMenu'],
        },
      },
    });

    test('idle', async (context) => {
      const page = context.webdriver;
      await page.waitForTimeout(100);
      await context.matchImage(await context.takeScreenshot(), 'idle');
    });

    test('clicked', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await context.matchImage(await context.takeScreenshot(), 'clicked');
    });

    test('withMenu', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await page.keyboard.type('a');
      await context.matchImage(await context.takeScreenshot(), 'withMenu');
    });

    test('long input wraps only when the textarea line is full', async (context) => {
      const page = context.webdriver;
      const input = page.locator(tid('TokenInput__root')).getByRole('textbox');
      await input.fill('W');
      await waitForAnimationFrame(page);

      // Find the last character that fits using native textarea layout, independently
      // of TextWidthHelper and the space it reserves for a token's close button.
      const { text, singleLineHeight } = await input.evaluate((element: HTMLTextAreaElement) => {
        const probe = element.cloneNode() as HTMLTextAreaElement;
        const rect = element.getBoundingClientRect();
        probe.removeAttribute('id');
        probe.style.position = 'fixed';
        probe.style.visibility = 'hidden';
        probe.style.width = `${rect.width}px`;
        probe.style.height = `${rect.height}px`;
        // Preserve the textarea's inherited typography.
        element.parentElement?.append(probe);
        try {
          let text = '';
          while (text.length < 1000) {
            probe.value = `${text}W`;
            if (probe.scrollHeight > probe.clientHeight) {
              return { text, singleLineHeight: rect.height };
            }
            text = probe.value;
          }
          throw new Error('Could not find the textarea wrapping boundary');
        } finally {
          probe.remove();
        }
      });

      await input.fill(text);
      await waitForAnimationFrame(page);
      await expect
        .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
        .toBe(singleLineHeight);

      await input.fill(`${text}W`);
      await waitForAnimationFrame(page);
      await expect
        .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
        .toBeGreaterThan(singleLineHeight);
    });

    test('input fills free space', async (context) => {
      const page = context.webdriver;
      const tokenInput = page.locator(tid('TokenInput__root'));
      const label = tokenInput.locator(tid('TokenInput__label'));
      const input = tokenInput.getByRole('textbox');

      const expectInputInFreeSpace = async () => {
        await expect(input).toBeEditable();
        // A context click in the field's free space must hit the textarea.
        await expect
          .poll(() =>
            label.evaluate((element) => {
              const field = element.getBoundingClientRect();
              const input = element.querySelector('textarea');
              const rect = input?.getBoundingClientRect();
              return (
                !!rect && element.ownerDocument.elementFromPoint(field.right - 24, rect.top + rect.height / 2) === input
              );
            }),
          )
          .toBe(true);
      };

      await expectInputInFreeSpace();

      await input.fill('a');
      await expectInputInFreeSpace();

      await input.fill('aaa');
      await page.locator(tid('ComboBoxMenu__item')).getByText('aaa', { exact: true }).click();
      await expect(tokenInput.locator(tid('Token__root'))).toHaveText(['aaa']);
      await expect(input).toHaveValue('');
      await expectInputInFreeSpace();
    });
  });

  story('EmptyCombined', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        'flaky tests': { in: /firefox/ },
      },
    });

    test('selectFirst', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await page.keyboard.type('a');
      await page.waitForTimeout(1000);
      await context.matchImage(await context.takeScreenshot());
    });
  });

  story('CombinedFilled', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        'do not pass on teamcity': { in: ['firefox2022', 'firefox2022Dark'], tests: ['editToken'] },
        flaky: { in: /firefox/, tests: ['selectAndType', 'editToken'] },
      },
    });

    test('selectAndType', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('Token__root')).first().click();
      const selected = await context.takeScreenshot();
      await page.keyboard.type('a');
      await page.waitForTimeout(300);
      await page.mouse.move(0, 0);
      const typed = await context.takeScreenshot();
      await context.matchImages({ selected, typed });
    });

    test('editToken', async (context) => {
      const page = context.webdriver;
      const firstToken = page.locator(tid('Token__root')).first();
      await firstToken.waitFor();
      await firstToken.dblclick();
      await waitForPopup(page);
      await page.waitForTimeout(500);
      const doubleClickOnToken = await context.takeScreenshot();

      const menuItem = page.locator('[data-tid~="ComboBoxMenu__item"]').first();
      await menuItem.waitFor();
      await menuItem.click();
      await page.waitForTimeout(500);
      const clickOnMenuItem = await context.takeScreenshot();

      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);
      const enterOnActiveToken = await context.takeScreenshot();

      await page.keyboard.type('EDITED');
      await page.waitForTimeout(300);
      const editToken = await context.takeScreenshot();

      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);
      const enterAfterEdit = await context.takeScreenshot();
      await context.matchImages({
        doubleClickOnToken,
        clickOnMenuItem,
        enterOnActiveToken,
        editToken,
        enterAfterEdit,
      });
    });
  });

  story('CustomAddButton', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        'do not pass on teamcity': {
          in: ['firefox', 'firefox8px', 'firefoxFlat8px', 'firefoxDark', 'firefox2022', 'firefox2022Dark'],
          tests: ['addButton'],
        },
      },
    });

    test('addButton', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await page.keyboard.type('zzz');
      await context.matchImage(await context.takeScreenshot());
    });
  });

  story('OnUnexpectedInputValidation', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        flacky: {
          in: ['firefox', 'firefox8px', 'firefoxFlat8px', 'firefoxDark', 'firefox2022', 'firefox2022Dark'],
          tests: ['token select', 'token edit'],
        },
      },
    });

    test('token select', async (context) => {
      const page = context.webdriver;
      const tokenInput = page.locator(tid('TokenInput__root'));
      const input = tokenInput.getByRole('textbox');
      const tokens = tokenInput.locator(tid('Token__root'));
      const clearedMessage = page.getByText('Значение "clear" возвращает null и инпут был очищен', { exact: true });

      const fillInput = async (value: string) => {
        await input.fill(value);
        await expect(input).not.toHaveAttribute('aria-busy', 'true');
        // Menu highlighting is scheduled in requestAnimationFrame before Enter can select an item.
        await waitForAnimationFrame(page);
      };

      const clickOutside = async () => {
        // The story has a 40px margin; this point is outside both the input and its menu.
        await page.locator('body').click({ position: { x: 1, y: 1 } });
        await page.locator(tid('PopupContent')).waitFor({ state: 'hidden' });
        await waitForAnimationFrame(page);
      };

      await fillInput('aaa');
      await clickOutside();
      await expect(tokens).toHaveCount(0);
      await expect(input).toHaveValue('aaa');
      await expect(page.getByText('Выберите хотя бы один токен', { exact: true })).toBeVisible();
      const withNotSelectedToken = await context.takeScreenshot();

      await fillInput('aaaccc');
      await clickOutside();
      await expect(tokens).toHaveText(['aaaccc']);
      await expect(input).toHaveValue('');
      const withAutoSelectedTokens = await context.takeScreenshot();

      await fillInput('clear');
      await clickOutside();
      await expect(clearedMessage).toBeVisible();
      const clearedOnNullReturn = await context.takeScreenshot();

      // Select and remove the token explicitly instead of clicking the resized field's center.
      await tokens.first().click();
      await input.press('Backspace');
      await expect(tokens).toHaveCount(0);

      await fillInput('aaa');
      await input.press('Enter');
      await expect(tokens).toHaveText(['aaa']);

      await fillInput('bbb');
      await input.press('Enter');
      await expect(tokens).toHaveText(['aaa', 'bbb']);

      await fillInput('clear');
      await clickOutside();
      await expect(clearedMessage).toBeVisible();
      const withSelectedTokens = await context.takeScreenshot();

      await context.matchImages({
        withNotSelectedToken,
        withAutoSelectedTokens,
        clearedOnNullReturn,
        withSelectedTokens,
      });
    });

    test('token edit', async (context) => {
      const page = context.webdriver;
      const tokenInput = page.locator(tid('TokenInput__root'));
      await tokenInput.click();
      await waitForPopup(page);
      await page.waitForTimeout(300);
      await page.keyboard.type('aaa');
      await page.waitForTimeout(300);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      await page.keyboard.type('bbb');
      await page.waitForTimeout(300);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(500);

      const firstToken = page.locator(tid('Token__root')).first();
      await firstToken.waitFor();
      await firstToken.dblclick();
      await waitForPopup(page);
      await page.waitForTimeout(500);
      await page.keyboard.type('aaa');
      await page.waitForTimeout(300);
      await page.locator('body').click();
      await page.waitForTimeout(500);
      const withSameValue = await context.takeScreenshot();

      await firstToken.dblclick();
      await waitForPopup(page);
      await page.waitForTimeout(500);
      await page.keyboard.type('zzz');
      await page.waitForTimeout(300);
      await page.locator('body').click();
      await page.waitForTimeout(500);
      const withNotEditedToken = await context.takeScreenshot();

      await firstToken.dblclick();
      await waitForPopup(page);
      await page.waitForTimeout(500);
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await page.keyboard.press('Backspace');
      await page.waitForTimeout(300);
      await page.keyboard.type('clear');
      await page.waitForTimeout(300);
      await page.locator('body').click();
      await page.waitForTimeout(500);
      const withRemovedToken = await context.takeScreenshot();

      await firstToken.dblclick();
      await waitForPopup(page);
      await page.waitForTimeout(500);
      await page.keyboard.type('EDITED');
      await page.waitForTimeout(300);
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(300);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      await page.locator('body').click();
      await page.waitForTimeout(500);
      const withEditedToken = await context.takeScreenshot();

      await context.matchImages({ withSameValue, withNotEditedToken, withRemovedToken, withEditedToken });
    });
  });

  story('FullWidthMenu', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        'do not pass on teamcity': {
          in: ['firefox', 'firefox8px', 'firefoxFlat8px', 'firefoxDark', 'firefox2022', 'firefox2022Dark'],
          tests: ['selectFirst'],
        },
      },
    });

    test('selectFirst', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await page.keyboard.type('a');
      await context.matchImage(await context.takeScreenshot());
    });
  });

  story('CustomRenderTotalCount', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        'do not pass on teamcity': {
          in: ['firefox', 'firefox8px', 'firefoxFlat8px', 'firefoxDark', 'firefox2022', 'firefox2022Dark'],
          tests: ['renderTotalCount'],
        },
      },
    });

    test('renderTotalCount', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await page.waitForTimeout(1000);
      await context.matchImage(await context.takeScreenshot());
    });
  });

  story('WithPlaceholderAndWidth', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: {
        flaky: { in: /firefox/, tests: ['selected'] },
      },
    });
    test('idle', async (context) => {
      await context.matchImage(await context.takeScreenshot());
    });

    test('selected', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('TokenInput__root')).click();
      await waitForPopup(page);
      await page.keyboard.type('a');
      await page.waitForTimeout(1000);
      await page.locator('[data-tid~="Menu__root"]').click();
      await page.waitForTimeout(1000);
      await context.matchImage(await context.takeScreenshot());
    });
  });

  story('Size', ({ setStoryParameters }) => {
    setStoryParameters({
      captureElement: '[data-tid="Gapped__vertical"]',
    });

    test('MenuItem inherits size', async (context) => {
      const page = context.webdriver;
      await page.keyboard.press('Tab');
      const tab1 = await context.takeScreenshot();

      await page.keyboard.press('Tab');
      const tab2 = await context.takeScreenshot();

      await page.keyboard.press('Tab');
      const tab3 = await context.takeScreenshot();

      await context.matchImages({ tab1, tab2, tab3 });
    });
  });

  story('VariousMenuPositions', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: { 'chrome only': { in: /^(?!\bchrome2022\b)/ } },
    });

    test('all positions in viewport', async (context) => {
      async function clickOnTokenInput(tid: string): Promise<Buffer> {
        const page = context.webdriver;
        await page.locator(`[data-tid~="${tid}"]`).click();
        await page.waitForTimeout(800);
        return await context.takeScreenshot();
      }

      const leftTop = await clickOnTokenInput('TokenInputViewLeftTop');
      const leftMiddle = await clickOnTokenInput('TokenInputViewLeftMiddle');
      const leftBottom = await clickOnTokenInput('TokenInputViewLeftBottom');
      const rightTop = await clickOnTokenInput('TokenInputViewRightTop');
      const rightMiddle = await clickOnTokenInput('TokenInputViewRightMiddle');
      const rightBottom = await clickOnTokenInput('TokenInputViewRightBottom');

      await context.matchImages({ leftTop, leftMiddle, leftBottom, rightTop, rightMiddle, rightBottom });
    });
  });

  story('LotOfTokens', () => {
    test('maxHeight', async (context) => {
      const page = context.webdriver;
      async function clickOnToken(num: number): Promise<Buffer> {
        const tokens = page.locator('[data-tid~="Token__root"]');
        await tokens.nth(num).click();
        await page.waitForTimeout(100);
        return await context.takeScreenshot();
      }

      const firstToken = await clickOnToken(0);
      await page.locator(tid('TokenInput__label')).click({ position: { x: 330, y: 5 } });
      await page.waitForTimeout(100);
      const tokeInput = await context.takeScreenshot();
      const lastToken = await clickOnToken(29);
      await page.locator(tid('TokenInput__label')).click({ position: { x: 330, y: 5 } });
      await page.waitForTimeout(100);
      const tokeInputAgain = await context.takeScreenshot();

      await context.matchImages({ firstToken, tokeInput, lastToken, tokeInputAgain });
    });
  });

  story('MaxHeightAndPlaceholder', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: { "themes don't affect logic": { in: /^(?!\bchrome2022\b)/ } },
    });

    test('recalculates height when editing the same text', async (context) => {
      const page = context.webdriver;
      const tokenInput = page.locator(tid('TokenInput__root'));
      const input = tokenInput.getByRole('textbox');
      // Fits one line at the story's 250px width, but wraps with the close button spacer.
      const text = '0'.repeat(28);

      await input.fill(text);
      await expect(input).not.toHaveAttribute('aria-busy', 'true');
      await waitForAnimationFrame(page);
      const singleLineHeight = await input.evaluate((element) => element.getBoundingClientRect().height);
      await input.press('Enter');
      const token = tokenInput.locator(tid('Token__root'));
      await expect(token).toHaveText(text);

      await input.fill(text);
      await token.dblclick();
      await expect(input).toHaveValue(text);
      await expect
        .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
        .toBeGreaterThan(singleLineHeight);

      await page.locator('body').click({ position: { x: 1, y: 1 } });
      await expect(input).toHaveValue(text);
      await expect
        .poll(() => input.evaluate((element) => element.getBoundingClientRect().height))
        .toBe(singleLineHeight);
    });

    test('add tokens', async (context) => {
      const page = context.webdriver;
      const tokenInput = page.locator(tid('TokenInput__root'));
      const input = tokenInput.getByRole('textbox');
      const tokens = tokenInput.locator(tid('Token__root'));

      const fillInput = async (value: string) => {
        await input.fill(value);
        await expect(page.getByText(`Добавить «${value}»`, { exact: true })).toBeVisible();
        await waitForAnimationFrame(page);
      };

      const plain = await context.takeScreenshot();

      await fillInput('0000000');
      const firstToken = await context.takeScreenshot();
      await input.press('Enter');
      await expect(tokens).toHaveText(['0000000']);

      await fillInput('0000001');
      const secondToken = await context.takeScreenshot();
      await input.press('Enter');
      await expect(tokens).toHaveText(['0000000', '0000001']);

      await fillInput('0000002');
      const thirdToken = await context.takeScreenshot();
      await context.matchImages({ 0: plain, 1: firstToken, 2: secondToken, 3: thirdToken });
    });
  });
});
