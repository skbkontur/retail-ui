import assert from 'node:assert/strict';

import type { CreeveyTestContext } from 'creevey';
import type { Page } from 'playwright-core';

export const tid = (tid: string) => `[data-tid~="${tid}"]`;

/**
 * Ожидает появления элемента по data-tid
 * @param page - страница
 * @param tidName - имя data-tid
 *
 * @example await waitForByTid(page, 'PopupContent');
 */
export const waitForByTid = async (page: Page, tidName: string) => {
  await page.locator(tid(tidName)).waitFor();
};

/**
 * Ожидает появления попапа
 * @param page - страница
 *
 */
export const waitForPopup = async (page: Page) => {
  await page.locator(tid('PopupContent')).waitFor();
};

export const waitForValidationTooltip = async (page: Page) => {
  await page.locator(tid('Tooltip__content')).filter({ hasText: 'Ошибка!' }).waitFor();
};

/**
 * Измеряет базовую линию первой строки текста через временный маркер в самом элементе. После измерения маркер удаляется.
 * Не использует getFirstLineBaseline из библиотеки, чтобы тест независимо проверял результат её вычислений.
 *
 * @param element - элемент с подписью контрола или сообщением тултипа.
 *
 * @returns Вертикальная координата базовой линии относительно окна браузера.
 * @throws Если в элементе нет непустого текста.
 */
export function firstLineBaseline(element: Element) {
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let text: Node | null;
  while ((text = walker.nextNode())) {
    if (!text.textContent?.trim()) {
      continue;
    }

    const marker = element.ownerDocument.createElement('span');
    marker.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    text.parentNode?.insertBefore(marker, text);
    try {
      return marker.getBoundingClientRect().top;
    } finally {
      marker.remove();
    }
  }
  throw new Error('Expected a visible text line');
}

/**
 * Проверяет совпадение базовых линий текста компонента и тултипа, в том числе при смене наведения и фокуса.
 * Проверяются четыре боковых положения во всех размерах:
 * для right top / left top — первая строка подписи первого радиобатона или чекбокса;
 * для right bottom / left bottom — первая строка подписи последнего.
 *
 * @param context - контекст теста Creevey.
 * @param groupTid - data-tid радиогруппы, группы чекбоксов или контейнера одиночного чекбокса.
 */
export async function checkSideAlignment(context: CreeveyTestContext, groupTid: string) {
  const page = context.webdriver;
  const group = page.locator(tid(groupTid));
  const button = page.locator(tid('button')).locator('button');
  const firstCaption = group.locator('label').first();
  const lastCaption = group.locator('label').last();
  const tooltip = page.locator(tid('Tooltip__content'));
  const inputs = group.locator('input');

  await page.evaluate(() => document.fonts.ready);
  const hasMultipleInputs = (await inputs.count()) > 1;
  for (const size of ['small', 'medium', 'large']) {
    for (const position of ['right top', 'left top', 'right bottom', 'left bottom']) {
      await context.updateStoryArgs({ position, size });
      await button.click();
      await firstCaption.hover();
      await tooltip.waitFor();

      const popup = page.locator(`[data-visual-state-position-${position.replace(' ', '-')}]`).filter({ has: tooltip });
      await popup.waitFor();

      /** Первые строки подписи и сообщения должны совпадать по базовой линии. */
      const caption = position.endsWith('bottom') ? lastCaption : firstCaption;
      const captionBaseline = await caption.evaluate(firstLineBaseline);
      const tooltipBaseline = await tooltip.evaluate(firstLineBaseline);
      assert.equal(captionBaseline, tooltipBaseline, `${position}, ${size}: first line baselines differ`);

      /** Тултип должен находиться с выбранной стороны от всей группы. */
      const groupRect = await group.boundingBox();
      const popupRect = await popup.boundingBox();
      assert.ok(groupRect && popupRect);
      assert.ok(
        position.startsWith('right')
          ? popupRect.x >= groupRect.x + groupRect.width
          : popupRect.x + popupRect.width <= groupRect.x,
      );

      /** Тултип привязан ко всей группе и не должен двигаться между её контролами. */
      if (hasMultipleInputs) {
        await lastCaption.hover();
        assert.equal((await popup.boundingBox())?.y, popupRect.y);

        for (const input of [inputs.first(), inputs.last()]) {
          await input.focus();
          assert.equal((await popup.boundingBox())?.y, popupRect.y);
        }
      }
    }
  }
}
