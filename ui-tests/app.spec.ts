import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/claude-training/);
});

test('shows empty state with add button', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /no services yet/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /add your first service/i })).toBeVisible();
});

test('can add a service', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /add your first service/i }).click();
  await page.getByPlaceholder('My API').fill('Example');
  await page.getByPlaceholder('https://example.com').fill('https://example.com');
  await page.getByRole('button', { name: /^add service$/i }).click();
  await expect(page.getByText('Example', { exact: true })).toBeVisible();
});

test('shows validation error for invalid URL', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /add your first service/i }).click();
  await page.getByPlaceholder('My API').fill('Test');
  await page.getByPlaceholder('https://example.com').fill('not-a-url');
  await page.getByRole('button', { name: /^add service$/i }).click();
  await expect(page.getByText(/valid url/i)).toBeVisible();
});
