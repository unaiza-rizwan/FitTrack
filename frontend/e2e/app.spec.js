const { test, expect } = require('@playwright/test');

const uid = Date.now().toString(36);
const user = { name: 'E2E Tester', username: `e2e_${uid}`, email: `e2e_${uid}@example.com`, password: 'Passw0rd1' };

// Large screens use the sidebar, small screens the bottom bar: this clicks whichever is visible.
const go = async (page, name) => {
  const link = page.getByRole('link', { name, exact: true }).filter({ visible: true }).first();
  if (await link.count()) return link.click();
  await page.getByRole('button', { name: 'More' }).click();
  return page.getByRole('dialog').getByRole('link', { name, exact: true }).click();
};

test('register, track a workout, meal, progress and goal, then log out and back in', async ({ page }) => {
  await page.goto('/register');
  await page.getByLabel('Full name').fill(user.name);
  await page.getByLabel('Username').fill(user.username);
  await page.getByLabel('Email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByText('I agree to the').click();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: /E2E/ })).toBeVisible();

  // workout
  await go(page, 'Workouts');
  await page.getByRole('button', { name: 'New workout' }).click();
  await page.getByLabel('Workout name').fill('E2E push day');
  await page.getByLabel('Exercise', { exact: true }).fill('Bench press');
  await page.getByLabel('Weight (kg)').fill('60');
  await page.getByRole('button', { name: 'Add workout' }).click();
  await expect(page.getByText('E2E push day')).toBeVisible();
  await page.getByRole('button', { name: 'Complete' }).first().click();
  await expect(page.getByText('Done').first()).toBeVisible();

  // nutrition
  await go(page, 'Nutrition');
  await page.getByRole('button', { name: 'Log a meal' }).click();
  await page.getByLabel('Food').fill('Oats');
  await page.getByLabel('Calories', { exact: true }).fill('300');
  await page.getByRole('button', { name: 'Log meal' }).click();
  await expect(page.getByText('Oats').first()).toBeVisible();

  // progress
  await go(page, 'Progress');
  await page.getByRole('button', { name: 'Record progress' }).click();
  await page.getByLabel('Weight (kg)').fill('80.5');
  await page.getByRole('button', { name: 'Save entry' }).click();
  await expect(page.getByText('80.5').first()).toBeVisible();

  // goal
  await go(page, 'Goals');
  await page.getByRole('button', { name: 'New goal' }).click();
  await page.getByLabel('Goal title').fill('Ten workouts');
  await page.getByLabel('Target', { exact: true }).fill('10');
  await page.getByRole('button', { name: 'Create goal' }).click();
  await expect(page.getByText('Ten workouts')).toBeVisible();

  // notifications created by the completed workout
  await go(page, 'Notifications');
  await expect(page.getByText('Workout completed')).toBeVisible();

  // log out and in again
  await page.getByRole('button', { name: 'Log out' }).first().click();
  await page.getByLabel('Username or email').fill(user.email);
  await page.getByLabel('Password').fill(user.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: /E2E/ })).toBeVisible();
});

test('protected pages redirect to login', async ({ page }) => {
  await page.goto('/workouts');
  await expect(page).toHaveURL(/\/login/);
});
