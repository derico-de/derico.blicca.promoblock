const { BASE, api, check, login, remove, run } = require('@blicca/aurora-e2e/smoke-helpers');
const { upload } = require('@blicca/aurora-e2e/theme-fixture');

const PHOTO = 'promo-photo';
const PAGE = 'promo-image-page';

async function cleanup() {
  await remove(PAGE);
  await remove(PHOTO);
}

run('The promo reserves its image before the scale arrives', async (page) => {
  const { body: photo } = await api('POST', '/', {
    '@type': 'Image', id: PHOTO, title: 'Photo',
    image: upload(1200, 900, [40, 90, 160], 'photo.png'),
  });
  const promo = {
    type: 'ploneBlock', '@type': 'promo', id: 'promo', children: [{ text: '' }],
    title: 'Promo', image: `../resolveuid/${photo.UID}`, imagePlacement: 'left', blockWidth: 'layout',
  };
  await api('POST', '/', {
    '@type': 'Document', id: PAGE, title: 'Promo image',
    blocks: { main: { '@type': 'plate', value: [promo] } }, blocks_layout: { items: [] },
  });
  await login(page);
  for (const width of [1440, 500]) {
    await page.setViewportSize({ width, height: 900 });
    const scale = `**/${PHOTO}/@@images/**`;
    const { promise, resolve } = Promise.withResolvers();
    await page.route(scale, async (route) => {
      await promise;
      await route.continue();
    });
    await page.goto(`${BASE}/${PAGE}`, { waitUntil: 'domcontentloaded' });
    const image = page.locator('.promo-image img');
    const before = await image.evaluate((img) => ({
      width: img.offsetWidth, height: img.offsetHeight, loaded: img.naturalWidth > 0,
    }));
    resolve();
    check(!before.loaded, `${width}: the image arrived before the measurement`);
    await page.waitForFunction(() => document.querySelector('.promo-image img').naturalWidth > 0);
    await page.unroute(scale);
    const height = await image.evaluate((img) => img.offsetHeight);
    check(height > 0 && height === before.height, `${width}: image grew from ${before.height} to ${height}px`);
    await page.addStyleTag({ content: ':root { --promo-image-ratio: 16 / 9 }' });
    const cropped = await image.evaluate((img) => img.offsetHeight);
    check(Math.abs(cropped - before.width * 9 / 16) < 1, `${width}: the 16:9 crop was lost`);
  }
}, { cleanup });
