import { story, kind, test } from 'creevey';
import 'creevey/playwright';
import { tid } from '../../../components/__creevey__/helpers.mjs';

kind('ThemeVersions/6_6', () => {
  story('SidePageCloseButton6_6', ({ setStoryParameters }) => {
    setStoryParameters({
      captureElement: null,
      skip: {
        'no themes': { in: /^(?!\b(chrome2022)\b)/ },
      },
    });

    test('close button focus', async (context) => {
      const page = context.webdriver;
      const closeButtonSelector = tid('SidePage__close');

      await page.locator(tid('open-side-page')).click();
      await page.waitForTimeout(1000);

      await page.keyboard.press('Tab');
      await page.waitForFunction(
        (activeSelector) => document.activeElement?.matches(activeSelector) ?? false,
        closeButtonSelector,
      );
      await page.waitForTimeout(100);

      await context.matchImage(await context.takeScreenshot(), 'close button focus');
    });
  });
});
