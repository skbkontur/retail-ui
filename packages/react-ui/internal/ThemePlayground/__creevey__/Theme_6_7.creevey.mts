import { story, kind, test } from 'creevey';
import 'creevey/playwright';
import { waitForPopup } from '../../../components/__creevey__/helpers.mjs';

kind('ThemeVersions/6_7', () => {
  story('AutocompleteMenuWidth6_7', ({ setStoryParameters }) => {
    setStoryParameters({
      captureElement: null,
      skip: {
        'no themes': { in: /^(?!\b(chrome2022)\b)/ },
      },
    });

    test('menu narrower than field', async (context) => {
      const page = context.webdriver;
      await page.locator('input').click();
      await page.keyboard.type('А');
      await waitForPopup(page);
      await page.waitForTimeout(300);
      await context.matchImage(await context.takeScreenshot(), 'menu narrower than field');
    });
  });
});
