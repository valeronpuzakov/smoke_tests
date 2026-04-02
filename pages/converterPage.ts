import { Page, Locator } from '@playwright/test';

export type TargetSite = 'ssyoutube' | 'downloadtik';

interface SiteSelectors {
  baseURL: string;
  inputSelectors: string[];
  submitSelectors: string[];
  resultSelectors: string[];
  downloadSelectors: string[];
}

const siteConfigurations: Record<TargetSite, SiteSelectors> = {
  ssyoutube: {
    baseURL: 'https://en.ssyoutube.com/',
    inputSelectors: [
      'input[name=url]',
      'input#id_url',
      'input[id*=url]',
      'input[placeholder*=Paste]',
      'input[placeholder*=URL]',
      'input[type=url]',
      'input'
    ],
    submitSelectors: [
      'button#search',
      'button[type=submit]',
      'button:has-text("Download")'
    ],
    resultSelectors: [
      'a[id^="download-mp4-"]',
      'a.btn:has-text("Download")',
      'button:has-text("Download")'
    ],
    downloadSelectors: [
      'a[id^="download-mp4-"]',
      'a.btn:has-text("Download")',
      'button:has-text("Download")'
    ]
  },
  downloadtik: {
    baseURL: 'https://downloadtik.to/',
    inputSelectors: [
      'input#input',
      'input.search',
      'input[placeholder*=Insert]',
      'input[placeholder*=URL]',
      'input[type=url]',
      'input'
    ],
    submitSelectors: [
      'button.search-form__submit.desktop',
      'button.search-form__submit.mobile',
      'button:has-text("Search")'
    ],
    resultSelectors: [
      'button.result__btn',
      'a:has-text("Download")',
      'a[href*="download"]'
    ],
    downloadSelectors: [
      'button.result__btn',
      'a:has-text("Download")',
      'a[href*="download"]'
    ]
  }
};

export const exampleSourceUrls: Record<TargetSite, string> = {
  ssyoutube: 'https://www.youtube.com/watch?v=cDde7QlKCX0',
  downloadtik: 'https://www.tiktok.com/@lrytaslt/video/7581024857802951958'
};

export function resolveTargetSite(rawEnv?: string): TargetSite {
  const raw = (rawEnv ?? process.env.TARGET_SITE ?? '').trim().toLowerCase();
  if (raw === 'ssyoutube' || raw === 'downloadtik') {
    return raw;
  }
  throw new Error('TARGET_SITE must be set to one of: ssyoutube, downloadtik');
}

export class ConverterPage {
  readonly page: Page;
  readonly targetSite: TargetSite;

  constructor(page: Page) {
    this.page = page;
    this.targetSite = resolveTargetSite();
  }

  get config() {
    return siteConfigurations[this.targetSite];
  }

  async open(): Promise<void> {
    await this.page.goto(this.config.baseURL, { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector(this.config.inputSelectors[0], { state: 'visible', timeout: 15000 }).catch(() => undefined);
    await this.removeObstructions();
  }

  private async removeObstructions(): Promise<void> {
    await this.page.evaluate(() => {
      const selectors = [
        '.fc-consent-root',
        '.fc-dialog-overlay',
        '.cookie-consent',
        '.cookie-banner',
        '.cookie-popup',
        '[aria-label*="cookie"]',
        '[data-testid*="cookie"]',
        '[role="dialog"] .cookie'
      ];
      selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => el.remove());
      });
    });
  }

  private async findVisibleSelector(selectors: string[]): Promise<Locator> {
    for (const selector of selectors) {
      const locator = this.page.locator(selector);
      const count = await locator.count();
      for (let index = 0; index < count; index += 1) {
        const item = locator.nth(index);
        if (await item.isVisible()) {
          return item;
        }
      }
    }
    throw new Error(`No visible selector found: ${selectors.join(', ')}`);
  }

  async fillSourceUrl(source: string): Promise<void> {
    const input = await this.findVisibleSelector(this.config.inputSelectors);
    await input.fill(source);
  }

  async submitSource(): Promise<void> {
    const submit = await this.findVisibleSelector(this.config.submitSelectors);
    await Promise.all([
      this.page.waitForLoadState('networkidle'),
      submit.click()
    ]);
  }

  async waitForConversion(): Promise<Locator> {
    for (const selector of this.config.resultSelectors) {
      const locator = this.page.locator(selector);
      try {
        await locator.first().waitFor({ state: 'visible', timeout: 120000 });
      } catch {
        continue;
      }
      const count = await locator.count();
      for (let index = 0; index < count; index += 1) {
        const item = locator.nth(index);
        if (await item.isVisible()) {
          return item;
        }
      }
    }
    throw new Error('Conversion result did not appear within timeout');
  }

  async downloadResult(): Promise<void> {
    const downloadLocator = await this.findVisibleSelector(this.config.downloadSelectors);
    const downloadPromise = this.page.waitForEvent('download', { timeout: 5000 }).catch(() => undefined);
    await downloadLocator.click();
    const download = await downloadPromise;
    if (!download) {
      await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => undefined);
    }
  }
}
