import { expect, test } from '@playwright/test';

test('starts Google sign-in on Mockatoo', async ({ page }) => {
  await page.goto('/auth/google');
  await expect(page).toHaveURL(
    /app\.mockatoo\.globalunderdog\.com\/(google|login)/,
  );
  await expect(page.getByLabel('Email', { exact: true })).toBeVisible();
});

test('signs in with Google', async ({ page }) => {
  const email = process.env.MOCKATOO_TEST_EMAIL;
  const password = process.env.MOCKATOO_TEST_PASSWORD;
  if (!email || !password) {
    console.log(
      '::notice::Skipping full Google sign-in: Mockatoo secrets are absent.',
    );
    test.skip(
      true,
      'MOCKATOO_TEST_EMAIL and MOCKATOO_TEST_PASSWORD are required',
    );
  }

  await page.goto('/auth/google');
  await page.getByLabel('Email', { exact: true }).fill(email!);
  await page.getByLabel('Password', { exact: true }).fill(password!);
  await page.getByRole('button', { name: 'Log in with password' }).click();
  const authorize = page.getByRole('button', {
    name: 'Authorize',
    exact: true,
  });
  if (await authorize.isVisible()) await authorize.click();
  await expect(page).toHaveURL(/\/profile$/);
});
