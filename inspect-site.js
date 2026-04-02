const { chromium } = require('playwright');

const targetSites = {
  ssyoutube: 'https://en.ssyoutube.com/',
  downloadtik: 'https://downloadtik.to/'
};

(async () => {
  const rawTarget = process.env.TARGET_SITE?.trim().toLowerCase() || 'ssyoutube';
  const url = targetSites[rawTarget];
  if (!url) {
    throw new Error(`TARGET_SITE must be one of: ${Object.keys(targetSites).join(', ')}`);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(15000);
  const inputs = await page.$$eval('input', els =>
    els.map(el => ({
      type: el.type,
      id: el.id,
      name: el.name,
      class: el.className,
      placeholder: el.placeholder,
      outerHTML: el.outerHTML
    }))
  );
  console.log(JSON.stringify(inputs, null, 2));
  await browser.close();
})();
