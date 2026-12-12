import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { card, PEOPLE, signIn } from './helpers';

// The text and fonts of the PDF are checked by the API tests.
test('QA-36 downloads the letter of a person with a Bangla name', async ({ page }) => {
  await signIn(page, PEOPLE.saiful);
  await page.getByRole('link', { name: 'My requests' }).click();
  const download = page.waitForEvent('download');
  await card(page, 'পারিবারিক অনুষ্ঠান').getByRole('link', { name: 'Download letter' }).click();
  const file = await readFile(await (await download).path());
  expect(file.subarray(0, 5).toString()).toBe('%PDF-');
  expect(file.toString('latin1')).toContain('NotoSansBengali');
});
