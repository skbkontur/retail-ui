import 'creevey/playwright';
import assert from 'node:assert/strict';

import { kind, story, test } from 'creevey';

import { tid } from '../../__creevey__/helpers.mjs';

kind('Switcher', () => {
  story('Horizontal', () => {
    test('idle', async (context) => {
      await context.matchImage(await context.takeScreenshot(), 'idle');
    });

    test('clicked', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('Switcher__item')).first().click();
      await page.waitForTimeout(500);
      await context.matchImage(await context.takeScreenshot(), 'clicked');
    });

    test('hovered', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('Switcher__item')).nth(1).hover();
      await page.waitForTimeout(500);
      await context.matchImage(await context.takeScreenshot(), 'hovered');
    });

    test('focused', async (context) => {
      const page = context.webdriver;
      await page.locator('body').click();
      await page.keyboard.press('Tab');
      await page.waitForTimeout(500);
      await context.matchImage(await context.takeScreenshot(), 'focused');
    });
  });
  story('WithDisabledItem', () => {
    test('idle', async (context) => {
      await context.matchImage(await context.takeScreenshot(), 'idle');
    });

    test('hovered', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('Switcher__item')).nth(1).locator('..').hover();
      await page.waitForTimeout(500);
      await context.matchImage(await context.takeScreenshot(), 'hovered');
    });
  });
  story('WithCustomRenderItems', ({ setStoryParameters }) => {
    setStoryParameters({
      skip: { 'chrome only': { in: /^(?!\bchrome2022\b)/ } },
    });
  });
  story('WithOverflow', () => {
    test('idle', async (context) => {
      await context.matchImage(await context.takeScreenshot(), 'idle');
    });

    test('scrolled', async (context) => {
      const page = context.webdriver;
      await page.locator(tid('Switcher__item')).last().click();
      await context.matchImage(await context.takeScreenshot(), 'scrolled');
    });
  });

  story('ScrollbarLayouts', () => {
    test('layout', async (context) => {
      const layouts = await context.webdriver.locator('[data-tid^="SwitcherScrollbarCase_"]').evaluateAll((cases) =>
        cases.map((entry) => {
          const viewport = entry.querySelector<HTMLElement>('[data-tid="ScrollContainer__inner"]');
          const row = entry.querySelector<HTMLElement>('[data-tid="Switcher__items"]');
          if (!viewport || !row) {
            throw new Error('Missing Switcher scroll viewport or items');
          }
          const thumb = entry.querySelector<HTMLElement>('[data-tid="ScrollContainer__ScrollBar-x"]');
          return {
            name: entry.getAttribute('data-tid'),
            overflowing: viewport.scrollWidth > viewport.clientWidth,
            hasThumb: Boolean(thumb),
            verticalOverflow: viewport.scrollHeight > viewport.clientHeight,
            rowHeight: row.offsetHeight,
            viewportHeight: viewport.offsetHeight,
            thumbHeight: thumb?.getBoundingClientRect().height ?? 0,
          };
        }),
      );
      for (const layout of layouts) {
        assert.equal(layout.hasThumb, layout.overflowing, `${layout.name}: thumb visibility`);
        assert.equal(layout.verticalOverflow, false, `${layout.name}: vertical overflow`);
        assert.equal(layout.rowHeight, layout.viewportHeight, `${layout.name}: content height`);
        assert.ok(layout.thumbHeight <= 4, `${layout.name}: thumb exceeds padding`);
      }
    });

    test('expands only when hovering the thumb', async (context) => {
      const page = context.webdriver;
      const example = page.locator(tid('SwitcherScrollbarCase_small_narrow'));
      const thumb = example.locator(tid('ScrollContainer__ScrollBar-x'));
      await thumb.scrollIntoViewIfNeeded();
      const bounds = await thumb.boundingBox();
      assert.ok(bounds);

      // This point is inside ScrollContainer's hover zone, above the collapsed thumb.
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y - 4);
      await page.waitForTimeout(250);
      assert.equal((await thumb.boundingBox())?.height, bounds.height);

      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await page.waitForFunction((initialHeight) => {
        const thumb = document.querySelector(
          '[data-tid="SwitcherScrollbarCase_small_narrow"] [data-tid="ScrollContainer__ScrollBar-x"]',
        );
        return thumb && thumb.getBoundingClientRect().height > initialHeight;
      }, bounds.height);

      await page.mouse.move(bounds.x + bounds.width + 8, bounds.y + bounds.height / 2);
      await page.waitForTimeout(250);
      assert.equal((await thumb.boundingBox())?.height, bounds.height);
    });

    test('dragging does not select an item', async (context) => {
      const page = context.webdriver;
      const example = page.locator(tid('SwitcherScrollbarCase_small_narrow'));
      const viewport = example.locator(tid('ScrollContainer__inner'));
      const thumb = example.locator(tid('ScrollContainer__ScrollBar-x'));
      await thumb.scrollIntoViewIfNeeded();
      const bounds = await thumb.boundingBox();
      assert.ok(bounds);
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await page.mouse.down();
      await page.mouse.move(bounds.x + bounds.width / 2 + 60, bounds.y - 20, { steps: 5 });
      await page.waitForFunction((initialHeight) => {
        const thumb = document.querySelector(
          '[data-tid="SwitcherScrollbarCase_small_narrow"] [data-tid="ScrollContainer__ScrollBar-x"]',
        );
        return thumb && thumb.getBoundingClientRect().height > initialHeight;
      }, bounds.height);
      const hoveredBounds = await thumb.boundingBox();
      assert.ok(hoveredBounds && hoveredBounds.height > bounds.height);
      await page.mouse.up();
      assert.ok((await viewport.evaluate((node) => node.scrollLeft)) > 0);
      assert.equal(await example.locator(tid('Switcher__item')).first().getAttribute('aria-checked'), 'true');
    });

    test('keyboard reveals the focused item', async (context) => {
      const page = context.webdriver;
      const example = page.locator(tid('SwitcherScrollbarCase_small_narrow'));
      await example.locator('input').focus();
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('ArrowRight');
      }
      const viewport = await example.locator(tid('ScrollContainer__inner')).boundingBox();
      const lastItem = example.locator(tid('Switcher__item')).last();
      const item = await lastItem.boundingBox();
      assert.ok(viewport && item);
      assert.ok(item.x >= viewport.x && item.x + item.width <= viewport.x + viewport.width);
      assert.equal(await lastItem.getAttribute('aria-checked'), 'false');
      await page.keyboard.press('Enter');
      assert.equal(await lastItem.getAttribute('aria-checked'), 'true');
    });

    test('updates overflow after resizing the parent', async (context) => {
      const example = context.webdriver.locator(tid('SwitcherScrollbarCase_small_natural'));
      const thumb = example.locator(tid('ScrollContainer__ScrollBar-x'));
      assert.equal(await thumb.count(), 0);
      await example.evaluate((node) => {
        node.style.width = '180px';
      });
      await thumb.waitFor({ state: 'visible' });
      await example.evaluate((node) => {
        node.style.width = '700px';
      });
      await thumb.waitFor({ state: 'detached' });
    });
  });
});
