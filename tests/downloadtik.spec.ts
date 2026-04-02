import { test, expect } from '@playwright/test';
import { ConverterPage, exampleSourceUrls } from '../pages/converterPage';

const expectedSite = 'downloadtik';
const targetSite = process.env.TARGET_SITE?.trim().toLowerCase() ?? expectedSite;
process.env.TARGET_SITE = targetSite;

test.skip(targetSite !== expectedSite, `Пропустить тесты DownloadTik, если TARGET_SITE не равен ${expectedSite}`);

test.describe('Конвертер DownloadTik', () => {
  test('Проверка конвертации TikTok', async ({ page }) => {
    const converter = new ConverterPage(page);
    await converter.open();
    await converter.fillSourceUrl(exampleSourceUrls[expectedSite]);
    await converter.submitSource();
    const result = await converter.waitForConversion();
    await expect(result).toBeVisible();
    await converter.downloadResult();
  });
});
