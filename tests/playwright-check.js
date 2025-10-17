import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

test('deployment check', async ({ page }) => {
  // Get the task ID from environment or argument
  const taskId = process.env.TEST_TASK_ID;
  const pagesUrl = `https://${process.env.GITHUB_OWNER}.github.io/${taskId}/`;

  // Visit the deployed page
  await page.goto(pagesUrl);

  // Basic checks
  await expect(page).toHaveTitle(/Generated Web App/);
  
  // Check if main container exists
  await expect(page.locator('.container')).toBeVisible();
  
  // Check if app div is populated
  await expect(page.locator('#app')).toContainText('App is running!');
  
  // Take a screenshot
  await page.screenshot({ path: 'test-results/screenshot.png' });
});